import { 
  GameState, 
  Governor, 
  JogadorGovernador, 
  ObraFederal, 
  Prefeito, 
  PrefeitoTermometroInfo, 
  RegionId, 
  TermometroMacrorregiaoResult 
} from '../types';
import { getPrefeitosPorMacrorregiao } from '../data/prefeitosData';
import { bindEntityToOffice } from './entityResolver';
import { BRAZIL_GOVERNORS } from '../data/governors';
import { TITLE_IDS } from '../types/office';

/**
 * ============================================================================
 * DIRETRIZES & PARÂMETROS DE GOVERNANÇA ESTADUAL
 * ============================================================================
 */

// Limiar numérico para considerar relação hostil/inimizade com o Prefeito
export const LIMIAR_INIMIZADE_PREFEITO = 40;

// Limiar para considerar relação aliada/amigável com o Prefeito
export const LIMIAR_ALIANCA_PREFEITO = 60;

// Percentual de prefeitos hostis necessário para deflagrar Crise Política (> 50%)
export const PERCENTUAL_CRISE_PREFEITOS = 0.50;

// Duração limite da crise em meses/turnos antes da cassação do mandato
export const DURACAO_CRISE_POLITICA_MESES = 4;

// Catálogo canônico de Grandes Obras Federais liberadas pelo Planalto
export const OBRAS_FEDERAIS_CATALOGO: Omit<ObraFederal, 'id' | 'mesInicio' | 'progressoMeses' | 'concluida'>[] = [
  {
    nome: 'Duplicação de Rodovia Troncal Federal (BR)',
    tipo: 'rodovia',
    descricao: 'Obra federal prioritária de infraestrutura logística reduzindo fretes e acidentes em corredores de exportação.',
    valorMi: 450,
    duracaoMeses: 8,
    bonusAprovacao: 6
  },
  {
    nome: 'Complexo Ferroviário de Escoamento Multimodal',
    tipo: 'ferrovia',
    descricao: 'Conexão direta de polos industriais e agrícolas com a malha ferroviária e portos marítimos da região.',
    valorMi: 720,
    duracaoMeses: 12,
    bonusAprovacao: 9
  },
  {
    nome: 'Hospital Regional Metropolitano de Alta Complexidade',
    tipo: 'hospital_regional',
    descricao: 'Unidade federal terciária especializada em oncologia, cardiologia e trauma com 350 leitos de UTI pelo SUS.',
    valorMi: 280,
    duracaoMeses: 6,
    bonusAprovacao: 8
  },
  {
    nome: 'Macrodrenagem e Universalização do Saneamento Básico',
    tipo: 'saneamento',
    descricao: 'Parceria da União com o governo estadual para saneamento integrado e tratamento de efluentes em bacias críticas.',
    valorMi: 340,
    duracaoMeses: 7,
    bonusAprovacao: 7
  },
  {
    nome: 'Hub Federal de Transição Energética e Parques Renováveis',
    tipo: 'energia',
    descricao: 'Investimento federal estratégico em parques solares/eólicos e modernização da rede elétrica de transmissão.',
    valorMi: 500,
    duracaoMeses: 9,
    bonusAprovacao: 8
  },
  {
    nome: 'Ampliação e Modernização de Terminal Portuário Regional',
    tipo: 'porto',
    descricao: 'Dragagem profunda e novos berços de atracação para expansão do comércio exterior e alfandegamento.',
    valorMi: 390,
    duracaoMeses: 8,
    bonusAprovacao: 7
  }
];

const REGION_LABELS: Record<RegionId, string> = {
  sudeste: 'Sudeste',
  sul: 'Sul',
  nordeste: 'Nordeste',
  norte: 'Norte',
  centro_oeste: 'Centro-Oeste'
};

/**
 * Retorna o Governador atual (seja o jogador ou o governador da UF alvo)
 */
export function getGovernadorAtivo(state: GameState): JogadorGovernador | Governor | undefined {
  if (state.cargoJogavel === 'GOVERNADOR' && state.jogadorGovernador) {
    return state.jogadorGovernador;
  }
  const ufAlvo = state.jogadorGovernador?.uf || state.localidadeId || 'SP';
  return state.governadores?.find(g => g.uf === ufAlvo) || state.governadores?.[0];
}

