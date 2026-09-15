/**
 * Congress Turnover & Seat Replacement Engine (congressTurnover.ts)
 * Divergência 2.0 / Planalto Simulator
 * 
 * Manages procedural congressional turnover, titulation succession,
 * cassation proceedings, retirements, resignations, and Situation Room feed logs.
 */

import { GameState, Deputado, PoliticoCassado, SocialPost } from '../types';
import { generatePolitician, PARTY_ARCHETYPES_MATRIX } from './politicianGenerator';

export type TurnoverReason = 'cassation' | 'retirement' | 'death' | 'resignation';

export interface CongressTurnoverResult {
  newState: GameState;
  oldPolitician: Deputado;
  newPolitician: Deputado;
  reason: TurnoverReason;
  eventLog: string;
  notificationHeadline: string;
}

/**
 * Retorna o rótulo descritivo do motivo de vacância de mandato
 */
export function getTurnoverReasonLabel(reason: TurnoverReason): string {
  switch (reason) {
    case 'cassation':
      return 'Cassação de Mandato';
    case 'resignation':
      return 'Renúncia Parlamentar';
    case 'retirement':
      return 'Aposentadoria Política';
    case 'death':
      return 'Falecimento do Titular';
    default:
      return 'Vacância Regimental';
  }
}

/**
 * Substitui um político/deputado no Congresso por vacância (cassação, renúncia, aposentadoria ou falecimento).
 * 
 * 1. Localiza o deputado titular no Hemiciclo.
 * 2. Gera um sucessor procedural do mesmo partido e UF via generatePolitician.
 * 3. Preserva a cadeira e posição no plenário da Câmara.
 * 4. Arquiva em politicosCassados se o motivo for cassação.
 * 5. Registra o evento de posse no Feed do Situation Room e no Feed Social.
 */
