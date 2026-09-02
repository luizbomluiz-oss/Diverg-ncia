import { GameState, LawProject, STFJustice, Jurist, STFNominationProcess } from '../types';
import { consumePresidentialAction } from './actionLogic';
import { generateSabatinaQuestionsForJurist } from '../data/sabatinaPerguntas';
import { JURISTAS_DATABASE } from '../data/juristasDatabase';

export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export function judicializeLawInSTF(
  lawId: string,
  state: GameState,
  tipo: 'veto_presidencial' | 'inconstitucionalidade_direta' | 'derrubada_veto' = 'veto_presidencial'
): { success: boolean; message: string; state: GameState; d20: number } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const law = (next.leis || []).find(l => l.id === lawId);

  if (!law) {
    return { success: false, message: 'Projeto de lei não encontrado.', state, d20: 0 };
  }

  if (law.judicializada && law.status === 'judicializada_stf') {
    return { success: false, message: 'Esta proposta já está sob análise no STF!', state, d20: law.d20Rolado || 0 };
  }

  const d20 = rollD20();

  // Penalidade de opinião com os 11 Ministros do STF por excesso de judicialização da política
  next.stf.ministros.forEach(m => {
    const penalty = Math.floor(Math.random() * 4) + 4;
    m.alinhamento = Math.max(5, m.alinhamento - penalty);
  });

  // Queda no clima de harmonia do STF
  next.stf.climaHarmonia = Math.max(0, next.stf.climaHarmonia - 8);

  // Atualiza a lei
  law.status = 'judicializada_stf';
  law.judicializada = true;
  law.d20Rolado = d20;
  law.mesesRestantesSTF = d20;
  law.tipoJudicializacao = tipo;
  law.comissaoAtual = `⚖️ STF - Julgamento em Ação Direta de Inconstitucionalidade (D20: ${d20} meses)`;

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `⚖️ JUDICIALIZAÇÃO NO STF: Governo aciona a Suprema Corte contra "${law.titulo}". D20 rolado: o processo levará ${d20} mês(es) para ser julgado pelo Plenário! Ministros criticam a sobrecarga da Corte.`,
    jornal: 'Supremo Em Pauta',
    tipo: 'neutra'
  });

  return {
    success: true,
    message: `Ação judicializada com sucesso no STF! O dado D20 definiu um prazo de ${d20} mês(es) para análise. Atenção: a opinião dos Ministros com o Governo caiu devido à judicialização da política.`,
    state: next,
    d20
  };
}

export function holdPresidentialAudience(
  ministerId: number,
  strategy: 'dialogo_institucional' | 'direitos_fundamentais' | 'responsabilidade_fiscal' | 'seguranca_juridica',
  state: GameState
): { success: boolean; message: string; state: GameState } {
  const consumed = consumePresidentialAction(state, 'Audiência com Ministro do STF');
  if (!consumed.success) {
    return { success: false, message: consumed.message, state };
  }
  const next = consumed.state;
  const just = next.stf.ministros.find(m => m.id === ministerId);

  if (!just) {
    return { success: false, message: 'Ministro não encontrado.', state };
  }

  let gain = 10;
  let strategyLabel = 'Diálogo Institucional';

  if (strategy === 'dialogo_institucional') {
    gain = 12;
    strategyLabel = 'Diálogo Institucional e Respeito aos Poderes';
  } else if (strategy === 'direitos_fundamentais') {
    strategyLabel = 'Defesa dos Direitos Fundamentais';
    if (just.perfil === 'progressista' || just.perfil === 'garantista') gain = 18;
    else if (just.perfil === 'punibilista') gain = 5;
    else gain = 10;
  } else if (strategy === 'responsabilidade_fiscal') {
    strategyLabel = 'Compromisso com a Estabilidade Econômica';
    if (just.perfil === 'corporativista' || just.perfil === 'conservador') gain = 18;
    else if (just.perfil === 'progressista') gain = 6;
    else gain = 11;
  } else if (strategy === 'seguranca_juridica') {
    strategyLabel = 'Fortalecimento da Segurança Jurídica';
    if (just.perfil === 'garantista' || just.perfil === 'punibilista') gain = 16;
    else gain = 12;
  }

  const prevAlign = just.alinhamento;
  just.alinhamento = Math.min(100, just.alinhamento + gain);
  just.audienciasRealizadas = (just.audienciasRealizadas || 0) + 1;

  next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 5);

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `🏛️ AUDIÊNCIA NO PLANALTO: Presidente da República recebe o Ministro ${just.nome} (${just.perfil.toUpperCase()}) para reunião sobre ${strategyLabel}.`,
    jornal: 'Valor Econômico',
    tipo: 'boa'
  });

  return {
    success: true,
    message: `Audiência realizada com sucesso! A aprovação do Ministro ${just.nome} subiu de ${prevAlign}% para ${just.alinhamento}% (ganho de +${gain}%). Harmonia do STF: +5%.`,
    state: next
  };
}

