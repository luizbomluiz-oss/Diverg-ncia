// src/utils/opinionEvaluator.ts
import { GameState, Ideology, Governor, Presidente } from '../types';
import { PoliticianDossierData } from '../components/PoliticianDossierModal';
import { 
  ANTAGONISTIC_TRAIT_PAIRS, 
  AntagonisticTraitPair, 
  CONFLICTING_TRAITS, 
  INITIAL_TRAITS,
  TRAIT_ANTAGONISM 
} from '../data/traitsData';
import { INITIAL_PARTIES } from '../data/parties';

export type OpinionCategory = 
  | 'aliado_leal'
  | 'apoiador_pragmatico'
  | 'neutro'
  | 'opositor_critico'
  | 'inimigo_politico';

export interface OpinionFactor {
  id: string;
  label: string;
  shortTag: string; // e.g., "[+] Alinhamento Ideológico (+30)"
  value: number; // positive or negative
  description: string;
  type: 'ideology' | 'trait' | 'finance' | 'stability';
}

export interface OpinionEvaluationResult {
  score: number; // -100 to +100
  formattedScore: string; // e.g. "+45", "-20", "0"
  category: OpinionCategory;
  categoryLabel: string;
  categoryBadgeClass: string;
  statusEmoji: string;
  factors: OpinionFactor[];
  topFactors: OpinionFactor[];
}

// Map Ideologies to numeric spectrum 1 (Esquerda) to 5 (Direita)
const IDEOLOGY_SPECTRUM_MAP: Record<string, number> = {
  extrema_esquerda: 1,
  esquerda: 1,
  social_democrata: 2,
  centro_esquerda: 2,
  ecologista: 2,
  centro: 3,
  independente: 3,
  centro_direita: 4,
  liberal: 4,
  conservador: 5,
  direita: 5,
  extrema_direita: 5,
  libertario: 5,
  nacionalista: 4
};

// Map Parties to numeric spectrum
const PARTY_SPECTRUM_MAP: Record<string, number> = {
  pt: 1,
  pcdob: 1,
  psol: 1,
  rede: 2,
  psb: 2,
  pdt: 2,
  pv: 2,
  mdb: 3,
  psd: 3,
  uniao: 4,
  pp: 4,
  republicanos: 4,
  podemos: 3,
  solidariedade: 3,
  avante: 3,
  psdb: 3,
  cidadao: 3,
  pl: 5,
  novo: 5,
  prtb: 5,
  dc: 5,
  pmn: 3
};

// Trait synergies (positive interactions)
const SYNERGISTIC_TRAIT_PAIRS: Array<{ pair: [string, string]; label: string; bonus: number }> = [
  { pair: ['technocrat', 'strategist'], label: 'Tecno-burocrata + Estrategista', bonus: 20 },
  { pair: ['technocrat', 'tecnico'], label: 'Visão Técnica Compartilhada', bonus: 15 },
  { pair: ['populist', 'charismatic'], label: 'Populista + Carismático', bonus: 20 },
  { pair: ['populist', 'popular'], label: 'Conexão Popular Sincronizada', bonus: 15 },
  { pair: ['honorable', 'ethical'], label: 'Ética e Honradez Compartilhadas', bonus: 20 },
  { pair: ['honorable', 'incorruptible'], label: 'Compromisso Incorruptível', bonus: 20 },
  { pair: ['liberal', 'austerity'], label: 'Liberal + Austeridade Fiscal', bonus: 20 },
  { pair: ['liberal', 'austerity_focused'], label: 'Alinhamento Pró-Mercado e Rigor Fiscal', bonus: 20 },
  { pair: ['progressive', 'visionary'], label: 'Visão Progressista Compartilhada', bonus: 20 },
  { pair: ['progressive', 'feminist_ally'], label: 'Pauta Social e Progressista Alinhada', bonus: 15 },
  { pair: ['conciliator', 'negotiator'], label: 'Espírito Conciliador e Negociador', bonus: 20 },
  { pair: ['conciliator', 'great_articulator'], label: 'Articulação Política e Diálogo', bonus: 20 },
  { pair: ['dynasty', 'coronel'], label: 'Tradição Política Partidária', bonus: 15 },
  { pair: ['security_focus', 'military'], label: 'Pauta de Segurança Pública e Ordem', bonus: 20 }
];

