import { GameState, InqueritoMPF, Minister, Deputado, PoliticalParty } from '../types';
import { BANCO_SUPLENTES_DATABASE, buscarEEmpossarSuplente } from '../data/bancoSuplentes';
import { getPoliticianEffectiveStats, getAttributeModifier } from './politicianEvaluator';

const NOMES_SUPLENTES = [
  'Carlos Albuquerque', 'Mariana Vasconcelos', 'Roberto Silveira', 'Patrícia Guimarães',
  'Eduardo Fontes', 'Renata Bittencourt', 'Fernando Nogueira', 'Juliana Rezende',
  'Marcelo Fagundes', 'Aline Mendonça', 'Lucas Carvalho', 'Beatriz Parente'
];

function gerarNomeAleatorio(): string {
  return NOMES_SUPLENTES[Math.floor(Math.random() * NOMES_SUPLENTES.length)];
}

/**
 * Simula os desvios mensais em ministérios chefiados por partidos políticos.
 * Uma parte do desvio vai para o caixa paralelo do partido e outra para o caixa pessoal do ministro.
 * Ministros incompetentes deixam mais rastros e atraem investigação do MPF/PF.
 */
export function simularDesviosMensais(state: GameState): {
  updatedState: GameState;
  noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];

  if (!next.inqueritosMPF) next.inqueritosMPF = [];
  if (!next.historicoInqueritosMPF) next.historicoInqueritosMPF = [];

  // Avalia cada ministro nomeado
  next.ministros.forEach(m => {
    if (!m.nome || m.nome === 'A Definir' || m.cassadoPeloSTF) return;

    // Identificar o partido do ministro
    let partyId = m.partidoId;
    if (!partyId) {
      const depMatch = next.deputados.find(d => d.nome.toLowerCase() === m.nome.toLowerCase());
      if (depMatch && depMatch.partidoId) {
        partyId = depMatch.partidoId;
        m.partidoId = partyId;
      }
    }

    // Se ainda não tiver partido, mas for político do centrão ou aliado
    if (!partyId && (m.perfil === 'politico_centrao' || m.perfil === 'aliado_raiz')) {
      const partyMatch = next.partidos.find(p => m.nome.toLowerCase().includes(`(${p.sigla.toLowerCase()})`));
      if (partyMatch) {
        partyId = partyMatch.id;
        m.partidoId = partyId;
        m.partidoSigla = partyMatch.sigla;
      }
    }

    if (!partyId) return; // Técnicos puros ou sem partido não desviam para caixa partidário

    const party = next.partidos.find(p => p.id === partyId);
    if (!party) return;
    m.partidoSigla = party.sigla;

    // Ministros honestos ou técnicos não desviam (integridade >= 65)
    if ((m.integridade || 50) >= 65 || m.perfil === 'tecnico') return;

    // Probabilidade de desvio baseada na baixa integridade e perfil
    const integridadeFator = Math.max(0, 65 - (m.integridade || 50));
    const perfilBonus = m.perfil === 'politico_centrao' ? 5 : m.perfil === 'aliado_raiz' ? 2 : 0;
    const tagBonus = m.tagAcusadoRoubo ? 5 : 0;

    const caixaPartido = party.caixaParalelo || 0;
    const caixaMin = m.caixaPessoal || 0;

    // Fator de necessidade sutil (apenas se a integridade já for baixa < 50)
    let bonusFomePartido = 0;
    let bonusFomePessoal = 0;
    if ((m.integridade || 50) < 50) {
      if (caixaPartido < 5) bonusFomePartido = 3;
      if (caixaMin < 5) bonusFomePessoal = 2;
    }

    // Bônus de desvio caso o ministro tenha baixa lealdade ao Presidente (colocado pelo partido)
    const bonusBaixaLealdadePresidencial = (m.lealdade || 50) <= 45 ? 6 : 0;

    const chanceDesvio = Math.min(25, Math.max(1, Math.round(
      (integridadeFator * 0.18) + 
      perfilBonus + 
      tagBonus + 
      bonusFomePartido + 
      bonusFomePessoal +
      bonusBaixaLealdadePresidencial
    )));

    const rollDesvio = Math.random() * 100;
    if (rollDesvio < chanceDesvio) {
      // OCORREU DESVIO NO MINISTÉRIO - proporcional ao Orçamento da Pasta (LOA)
      const minBudget = m.orcamentoMinisterioMi || 5000;
      
      // Combina dotação (LOA) com baixa lealdade presidencial e alta lealdade partidária do titular
      const lealdadePres = m.lealdadePresidencial ?? m.lealdade ?? 50;
      const lealdadePart = m.lealdadePartidaria ?? (100 - lealdadePres) ?? 50;
      
      const presFactor = (100 - lealdadePres) / 100; // maior se lealdade presidencial for baixa
      const partFactor = lealdadePart / 100;         // maior se lealdade partidária for alta
      
      const baseDesvio = minBudget * 0.005; // 0.5% do orçamento da pasta
      const fatorCombinado = 0.5 + (presFactor * 0.75) + (partFactor * 0.75); // fator multiplicador dinâmico
      const desvioTotalMi = Math.floor(baseDesvio * fatorCombinado) + Math.floor(Math.random() * 20) + 5;
      
      // Direcionar proporcionalmente para o Caixa Paralelo da legenda de acordo com a lealdade partidária do ministro
      const pctPartido = Math.max(0.60, Math.min(0.90, lealdadePart / 100)); // 60% a 90% vai para o partido
      const desvioPartido = Math.round(desvioTotalMi * pctPartido);
      const desvioMinistro = desvioTotalMi - desvioPartido;

      party.caixaParalelo = (party.caixaParalelo || 0) + desvioPartido;
      m.caixaPessoal = (m.caixaPessoal || 0) + desvioMinistro;

      // CHANCE DO MPF / PF DESCOBRIR E ABRIR INVESTIGAÇÃO (BAIXA E REALISTA)
      const autonomiaPGR = next.pgr?.autonomia || 50;
      const alinhamentoPGR = next.pgr?.alinhamentoGoverno || 50;
      const perfilPGR = next.pgr?.perfil || 'institucionalista';

      // Verificar se o partido sob desvio é o partido do Presidente
      const presPartido = (next.presidente?.partido || '').toLowerCase();
      const partySigla = (party.sigla || '').toLowerCase();
      const partyId = (party.id || '').toLowerCase();
      const isPartidoPresidente = presPartido.includes(partySigla) || partySigla.includes(presPartido) || partyId === presPartido;

      const rastroIncompetencia = Math.max(0, 60 - (m.competencia || 50)) * 0.1;
      const autonomiaFactor = (autonomiaPGR / 100) * 5;

      // Modulação de Integridade Ética (+1% de resistência por pt > 10; -5% por pt < 10 agrava vulnerabilidade)
      const minStats = getPoliticianEffectiveStats(m, next);
      const minIntegrityMod = getAttributeModifier(minStats.integrity);
      const integrityShield = Math.max(0.35, 1 - minIntegrityMod);

      let chanceDeteccaoMPF = (3 + rastroIncompetencia + autonomiaFactor + (m.sobSuspeita ? 8 : 0)) * integrityShield;

      // POLÍTICA: SE FOR NO PARTIDO DO PRESIDENTE:
      // Se a PGR não tiver alta autonomia (autonomia baixa e/ou alto alinhamento ao governo),
      // a probabilidade de a PGR descobrir/abrir inquérito sobre o partido do Presidente despenca drasticamente!
      if (isPartidoPresidente) {
        // Fator de blindagem política: menor autonomia e maior alinhamento reduzem a chance
        const fatorAutonomia = Math.max(0.05, autonomiaPGR / 100);
        const fatorIndependencia = Math.max(0.1, (100 - alinhamentoPGR) / 100);
        const fatorPerfil = perfilPGR === 'governista' ? 0.2 : (perfilPGR === 'independente' || perfilPGR === 'operacionista' ? 1.0 : 0.6);

        // Multiplica e reduz significativamente
        chanceDeteccaoMPF = chanceDeteccaoMPF * fatorAutonomia * Math.min(1.0, (fatorIndependencia + 0.3)) * fatorPerfil;

        // Se o PGR for visivelmente governista/alinhado (>60) e sem autonomia (<50), a blindagem é quase total
        if (autonomiaPGR < 50 && (alinhamentoPGR > 60 || perfilPGR === 'governista')) {
          chanceDeteccaoMPF = Math.min(chanceDeteccaoMPF, 0.3); // Quase impossível pegar o partido do presidente
        }
      }

      chanceDeteccaoMPF = Math.min(20, Math.max(0.1, Math.round(chanceDeteccaoMPF * 10) / 10));

      const rollDeteccao = Math.random() * 100;

      // CONTROLE E CAP DE INVESTIGAÇÕES ATIVAS DO MPF:
      const inqueritosAtivosCount = (next.inqueritosMPF || []).filter(
        inq => inq.status === 'em_investigacao'
      ).length;

      const jaInvestigado = (next.inqueritosMPF || []).some(
        inq => inq.ministerioId === m.id && inq.status === 'em_investigacao'
      );

      // Teto de inquéritos ativos simultâneos (máximo 1, ou 2 se PGR tiver autonomia extrema > 80)
      const tetoMaxInqueritos = autonomiaPGR > 80 ? 2 : 1;

      // Critério PGR Autônoma: Se autonomia for alta (> 70) ou alinhamento com o governo for baixo (< 40), abre inquérito formal automaticamente!
      const pgrAutonomoAberturaAutomatica = (autonomiaPGR > 70 || alinhamentoPGR < 40);
      const deveAbrirInquerito = (rollDeteccao < chanceDeteccaoMPF || pgrAutonomoAberturaAutomatica) && 
                                 !jaInvestigado && 
                                 inqueritosAtivosCount < tetoMaxInqueritos;

      if (deveAbrirInquerito) {
        // MPF ABRE INQUÉRITO COM ROLAGEM 1d20 DE MESES!
        const d20Meses = Math.floor(Math.random() * 20) + 1;

        const novoInquerito: InqueritoMPF = {
          id: `inq_mpf_${m.id}_${Date.now()}`,
          titulo: `Inquérito Criminal: Desvios no ${m.pasta}`,
          ministerioId: m.id,
          ministerioNome: m.pasta,
          ministroNome: m.nome,
          partidoId: party.id,
          partidoSigla: party.sigla,
          valorTotalDesviadoMi: desvioTotalMi,
          mesInicio: next.mes,
          duracaoTotalMeses: d20Meses,
          mesesRestantes: d20Meses,
          deputadosBeneficiadosIds: [],
          nomesDeputadosBeneficiados: [],
          status: 'em_investigacao',
          faseDescricao: `Fase Inicial: Auditoria da CGU e quebra de sigilo bancário autorizada (D20: ${d20Meses} meses)`,
          relatorioEvidencias: [
            `Auditoria do TCU apontou contratos superfaturados no ${m.pasta}.`,
            `Relatório do COAF acusou movimentações financeiras atípicas ligadas à cúpula do ${party.sigla}.`
          ]
        };

        m.sobInvestigacaoMPF = true;
        m.sobSuspeita = true;
        m.mesesSobEscandalo = 1;
        next.inqueritosMPF.push(novoInquerito);

        // Penalidade inicial imediata ao estourar o escândalo
        const isMesmoPartidoPres = party.sigla.toLowerCase() === next.presidente.partido.toLowerCase() ||
                                   party.id.toLowerCase() === next.presidente.partido.toLowerCase();
        const penalidadeInicial = isMesmoPartidoPres ? 6 : 3;

        next.popularidade.geral = Math.max(5, Number((next.popularidade.geral - penalidadeInicial).toFixed(1)));
        next.popularidade.rejeicao = Math.min(95, Number((next.popularidade.rejeicao + penalidadeInicial).toFixed(1)));

        if (pgrAutonomoAberturaAutomatica && !(rollDeteccao < chanceDeteccaoMPF)) {
          noticias.push({
            manchete: `🚨 INQUÉRITO AUTOMÁTICO DA PGR: Em razão da alta autonomia / baixo alinhamento (Autonomia: ${autonomiaPGR}% / Alinhamento: ${alinhamentoPGR}%), o PGR ${next.pgr?.nome || 'PGR'} determinou a abertura de Inquérito Criminal no ${m.pasta} (${party.sigla})!`,
            jornal: 'O Globo',
            tipo: 'ruim'
          });
        } else {
          noticias.push({
            manchete: `🚨 OPERAÇÃO DO MPF: Ministério Público Federal abre inquérito para investigar esquema de desvios no ${m.pasta} (${party.sigla}). ${isMesmoPartidoPres ? '🔴 MINISTRO DO PARTIDO DO PRESIDENTE: Desgaste dobra (-6% Popularidade)!' : 'Desgaste no Planalto (-3% Popularidade)!'} D20 rolado: prazo de ${d20Meses} meses de apuração!`,
            jornal: 'Folha de Brasília',
            tipo: 'ruim'
          });
        }
      }
    }
  });

  // Todo mês, partidos que possuem caixa paralelo abundante (>= 15 Mi) ativamente compram a lealdade de deputados infiéis de sua própria bancada
  next.partidos.forEach(party => {
    const caixa = party.caixaParalelo || 0;
    if (caixa >= 15) {
      // 50% de chance mensal de tentar fidelizar um deputado se tiver caixa, ou 85% se tiver muito caixa (> 30)
      const chanceCompra = caixa > 30 ? 85 : 50;
      if (Math.random() * 100 < chanceCompra) {
        const depsDoPartido = next.deputados.filter(d => d.partidoId === party.id && !d.lealdadeComprada && !d.cassadoPeloSTF);
        if (depsDoPartido.length > 0) {
          const depEscolhido = depsDoPartido[Math.floor(Math.random() * depsDoPartido.length)];
          depEscolhido.lealdadeComprada = true;
          depEscolhido.caixaPessoal = (depEscolhido.caixaPessoal || 0) + 5;
          party.caixaParalelo = Math.max(0, caixa - 5);
        }
      }
    }
  });

  return { updatedState: next, noticias };
}

