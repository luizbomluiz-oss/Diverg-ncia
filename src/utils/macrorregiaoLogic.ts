import { GameState, Prefeito, RegionId } from '../types';
import { getPrefeitosPorMacrorregiao } from '../data/prefeitosData';

export const CUSTO_PONTOS_PROMOVER = 20;
export const CUSTO_PONTOS_SABOTAR = 25;
export const CUSTO_PONTOS_ARTICULAR = 15;

/**
 * Garante a inicialização da estrutura da Macrorregião no GameState caso não exista
 */
export function ensureMacrorregiaoState(state: GameState): GameState {
  if (state.cargoJogavel !== 'PREFEITO') {
    return state;
  }

  const next = { ...state };
  if (!next.pontosPoder && next.pontosPoder !== 0) {
    next.pontosPoder = 70; // Pontos iniciais
  }

  if (!next.prefeitos || Object.keys(next.prefeitos).length === 0) {
    const regionId: RegionId = next.jogadorPrefeito?.macrorregiaoId || 'sudeste';
    const prefeitosList = getPrefeitosPorMacrorregiao(regionId);
    next.prefeitos = {};
    prefeitosList.forEach(p => {
      // Se não for o próprio jogador, adiciona ao pool da macrorregião
      if (p.id !== next.jogadorPrefeito?.id) {
        next.prefeitos![p.id] = { ...p };
      }
    });
  }

  if (!next.disputaMacrorregiao) {
    const regionId: RegionId = next.jogadorPrefeito?.macrorregiaoId || 'sudeste';
    const regionLabels: Record<RegionId, string> = {
      sudeste: 'Sudeste',
      sul: 'Sul',
      nordeste: 'Nordeste',
      norte: 'Norte',
      centro_oeste: 'Centro-Oeste'
    };

    const totalPrefeitos = Object.keys(next.prefeitos || {}).length + 1;
    const votosNecessarios = Math.floor(totalPrefeitos / 2) + 1;

    next.disputaMacrorregiao = {
      macrorregiaoId: regionId,
      macrorregiaoNome: regionLabels[regionId] || 'Regional',
      votosNecessarios,
      rodada: 1,
      historicoAcoes: []
    };
  }

  return next;
}

/**
 * Ação: Promover Candidatura
 * - Pode promover a si mesmo ou a um prefeito aliado da mesma macrorregião.
 * - Custo: 20 Pontos de Poder
 */