// Additional Trait conflicts (negative interactions not in ANTAGONISTIC_TRAIT_PAIRS)
const CONFLICTING_TRAIT_PAIRS: Array<{ pair: [string, string]; label: string; penalty: number }> = [
  { pair: ['military', 'unionist'], label: 'Militar vs Sindicalista', penalty: -25 },
  { pair: ['security_focus', 'unionist'], label: 'Pauta Policial vs Sindicalismo', penalty: -20 },
  { pair: ['honorable', 'corrupt'], label: 'Honrado vs Corrupto', penalty: -25 },
  { pair: ['honorable', 'dishonorable'], label: 'Honrado vs Desonroso', penalty: -25 },
  { pair: ['ethical', 'corrupt'], label: 'Ética vs Corrupção', penalty: -25 },
  { pair: ['technocrat', 'populist'], label: 'Tecnocracia vs Populismo Eleitoreiro', penalty: -20 },
  { pair: ['centralizer', 'conciliator'], label: 'Centralizador vs Conciliador', penalty: -15 },
  { pair: ['outsider', 'coronel'], label: 'Outsider vs Velha Guarda / Coronelismo', penalty: -20 }
];

/**
 * Normaliza os IDs de traços para facilitar comparações case-insensitive e alias
 */
function normalizeTraitId(id: string | any): string {
  if (!id) return '';
  const str = typeof id === 'string' ? id : (id.id || '');
  return str.toLowerCase().trim().replace(/[- ]/g, '_');
}

/**
 * Extrai a lista de traços normalizados de qualquer entidade (político, presidente, juiz, etc.)
 */
function extractNormalizedTraits(entity: any): string[] {
  if (!entity) return [];
  const rawTraits = entity.traits || entity.caracteristicas || [];
  return rawTraits.map(normalizeTraitId).filter(Boolean);
}

/**
 * Verifica se um conjunto de traços de uma entidade contém determinado traitId ou seus aliases
 */
function hasTraitOrAlias(traits: string[], targetId: string, aliases: string[] = []): boolean {
  const normTarget = normalizeTraitId(targetId);
  const normAliases = aliases.map(normalizeTraitId);
  return traits.some(t => t === normTarget || normAliases.includes(t));
}

/**
 * Extrai a ideologia (espectro 1 a 5) de uma entidade qualquer ou seu partido
 */
function resolveIdeologySpectrumFromEntity(entity: any, state?: GameState): number {
  if (!entity) return 3;

  // 1. Ideologia explícita no perfil ou traits
  const explicitIdeology = entity.ideologia || entity.ideology;
  if (explicitIdeology && IDEOLOGY_SPECTRUM_MAP[explicitIdeology]) {
    return IDEOLOGY_SPECTRUM_MAP[explicitIdeology];
  }

  // 2. Traços ideológicos da entidade
  const rawTraits = extractNormalizedTraits(entity);
  for (const norm of rawTraits) {
    if (norm === 'conservative' || norm === 'conservador' || norm === 'stf_conservador') return 5;
    if (norm === 'progressive' || norm === 'progressista' || norm === 'feminist_ally') return 1;
    if (norm === 'socialist' || norm === 'communist') return 1;
    if (norm === 'liberal' || norm === 'meritocratic') return 4;
    if (norm === 'fascist' || norm === 'anarcho_capitalist') return 5;
    if (norm === 'social_democrata' || norm === 'ecologista') return 2;
    if (norm === 'centrao') return 3;
  }

  // 3. Sigla ou ID do partido
  const partyStr = (entity.partido || entity.partidoSigla || entity.partyId || '').toLowerCase().trim();
  for (const [key, val] of Object.entries(PARTY_SPECTRUM_MAP)) {
    if (partyStr.includes(key)) return val;
  }

  // 4. Busca no array de partidos do estado se disponível
  if (state?.partidos) {
    const foundParty = state.partidos.find(p => 
      p.id.toLowerCase() === partyStr || 
      p.sigla.toLowerCase() === partyStr || 
      partyStr.includes(p.sigla.toLowerCase())
    );
    if (foundParty) {
      if (foundParty.espectro && IDEOLOGY_SPECTRUM_MAP[foundParty.espectro]) {
        return IDEOLOGY_SPECTRUM_MAP[foundParty.espectro];
      }
      if (foundParty.posicaoAtual === 'base') return 2;
      if (foundParty.posicaoAtual === 'oposicao') return 5;
      if (foundParty.posicaoAtual === 'centrao') return 3;
    }
  }

  return 3; // Centro por padrão
}