export function processMonthlySTFJudgements(state: GameState): {
  updatedLaws: LawProject[];
  newsItems: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
} {
  const laws = JSON.parse(JSON.stringify(state.leis || [])) as LawProject[];
  const newsItems: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];

  laws.forEach(law => {
    if (law.status === 'judicializada_stf' && law.mesesRestantesSTF !== undefined) {
      law.mesesRestantesSTF -= 1;

      if (law.mesesRestantesSTF <= 0) {
        const detalhesVotos: Array<{ ministroId: number; ministroNome: string; voto: 'sim' | 'nao'; justificativa: string }> = [];
        let simCount = 0;

        state.stf.ministros.forEach(just => {
          let alignScore = just.alinhamento;

          if (just.perfil === 'progressista') {
            if ((law.impactoIDH && law.impactoIDH > 0) || (law.impactoClasses?.classe_de && law.impactoClasses.classe_de > 0)) {
              alignScore += 15;
            }
          } else if (just.perfil === 'conservador') {
            if (law.impactoEvangelicos && law.impactoEvangelicos < 0) {
              alignScore -= 20;
            }
          } else if (just.perfil === 'garantista') {
            if (law.tipoVeto === 'total' || law.tipoVeto === 'parcial') {
              alignScore += 10;
            }
          } else if (just.perfil === 'corporativista') {
            if (law.impactoFiscal && law.impactoFiscal < 0) {
              alignScore -= 15;
            }
          }

          const chance = Math.max(10, Math.min(90, alignScore)) / 100;
          const isSim = Math.random() < chance;

          if (isSim) simCount++;

          const justificativa = isSim
            ? `Votei PELA procedência. O ato atende estritamente aos preceitos da Carta Magna.`
            : `Votei CONTRA. Identifico vício formal e afronta às garantias constitucionais.`;

          detalhesVotos.push({
            ministroId: just.id,
            ministroNome: just.nome,
            voto: isSim ? 'sim' : 'nao',
            justificativa
          });
        });

        const totalMinistrosAtivos = state.stf.ministros.length || 11;
        const naoCount = totalMinistrosAtivos - simCount;
        const procedente = simCount >= Math.ceil(totalMinistrosAtivos / 2);

        law.plenarioVotacaoSTF = {
          placarSim: simCount,
          placarNao: naoCount,
          detalhesVotos,
          resultado: procedente ? 'procedente' : 'improcedente',
          mesJulgamento: state.mes,
          anoJulgamento: state.ano
        };

        if (procedente) {
          law.status = 'vetada';
          law.comissaoAtual = '⚖️ Decisão do STF: Ação Procedente (Veto/Tese do Planalto Mantido)';
          newsItems.push({
            manchete: `⚖️ STF DECIDE POR ${simCount} A ${naoCount}: Suprema Corte acolhe recurso do Governo na pauta "${law.titulo}"! Decisão do Planalto é declarada CONSTITUCIONAL!`,
            jornal: 'Consultor Jurídico (ConJur)',
            tipo: 'boa'
          });
        } else {
          law.status = 'aprovada';
          law.comissaoAtual = '⚖️ Decisão do STF: Ação Improcedente (Prevalece Entendimento do Congresso)';
          newsItems.push({
            manchete: `⚖️ STF DECIDE POR ${naoCount} A ${simCount}: Suprema Corte rejeita ação do Governo na lei "${law.titulo}". Decisão do Congresso é mantida!`,
            jornal: 'Estadão Política',
            tipo: 'ruim'
          });
        }
      }
    }
  });

  return { updatedLaws: laws, newsItems };
}