export function replacePolitician(
  state: GameState,
  oldPoliticianId: string,
  reason: TurnoverReason = 'cassation',
  customContext?: string
): CongressTurnoverResult {
  // Clona o estado de forma imutável
  const next: GameState = {
    ...state,
    deputados: [...(state.deputados || [])],
    politicosCassados: [...(state.politicosCassados || [])],
    noticiasRecentes: [...(state.noticiasRecentes || [])],
    feedSocial: [...(state.feedSocial || [])]
  };

  // Encontra o deputado antigo por id string ou characterId numérico
  const oldIndex = next.deputados.findIndex(
    d => d.id === oldPoliticianId || String(d.characterId) === String(oldPoliticianId)
  );

  if (oldIndex === -1) {
    throw new Error(`[CongressTurnover] Deputado com ID "${oldPoliticianId}" não foi encontrado no Congresso.`);
  }

  const oldPolitician = next.deputados[oldIndex];
  const partyId = oldPolitician.partidoId || 'outros';
  const partySigla = (PARTY_ARCHETYPES_MATRIX[partyId]?.sigla || oldPolitician.partido || partyId.toUpperCase());
  const uf = oldPolitician.estado || 'DF';

  // 1. Gera o novo deputado sucessor do mesmo partido e estado
  const newPolitician = generatePolitician(partyId, uf, {
    bloco: oldPolitician.bloco,
    isSuplente: true
  });

  // Marca no sucessor quem ele substituiu
  newPolitician.substituiuDeputadoNome = oldPolitician.nome;
  newPolitician.isSuplenteEmExercicio = true;

  // 2. Aloca o novo deputado exatamente no mesmo assento do Hemiciclo
  next.deputados[oldIndex] = newPolitician;

  // 3. Se for cassação, registra na lista oficial de políticos cassados
  if (reason === 'cassation') {
    const cassadoRecord: PoliticoCassado = {
      id: oldPolitician.id,
      nome: oldPolitician.nome,
      cargo: 'Deputado Federal',
      partidoSigla: partySigla,
      foto: oldPolitician.foto || '🏛️',
      dna: oldPolitician.dna,
      mesCassacao: state.mes || 1,
      anoCassacao: state.ano || 2027,
      motivo: customContext || 'Quebra de Decoro Parlamentar & Desvio de Recursos',
      suplenteOuSubstitutoNome: newPolitician.nome
    };
    next.politicosCassados.unshift(cassadoRecord);
  }

  // 4. Constrói manchete e narrativa do Situation Room
  let eventLog = '';
  let headline = '';
  let socialPostContent = '';

  switch (reason) {
    case 'cassation':
      headline = `🏛️ Posse no Congresso: ${newPolitician.nome} assume a cadeira do ${partySigla} após a cassação de ${oldPolitician.nome}`;
      eventLog = `Mesa Diretora declara perda de mandato de ${oldPolitician.nome} (${partySigla}-${uf}). O suplente ${newPolitician.nome} (${partySigla}) prestou compromisso regimental e assumiu o mandato na Câmara.`;
      socialPostContent = `🚨 URGENTE: ${newPolitician.nome} tomou posse hoje no plenário da Câmara como novo deputado federal pelo ${partySigla}-${uf}, preenchendo a vaga deixada pela cassação de ${oldPolitician.nome}.`;
      break;

    case 'resignation':
      headline = `🏛️ Sucessão Parlamentar: ${newPolitician.nome} é empossado na bancada do ${partySigla} após renúncia de ${oldPolitician.nome}`;
      eventLog = `Após a renúncia protocolada por ${oldPolitician.nome}, a Câmara dos Deputados convocou o sucessor diplomado ${newPolitician.nome} (${partySigla}-${uf}) para a posse imediata.`;
      socialPostContent = `📋 Transição na Câmara: ${newPolitician.nome} assumiu formalmente o assento do ${partySigla} em Brasília após a renúncia do titular ${oldPolitician.nome}.`;
      break;

    case 'retirement':
      headline = `🏛️ Renovação na Câmara: ${newPolitician.nome} assume o mandato do ${partySigla} após aposentadoria de ${oldPolitician.nome}`;
      eventLog = `Com a aposentadoria política de ${oldPolitician.nome}, ${newPolitician.nome} (${partySigla}-${uf}) assume a titularidade da cadeira no parlamento federal.`;
      socialPostContent = `🏛️ Renovação de bancada: ${newPolitician.nome} assume o mandato na bancada do ${partySigla} com a aposentadoria de ${oldPolitician.nome}.`;
      break;

    case 'death':
      headline = `🏛️ Luto e Sucessão: ${newPolitician.nome} assume a cadeira do ${partySigla} em razão do falecimento de ${oldPolitician.nome}`;
      eventLog = `A Câmara dos Deputados decretou luto oficial e empossou o parlamentar ${newPolitician.nome} (${partySigla}-${uf}) na vaga decorrente do falecimento de ${oldPolitician.nome}.`;
      socialPostContent = `🕊️ Sessão solene na Câmara: ${newPolitician.nome} foi empossado na bancada do ${partySigla} preenchendo a vaga deixada pelo falecimento de ${oldPolitician.nome}.`;
      break;
  }

  // 5. Registra nos feeds do Situation Room
  next.noticiasRecentes.unshift({
    manchete: headline,
    jornal: 'Agência Câmara & Situation Room',
    tipo: reason === 'cassation' ? 'ruim' : 'neutra'
  });

  const socialPostId = `turnover_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
  const newSocialPost: SocialPost = {
    id: socialPostId,
    autor: 'Radar Congresso Brasil',
    arroba: '@radar_congresso',
    avatar: '🏛️',
    conteudo: socialPostContent,
    curtidas: `${Math.floor(Math.random() * 400 + 120)}`,
    retweets: `${Math.floor(Math.random() * 120 + 35)}`,
    horario: 'Agora',
    tipo: 'declaracao_politica',
    impacto: `Posse Parlamentar: ${newPolitician.nome} (${partySigla})`
  };
  next.feedSocial.unshift(newSocialPost);

  return {
    newState: next,
    oldPolitician,
    newPolitician,
    reason,
    eventLog,
    notificationHeadline: headline
  };
}

/**
 * Simula a renovação aleatória de um lote de parlamentares (útil para eventos de mandato ou simulações)
 */
export function simulateTurnoverBatch(
  state: GameState,
  count: number = 3,
  reason: TurnoverReason = 'retirement'
): { newState: GameState; replacedList: Array<{ old: Deputado; new: Deputado }> } {
  let currentState = state;
  const replacedList: Array<{ old: Deputado; new: Deputado }> = [];

  if (!currentState.deputados || currentState.deputados.length === 0) {
    return { newState: currentState, replacedList };
  }

  const sampleSize = Math.min(count, currentState.deputados.length);
  const shuffled = [...currentState.deputados].sort(() => 0.5 - Math.random());
  const targets = shuffled.slice(0, sampleSize);

  for (const target of targets) {
    try {
      const result = replacePolitician(currentState, target.id, reason);
      currentState = result.newState;
      replacedList.push({ old: result.oldPolitician, new: result.newPolitician });
    } catch (err) {
      console.warn('[simulateTurnoverBatch] Erro ao substituir político:', err);
    }
  }

  return {
    newState: currentState,
    replacedList
  };
}