/**
 * Detalhe de um conflito de traços antagônicos
 */
export interface AntagonisticConflictDetail {
  id: string;
  label: string;
  shortTag: string;
  penalty: number;
  description: string;
  eixo?: string;
  type: 'antagonism' | 'conflicting' | 'incompatible';
}

/**
 * Resultado do cálculo de penalidades por traços antagônicos
 */
export interface AntagonisticConflictResult {
  score: number;
  details: AntagonisticConflictDetail[];
}

/**
 * Calcula a penalidade e conflitos por traços antagônicos entre duas entidades
 */
export function calculateAntagonisticTraitsPenalty(
  traitsAInput: any,
  traitsBInput: any
): AntagonisticConflictResult {
  const traitsA = extractNormalizedTraits(traitsAInput);
  const traitsB = extractNormalizedTraits(traitsBInput);

  let totalPenalty = 0;
  const details: AntagonisticConflictDetail[] = [];
  const processedKeys = new Set<string>();

  // 1. Pares Canônicos Registrados (ANTAGONISTIC_TRAIT_PAIRS)
  for (const pair of ANTAGONISTIC_TRAIT_PAIRS) {
    const aHasA = hasTraitOrAlias(traitsA, pair.traitA.id, pair.traitA.aliases);
    const bHasB = hasTraitOrAlias(traitsB, pair.traitB.id, pair.traitB.aliases);
    const aHasB = hasTraitOrAlias(traitsA, pair.traitB.id, pair.traitB.aliases);
    const bHasA = hasTraitOrAlias(traitsB, pair.traitA.id, pair.traitA.aliases);

    const isDirectConflict = (aHasA && bHasB) || (aHasB && bHasA);

    if (isDirectConflict && !processedKeys.has(pair.id)) {
      processedKeys.add(pair.id);
      totalPenalty += pair.penalty;

      let prefix = '[-] Conflito Ideológico';
      if (pair.eixo === 'Econômico & Ideológico') {
        prefix = '[-] Oposição Econômica';
      } else if (pair.eixo === 'Governo & Método') {
        prefix = '[-] Conflito Institucional';
      } else if (pair.eixo === 'Social & Político') {
        prefix = '[-] Conflito Social/Político';
      }

      details.push({
        id: `antagonism_${pair.id}`,
        label: `${prefix.replace('[-] ', '')}: ${pair.label}`,
        shortTag: `${prefix}: ${pair.label} (${pair.penalty})`,
        penalty: pair.penalty,
        description: pair.description,
        eixo: pair.eixo,
        type: 'antagonism'
      });
    }
  }

  // 2. Conflitos Secundários de Traços
  for (const conf of CONFLICTING_TRAIT_PAIRS) {
    const crossed = (traitsA.includes(conf.pair[0]) && traitsB.includes(conf.pair[1])) ||
                    (traitsA.includes(conf.pair[1]) && traitsB.includes(conf.pair[0]));

    if (crossed && !processedKeys.has(`sec_${conf.pair.join('_')}`)) {
      processedKeys.add(`sec_${conf.pair.join('_')}`);
      totalPenalty += conf.penalty;
      details.push({
        id: `trait_conf_${conf.pair[0]}_${conf.pair[1]}`,
        label: `Atrito de Perfil: ${conf.label}`,
        shortTag: `[-] Atrito de Perfil: ${conf.label} (${conf.penalty})`,
        penalty: conf.penalty,
        description: `Incompatibilidade comportamental ou de temperamento político.`,
        type: 'conflicting'
      });
    }
  }

  // 3. Checagem de Incompatibilidades no dicionário genérico CONFLICTING_TRAITS
  for (const tA of traitsA) {
    const incompatibles = CONFLICTING_TRAITS[tA] || [];
    for (const tB of traitsB) {
      if (incompatibles.includes(tB)) {
        const pairKey = `incompat_${[tA, tB].sort().join('_')}`;
        if (!processedKeys.has(pairKey)) {
          processedKeys.add(pairKey);
          const objA = INITIAL_TRAITS[tA];
          const objB = INITIAL_TRAITS[tB];
          const nameA = objA?.name || tA;
          const nameB = objB?.name || tB;
          const penalty = -20;
          totalPenalty += penalty;
          details.push({
            id: pairKey,
            label: `Divergência de Traços: ${nameA} vs ${nameB}`,
            shortTag: `[-] Divergência de Traços: ${nameA} vs ${nameB} (${penalty})`,
            penalty,
            description: `Divergência de perfil e conduta política inconciliável.`,
            type: 'incompatible'
          });
        }
      }
    }
  }

  return {
    score: totalPenalty,
    details
  };
}