/**
 * Garante a correta inicialização do estado do Jogador Governador
 */
export function ensureGovernadorState(state: GameState): GameState {
  if (state.cargoJogavel !== 'GOVERNADOR') {
    return state;
  }

  let next = bindEntityToOffice(state);
  const ufAlvo = next.jogadorGovernador?.uf || next.localidadeId || 'SP';
  const govPreset = next.governadores?.find(g => g.uf === ufAlvo) || BRAZIL_GOVERNORS.find(bg => bg.uf === ufAlvo) || BRAZIL_GOVERNORS[0];

  if (!next.jogadorGovernador) {
    const regiao = govPreset.regiao || 'sudeste';
    next.jogadorGovernador = {
      id: govPreset.id,
      characterId: govPreset.characterId || 6001,
      titleId: govPreset.titleId || TITLE_IDS.TITLE_GOVERNOR,
      nome: govPreset.nome || 'Governador Eleito',
      sobrenome: '',
      partido: govPreset.partido || 'Republicanos',
      foto: govPreset.foto || '/photos/tarcisio_freitas.jpg',
      uf: govPreset.uf || ufAlvo,
      estado: govPreset.estado || 'São Paulo',
      regiao,
      aprovacaoLocal: govPreset.aprovacaoLocal || 60,
      relacaoPresidente: govPreset.afinidadeGoverno || 50,
      caixaEstadualMi: 450,
      reputacaoEstadual: 65,
      emCrisePolitica: false,
      mesesRestantesCrise: undefined,
      historicoRepassesFederaisMi: 0,
      obrasFederaisAtivas: []
    };
  } else {
    // Garante que o jogador ocupa estritamente o cargo canônico do Estado selecionado
    next.jogadorGovernador.id = govPreset.id;
    next.jogadorGovernador.characterId = govPreset.characterId;
    next.jogadorGovernador.titleId = TITLE_IDS.TITLE_GOVERNOR;
    next.jogadorGovernador.uf = govPreset.uf;
    next.jogadorGovernador.estado = govPreset.estado;
    next.jogadorGovernador.regiao = govPreset.regiao;

    // Sanitização de campos essenciais
    if (next.jogadorGovernador.relacaoPresidente === undefined || isNaN(next.jogadorGovernador.relacaoPresidente)) {
      next.jogadorGovernador.relacaoPresidente = 50;
    }
    if (next.jogadorGovernador.caixaEstadualMi === undefined || isNaN(next.jogadorGovernador.caixaEstadualMi)) {
      next.jogadorGovernador.caixaEstadualMi = 450;
    }
    if (!Array.isArray(next.jogadorGovernador.obrasFederaisAtivas)) {
      next.jogadorGovernador.obrasFederaisAtivas = [];
    }
  }

  // Sincroniza a entidade no array de 27 governadores (garantindo que não existe governador fantasma ou duplicado)
  if (Array.isArray(next.governadores)) {
    const govIdx = next.governadores.findIndex(g => g.uf === next.jogadorGovernador!.uf || g.id === next.jogadorGovernador!.id);
    if (govIdx !== -1) {
      next.governadores[govIdx] = {
        ...next.governadores[govIdx],
        id: next.jogadorGovernador.id,
        characterId: next.jogadorGovernador.characterId,
        titleId: TITLE_IDS.TITLE_GOVERNOR,
        nome: next.jogadorGovernador.nome,
        partido: next.jogadorGovernador.partido,
        foto: next.jogadorGovernador.foto,
        aprovacaoLocal: next.jogadorGovernador.aprovacaoLocal,
        relacaoPresidente: next.jogadorGovernador.relacaoPresidente,
        afinidadeGoverno: next.jogadorGovernador.relacaoPresidente,
        emCrisePolitica: next.jogadorGovernador.emCrisePolitica
      };
    }
  }

  // Inicializa prefeitos da macrorregião no state caso necessário
  const regiao = next.jogadorGovernador.regiao;
  if (!next.prefeitos || Object.keys(next.prefeitos).length === 0) {
    const prefeitosList = getPrefeitosPorMacrorregiao(regiao);
    next.prefeitos = {};
    prefeitosList.forEach(p => {
      next.prefeitos![p.id] = { ...p };
    });
  }

  return next;
}