/**
 * Processa o avanço dos inquéritos ativos do MPF a cada mês.
 * A cada mês rola 1d6 de chance de identificar um novo deputado beneficiado.
 * Ao fim do prazo (mesesRestantes <= 0), envia a denúncia ao STF para julgamento de cassação!
 */
export function processarInqueritosMensais(state: GameState): {
  updatedState: GameState;
  noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];

  if (!next.inqueritosMPF || next.inqueritosMPF.length === 0) {
    return { updatedState: next, noticias };
  }

  const inqueritosAtivos = next.inqueritosMPF.filter(i => i.status === 'em_investigacao');

  inqueritosAtivos.forEach(inq => {
    inq.mesesRestantes -= 1;

    // ROLAGEM 1d6 MENSAL: Chance de descobrir alguém beneficiado pelo dinheiro desviado
    const d6 = Math.floor(Math.random() * 6) + 1;

    // Se tirar 4, 5 ou 6 no dado de 6 faces (chance de 50%)
    if (d6 >= 4) {
      // Descobrir um deputado da bancada do partido que recebeu verba
      const depsCandidatos = next.deputados.filter(
        d => d.partidoId === inq.partidoId && !inq.deputadosBeneficiadosIds.includes(d.id)
      );

      if (depsCandidatos.length > 0) {
        const depDescoberto = depsCandidatos[Math.floor(Math.random() * depsCandidatos.length)];
        depDescoberto.investigadoPorDesvio = true;
        depDescoberto.caixaPessoal = (depDescoberto.caixaPessoal || 0) + Math.floor(Math.random() * 6) + 3;

        inq.deputadosBeneficiadosIds.push(depDescoberto.id);
        inq.nomesDeputadosBeneficiados.push(depDescoberto.nome);
        inq.valorTotalDesviadoMi += Math.floor(Math.random() * 15) + 5;

        inq.relatorioEvidencias.push(
          `Depoimento sob delação premiada e comprovantes bancários identificaram repasse ilícito de R$ 5 Mi ao Dep. ${depDescoberto.nome} (${inq.partidoSigla}-${depDescoberto.estado}).`
        );

        noticias.push({
          manchete: `🕵️ VAZAMENTO DO MPF (1d6 rolado: ${d6}): Polícia Federal intercepta pagamentos do esquema do ${inq.ministerioNome} ao Dep. ${depDescoberto.nome} (${inq.partidoSigla})!`,
          jornal: 'O Antagonista',
          tipo: 'ruim'
        });
      }
    }

    // Atualizar descrição da fase
    if (inq.mesesRestantes > 0) {
      inq.faseDescricao = `Fase de Oitivas e Perícias: ${inq.nomesDeputadosBeneficiados.length} parlamentares identificados. Restam ${inq.mesesRestantes} meses de apuração.`;
    } else {
      // PRAZO DA INVESTIGAÇÃO ENCERRADO
      const temProvas = inq.deputadosBeneficiadosIds.length > 0 || inq.relatorioEvidencias.length > 0;
      const autonomiaPGR = next.pgr?.autonomia || 50;
      const alinhamentoPGR = next.pgr?.alinhamentoGoverno || 50;

      // PGR Autônomo - Decisão Determinística:
      // Se não houver provas, arquiva. Se houver provas mas o PGR for muito governista/alinhado e de baixa autonomia, ele engaveta (arquiva). Caso contrário, envia a denúncia para o STF.
      const deveArquivar = !temProvas || (alinhamentoPGR > 60 && autonomiaPGR < 50);

      if (deveArquivar) {
        // ARQUIVADO NA PGR: Fica guardado no arquivo da PGR
        inq.status = 'arquivado';
        inq.faseDescricao = `Inquérito Arquivado pela PGR por insuficiência de provas ou fundamentação de ausência de justa causa.`;

        // Retira o status de investigação ativa do ministro
        const targetMin = next.ministros.find(m => m.id === inq.ministerioId);
        if (targetMin) targetMin.sobInvestigacaoMPF = false;

        if (!next.historicoInqueritosMPF) next.historicoInqueritosMPF = [];
        next.historicoInqueritosMPF.unshift(inq);

        noticias.push({
          manchete: `📁 INQUÉRITO ARQUIVADO NA PGR: Procuradoria-Geral da República determinou o arquivamento da investigação sobre a pasta do ${inq.ministerioNome} (${inq.partidoSigla}) por ausência de justa causa penal.`,
          jornal: 'Metrópoles',
          tipo: 'neutra'
        });
      } else {
        // REMETIDO AO STF PARA JULGAMENTO
        inq.status = 'denuncia_enviada_stf';
        inq.faseDescricao = `Inquérito Concluído com Sucesso! PGR ofereceu Denúncia Criminal ao Plenário do STF contra ${inq.ministroNome} e ${inq.nomesDeputadosBeneficiados.length} parlamentares. Remetido ao Supremo para julgamento.`;

        // Retira o status de investigação em andamento no MPF pois agora é Ação Penal no STF
        const targetMin = next.ministros.find(m => m.id === inq.ministerioId);
        if (targetMin) targetMin.sobInvestigacaoMPF = false;

        noticias.push({
          manchete: `⚖️ DENÚNCIA REMETIDA AO STF: PGR conclui inquérito e envia denúncia criminal por corrupção e lavagem contra o Ministro ${inq.ministroNome} e deputados ao Supremo Tribunal Federal! O Plenário julgará a cassação!`,
          jornal: 'Supremo Em Pauta',
          tipo: 'ruim'
        });

        // Executa o Julgamento no STF
        const julgamento = julgarDenunciaNoSTF(next, inq);
        noticias.push(...julgamento.noticias);
      }
    }
  });

  return { updatedState: next, noticias };
}