/**
 * Avalia a afinidade e cálculo de opinião entre duas entidades políticas (EntityA frente a EntityB).
 * Por padrão, EntityA é o Político/Parlamentar e EntityB é o Presidente da República.
 */
export function calculateOpinion(
  entityA: any,
  entityB: any,
  state?: GameState
): OpinionEvaluationResult {
  const factors: OpinionFactor[] = [];

  // ==========================================
  // 1. Alinhamento Ideológico do Espectro (-30 a +30)
  // ==========================================
  const specA = resolveIdeologySpectrumFromEntity(entityA, state);
  const specB = resolveIdeologySpectrumFromEntity(entityB, state);
  const dist = Math.abs(specA - specB);

  let ideologyScore = 0;
  let ideologyLabel = '';
  let ideologyDesc = '';

  if (dist === 0) {
    ideologyScore = 30;
    ideologyLabel = 'Alinhamento Ideológico Total';
    ideologyDesc = 'Mesmo espectro político e visão de Estado compartilhada.';
  } else if (dist === 1) {
    ideologyScore = 15;
    ideologyLabel = 'Afinidade Ideológica Próxima';
    ideologyDesc = 'Proximidade programática facilitando a articulação política.';
  } else if (dist === 2) {
    ideologyScore = 0;
    ideologyLabel = 'Posicionamento Ideológico Neutro';
    ideologyDesc = 'Distância ideológica moderada sem convergência ou hostilidade imediata.';
  } else if (dist === 3) {
    ideologyScore = -15;
    ideologyLabel = 'Divergência Ideológica Expressiva';
    ideologyDesc = 'Valores e prioridades políticas divergentes.';
  } else {
    ideologyScore = -30;
    ideologyLabel = 'Polarização / Oposição Ideológica';
    ideologyDesc = 'Ideologias diametralmente opostas gerando profunda aversão política mútua.';
  }

  if (ideologyScore !== 0) {
    factors.push({
      id: 'ideology_alignment',
      label: ideologyLabel,
      shortTag: `${ideologyScore > 0 ? '[+]' : '[-]'} ${ideologyLabel} (${ideologyScore > 0 ? '+' : ''}${ideologyScore})`,
      value: ideologyScore,
      description: ideologyDesc,
      type: 'ideology'
    });
  }

  // ==========================================
  // 2. Verificação Prioritária de Traços Antagônicos
  // ==========================================
  const traitsA = extractNormalizedTraits(entityA);
  const traitsB = extractNormalizedTraits(entityB);

  // Exemplo de verificação prioritária dentro do Motor de Opinião
  const antagonistConflict = calculateAntagonisticTraitsPenalty(traitsA, traitsB);
  const antagonisticConflictScore = antagonistConflict.score;

  // Detalhamento dos fatores de atrito de traços
  for (const detail of antagonistConflict.details) {
    factors.push({
      id: detail.id,
      label: detail.label,
      shortTag: detail.shortTag,
      value: detail.penalty,
      description: detail.description,
      type: 'trait'
    });
  }

  // Sinergias Positivas de Traços (+15 / +20)
  let traitSynergyTotal = 0;
  for (const syn of SYNERGISTIC_TRAIT_PAIRS) {
    const crossed = (traitsA.includes(syn.pair[0]) && traitsB.includes(syn.pair[1])) ||
                    (traitsA.includes(syn.pair[1]) && traitsB.includes(syn.pair[0]));

    if (crossed) {
      traitSynergyTotal += syn.bonus;
      factors.push({
        id: `trait_syn_${syn.pair[0]}_${syn.pair[1]}`,
        label: `Sinergia de Traços: ${syn.label}`,
        shortTag: `[+] Sinergia: ${syn.label} (+${syn.bonus})`,
        value: syn.bonus,
        description: `Forte afinidade e respeito mútuo pelo estilo de atuação política.`,
        type: 'trait'
      });
    }
  }

  // Traço Especial: Dedo-duro (-50 de Opinião Geral)
  if (hasTraitOrAlias(traitsA, 'dedo_duro', ['dedoduro', 'delator', 'dedo-duro'])) {
    traitSynergyTotal -= 50;
    factors.push({
      id: 'trait_dedo_duro',
      label: 'Traço: Dedo-duro (Delator da PGR)',
      shortTag: '[-] Dedo-duro (-50)',
      value: -50,
      description: 'Firmou acordo de delação premiada entregando antigos aliados em troca de imunidade penal. Rejeitado e isolado por toda a classe política (-50 de Opinião Geral).',
      type: 'trait'
    });
  }

  // ==========================================
  // 3. Histórico Financeiro / Fisiologismo (0 a +30)
  // ==========================================
  let financeScore = 0;
  if (state) {
    const partyStr = (entityA.partido || entityA.partidoSigla || entityA.partyId || '').toLowerCase().trim();

    // A) Envio de Emendas / Verbas (até +20)
    let emendas = 0;
    if (typeof entityA.emendasRecebidas === 'number') {
      emendas = entityA.emendasRecebidas;
    } else if (state.deputados) {
      const foundDep = state.deputados.find(d => 
        d.id === String(entityA.characterId) || 
        d.characterId === entityA.characterId ||
        d.nome === entityA.nome
      );
      if (foundDep && typeof foundDep.emendasRecebidas === 'number') {
        emendas = foundDep.emendasRecebidas;
      }
    }

    if (emendas > 0) {
      const emendasBonus = Math.min(20, emendas * 5);
      financeScore += emendasBonus;
      factors.push({
        id: 'finance_emendas',
        label: 'Recebeu Verbas de Emendas',
        shortTag: `[+] Recebeu Verbas de Emendas (+${emendasBonus})`,
        value: emendasBonus,
        description: `Contemplado diretamente com repasses de emendas parlamentares pelo Executivo.`,
        type: 'finance'
      });
    }

    // B) Controle de Ministérios pelo Partido (+10)
    const partyControlsMinistries = (state.ministros || []).some(m => {
      const mParty = (m.partidoSigla || m.partidoId || '').toLowerCase().trim();
      return mParty && partyStr && (mParty === partyStr || partyStr.includes(mParty) || mParty.includes(partyStr));
    });

    if (partyControlsMinistries) {
      financeScore += 10;
      factors.push({
        id: 'finance_ministries',
        label: 'Controle de Ministérios no Gabinete',
        shortTag: `[+] Controle de Ministérios (+10)`,
        value: 10,
        description: `O partido comanda pastas ministeriais no Gabinete Presidencial.`,
        type: 'finance'
      });
    }

    financeScore = Math.min(30, financeScore);
  }

  // ==========================================
  // 4. Tempo de Governo & Estabilidade (-15 a +15)
  // ==========================================
  let stabilityScore = 0;
  if (state) {
    const pop = state.popularidade?.geral || 50;
    const inflacao = state.economia?.inflation ?? 4.5;
    const pib = state.economia?.pibGrowth ?? 1.8;
    const climaCPI = state.congresso?.climaCPI || 0;
    const impeachmentAberto = Boolean(state.processoImpeachment?.aberto);

    // Bonificações de estabilidade
    if (pop >= 65 && !impeachmentAberto && climaCPI < 40) {
      stabilityScore += 15;
      factors.push({
        id: 'stab_high_popularity',
        label: 'Governo Altamente Popular e Estável',
        shortTag: `[+] Governo Estável e Popular (+15)`,
        value: 15,
        description: `O prestígio e o respaldo popular atraem a adesão política.`,
        type: 'stability'
      });
    } else if (pop >= 52 && pib > 1.5 && !impeachmentAberto) {
      stabilityScore += 10;
      factors.push({
        id: 'stab_good_economy',
        label: 'Economia em Alta e Estabilidade',
        shortTag: `[+] Estabilidade e Crescimento (+10)`,
        value: 10,
        description: `Indicadores econômicos positivos e harmonia política fortalecem a relação.`,
        type: 'stability'
      });
    }

    // Penalidades de instabilidade
    if (impeachmentAberto) {
      stabilityScore -= 15;
      factors.push({
        id: 'stab_impeachment',
        label: 'Processo de Impeachment Aberto',
        shortTag: `[-] Risco de Impeachment (-15)`,
        value: -15,
        description: `O isolamento do governo e o risco de queda afugentam aliados e inflam a oposição.`,
        type: 'stability'
      });
    } else if (climaCPI >= 65) {
      stabilityScore -= 10;
      factors.push({
        id: 'stab_cpi',
        label: 'Clima de CPI e Investigação',
        shortTag: `[-] Crise de CPI no Congresso (-10)`,
        value: -10,
        description: `Investigações parlamentares em curso aumentam a desconfiança sobre o governo.`,
        type: 'stability'
      });
    }

    // Penalidade por Recusa de Audiência com a PGR (-10 por 12 meses)
    const isPGRorPresident = 
      entityA.role === 'PGR' || entityB.role === 'PGR' || 
      (entityA.cargo && entityA.cargo.toLowerCase().includes('procurador')) || 
      (entityB.cargo && entityB.cargo.toLowerCase().includes('procurador'));

    if (isPGRorPresident && state.pgr?.penalidadeOpiniaoRecusa && state.pgr.penalidadeOpiniaoRecusa.mesesRestantes > 0) {
      const pen = state.pgr.penalidadeOpiniaoRecusa;
      stabilityScore += pen.valor;
      factors.push({
        id: 'pgr_recusa_audiencia_penalidade',
        label: 'Recusa Institucional de Audiência pela PGR',
        shortTag: `[-] Recusa de Audiência (${pen.valor})`,
        value: pen.valor,
        description: `O PGR recusou reunião reservada sobre delação premiada (${pen.mesesRestantes} meses restantes de tensão).`,
        type: 'stability'
      });
    }

    if (inflacao >= 8.0 || pib <= -0.5) {
      stabilityScore -= 10;
      factors.push({
        id: 'stab_inflation',
        label: 'Crise de Inflação e Desaquecimento',
        shortTag: `[-] Crise de Inflação no País (-10)`,
        value: -10,
        description: `Deterioração do cenário econômico gera descontentamento e desgaste político.`,
        type: 'stability'
      });
    }

    stabilityScore = Math.max(-15, Math.min(15, stabilityScore));
  }

  // ==========================================
  // 5. Geração de Instabilidade e Ponderação Final (-100 a +100)
  // ==========================================

  // Atrito ideológico sistêmico para partidos de oposição clássica
  let partyFriction = 0;
  const oppositionParties = ['PL', 'NOVO', 'PP', 'UNIÃO', 'UNIAO', 'PSDB', 'REPUBLICANOS'];
  const partyA = (entityA?.partido || entityA?.partidoSigla || entityA?.partyId || '').toUpperCase().trim();
  const partyB = (entityB?.partido || entityB?.partidoSigla || entityB?.partyId || '').toUpperCase().trim();
  if (oppositionParties.some(op => partyA.includes(op)) && partyA !== partyB && (specA >= 4 || specB <= 2)) {
    partyFriction = -20;
    factors.push({
      id: 'party_opposition_friction',
      label: 'Oposição Partidária Sistemática',
      shortTag: '[-] Oposição Partidária (-20)',
      value: -20,
      description: `Membro de partido de oposição de direita (${partyA || 'Oposição'}).`,
      type: 'ideology'
    });
  }

  // Aplicação do atrito acumulado
  let baseOpinion = ideologyScore + traitSynergyTotal + financeScore + stabilityScore + partyFriction;
  baseOpinion += antagonisticConflictScore;

  let finalOpinion = baseOpinion;

  // Trava de coerência ideológica (Soberania do Conflito Cultural/Econômico)
  if (antagonisticConflictScore <= -40) {
    // Impede que bônus pragmáticos/partidários tornem a opinião positiva
    finalOpinion = Math.min(finalOpinion, -15); // Força status Opositor Crítico ou Inimigo

    factors.push({
      id: 'instability_severe_antagonism',
      label: 'Soberania do Conflito: Antagonismo Visceral',
      shortTag: `[!] Trava Ideológica: Antagonismo Severo (${antagonisticConflictScore})`,
      value: antagonisticConflictScore,
      description: 'Atrito de traços severo (≤ -40). A repulsa ideológica e moral anula bônus pragmáticos/partidários e força oposição.',
      type: 'trait'
    });
  } else if (antagonisticConflictScore <= -25) {
    finalOpinion = Math.min(finalOpinion, 5);  // No máximo neutro/cético

    factors.push({
      id: 'coherence_lock_moderate',
      label: 'Trava de Coerência Ideológica',
      shortTag: `[!] Trava Ideológica: Conflito de Princípios (${antagonisticConflictScore})`,
      value: antagonisticConflictScore,
      description: 'Atrito de traços relevante (≤ -25). Limita a adesão política a no máximo postura neutra/cética (+5).',
      type: 'trait'
    });
  }

  finalOpinion = Math.max(-100, Math.min(100, finalOpinion));
  const totalScore = finalOpinion;

  let category: OpinionCategory = 'neutro';
  let categoryLabel = 'Neutro / Oportunista';
  let categoryBadgeClass = 'bg-amber-900/60 text-amber-200 border-amber-500/80';
  let statusEmoji = '🟡';

  if (antagonisticConflictScore <= -50 || totalScore <= -60) {
    category = 'inimigo_politico';
    categoryLabel = 'Inimigo Político / Conspirador';
    categoryBadgeClass = 'bg-red-950 text-red-200 border-red-600 font-bold animate-pulse';
    statusEmoji = '🔴';
  } else if (antagonisticConflictScore <= -40 || totalScore <= -15) {
    category = 'opositor_critico';
    categoryLabel = antagonisticConflictScore <= -40 ? 'Opositor Crítico (Atrito de Traços)' : 'Opositor Crítico';
    categoryBadgeClass = 'bg-orange-900/80 text-orange-200 border-orange-500 font-bold';
    statusEmoji = '🔴';
  } else if (totalScore >= 60) {
    category = 'aliado_leal';
    categoryLabel = 'Aliado Leal / Incondicional';
    categoryBadgeClass = 'bg-emerald-950/80 text-emerald-200 border-emerald-500 font-bold';
    statusEmoji = '🟢';
  } else if (totalScore >= 20) {
    category = 'apoiador_pragmatico';
    categoryLabel = 'Apoiador Pragmático';
    categoryBadgeClass = 'bg-emerald-900/60 text-emerald-300 border-emerald-600/80';
    statusEmoji = '🟢';
  } else {
    category = 'neutro';
    categoryLabel = 'Neutro / Oportunista';
    categoryBadgeClass = 'bg-amber-900/60 text-amber-200 border-amber-500/80';
    statusEmoji = '🟡';
  }

  const formattedScore = totalScore > 0 ? `+${totalScore}` : `${totalScore}`;

  // Ordena os fatores por relevância (maior impacto absoluto)
  const sortedFactors = [...factors].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  const topFactors = sortedFactors.slice(0, 4);

  return {
    score: totalScore,
    formattedScore,
    category,
    categoryLabel,
    categoryBadgeClass,
    statusEmoji,
    factors: sortedFactors,
    topFactors
  };
}