/**
 * ============================================================================
 * 1. TERMÔMETRO DA MACRORREGIÃO (RELAÇÃO COM PREFEITOS)
 * ============================================================================
 * Valida se mais de 50% dos prefeitos da macrorregião possuem relação negativa
 * (abaixo de LIMIAR_INIMIZADE_PREFEITO) com o Governador.
 */
export function calcularTermometroPrefeitos(
  state: GameState,
  macrorregiaoOverride?: RegionId
): TermometroMacrorregiaoResult {
  const gov = getGovernadorAtivo(state);
  const regiao: RegionId = macrorregiaoOverride || (gov as JogadorGovernador)?.regiao || (gov as Governor)?.regiao || 'sudeste';

  // Obter pool de prefeitos para a macrorregião
  let prefeitosPool: Prefeito[] = [];
  if (state.prefeitos && Object.keys(state.prefeitos).length > 0) {
    prefeitosPool = Object.values(state.prefeitos).filter(p => p.macrorregiaoId === regiao);
  }
  if (prefeitosPool.length === 0) {
    prefeitosPool = getPrefeitosPorMacrorregiao(regiao);
  }

  if (prefeitosPool.length === 0) {
    return {
      macrorregiaoId: regiao,
      macrorregiaoNome: REGION_LABELS[regiao] || 'Regional',
      totalPrefeitos: 0,
      prefeitosInimigos: 0,
      prefeitosAliados: 0,
      prefeitosNeutros: 0,
      percentualInimigos: 0,
      maioriaOdeia: false,
      mediaRelacao: 50,
      climaGeral: 'estavel',
      prefeitosDetalhados: []
    };
  }

  const prefeitosDetalhados: PrefeitoTermometroInfo[] = prefeitosPool.map(p => {
    // Avalia relação atual: se já tiver relacaoComJogador definida usa, senão deduz da sintonia partidária
    let relacao = p.relacaoComJogador;
    if (relacao === undefined || isNaN(relacao)) {
      const mesmoPartido = gov?.partido && p.partido && gov.partido.toUpperCase() === p.partido.toUpperCase();
      const baseGov = gov?.aprovacaoLocal || 50;
      relacao = mesmoPartido ? Math.min(100, baseGov + 15) : Math.max(20, baseGov - 10);
    }

    // Normalização no intervalo [0, 100]
    relacao = Math.max(0, Math.min(100, Math.round(relacao)));

    let status: 'inimigo' | 'neutro' | 'aliado' = 'neutro';
    let motivoRelacao = 'Relação administrativa formal e regular.';

    if (relacao < LIMIAR_INIMIZADE_PREFEITO) {
      status = 'inimigo';
      motivoRelacao = 'Queixas sobre repasses de ICMS/saúde e rompimento com a base governista estadual.';
    } else if (relacao >= LIMIAR_ALIANCA_PREFEITO) {
      status = 'aliado';
      motivoRelacao = 'Parceria municipal consolidada, convênios estaduais e alinhamento político leal.';
    }

    return {
      id: p.id,
      characterId: p.characterId,
      nome: p.nome,
      municipioNome: p.municipioNome || 'Município',
      uf: p.uf,
      partido: p.partido,
      foto: p.foto,
      dna: p.dna,
      relacao,
      status,
      motivoRelacao
    };
  });

  const totalPrefeitos = prefeitosDetalhados.length;
  const prefeitosInimigos = prefeitosDetalhados.filter(p => p.status === 'inimigo').length;
  const prefeitosAliados = prefeitosDetalhados.filter(p => p.status === 'aliado').length;
  const prefeitosNeutros = prefeitosDetalhados.filter(p => p.status === 'neutro').length;

  const percentualInimigos = totalPrefeitos > 0 ? prefeitosInimigos / totalPrefeitos : 0;
  const maioriaOdeia = percentualInimigos > PERCENTUAL_CRISE_PREFEITOS;

  const somaRelacao = prefeitosDetalhados.reduce((acc, p) => acc + p.relacao, 0);
  const mediaRelacao = totalPrefeitos > 0 ? Math.round(somaRelacao / totalPrefeitos) : 50;

  let climaGeral: 'hostil' | 'tenso' | 'estavel' | 'favoravel' = 'estavel';
  if (maioriaOdeia) {
    climaGeral = 'hostil';
  } else if (percentualInimigos >= 0.35) {
    climaGeral = 'tenso';
  } else if (mediaRelacao >= 60) {
    climaGeral = 'favoravel';
  }

  return {
    macrorregiaoId: regiao,
    macrorregiaoNome: REGION_LABELS[regiao] || 'Regional',
    totalPrefeitos,
    prefeitosInimigos,
    prefeitosAliados,
    prefeitosNeutros,
    percentualInimigos: Number(percentualInimigos.toFixed(3)),
    maioriaOdeia,
    mediaRelacao,
    climaGeral,
    prefeitosDetalhados
  };
}