/**
 * Envelhecimento dos ministros e Aposentadoria Compulsória aos 75 anos (Art. 40, § 1º, II da CRFB/88 & EC 88/2015)
 */
export function checkSTFRetirements(
  state: GameState,
  isYearTurn: boolean
): { state: GameState; retiredJustices: STFJustice[]; news: any[] } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const retiredJustices: STFJustice[] = [];
  const news: any[] = [];

  if (!next.stf.ministrosAposentados) {
    next.stf.ministrosAposentados = [];
  }
  if (next.stf.vagasAbertas === undefined) {
    next.stf.vagasAbertas = Math.max(0, 11 - next.stf.ministros.length);
  }

  // 1. Envelhecimento anual (virada do ano)
  if (isYearTurn) {
    next.stf.ministros.forEach(m => {
      m.idade += 1;
    });
  }

  // 2. Verificação de Aposentadoria Compulsória (Art. 40, § 1º, II da CF/88 - 75 anos)
  const remainingJustices: STFJustice[] = [];

  next.stf.ministros.forEach(just => {
    if (just.idade >= 75) {
      // Aposentadoria Compulsória imediata!
      const aposentado: STFJustice = {
        ...just,
        aposentado: true,
        dataAposentadoria: {
          mes: next.mes,
          ano: next.ano,
          motivo: 'compulsoria_75'
        }
      };

      retiredJustices.push(aposentado);
      next.stf.ministrosAposentados!.unshift(aposentado);
      next.stf.vagasAbertas = (next.stf.vagasAbertas || 0) + 1;

      news.push({
        manchete: `⚖️ APOSENTADORIA COMPULSÓRIA NO STF (Art. 40 CF/88): Ministro ${just.nome} atinge 75 anos (PEC da Bengala) e deixa a Suprema Corte. Vaga aberta para indicação do Presidente da República!`,
        jornal: 'Diário Oficial da União',
        tipo: 'neutra'
      });
    } else {
      remainingJustices.push(just);
    }
  });

  next.stf.ministros = remainingJustices;

  // 3. Ciclo Constitucional: Retorno ao Banco de Juristas no ano seguinte à aposentadoria (com idade resetada para 50 anos)
  if (!next.bancoJuristas || next.bancoJuristas.length === 0) {
    next.bancoJuristas = JSON.parse(JSON.stringify(JURISTAS_DATABASE));
  }

  // Envelhecer juristas do banco durante a virada do ano
  if (isYearTurn) {
    next.bancoJuristas.forEach(j => {
      j.idade += 1;
      // Para manter o banco sempre ativo e com candidatos perpétuos, caso exceda 72 anos no banco, renova para 50 anos
      if (j.idade >= 72) {
        j.idade = 50;
      }
    });
  }

  // Verificar ministros aposentados que devem voltar ao banco de juristas no ano seguinte
  (next.stf.ministrosAposentados || []).forEach(aposentado => {
    const anoAposentadoria = aposentado.dataAposentadoria?.ano || 1;
    // Se o ano atual é maior que o ano da aposentadoria e ainda não retornou ao banco de juristas:
    if (next.ano > anoAposentadoria && !aposentado.retornouAoBanco) {
      aposentado.retornouAoBanco = true;
      aposentado.anoRetornoBanco = next.ano;

      // Buscar se já existe no banco de juristas
      const existingIdx = next.bancoJuristas!.findIndex(
        j => j.nome.toLowerCase() === aposentado.nome.toLowerCase() ||
             j.nome.toLowerCase().includes(aposentado.nome.toLowerCase()) ||
             aposentado.nome.toLowerCase().includes(j.nome.toLowerCase())
      );

      const traitsBase = aposentado.traits && aposentado.traits.length > 0 
        ? aposentado.traits 
        : ['Ex-Ministro do STF', 'Notável Saber Jurídico', 'Referência Constitucional'];
      const traitsUpdated = Array.from(new Set(['Ex-Ministro do STF', 'Ciclo Renovado (50 anos)', ...traitsBase]));

      if (existingIdx !== -1) {
        // Atualiza a idade para 50 anos para ficar cíclico!
        next.bancoJuristas![existingIdx].idade = 50;
        next.bancoJuristas![existingIdx].cargoAtual = 'Jurista & Ex-Ministro do STF';
        next.bancoJuristas![existingIdx].traits = traitsUpdated;
        next.bancoJuristas![existingIdx].reputacao = Math.max(90, next.bancoJuristas![existingIdx].reputacao);
        next.bancoJuristas![existingIdx].competencia = Math.max(92, next.bancoJuristas![existingIdx].competencia);
      } else {
        // Insere novo jurista reciclado no banco de juristas com idade de 50 anos
        const formattedName = aposentado.nome.startsWith('Dr.') || aposentado.nome.startsWith('Dra.')
          ? aposentado.nome
          : `Dr. ${aposentado.nome}`;

        const novoJurista: Jurist = {
          id: `jur_ex_stf_${aposentado.id}`,
          nome: formattedName,
          papel: aposentado.perfil === 'garantista' || aposentado.perfil === 'progressista' ? 'advogado' : 'desembargador',
          idade: 50, // Reseta para 50 anos conforme solicitado
          perfil: aposentado.perfil,
          reputacao: 96,
          competencia: 97,
          independencia: 92,
          alinhamentoGoverno: Math.min(95, Math.max(30, aposentado.alinhamento)),
          traits: traitsUpdated,
          cargoAtual: 'Jurista & Ex-Ministro do STF',
          biografia: aposentado.biografia || `Jurista de grande renome nacional e ex-Ministro do Supremo Tribunal Federal. Retorna ao cenário consultivo e acadêmico como referência constitucional aos 50 anos de idade, apto a novas indicações nos termos do Art. 101 da CF/88.`,
          foto: aposentado.foto
        };

        next.bancoJuristas!.unshift(novoJurista);
      }

      news.push({
        manchete: `🔄 CICLO CONSTITUCIONAL: O jurista e ex-ministro do STF ${aposentado.nome} retorna ao Banco de Juristas aos 50 anos de idade, renovando a lista de candidatos notáveis aptos à indicação!`,
        jornal: 'Supremo Em Pauta',
        tipo: 'boa'
      });
    }
  });

  return { state: next, retiredJustices, news };
}