/**
 * O Plenário do STF (11 ministros) vota a denúncia do MPF:
 * - Se CONDENADO (>= 6 votos): Ministro e deputados são sumariamente cassados e substituídos por suplentes genéricos.
 * - Se ABSOLVIDO (< 6 votos): Mantêm os cargos, mas ganham a TAG permanente "Acusado de Roubo" (debuff de lealdade, alta taxa de traição e desgaste de popularidade).
 */
export function julgarDenunciaNoSTF(
  state: GameState,
  inquerito: InqueritoMPF
): {
  condenado: boolean;
  noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
} {
  const noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];
  const ministrosSTF = state.stf?.ministros || [];

  let votosCondena = 0;
  let votosAbsolve = 0;
  const detalhesVotos: Array<{ ministroNome: string; voto: 'condena' | 'absolve'; motivo: string }> = [];

  const totalEvidencias = (inquerito.deputadosBeneficiadosIds.length * 2) + inquerito.relatorioEvidencias.length;

  const popularidade = state.popularidade?.geral ?? 50;

  ministrosSTF.forEach(just => {
    let propensaoCondena = 50;

    // 1. Pilar Ideológico do Ministro (Garantismo vs Punitivismo)
    if (just.perfil === 'punibilista') propensaoCondena += 25;
    else if (just.perfil === 'garantista') propensaoCondena -= 20;
    else if (just.perfil === 'progressista') propensaoCondena += 5;
    else if (just.perfil === 'conservador') propensaoCondena += 10;
    else if (just.perfil === 'corporativista') propensaoCondena -= 12;
    else if (just.perfil === 'governista') propensaoCondena -= 20;
    else if (just.perfil === 'tecnico') propensaoCondena += (totalEvidencias >= 4 ? 20 : -10);

    // 2. Pilar Probatório (evidências do MPF)
    if (totalEvidencias >= 5) propensaoCondena += 20;
    else if (totalEvidencias >= 3) propensaoCondena += 10;
    else propensaoCondena -= 10;

    // 3. Pilar Aprovação Popular do Governo
    const impactoPopularidade = (popularidade - 50) * 0.3; // [-15 a +15]
    propensaoCondena -= impactoPopularidade;

    // 4. Pilar Relacionamento Governo-Ministro
    const alinhamento = just.alinhamento ?? 50;
    const impactoAlinhamento = (alinhamento - 50) * 0.4; // [-20 a +20]
    propensaoCondena -= impactoAlinhamento;

    // Limites constitucionais orgânicos
    propensaoCondena = Math.max(0, Math.min(100, Math.round(propensaoCondena)));

    // Decisão determinística: condena se a pontuação final de propensão for >= 50
    const condena = propensaoCondena >= 50;

    if (condena) {
      votosCondena += 1;
      detalhesVotos.push({
        ministroNome: just.nome,
        voto: 'condena',
        motivo: `Votou pela procedência da denúncia diante da robustez probatória das evidências e severidade penal da conduta ilícita.`
      });
    } else {
      votosAbsolve += 1;
      detalhesVotos.push({
        ministroNome: just.nome,
        voto: 'absolve',
        motivo: `Votou pela absolvição por ausência de prova cabal de dolo direto ou por observância estrita ao devido processo legal.`
      });
    }
  });

  inquerito.votosSTF = {
    condena: votosCondena,
    absolve: votosAbsolve,
    detalhes: detalhesVotos
  };

  const condenado = votosCondena >= 6;

  if (condenado) {
    inquerito.status = 'julgado_condenado';
    inquerito.faseDescricao = `Condenação confirmada pelo Plenário do STF (${votosCondena} Condenações x ${votosAbsolve} Absolvições). Maioria de ${votosCondena} votos atingida: Ministro e deputados cassados!`;

    if (!state.politicosCassados) {
      state.politicosCassados = [];
    }

    // 1. CASSAÇÃO DO MINISTRO E DEVOLUÇÃO DE 50% DO MONTANTE AO MINISTÉRIO
    const targetMin = state.ministros.find(m => m.id === inquerito.ministerioId);
    const montanteRecuperado = Math.round(inquerito.valorTotalDesviadoMi * 0.5);

    if (targetMin) {
      const minNomeAntigo = targetMin.nome;
      const minFotoAntiga = targetMin.foto || '👔';
      const minPartido = targetMin.partidoSigla || 'IND';

      state.politicosCassados.push({
        id: `cassado_min_${Date.now()}_${targetMin.id}`,
        nome: minNomeAntigo,
        cargo: 'Ministro de Estado',
        partidoSigla: minPartido,
        foto: minFotoAntiga,
        mesCassacao: state.mes,
        anoCassacao: state.ano,
        motivo: `Condenado pelo Plenário do STF por desvio de R$ ${inquerito.valorTotalDesviadoMi} Mi da pasta de ${inquerito.ministerioNome}. Perda sumária do cargo e inelegibilidade.`,
        suplenteOuSubstitutoNome: 'Cargo Vago (Aguardando nova nomeação presidencial)',
        valorDesvioMi: inquerito.valorTotalDesviadoMi
      });

      targetMin.nome = 'A Definir';
      targetMin.perfil = 'tecnico';
      targetMin.competencia = 0;
      targetMin.forcaPolitica = 0;
      targetMin.lealdade = 0;
      targetMin.integridade = 0;
      targetMin.foto = '❓';
      targetMin.biografia = `Pasta vaga após cassação e afastamento sumário determinado pelo STF por corrupção.`;
      targetMin.sobInvestigacaoMPF = false;
      targetMin.cassadoPeloSTF = true;
      targetMin.tagAcusadoRoubo = false;
      targetMin.mesesSobEscandalo = 0;
      targetMin.orcamentoMinisterioMi = (targetMin.orcamentoMinisterioMi || 5000) + montanteRecuperado;
    }

    // Também injeta verba recuperada no caixa geral livre do governo
    if (state.economia) {
      state.economia.orcamentoLivre = Math.min(100, (state.economia.orcamentoLivre || 30) + Math.round(montanteRecuperado * 0.2));
    }

    // Garante que o banco de suplentes oficial exista
    if (!state.bancoSuplentes || state.bancoSuplentes.length === 0) {
      state.bancoSuplentes = JSON.parse(JSON.stringify(BANCO_SUPLENTES_DATABASE));
    }

    // 2. CASSAÇÃO DOS DEPUTADOS BENEFICIADOS E SUBSTITUIÇÃO POR SUPLENTES OFICIAIS DO BANCO
    inquerito.deputadosBeneficiadosIds.forEach(depId => {
      const depIdx = state.deputados.findIndex(d => d.id === depId);
      if (depIdx >= 0) {
        const oldDep = state.deputados[depIdx];

        // Busca e empossa o próximo suplente na linha sucessória do partido
        const { suplente, updatedBanco } = buscarEEmpossarSuplente(
          state.bancoSuplentes!,
          oldDep.partidoId,
          oldDep.estado,
          oldDep.nome,
          state.mes,
          state.ano,
          `Cassado pelo Plenário do STF por desvio no ${inquerito.ministerioNome}.`
        );
        state.bancoSuplentes = updatedBanco;

        const nomeSuplenteFormatado = `${suplente.nome} (${suplente.ordem}º Suplente - ${oldDep.partidoId.toUpperCase()})`;

        state.politicosCassados?.push({
          id: `cassado_dep_${Date.now()}_${oldDep.id}`,
          nome: oldDep.nome,
          cargo: 'Deputado Federal',
          partidoSigla: oldDep.partidoId.toUpperCase(),
          foto: oldDep.foto || '🏛️',
          mesCassacao: state.mes,
          anoCassacao: state.ano,
          motivo: `Cassado pelo Plenário do STF por recebimento de propina e desvio no ${inquerito.ministerioNome}.`,
          suplenteOuSubstitutoNome: nomeSuplenteFormatado,
          valorDesvioMi: inquerito.valorTotalDesviadoMi
        });

        state.deputados[depIdx] = {
          id: `dep_suplente_${suplente.id}_${Date.now()}`,
          nome: suplente.nome,
          partidoId: oldDep.partidoId,
          estado: suplente.estado || oldDep.estado,
          idade: suplente.idade,
          competencia: suplente.competencia,
          cadeirasControle: 1,
          custoApoio: suplente.custoApoio,
          experiencia: suplente.experiencia,
          traits: suplente.traits,
          foto: suplente.foto,
          caixaPessoal: 5,
          lealdadeComprada: false,
          tagAcusadoRoubo: false,
          investigadoPorDesvio: false,
          isSuplenteEmExercicio: true,
          substituiuDeputadoNome: oldDep.nome
        };
      }
    });

    // Impactos políticos da cassação no governo
    state.popularidade.geral = Math.max(5, state.popularidade.geral - 8);
    state.popularidade.rejeicao = Math.min(95, state.popularidade.rejeicao + 8);
    state.congresso.governabilidade = Math.max(10, state.congresso.governabilidade - 6);

    noticias.push({
      manchete: `⚖️ STF CONDENA E CASSA MANDATOS (${votosCondena} Condenações x ${votosAbsolve} Absolvições): Supremo cassa o Ministro ${inquerito.ministroNome} e ${inquerito.deputadosBeneficiadosIds.length} deputados! 50% dos desvios (R$ ${montanteRecuperado} Mi) foram repatriados ao orçamento do ${inquerito.ministerioNome}!`,
      jornal: 'Jornal Nacional',
      tipo: 'ruim'
    });
  } else {
    // ABSOLVIDO PELO STF: MANTÊM OS CARGOS, MAS GANHAM A TAG "ACUSADO DE ROUBO"
    inquerito.status = 'julgado_absolvido';
    inquerito.faseDescricao = `Absolvido pelo STF (${votosCondena} Condenações x ${votosAbsolve} Absolvições). Não atingiu a maioria absoluta de 6 votos para condenação. Permanecem nos cargos com a marca de [Acusados de Roubo].`;

    const targetMin = state.ministros.find(m => m.id === inquerito.ministerioId);
    if (targetMin) {
      targetMin.tagAcusadoRoubo = true;
      targetMin.lealdade = Math.max(5, targetMin.lealdade - 25);
      targetMin.sobInvestigacaoMPF = false;
    }

    inquerito.deputadosBeneficiadosIds.forEach(depId => {
      const dep = state.deputados.find(d => d.id === depId);
      if (dep) {
        dep.tagAcusadoRoubo = true;
        dep.investigadoPorDesvio = false;
      }
    });

    // Queda na lealdade do partido envolvido
    const party = state.partidos.find(p => p.id === inqPartyId(inquerito.partidoId));
    if (party) {
      party.lealdade = Math.max(5, party.lealdade - 15);
    }

    noticias.push({
      manchete: `⚠️ STF ABSOLVE POR FALTA DE QUÓRUM (${votosCondena} Condenações x ${votosAbsolve} Absolvições): Ministro ${inquerito.ministroNome} e aliados escapam da cassação por não atingir 6 votos, mas recebem a marca política de [Acusado de Roubo].`,
      jornal: 'Folha de S.Paulo',
      tipo: 'neutra'
    });
  }

  // Mover para histórico
  if (!state.historicoInqueritosMPF) state.historicoInqueritosMPF = [];
  state.historicoInqueritosMPF.unshift(inquerito);

  return { condenado, noticias };
}