/**
 * ============================================================================
 * 2. GATILHO DE QUEDA DE MANDATO (CRISE POLÍTICA)
 * ============================================================================
 * Caso a maioria da macrorregião odeie o governador (> 50% em inimizade),
 * inicia contagem regressiva de turnos/meses. Se o jogador não recuperar a
 * aprovação/relação dentro do prazo, o mandato é encerrado (Game Over).
 */
export function processarCrisePoliticaGovernador(state: GameState): {
  state: GameState;
  eventoCrise?: string;
  mandatoEncerrado: boolean;
  contagemRegressiva?: number;
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const termometro = calcularTermometroPrefeitos(next);
  let eventoCrise: string | undefined;
  let mandatoEncerrado = false;

  // Atualiza referências no jogador ou no governador titular
  const gov = next.jogadorGovernador || next.governadores?.find(g => g.uf === (next.localidadeId || 'SP'));

  if (!gov) {
    return { state: next, mandatoEncerrado: false };
  }

  if (termometro.maioriaOdeia) {
    // A MAIORIA DA MACRORREGIÃO ODEIA O GOVERNADOR (> 50% em inimizade)
    if (!gov.emCrisePolitica) {
      // Deflagração inicial da Crise Política
      gov.emCrisePolitica = true;
      gov.mesesRestantesCrise = DURACAO_CRISE_POLITICA_MESES;
      eventoCrise = `⚡ URGENTE: CRISE POLÍTICA ESTADUAL! ${Math.round(termometro.percentualInimigos * 100)}% dos prefeitos da macrorregião romperam com o Governador. Ultimato de ${DURACAO_CRISE_POLITICA_MESES} meses para recompor a base ou o mandato será cassado!`;

      if (!next.noticiasRecentes) next.noticiasRecentes = [];
      next.noticiasRecentes.unshift({
        manchete: `🔥 REVOLTA MUNICIPALISTA: ${termometro.prefeitosInimigos} de ${termometro.totalPrefeitos} prefeitos da macrorregião declaram ruptura com o Palácio Estadual e exigem destituição!`,
        jornal: 'Diário Oficial dos Municípios',
        tipo: 'ruim'
      });
    } else {
      // Já está em crise: decrementa a contagem regressiva
      const mesesAtuais = gov.mesesRestantesCrise ?? DURACAO_CRISE_POLITICA_MESES;
      const mesesRestantes = mesesAtuais - 1;
      gov.mesesRestantesCrise = mesesRestantes;

      if (mesesRestantes <= 0) {
        // PRAZO ESGOTADO: QUEDA DE MANDATO (GAME OVER)
        mandatoEncerrado = true;
        next.statusJogo = 'impeachment';

        next.resultadoFinal = {
          pontuacao: Math.max(100, Math.round((gov.aprovacaoLocal || 30) * 8)),
          tituloConquistado: 'Cassação de Mandato por Isolamento Federativo',
          motivoFim: `O Governador perdeu a governabilidade estadual após ${termometro.prefeitosInimigos} dos ${termometro.totalPrefeitos} prefeitos da macrorregião formalizarem denúncia e articular sua destituição definitiva na Assembleia Legislativa.`,
          destaques: [
            `Isolamento político na macrorregião ${termometro.macrorregiaoNome}`,
            `${Math.round(termometro.percentualInimigos * 100)}% dos municípios em rebelião declarada`,
            'Mandato interrompido precocemente por ruptura municipalista'
          ]
        };

        eventoCrise = `🚨 FIM DE MANDATO: A Assembleia Legislativa acolheu o pedido conjunto dos prefeitos e votou pela perda sumária do mandato de Governador!`;

        if (!next.noticiasRecentes) next.noticiasRecentes = [];
        next.noticiasRecentes.unshift({
          manchete: `🏛️ CASSAÇÃO EXTRAORDINÁRIA: Governador perde o cargo após cerco implacável de mais da metade dos prefeitos do estado!`,
          jornal: 'Folha Federativa',
          tipo: 'ruim'
        });
      } else {
        // Alerta da contagem regressiva
        eventoCrise = `⚠️ CONTAGEM REGRESSIVA: Restam apenas ${mesesRestantes} mês(es) para desarmar a revolta dos prefeitos antes da cassação do mandato!`;

        if (!next.noticiasRecentes) next.noticiasRecentes = [];
        next.noticiasRecentes.unshift({
          manchete: `⚖️ PROCESSO DE CASSAÇÃO EM ANDAMENTO: Prefeitos mantêm protesto e dão mais ${mesesRestantes} mês(es) de prazo antes da votação na Assembleia.`,
          jornal: 'Gazeta da Capital',
          tipo: 'ruim'
        });
      }
    }
  } else {
    // Menos de 50% de prefeitos em inimizade
    if (gov.emCrisePolitica) {
      // A crise foi superada com sucesso!
      gov.emCrisePolitica = false;
      gov.mesesRestantesCrise = undefined;
      eventoCrise = `🕊️ TRÉGUA FEDERATIVA: O Governador recompôs sua articulação regional. A proporção de prefeitos hostis caiu para ${Math.round(termometro.percentualInimigos * 100)}% e o processo de cassação foi arquivado!`;

      if (!next.noticiasRecentes) next.noticiasRecentes = [];
      next.noticiasRecentes.unshift({
        manchete: `🤝 ACORDO POLÍTICO HISTÓRICO: Governador estanca crise municipalista e pacifica relação com os prefeitos da região!`,
        jornal: 'Correio dos Municípios',
        tipo: 'boa'
      });
    }
  }

  return {
    state: next,
    eventoCrise,
    mandatoEncerrado,
    contagemRegressiva: gov.mesesRestantesCrise
  };
}