/**
 * Concede Aposentadoria Voluntária a um Ministro do STF (com idade >= 68 anos)
 */
export function retireJusticeVoluntarily(
  state: GameState,
  justiceId: number
): { success: boolean; message: string; state: GameState } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const justIndex = next.stf.ministros.findIndex(m => m.id === justiceId);

  if (justIndex === -1) {
    return { success: false, message: 'Ministro não encontrado.', state };
  }

  const just = next.stf.ministros[justIndex];
  if (just.idade < 65) {
    return { success: false, message: 'O Ministro ainda não atingiu o tempo mínimo de carreira para aposentadoria voluntária (mínimo 65 anos).', state };
  }

  const aposentado: STFJustice = {
    ...just,
    aposentado: true,
    dataAposentadoria: {
      mes: next.mes,
      ano: next.ano,
      motivo: 'voluntaria'
    }
  };

  if (!next.stf.ministrosAposentados) next.stf.ministrosAposentados = [];
  next.stf.ministrosAposentados.unshift(aposentado);
  next.stf.ministros.splice(justIndex, 1);
  next.stf.vagasAbertas = (next.stf.vagasAbertas || 0) + 1;

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `🏛️ APOSENTADORIA VOLUNTÁRIA NO STF: Ministro ${just.nome} formaliza pedido de aposentadoria após anos de dedicação à Corte. Abre-se vaga para indicação presidencial nos termos do Art. 101 da CF/88.`,
    jornal: 'Supremo Em Pauta',
    tipo: 'neutra'
  });

  return {
    success: true,
    message: `Aposentadoria voluntária do Ministro ${just.nome} homologada com sucesso. Uma nova vaga está aberta no Supremo Tribunal Federal para indicação presidencial!`,
    state: next
  };
}

/**
 * Inicia o Processo de Indicação ao STF (Art. 101 da CRFB/88)
 */