/**
 * Avalia o Score de Opinião Pessoal de um Político em relação ao Presidente da República (-100 a +100)
 */
export function evaluatePoliticianOpinion(
  politician: PoliticianDossierData,
  state: GameState
): OpinionEvaluationResult {
  return calculateOpinion(politician, state.presidente, state);
}

/**
 * Retorna o alinhamento base entre dois partidos políticos (0 a 100)
 */
export function getBasePartyAlignment(presPartySigla?: string, govPartySigla?: string): number {
  if (!presPartySigla || !govPartySigla) return 50;

  const normalize = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  const pNorm = normalize(presPartySigla);
  const gNorm = normalize(govPartySigla);

  if (pNorm === gNorm) return 90; // Mesmo partido

  const partyA = INITIAL_PARTIES.find(p => normalize(p.sigla) === pNorm || normalize(p.id) === pNorm);
  const partyB = INITIAL_PARTIES.find(p => normalize(p.sigla) === gNorm || normalize(p.id) === gNorm);

  if (!partyA || !partyB) return 50;

  // Atrito ideológico sistêmico para partidos de oposição clássica / direita
  const oppositionParties = ['pl', 'novo', 'pp', 'uniao', 'uniaobrasil', 'psdb', 'republicanos'];
  const isGovInOppositionParty = oppositionParties.includes(gNorm);
  const isPresInOppositeSpectrum = partyA.espectro === 'esquerda' || partyA.espectro === 'centro_esquerda' || partyA.posicaoAtual === 'base';

  // Se ambos são da base aliada ou oposição
  if (partyA.posicaoAtual === partyB.posicaoAtual) {
    return partyA.posicaoAtual === 'base' ? 80 : 35;
  }

  // Se um é base e outro oposição
  if ((partyA.posicaoAtual === 'base' && partyB.posicaoAtual === 'oposicao') ||
      (partyA.posicaoAtual === 'oposicao' && partyB.posicaoAtual === 'base')) {
    return isGovInOppositionParty && isPresInOppositeSpectrum ? 15 : 25;
  }

  // Espectro ideológico
  const specA = IDEOLOGY_SPECTRUM_MAP[partyA.espectro] ?? 3;
  const specB = IDEOLOGY_SPECTRUM_MAP[partyB.espectro] ?? 3;
  const diff = Math.abs(specA - specB);

  if (diff === 0) return 75;
  if (diff === 1) return 60;
  if (diff === 2) return 40;
  if (diff === 3) return 25;
  return 15;
}