export function executarPromoverPrefeito(
  state: GameState,
  alvoPrefeitoId: string
): { success: boolean; message: string; state: GameState } {
  const currentPoints = state.pontosPoder || 0;
  if (currentPoints < CUSTO_PONTOS_PROMOVER) {
    return {
      success: false,
      message: `Pontos de Poder insuficientes! Você precisa de ${CUSTO_PONTOS_PROMOVER} pontos (Saldo atual: ${currentPoints}).`,
      state
    };
  }

  const next = JSON.parse(JSON.stringify(state)) as GameState;
  next.pontosPoder = currentPoints - CUSTO_PONTOS_PROMOVER;

  const isSelf = alvoPrefeitoId === next.jogadorPrefeito?.id || alvoPrefeitoId === 'jogador_self';

  let alvoNome = next.jogadorPrefeito?.nome || 'Você';
  let descricao = '';

  if (isSelf) {
    // Promover própria candidatura
    if (next.jogadorPrefeito) {
      next.jogadorPrefeito.reputacaoRegional = Math.min(100, (next.jogadorPrefeito.reputacaoRegional || 50) + 14);
      next.jogadorPrefeito.aprovacaoLocal = Math.min(100, (next.jogadorPrefeito.aprovacaoLocal || 50) + 4);
    }

    // Melhora relação com prefeitos neutros da macrorregião
    if (next.prefeitos) {
      Object.values(next.prefeitos).forEach(p => {
        if (p.relacaoComJogador !== undefined) {
          p.relacaoComJogador = Math.min(100, p.relacaoComJogador + 6);
          if (p.relacaoComJogador >= 60 && !p.apoiaJogador) {
            p.apoiaJogador = true;
            p.statusRegional = 'aliado';
          }
        }
      });
    }

    descricao = `Campanha regional impulsionada! Aumentou sua reputação na macrorregião e atraiu apoio dos prefeitos vizinhos.`;
  } else {
    // Promover prefeito aliado
    const alvo = next.prefeitos?.[alvoPrefeitoId];
    if (!alvo) {
      return { success: false, message: 'Prefeito não encontrado no banco de dados regional.', state };
    }

    alvoNome = `${alvo.nome} (${alvo.municipioNome}-${alvo.uf})`;
    alvo.pontosPoder = (alvo.pontosPoder || 40) + 15;
    alvo.reputacaoRegional = Math.min(100, (alvo.reputacaoRegional || 50) + 12);
    alvo.relacaoComJogador = Math.min(100, (alvo.relacaoComJogador || 50) + 20);
    alvo.apoiaJogador = true;
    alvo.statusRegional = 'aliado';

    descricao = `Você investiu recursos políticos na projeção de ${alvo.nome}. Ele agora é seu defensor ferrenho no consórcio regional.`;
  }

  // Registra no histórico de ações
  if (!next.disputaMacrorregiao) {
    next.disputaMacrorregiao = {
      macrorregiaoId: next.jogadorPrefeito?.macrorregiaoId || 'sudeste',
      macrorregiaoNome: next.jogadorPrefeito?.macrorregiaoNome || 'Sudeste',
      votosNecessarios: 4,
      rodada: 1,
      historicoAcoes: []
    };
  }

  next.disputaMacrorregiao.historicoAcoes.unshift({
    id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    mes: next.mes,
    tipo: 'promover',
    alvoId: alvoPrefeitoId,
    alvoNome,
    custoPontos: CUSTO_PONTOS_PROMOVER,
    sucesso: true,
    descricao
  });

  // Atualiza manchetes regionais
  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `📢 ARTICULAÇÃO REGIONAL: ${alvoNome} recebe forte impulso político e ganha destaque no debate dos municípios da Macrorregião ${next.disputaMacrorregiao.macrorregiaoNome}.`,
    jornal: 'Diário dos Municípios & Consórcios',
    tipo: 'boa'
  });

  // Recalcula liderança regional
  const finalState = avaliarLiderancaRegional(next);

  return {
    success: true,
    message: descricao,
    state: finalState
  };
}

/**
 * Ação: Sabotar Prefeito Adversário
 * - Mina o prestígio e reduz os pontos de poder de um adversário regional.
 * - Custo: 25 Pontos de Poder
 */