function inqPartyId(id: string): string {
  return id || '';
}

/**
 * Todo início de ano fiscal (Meses 1, 13, 25, 37, 49...):
 * O Congresso redefine os líderes partidários. Quem tiver mais dinheiro/patrimônio assume a liderança!
 * Se o caixa do partido acabar, o novo líder cobre os custos ou o partido perde influência.
 */
export function redefinirLiderancasPartidariasAnual(state: GameState): {
  updatedState: GameState;
  noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const noticias: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];

  next.partidos.forEach(party => {
    // Coletar todos os deputados do partido e ministros do partido
    const depsDoPartido = next.deputados.filter(d => d.partidoId === party.id);
    const ministrosDoPartido = next.ministros.filter(
      m => m.nome !== 'A Definir' && (m.partidoId === party.id || m.partidoSigla === party.sigla)
    );

    // Calcular candidatos à liderança
    const candidatos: Array<{ nome: string; patrimonio: number; tipo: 'deputado' | 'ministro' }> = [];

    depsDoPartido.forEach(d => {
      const pat = (d.caixaPessoal || 0) + (d.experiencia * 2) + Math.floor(Math.random() * 10);
      candidatos.push({ nome: d.nome, patrimonio: pat, tipo: 'deputado' });
    });

    ministrosDoPartido.forEach(m => {
      const pat = (m.caixaPessoal || 0) + (m.forcaPolitica * 3) + 20;
      candidatos.push({ nome: m.nome, patrimonio: pat, tipo: 'ministro' });
    });

    if (candidatos.length > 0) {
      // Ordenar por maior poder financeiro e caixa
      candidatos.sort((a, b) => b.patrimonio - a.patrimonio);
      const novoLider = candidatos[0];
      const liderAnterior = party.liderBancada;

      party.liderBancada = novoLider.nome;
      party.liderPatrimonio = novoLider.patrimonio;

      // CUSTO OPERACIONAL ANUAL DO PARTIDO: R$ 15 Milhões
      const custoOperacional = 15;
      party.caixaParalelo = party.caixaParalelo || 0;

      if (party.caixaParalelo >= custoOperacional) {
        party.caixaParalelo -= custoOperacional;
      } else {
        // O caixa acabou! O líder cobre os custos com seu próprio caixa se tiver, senão o partido sofre crise interna
        const deficit = custoOperacional - party.caixaParalelo;
        party.caixaParalelo = 0;

        if (novoLider.patrimonio >= deficit) {
          noticias.push({
            manchete: `🏛️ LIDERANÇA DO ${party.sigla}: ${novoLider.nome} assumiu o comando da bancada e bancou do próprio bolso R$ ${deficit} Mi para cobrir as contas do partido!`,
            jornal: 'Poder360',
            tipo: 'neutra'
          });
        } else {
          party.lealdade = Math.max(5, party.lealdade - 12);
          noticias.push({
            manchete: `⚠️ CRISE NO ${party.sigla}: Sem caixa partidário para custear campanhas, a bancada rachou e reduziu o alinhamento com a cúpula.`,
            jornal: 'Correio Braziliense',
            tipo: 'ruim'
          });
        }
      }

      if (novoLider.nome !== liderAnterior) {
        noticias.push({
          manchete: `🗳️ NOVA LIDERANÇA: ${novoLider.nome} venceu a disputa interna e foi eleito o novo Líder da Bancada do ${party.sigla} na Câmara dos Deputados!`,
          jornal: 'Agência Câmara',
          tipo: 'neutra'
        });
      }
    }
  });

  return { updatedState: next, noticias };
}