export function startSTFNomination(
  state: GameState,
  jurist: Jurist
): { success: boolean; message: string; state: GameState } {
  // Verificação de requisitos constitucionais (Art. 101 da CF/88):
  // "cidadãos com mais de trinta e cinco e menos de setenta anos de idade, de notável saber jurídico e reputação ilibada"
  if (jurist.idade < 35) {
    return {
      success: false,
      message: `Inconstitucionalidade: O Art. 101 da CRFB/88 veda a indicação de cidadãos com menos de 35 anos (${jurist.nome} possui ${jurist.idade} anos).`,
      state
    };
  }

  if (jurist.idade >= 70) {
    return {
      success: false,
      message: `Inconstitucionalidade: O Art. 101 da CRFB/88 exige idade inferior a 70 anos para a indicação ao Supremo Tribunal Federal (${jurist.nome} possui ${jurist.idade} anos).`,
      state
    };
  }

  const vagas = state.stf.vagasAbertas || (11 - state.stf.ministros.length);
  if (vagas <= 0) {
    return {
      success: false,
      message: 'Não há vagas abertas no Supremo Tribunal Federal no momento. Todas as 11 cadeiras constitucionais estão preenchidas.',
      state
    };
  }

  const consumed = consumePresidentialAction(state, `Mensagem Presidencial de Indicação ao STF: ${jurist.nome}`);
  if (!consumed.success) {
    return { success: false, message: consumed.message, state };
  }

  const next = consumed.state;
  const perguntas = generateSabatinaQuestionsForJurist(jurist);

  const nomination: STFNominationProcess = {
    id: `nom_${Date.now()}`,
    jurista: jurist,
    etapaAtual: 'sabatina_ccj',
    perguntasSabatina: perguntas,
    perguntasRespondidasCount: 0,
    scoreCCJ: 50 + Math.round((jurist.competencia + jurist.reputacao) / 10),
    articulacao: {
      emendasBi: 0,
      reuniaoLideres: false,
      pronunciamentoPublico: false,
      custoAcoes: 0
    }
  };

  next.stf.processoIndicacao = nomination;

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `📜 INDICAÇÃO AO STF: Presidente da República envia ao Senado Federal a indicação de ${jurist.nome} (${jurist.cargoAtual}) para a vaga de Ministro da Suprema Corte. Inicia-se o rito na CCJ!`,
    jornal: 'Agência Senado',
    tipo: 'boa'
  });

  return {
    success: true,
    message: `Indicação de ${jurist.nome} formalizada perante o Senado Federal nos termos do Art. 101 da CRFB/88! O processo segue para a Sabatina na Comissão de Constituição e Justiça (CCJ).`,
    state: next
  };
}

/**
 * Responde a uma pergunta da Sabatina da CCJ
 */
export function answerSabatinaQuestion(
  state: GameState,
  perguntaId: string,
  opcaoId: string
): { state: GameState; finalizada: boolean; relato: string } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const proc = next.stf.processoIndicacao;

  if (!proc) {
    return { state, finalizada: false, relato: 'Nenhum processo de indicação ativo.' };
  }

  const pergunta = proc.perguntasSabatina.find(p => p.id === perguntaId);
  if (!pergunta) {
    return { state: next, finalizada: false, relato: 'Pergunta não encontrada.' };
  }

  const opcao = pergunta.opcoesResposta.find(o => o.id === opcaoId);
  if (!opcao) {
    return { state: next, finalizada: false, relato: 'Opção não encontrada.' };
  }

  pergunta.respostaEscolhidaId = opcaoId;
  proc.perguntasRespondidasCount = proc.perguntasSabatina.filter(p => !!p.respostaEscolhidaId).length;

  // Atualiza score da CCJ
  proc.scoreCCJ = Math.max(10, Math.min(100, proc.scoreCCJ + opcao.impactoCCJ));

  if (opcao.impactoHarmoniaSTF) {
    next.stf.climaHarmonia = Math.max(0, Math.min(100, next.stf.climaHarmonia + opcao.impactoHarmoniaSTF));
  }

  const todasRespondidas = proc.perguntasRespondidasCount >= proc.perguntasSabatina.length;

  return {
    state: next,
    finalizada: todasRespondidas,
    relato: opcao.descricao
  };
}

/**
 * Conclui a Votação da CCJ (27 Senadores)
 */