export function executarSabotarPrefeito(
  state: GameState,
  alvoPrefeitoId: string
): { success: boolean; message: string; state: GameState } {
  const currentPoints = state.pontosPoder || 0;
  if (currentPoints < CUSTO_PONTOS_SABOTAR) {
    return {
      success: false,
      message: `Pontos de Poder insuficientes! Você precisa de ${CUSTO_PONTOS_SABOTAR} pontos (Saldo atual: ${currentPoints}).`,
      state
    };
  }

  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const alvo = next.prefeitos?.[alvoPrefeitoId];
  if (!alvo) {
    return { success: false, message: 'Prefeito alvo não encontrado no registro da Macrorregião.', state };
  }

  next.pontosPoder = currentPoints - CUSTO_PONTOS_SABOTAR;

  // Aplica os danos de reputação e poder
  const perdaPoder = Math.floor(Math.random() * 15) + 15; // 15 a 30 pontos
  alvo.pontosPoder = Math.max(0, (alvo.pontosPoder || 50) - perdaPoder);
  alvo.reputacaoRegional = Math.max(10, (alvo.reputacaoRegional || 60) - 18);
  alvo.aprovacaoLocal = Math.max(15, (alvo.aprovacaoLocal || 50) - 8);
  alvo.relacaoComJogador = Math.max(0, (alvo.relacaoComJogador || 40) - 15);
  alvo.statusRegional = 'adversario';
  alvo.apoiaJogador = false;

  const descricao = `Operação de desarticulação bem-sucedida! O Prefeito ${alvo.nome} (${alvo.municipioNome}) perdeu ${perdaPoder} Pontos de Poder e sofreu forte abalo em sua imagem regional.`;

  // Histórico
  if (!next.disputaMacrorregiao) {
    next.disputaMacrorregiao = {
      macrorregiaoId: next.jogadorPrefeito?.macrorregiaoId || 'sudeste',
      macrorregiaoNome: next.jogadorPrefeito?.macrorregiaoNome || 'Sudeste',
      votosNecessarios: 4,
      rodada: 1,
      historicoAcoes: []
    };
  }

  next.disputaMacrorregiao.historicoAcoes.unshift({
    id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    mes: next.mes,
    tipo: 'sabotar',
    alvoId: alvoPrefeitoId,
    alvoNome: `${alvo.nome} (${alvo.municipioNome})`,
    custoPontos: CUSTO_PONTOS_SABOTAR,
    sucesso: true,
    descricao
  });

  // Notícia
  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `⚠️ ESCÂNDALO REGIONAL: Denúncias de sobrepreço em contratos e falhas administrativas desestabilizam o Prefeito ${alvo.nome} em ${alvo.municipioNome}-${alvo.uf}.`,
    jornal: 'Radar Regional',
    tipo: 'ruim'
  });

  const finalState = avaliarLiderancaRegional(next);

  return {
    success: true,
    message: descricao,
    state: finalState
  };
}

/**
 * Ação: Articular Apoio Político
 * - Conversa e pacto intermunicipal para transformar prefeito neutro em aliado.
 * - Custo: 15 Pontos de Poder
 */
export function executarArticularApoio(
  state: GameState,
  alvoPrefeitoId: string
): { success: boolean; message: string; state: GameState } {
  const currentPoints = state.pontosPoder || 0;
  if (currentPoints < CUSTO_PONTOS_ARTICULAR) {
    return {
      success: false,
      message: `Pontos de Poder insuficientes! Você precisa de ${CUSTO_PONTOS_ARTICULAR} pontos (Saldo atual: ${currentPoints}).`,
      state
    };
  }

  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const alvo = next.prefeitos?.[alvoPrefeitoId];
  if (!alvo) {
    return { success: false, message: 'Prefeito alvo não encontrado.', state };
  }

  next.pontosPoder = currentPoints - CUSTO_PONTOS_ARTICULAR;
  alvo.relacaoComJogador = Math.min(100, (alvo.relacaoComJogador || 45) + 25);

  let descricao = '';
  if (alvo.relacaoComJogador >= 60) {
    alvo.apoiaJogador = true;
    alvo.statusRegional = 'aliado';
    descricao = `Pacto firmado! O Prefeito ${alvo.nome} (${alvo.municipioNome}) agora apoia oficialmente seu nome para Representante da Macrorregião!`;
  } else {
    alvo.statusRegional = 'neutro';
    descricao = `Articulação avançou com ${alvo.nome}. A relação melhorou para ${alvo.relacaoComJogador}%, mas ele ainda aguarda mais garantias políticas para fechar apoio.`;
  }

  if (!next.disputaMacrorregiao) {
    next.disputaMacrorregiao = {
      macrorregiaoId: next.jogadorPrefeito?.macrorregiaoId || 'sudeste',
      macrorregiaoNome: next.jogadorPrefeito?.macrorregiaoNome || 'Sudeste',
      votosNecessarios: 4,
      rodada: 1,
      historicoAcoes: []
    };
  }

  next.disputaMacrorregiao.historicoAcoes.unshift({
    id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    mes: next.mes,
    tipo: 'articular',
    alvoId: alvoPrefeitoId,
    alvoNome: `${alvo.nome} (${alvo.municipioNome})`,
    custoPontos: CUSTO_PONTOS_ARTICULAR,
    sucesso: true,
    descricao
  });

  const finalState = avaliarLiderancaRegional(next);

  return {
    success: true,
    message: descricao,
    state: finalState
  };
}