/**
 * ============================================================================
 * 3. ALINHAMENTO COM O PLANALTO (PRESIDENTE) E LIBERAÇÃO DE OBRAS / VERBAS
 * ============================================================================
 * Propriedade de relacionamento federativo (`relacaoPresidente`).
 * Quanto maior o índice de amizade com o Presidente, maior o bônus de
 * liberação de verbas e grandes obras federais para o estado a cada ciclo.
 */

/**
 * Calcula o repasse financeiro mensal da União para o Estado
 * com bônus proporcional à amizade com o Presidente da República.
 */
export function calcularRepasseFederalCiclo(
  relacaoPresidente: number,
  pibEstadualBi = 400
): {
  valorBaseMi: number;
  bonusAlinhamentoMi: number;
  repasseTotalMi: number;
  multiplicador: number;
  statusPolitico: string;
} {
  const relacao = Math.max(0, Math.min(100, relacaoPresidente));

  // Repasse base constitucional (FPE e vinculações obrigatórias)
  const valorBaseMi = Math.round(pibEstadualBi * 0.25); // Ex: R$ 100 Mi base

  let multiplicador = 1.0;
  let statusPolitico = 'Relação Institucional Regular';

  if (relacao < 30) {
    // Contingenciamento político da União por desavença
    multiplicador = 0.55;
    statusPolitico = '🔴 Retaliação Política do Planalto (Contingenciamento de Verbas)';
  } else if (relacao < 50) {
    multiplicador = 0.85;
    statusPolitico = '🟡 Alinhamento Frio (Liberação estrita apenas do piso constitucional)';
  } else if (relacao < 75) {
    multiplicador = 1.25;
    statusPolitico = '🟢 Bom Alinhamento (Liberação de convênios e emendas de ministérios)';
  } else {
    // Aliança estratégica estreita com o Presidente
    multiplicador = 1.75;
    statusPolitico = '⭐ Pacto Federativo Pleno (Bônus máximo de créditos suplementares federais)';
  }

  const repasseTotalMi = Math.round(valorBaseMi * multiplicador);
  const bonusAlinhamentoMi = repasseTotalMi - valorBaseMi;

  return {
    valorBaseMi,
    bonusAlinhamentoMi,
    repasseTotalMi,
    multiplicador,
    statusPolitico
  };
}