export function concludeSabatinaCCJ(state: GameState): {
  state: GameState;
  aprovado: boolean;
  votosSim: number;
  votosNao: number;
  relato: string;
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const proc = next.stf.processoIndicacao;

  if (!proc) {
    return { state, aprovado: false, votosSim: 0, votosNao: 0, relato: 'Nenhum processo ativo.' };
  }

  // CCJ é composta por 27 senadores.
  // Cálculo de votos favoráveis na comissão com base no score da sabatina e relação política
  const baseFraction = next.congresso.senadoresBase / 81;
  const scoreCCJNormalized = proc.scoreCCJ / 100;
  const chanceApoio = (baseFraction * 0.4) + (scoreCCJNormalized * 0.5) + (next.congresso.relacaoPresidenteSenado / 100 * 0.1);

  let votosSim = 0;
  for (let i = 0; i < 27; i++) {
    if (Math.random() < Math.max(0.2, Math.min(0.95, chanceApoio + (Math.random() * 0.1 - 0.05)))) {
      votosSim++;
    }
  }

  // Garante um piso realista se o score foi alto
  if (proc.scoreCCJ >= 75) {
    votosSim = Math.max(votosSim, 18);
  } else if (proc.scoreCCJ <= 35) {
    votosSim = Math.min(votosSim, 12);
  }

  const votosNao = 27 - votosSim;
  const aprovado = votosSim >= 14; // Maioria simples da CCJ (14 de 27)

  proc.resultadoCCJ = {
    votosSim,
    votosNao,
    aprovado,
    relato: aprovado
      ? `Parecer FAVORÁVEL aprovado na CCJ por ${votosSim} votos a ${votosNao}. O Relatório segue com urgência para apreciação do Plenário do Senado Federal!`
      : `Parecer REJEITADO na CCJ por ${votosNao} votos a ${votosSim}. A indicação segue para o Plenário com parecer desfavorável.`
  };

  proc.etapaAtual = 'articulacao_plenario';

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `⚖️ CCJ DO SENADO: ${proc.jurista.nome} tem parecer ${aprovado ? 'APROVADO' : 'DESFAVORÁVEL'} na Comissão por ${votosSim} a ${votosNao}. Decisão final será tomada pelo Plenário (maioria absoluta de 41 votos)!`,
    jornal: 'TV Senado',
    tipo: aprovado ? 'boa' : 'ruim'
  });

  return { state: next, aprovado, votosSim, votosNao, relato: proc.resultadoCCJ.relato };
}

/**
 * Votação Secreta no Plenário do Senado Federal (Art. 101, parágrafo único e Art. 52, III, 'a' da CRFB/88)
 * Exige MAIORIA ABSOLUTA do Senado Federal (mínimo de 41 votos favoráveis entre os 81 senadores).
 */