/**
 * Avalia o placar de apoios e se o jogador ou algum prefeito foi eleito Líder da Macrorregião
 */
export function avaliarLiderancaRegional(state: GameState): GameState {
  if (state.cargoJogavel !== 'PREFEITO' || !state.prefeitos) {
    return state;
  }

  const prefeitos = Object.values(state.prefeitos);
  const totalApoiosJogador = prefeitos.filter(p => p.apoiaJogador).length + 1; // +1 do próprio voto
  const totalPrefeitos = prefeitos.length + 1;
  const quorumMinimo = Math.floor(totalPrefeitos / 2) + 1;

  if (state.disputaMacrorregiao) {
    state.disputaMacrorregiao.votosNecessarios = quorumMinimo;

    if (totalApoiosJogador >= quorumMinimo && !state.jogadorPrefeito?.eleitoLiderRegional) {
      if (state.jogadorPrefeito) {
        state.jogadorPrefeito.eleitoLiderRegional = true;
      }
      state.disputaMacrorregiao.liderEleitoId = state.jogadorPrefeito?.id || 'jogador_self';
      state.disputaMacrorregiao.liderEleitoNome = `${state.jogadorPrefeito?.nome} (Você)`;

      // Bônus político
      state.pontosPoder = (state.pontosPoder || 0) + 50;

      if (!state.noticiasRecentes) state.noticiasRecentes = [];
      state.noticiasRecentes.unshift({
        manchete: `👑 VITÓRIA REGIONAL: O Prefeito ${state.jogadorPrefeito?.nome} conquistou a maioria do colegiado (${totalApoiosJogador}/${totalPrefeitos} votos) e foi eleito REPRESENTANTE OFICIAL DA MACRORREGIÃO ${state.disputaMacrorregiao.macrorregiaoNome.toUpperCase()}!`,
        jornal: 'Confederação Nacional de Municípios (CNM)',
        tipo: 'boa'
      });
    }
  }

  return state;
}

/**
 * Simulação Mensal dos Prefeitos e Pontos de Poder
 * Chamado dentro de `advanceMonthSimulation`
 */
export function processarViradaMesPrefeitos(state: GameState): GameState {
  if (state.cargoJogavel !== 'PREFEITO') {
    return state;
  }

  const next = JSON.parse(JSON.stringify(state)) as GameState;

  // Jogador ganha Pontos de Poder mensalmente com base na aprovação local
  const baseGanho = 12;
  const aprovacao = next.jogadorPrefeito?.aprovacaoLocal || 55;
  const bonusAprovacao = Math.floor(aprovacao / 15);
  const ganhoMensal = baseGanho + bonusAprovacao;

  next.pontosPoder = (next.pontosPoder || 0) + ganhoMensal;

  // Simula prefeitos IA acumulando ou gastando pontos
  if (next.prefeitos) {
    Object.values(next.prefeitos).forEach(p => {
      p.pontosPoder = (p.pontosPoder || 40) + Math.floor(Math.random() * 8) + 6;

      // Evento aleatório leve de flutuação de relação
      if (p.statusRegional === 'adversario' && Math.random() < 0.2) {
        // Prefeito adversário tenta articulação própria
        p.reputacaoRegional = Math.min(100, (p.reputacaoRegional || 50) + 2);
      }
    });
  }

  return avaliarLiderancaRegional(next);
}
