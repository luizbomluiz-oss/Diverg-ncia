import { GameState, ActionRollDetails } from '../types';

export function rollActions(statusJogo: GameState['statusJogo']): { total: number, detalhes: ActionRollDetails } {
  if (statusJogo === 'impeachment') {
    const d6_1 = Math.floor(Math.random() * 6) + 1;
    const d12 = Math.floor(Math.random() * 12) + 1;
    const total = d6_1 + d12;
    return {
      total,
      detalhes: { tipo: '1d6+1d12', d6_1, d12, total }
    };
  } else {
    const d6_1 = Math.floor(Math.random() * 6) + 1;
    const d6_2 = Math.floor(Math.random() * 6) + 1;
    const total = d6_1 + d6_2;
    return {
      total,
      detalhes: { tipo: '2d6', d6_1, d6_2, total }
    };
  }
}

export function initializeTurnActions(state: GameState): GameState {
  const { total, detalhes } = rollActions(state.statusJogo);
  return {
    ...state,
    acoesMaximasTurno: total,
    acoesRestantes: total,
    d6RoladoEsteTurno: total,
    detalhesRolagemAcoes: detalhes
  };
}

export function consumePresidentialAction(
  prevState: GameState,
  actionName?: string
): { success: boolean; state: GameState; message: string } {
  const maxActions = prevState.acoesMaximasTurno || 6;
  const currentActions = prevState.acoesRestantes !== undefined ? prevState.acoesRestantes : maxActions;

  if (currentActions <= 0) {
    return {
      success: false,
      state: prevState,
      message: `🎲 Limite de Ações Atingido! Você utilizou todas as ${maxActions} ações presidenciais deste turno. Avance o mês para gerar novas ações!`
    };
  }

  const nextState = JSON.parse(JSON.stringify(prevState)) as GameState;
  nextState.acoesMaximasTurno = maxActions;
  nextState.acoesRestantes = Math.max(0, currentActions - 1);

  return {
    success: true,
    state: nextState,
    message: ''
  };
}