export function executeSenadoPlenaryVote(
  state: GameState,
  articulacao: { emendasBi: number; reuniaoLideres: boolean; pronunciamentoPublico: boolean }
): {
  state: GameState;
  aprovado: boolean;
  votosSim: number;
  votosNao: number;
  votosAbsten: number;
  relato: string;
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const proc = next.stf.processoIndicacao;

  if (!proc) {
    return { state, aprovado: false, votosSim: 0, votosNao: 0, votosAbsten: 0, relato: 'Nenhum processo de indicação ativo.' };
  }

  // Aplica custos de articulação
  if (articulacao.emendasBi > 0) {
    next.economia.orcamentoLivre = Math.max(0, next.economia.orcamentoLivre - articulacao.emendasBi);
    next.congresso.emendasPagasAno += articulacao.emendasBi;
  }

  proc.articulacao = {
    ...articulacao,
    custoAcoes: (articulacao.reuniaoLideres ? 1 : 0) + (articulacao.pronunciamentoPublico ? 1 : 0)
  };

  // Base de 81 senadores da República
  const senadoresBaseCount = next.congresso.senadoresBase || 40;
  const senadoresOposicaoCount = 81 - senadoresBaseCount;

  // Fatores de convencimento
  let bonusArticulacao = 0;
  if (articulacao.emendasBi > 0) {
    bonusArticulacao += Math.min(12, Math.round(articulacao.emendasBi * 2.5)); // Emendas atraem votos do Centrão
  }
  if (articulacao.reuniaoLideres) {
    bonusArticulacao += 6;
  }
  if (articulacao.pronunciamentoPublico) {
    bonusArticulacao += next.popularidade.geral >= 50 ? 5 : -2; // Se popular, ajuda; se impopular, irrita
  }

  const bonusCCJ = proc.resultadoCCJ?.aprovado ? 8 : -10;
  const reputacaoBonus = Math.round((proc.jurista.reputacao + proc.jurista.competencia - 160) * 0.2);
  const relacaoSenadoBonus = Math.round((next.congresso.relacaoPresidenteSenado - 50) * 0.15);

  let votosSim = 0;
  let votosNao = 0;
  let votosAbsten = 0;

  // Simulação dos 81 senadores
  for (let i = 0; i < 81; i++) {
    const isBase = i < senadoresBaseCount;
    let baseChance = isBase ? 0.82 : 0.25;

    // Modificadores
    let chanceFinal = baseChance + (bonusArticulacao / 100) + (bonusCCJ / 100) + (reputacaoBonus / 100) + (relacaoSenadoBonus / 100);
    chanceFinal = Math.max(0.05, Math.min(0.95, chanceFinal));

    const roll = Math.random();
    if (roll < chanceFinal) {
      votosSim++;
    } else if (roll < chanceFinal + 0.05) {
      votosAbsten++;
    } else {
      votosNao++;
    }
  }

  // Exigência constitucional: MAIORIA ABSOLUTA (Art. 101, parágrafo único: mínimo 41 votos)
  const aprovado = votosSim >= 41;

  proc.resultadoPlenario = {
    votosSim,
    votosNao,
    votosAbsten,
    aprovado,
    relato: aprovado
      ? `APROVADO PELO SENADO FEDERAL! Por ${votosSim} votos favoráveis (superando o quórum de 41 votos exigido pelo Art. 101 da CF/88), ${proc.jurista.nome} é aprovado como novo Ministro do STF!`
      : `REJEITADO PELO SENADO FEDERAL! Com apenas ${votosSim} votos favoráveis, a indicação de ${proc.jurista.nome} não alcançou a maioria absoluta de 41 votos exigida pelo Art. 101 da Constituição.`
  };

  proc.etapaAtual = aprovado ? 'concluido' : 'rejeitado';

  if (!next.noticiasRecentes) next.noticiasRecentes = [];

  if (aprovado) {
    // 1. Criar novo Ministro no Pleno do STF
    const novoMinistro: STFJustice = {
      id: Date.now(),
      nome: proc.jurista.nome,
      indicadoPor: `${next.presidente.nome} ${next.presidente.sobrenome}`,
      idade: proc.jurista.idade,
      perfil: proc.jurista.perfil as any,
      alinhamento: Math.min(100, Math.max(50, proc.jurista.alinhamentoGoverno + 15)), // Lealdade inicial elevada pela nomeação
      foto: proc.jurista.foto,
      cargoAnterior: proc.jurista.cargoAtual,
      traits: proc.jurista.traits,
      biografia: proc.jurista.biografia,
      audienciasRealizadas: 0
    };

    next.stf.ministros.push(novoMinistro);
    next.stf.vagasAbertas = Math.max(0, (next.stf.vagasAbertas || 1) - 1);
    next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 10);
    next.congresso.governabilidade = Math.min(100, next.congresso.governabilidade + 5);

    next.noticiasRecentes.unshift({
      manchete: `🏛️ POSSE HISTÓRICA NO STF: Senado aprova ${proc.jurista.nome} por ${votosSim} a ${votosNao}! Presidente assina o Decreto de Nomeação e o novo Ministro assume a cadeira na Suprema Corte!`,
      jornal: 'Diário Oficial da União',
      tipo: 'boa'
    });
  } else {
    // Rejeição
    next.congresso.governabilidade = Math.max(5, next.congresso.governabilidade - 8);
    next.popularidade.geral = Math.max(5, next.popularidade.geral - 3);

    next.noticiasRecentes.unshift({
      manchete: `❌ DERROTA NO SENADO: Plenário rejeita a indicação de ${proc.jurista.nome} ao STF por ${votosSim} votos a favor (eram necessários 41). Palácio do Planalto sofre duro revés institucional!`,
      jornal: 'Folha de S.Paulo',
      tipo: 'ruim'
    });
  }

  return {
    state: next,
    aprovado,
    votosSim,
    votosNao,
    votosAbsten,
    relato: proc.resultadoPlenario.relato
  };
}