/**
 * Calcula o alinhamento federal do Governador em relação ao Presidente da República (0% a 100%)
 * Incorpora penalidades de traços antagônicos e travas de coerência federativa.
 */
export function calculateGovernorAlignment(
  president: Presidente | { traits?: string[]; partido?: string; [key: string]: any },
  governor: Governor | { traits?: string[]; partido?: string; [key: string]: any }
): number {
  // 1. Extrair traços das entidades (fallback para array vazio se for undefined)
  const presidentTraits = president.traits || [];
  const governorTraits = governor.traits || [];

  // 2. Calcular penalidade antagônica
  const antagonistResult = calculateAntagonisticTraitsPenalty(presidentTraits, governorTraits);
  const antagonistPenalty = antagonistResult.score;

  // 3. Score base por afinidade partidária/espectro
  let alignment = getBasePartyAlignment(president.partido, governor.partido);

  // 4. Somar a penalidade (que é um valor negativo)
  alignment += antagonistPenalty;

  // 5. Trava de Coerência: se houver atrito antagônico severo (<= -40), 
  // força teto máximo negativo (0% a 15%), ignorando repasses do PAC/União
  if (antagonistPenalty <= -40) {
    alignment = Math.min(alignment, 10);
  } else if (antagonistPenalty <= -25) {
    alignment = Math.min(alignment, 25);
  }

  return Math.max(0, Math.min(100, alignment)); // Clampa entre 0% e 100%
}