/**
 * Avalia se o estado é elegível para ser contemplado com uma Grande Obra Federal
 * pelo Planalto no ciclo corrente com base na relação com o Presidente.
 */
export function avaliarLiberacaoObraFederal(
  state: GameState,
  relacaoPresidente: number
): {
  liberada: boolean;
  obra?: ObraFederal;
  motivo: string;
} {
  const relacao = Math.max(0, Math.min(100, relacaoPresidente));
  const gov = getGovernadorAtivo(state) as JogadorGovernador;
  const obrasAtivas = gov?.obrasFederaisAtivas || [];

  // Se a relação for fria ou hostil, o Planalto bloqueia novas obras federais
  if (relacao < 45) {
    return {
      liberada: false,
      motivo: `O Presidente bloqueou novos projetos federais para o estado devido ao distanciamento político (Relação atual: ${relacao}/100).`
    };
  }

  // Limite de 2 grandes obras federais simultâneas em execução
  if (obrasAtivas.filter(o => !o.concluida).length >= 2) {
    return {
      liberada: false,
      motivo: 'O estado já possui o limite máximo de grandes obras federais simultâneas em execução pelo Planalto.'
    };
  }

  // Probabilidade proporcional à amizade com o Presidente
  // Ex: relação 50 -> 15% de chance mensal; relação 80 -> 45% de chance; relação 100 -> 65% de chance
  const chanceMensal = ((relacao - 40) / 60) * 0.65;
  const roll = Math.random();

  if (roll > chanceMensal) {
    return {
      liberada: false,
      motivo: 'Nenhuma nova obra federal foi anunciada pelo Ministério dos Transportes/Cidades neste ciclo.'
    };
  }

  // Selecionar obra do catálogo que ainda não foi executada no estado
  const nomesEmUso = new Set(obrasAtivas.map(o => o.nome));
  const disponiveis = OBRAS_FEDERAIS_CATALOGO.filter(o => !nomesEmUso.has(o.nome));

  if (disponiveis.length === 0) {
    return {
      liberada: false,
      motivo: 'Todas as grandes obras federais prioritárias do catálogo já foram executadas no estado.'
    };
  }

  const modeloEscolhido = disponiveis[Math.floor(Math.random() * disponiveis.length)];
  const novaObra: ObraFederal = {
    id: `obra_fed_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    nome: modeloEscolhido.nome,
    tipo: modeloEscolhido.tipo,
    descricao: modeloEscolhido.descricao,
    valorMi: modeloEscolhido.valorMi,
    mesInicio: state.mes,
    duracaoMeses: modeloEscolhido.duracaoMeses,
    progressoMeses: 0,
    bonusAprovacao: modeloEscolhido.bonusAprovacao,
    concluida: false
  };

  return {
    liberada: true,
    obra: novaObra,
    motivo: `Em virtude da forte amizade federativa (${relacao}/100), o Presidente da República liberou a execução da obra: ${novaObra.nome} (Investimento federal: R$ ${novaObra.valorMi} Mi)!`
  };
}

/**
 * Processamento unificado de Governança Estadual a cada virada de mês (ciclo):
 * 1. Processa o Termômetro dos Prefeitos e o Gatilho de Crise/Queda de Mandato
 * 2. Calcula e credita repasses federais com bônus de alinhamento com o Planalto
 * 3. Atualiza o progresso das obras federais ativas e avalia novas liberações
 */
export function processarCicloGovernancaEstadual(state: GameState): GameState {
  let next = ensureGovernadorState(state);

  // 1. Termômetro & Crise Política com os Prefeitos
  const criseResult = processarCrisePoliticaGovernador(next);
  next = criseResult.state;

  if (criseResult.mandatoEncerrado) {
    // Mandato encerrado por cassação/queda
    return next;
  }

  // 2. Alinhamento com o Planalto: Repasses Financeiros
  const gov = next.jogadorGovernador;
  if (gov) {
    const relacaoPres = gov.relacaoPresidente ?? 50;
    const repasse = calcularRepasseFederalCiclo(relacaoPres);

    // Credita no caixa estadual
    gov.caixaEstadualMi = (gov.caixaEstadualMi || 450) + repasse.repasseTotalMi;
    gov.historicoRepassesFederaisMi = (gov.historicoRepassesFederaisMi || 0) + repasse.repasseTotalMi;

    // 3. Obras Federais em Andamento
    if (!Array.isArray(gov.obrasFederaisAtivas)) {
      gov.obrasFederaisAtivas = [];
    }

    gov.obrasFederaisAtivas.forEach(obra => {
      if (!obra.concluida) {
        obra.progressoMeses += 1;
        if (obra.progressoMeses >= obra.duracaoMeses) {
          obra.concluida = true;
          // Bônus de aprovação popular pela entrega da grande obra
          gov.aprovacaoLocal = Math.min(100, (gov.aprovacaoLocal || 60) + obra.bonusAprovacao);

          if (!next.noticiasRecentes) next.noticiasRecentes = [];
          next.noticiasRecentes.unshift({
            manchete: `🏗️ INAUGURAÇÃO FEDERAL NO ESTADO: Concluída a obra '${obra.nome}' com investimento da União de R$ ${obra.valorMi} Mi!`,
            jornal: 'Agência Brasil / Palácio do Planalto',
            tipo: 'boa'
          });
        }
      }
    });

    // Avalia liberação de nova obra federal se a relação for positiva
    const resultadoNovaObra = avaliarLiberacaoObraFederal(next, relacaoPres);
    if (resultadoNovaObra.liberada && resultadoNovaObra.obra) {
      gov.obrasFederaisAtivas.push(resultadoNovaObra.obra);

      if (!next.noticiasRecentes) next.noticiasRecentes = [];
      next.noticiasRecentes.unshift({
        manchete: `📢 PLANALTO CONTEMPLA ESTADO: Presidente da República autoriza início da obra '${resultadoNovaObra.obra.nome}' orçada em R$ ${resultadoNovaObra.obra.valorMi} Mi!`,
        jornal: 'Voz da União',
        tipo: 'boa'
      });
    }

    // Sincroniza a entidade correspondente em governadores
    if (Array.isArray(next.governadores)) {
      const idx = next.governadores.findIndex(g => g.uf === gov.uf || g.id === gov.id);
      if (idx !== -1) {
        next.governadores[idx] = {
          ...next.governadores[idx],
          id: gov.id,
          characterId: gov.characterId,
          titleId: TITLE_IDS.TITLE_GOVERNOR,
          nome: gov.nome,
          partido: gov.partido,
          foto: gov.foto,
          aprovacaoLocal: gov.aprovacaoLocal,
          relacaoPresidente: gov.relacaoPresidente,
          afinidadeGoverno: gov.relacaoPresidente,
          emCrisePolitica: gov.emCrisePolitica
        };
      }
    }
  }

  return next;
}

/**
 * Ação Interativa: Audiência do Governador com Prefeito
 * Permite ao jogador despachar com prefeitos para converter hostilidade em apoio
 * e desarmar a crise política antes do esgotamento do prazo.
 */
export function executarArticulacaoPrefeito(
  state: GameState,
  prefeitoId: string,
  tipo: 'convenio_obras' | 'emenda_saude' | 'dialogo_politico'
): { success: boolean; message: string; state: GameState } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const gov = next.jogadorGovernador;

  if (!gov) {
    return { success: false, message: 'Nenhum jogador governador ativo.', state };
  }

  const prefeito = next.prefeitos?.[prefeitoId];
  if (!prefeito) {
    return { success: false, message: 'Prefeito não encontrado na base de dados regional.', state };
  }

  const custos: Record<typeof tipo, number> = {
    convenio_obras: 40,  // R$ 40 Mi do Tesouro Estadual
    emenda_saude: 20,    // R$ 20 Mi do Tesouro Estadual
    dialogo_politico: 0  // Grátis (Gasta capital político)
  };

  const custo = custos[tipo];
  if (gov.caixaEstadualMi < custo) {
    return {
      success: false,
      message: `Caixa estadual insuficiente! A ação exige R$ ${custo} Mi (Saldo: R$ ${gov.caixaEstadualMi} Mi).`,
      state
    };
  }

  gov.caixaEstadualMi -= custo;

  let ganhoRelacao = 10;
  if (tipo === 'convenio_obras') ganhoRelacao = 25;
  if (tipo === 'emenda_saude') ganhoRelacao = 18;

  const relacaoAntiga = prefeito.relacaoComJogador ?? 50;
  const novaRelacao = Math.min(100, relacaoAntiga + ganhoRelacao);
  prefeito.relacaoComJogador = novaRelacao;

  if (novaRelacao >= LIMIAR_ALIANCA_PREFEITO) {
    prefeito.statusRegional = 'aliado';
    prefeito.apoiaJogador = true;
  } else if (novaRelacao >= LIMIAR_INIMIZADE_PREFEITO) {
    prefeito.statusRegional = 'neutro';
  }

  const msg = `Audiência concluída com sucesso! A relação com o Prefeito ${prefeito.nome} (${prefeito.municipioNome}) subiu de ${relacaoAntiga} para ${novaRelacao}/100.`;

  return {
    success: true,
    message: msg,
    state: next
  };
}

/**
 * Ação Interativa: Alinhamento Federativo com o Planalto
 * Permite ao Governador fortalecer os laços com o Presidente da República
 */
export function executarArticulacaoPlanalto(
  state: GameState,
  tipo: 'audiencia_presidencial' | 'apoio_projeto_federal' | 'pacto_fiscal'
): { success: boolean; message: string; state: GameState } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const gov = next.jogadorGovernador;

  if (!gov) {
    return { success: false, message: 'Nenhum jogador governador ativo.', state };
  }

  const relacaoAntiga = gov.relacaoPresidente ?? 50;
  let ganho = 10;
  let descricao = '';

  if (tipo === 'audiencia_presidencial') {
    ganho = 12;
    descricao = 'Audiência bilateral no Palácio do Planalto aproximou as agendas políticas e destravou canais ministeriais.';
  } else if (tipo === 'apoio_projeto_federal') {
    ganho = 20;
    descricao = 'Governador orientou a bancada de deputados federais do estado a votar favoravelmente à pauta econômica do Presidente.';
  } else {
    ganho = 15;
    descricao = 'Pacto de austeridade e cooperação fazendária firmado com a Secretaria do Tesouro Nacional.';
  }

  const novaRelacao = Math.min(100, relacaoAntiga + ganho);
  gov.relacaoPresidente = novaRelacao;

  if (Array.isArray(next.governadores)) {
    const idx = next.governadores.findIndex(g => g.uf === gov.uf || g.id === gov.id);
    if (idx !== -1) {
      next.governadores[idx].relacaoPresidente = novaRelacao;
      next.governadores[idx].afinidadeGoverno = novaRelacao;
    }
  }

  return {
    success: true,
    message: `${descricao} Relação federativa com o Presidente aumentou de ${relacaoAntiga} para ${novaRelacao}/100!`,
    state: next
  };
}