/**
 * Permite ao partido distribuir dinheiro do caixa paralelo para um deputado específico da sua bancada,
 * garantindo que ele vote 100% alinhado com o partido e ignore suas convicções ideológicas/traits.
 */
export function distribuirFundoParaDeputado(
  state: GameState,
  partyId: string,
  deputadoId: string,
  valorMi: number = 10
): { success: boolean; message: string; state: GameState } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const party = next.partidos.find(p => p.id === partyId);

  if (!party) {
    return { success: false, message: 'Partido não encontrado.', state };
  }

  if ((party.caixaParalelo || 0) < valorMi) {
    return {
      success: false,
      message: `Caixa do ${party.sigla} insuficiente! Possui apenas R$ ${party.caixaParalelo || 0} Mi (Necessário: R$ ${valorMi} Mi).`,
      state
    };
  }

  const dep = next.deputados.find(d => d.id === deputadoId);
  if (!dep) {
    return { success: false, message: 'Deputado não encontrado.', state };
  }

  party.caixaParalelo = (party.caixaParalelo || 0) - valorMi;
  dep.caixaPessoal = (dep.caixaPessoal || 0) + valorMi;
  dep.lealdadeComprada = true;

  return {
    success: true,
    message: `Repasse de R$ ${valorMi} Mi realizado ao Dep. ${dep.nome} (${party.sigla}). Ele agora votará rigorosamente alinhado à orientação da bancada!`,
    state: next
  };
}
