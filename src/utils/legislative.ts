import { LawProject, GameState, PoliticalParty, BargainAgreement, TramitacaoEtapa, Trait, Deputado } from '../types';
import { CATALOG_LAWS } from '../data/laws';
import { COMISSOES_PERMANENTES, getComissaoBySigla } from '../data/commissions';
import { calculateDeputyVotes } from './simulationEngine';

export interface PartyVoteEstimate {
  partyId: string;
  sigla: string;
  cor: string;
  totalSeats: number;
  sim: number;
  nao: number;
  absten: number;
  hasBargain: boolean;
  inclinacao: 'favoravel' | 'dividido' | 'contrario';
  percentualApoio: number;
}

export interface LawVoteEstimateResult {
  totalSim: number;
  totalNao: number;
  totalAbsten: number;
  quorumNecessario: number;
  margem: number; // positive = surplus, negative = deficit
  statusPrevisao: 'aprovacao_provavel' | 'votacao_apertada' | 'rejeicao_provavel';
  percentualAprovacao: number;
  partyEstimates: PartyVoteEstimate[];
  pactosAtivos: BargainAgreement[];
}

const TRAIT_IMPACT_MAP: Record<string, { impactKey: keyof LawProject, weight: number }[]> = {
  'ruralista': [{ impactKey: 'impactoAgro', weight: 2.0 }],
  'sindicalista': [{ impactKey: 'impactoClasses', weight: 1.5 }],
  'tecnico': [{ impactKey: 'impactoMercado', weight: 1.0 }, { impactKey: 'impactoFiscal', weight: 0.8 }],
  'progressista': [{ impactKey: 'impactoIDH', weight: 1.5 }, { impactKey: 'impactoPopularidade', weight: 0.8 }, { impactKey: 'impactoMeioAmbiente', weight: 1.5 }],
  'conservador': [{ impactKey: 'impactoEvangelicos', weight: 2.0 }],
  'liberall': [{ impactKey: 'impactoMercado', weight: 2.0 }, { impactKey: 'impactoFiscal', weight: 1.0 }],
  'desenvolvimentista': [{ impactKey: 'impactoInfraestrutura', weight: 2.0 }, { impactKey: 'impactoPIB', weight: 1.2 }],
  'centrao': [{ impactKey: 'impactoInfraestrutura', weight: 1.0 }],
  'seguranca': [{ impactKey: 'impactoCriminalidade', weight: -2.0 }],
  'evangelico': [{ impactKey: 'impactoEvangelicos', weight: 2.0 }],
  'lider': [],
  'popular': [{ impactKey: 'impactoPopularidade', weight: 1.5 }],
  'impopular': [],
  'technocrat': [{ impactKey: 'impactoMercado', weight: 1.0 }, { impactKey: 'impactoFiscal', weight: 0.8 }],
  'visionary': [{ impactKey: 'impactoIDH', weight: 1.5 }, { impactKey: 'impactoPopularidade', weight: 0.8 }, { impactKey: 'impactoMeioAmbiente', weight: 1.5 }],
  'reactionary': [{ impactKey: 'impactoEvangelicos', weight: 2.0 }],
  'austerity_focused': [{ impactKey: 'impactoMercado', weight: 2.0 }, { impactKey: 'impactoFiscal', weight: 1.0 }],
  'nationalist': [{ impactKey: 'impactoAgro', weight: 2.0 }],
  'populist': [{ impactKey: 'impactoPopularidade', weight: 1.5 }],
  'pragmatic': [{ impactKey: 'impactoInfraestrutura', weight: 1.0 }],
  'charismatic': [{ impactKey: 'impactoPopularidade', weight: 1.5 }]
};

export function calculateDeputyVote(
  dep: Deputado,
  party: PoliticalParty,
  law: LawProject,
  pact: BargainAgreement | undefined
): 'sim' | 'nao' | 'absten' {
  const orientacao = law.orientacaoGoverno || (law.origem === 'oposicao' ? 'liberada' : 'favoravel');
  const isAuthorParty = law.autor?.toLowerCase().includes(party.sigla.toLowerCase()) || 
    (law.origem === 'oposicao' && party.posicaoAtual === 'oposicao') ||
    (law.origem === 'centrao' && party.posicaoAtual === 'centrao') ||
    (law.origem === 'base' && party.posicaoAtual === 'base');

  // 1. Probabilidade Base de Acordo com a Orientação e Origem da Lei
  let baseLikelihood = 0.50;

  if (pact) {
    // Pacto de barganha ativo com o Planalto
    if (orientacao === 'contraria') {
      baseLikelihood = 0.05; // Partido pactuado vota NÃO junto com o governo para barrar a lei
    } else {
      baseLikelihood = 0.96; // Partido pactuado vota SIM junto com o governo
    }
  } else if (isAuthorParty) {
    // Partido que patrocinou / é autor da pauta: quer que ela passe!
    baseLikelihood = 0.90;
  } else if (orientacao === 'favoravel') {
    // Governo orientou SIM
    if (party.posicaoAtual === 'base') {
      baseLikelihood = 0.45 + (party.lealdade / 100) * 0.48; // 45% a 93%
    } else if (party.posicaoAtual === 'centrao') {
      baseLikelihood = 0.35 + (party.lealdade / 100) * 0.40; // 35% a 75%
    } else {
      // Oposição tende a ser resistente a projetos do governo
      baseLikelihood = 0.15 + (party.lealdade / 100) * 0.20; // 15% a 35%
    }
  } else if (orientacao === 'contraria') {
    // Governo orientou NÃO / OBSTRUÇÃO (quer barrar pauta-bomba ou lei da oposição)
    if (party.posicaoAtual === 'base') {
      baseLikelihood = 0.10 + ((100 - party.lealdade) / 100) * 0.25; // Base vota NÃO (10% a 35% de SIM)
    } else if (party.posicaoAtual === 'centrao') {
      baseLikelihood = 0.50 - (party.lealdade / 100) * 0.30; // Centrão mais leal vota com o governo
    } else {
      // Oposição se mobiliza para aprovar e derrotar o governo
      baseLikelihood = 0.85;
    }
  } else {
    // Voto Liberado / Neutro: puramente por perfil partidário e mérito da lei
    if (party.posicaoAtual === 'base') {
      baseLikelihood = 0.55;
    } else if (party.posicaoAtual === 'centrao') {
      baseLikelihood = 0.50;
    } else {
      baseLikelihood = 0.45;
    }
  }

  // 2. Alinhamento Ideológico e Temático do Partido com a Pauta
  let partyIdeologyBonus = 0;
  if (party.espectro === 'direita') {
    if ((law.impactoMercado || 0) > 0) partyIdeologyBonus += 0.12;
    if ((law.impactoAgro || 0) > 0) partyIdeologyBonus += 0.15;
    if ((law.impactoEvangelicos || 0) > 0) partyIdeologyBonus += 0.12;
    if ((law.impactoCriminalidade || 0) < 0) partyIdeologyBonus += 0.18; // Combate ao crime
    if ((law.impactoFiscal || 0) > 0) partyIdeologyBonus += 0.10; // Redução de gastos
    if ((law.impactoFiscal || 0) < -15 && law.origem === 'executivo') partyIdeologyBonus -= 0.15; // Não gosta de gastança do governo
  } else if (party.espectro === 'esquerda') {
    if ((law.impactoIDH || 0) > 0) partyIdeologyBonus += 0.15;
    if ((law.impactoMeioAmbiente || 0) > 0) partyIdeologyBonus += 0.15;
    if ((law.impactoClasses?.classe_de || 0) > 0) partyIdeologyBonus += 0.15;
    if ((law.impactoSaude || 0) > 0 || (law.impactoEducacao || 0) > 0) partyIdeologyBonus += 0.12;
    if ((law.impactoMercado || 0) < 0 && (law.impactoClasses?.classe_de || 0) > 10) partyIdeologyBonus += 0.10;
  } else {
    // Centrão
    if ((law.impactoInfraestrutura || 0) > 0) partyIdeologyBonus += 0.15;
    if ((law.impactoAgro || 0) > 0) partyIdeologyBonus += 0.10;
    if ((law.impactoPopularidade || 0) > 5) partyIdeologyBonus += 0.10;
  }

  // 3. Clamor Popular (Se a lei for amplamente popular, pressão dos eleitores)
  let publicPressureBonus = 0;
  if ((law.impactoPopularidade || 0) >= 12) {
    publicPressureBonus = 0.18; // Pressão popular puxa voto SIM em massa
  } else if ((law.impactoPopularidade || 0) >= 6) {
    publicPressureBonus = 0.08;
  } else if ((law.impactoPopularidade || 0) <= -8) {
    publicPressureBonus = -0.15; // Pauta impopular assusta deputados
  }

  // 4. Choque e Traços Individuais do Deputado (Traits)
  let individualBonus = 0;
  if (dep.lealdadeComprada) {
    // Deputado recebeu verba do fundo/caixa partidário: fidelidade cega à liderança, ignora convicções pessoais!
    individualBonus = 0;
  } else {
    let individualClash = 0;
    dep.traits.forEach(trait => {
      const impacts = TRAIT_IMPACT_MAP[trait];
      if (impacts) {
        impacts.forEach(imp => {
          const val = typeof law[imp.impactKey] === 'number' ? (law[imp.impactKey] as number) : 0;
          individualClash += val * imp.weight;
        });
      }
    });

    // Converter individualClash em modificador de probabilidade (-0.35 a +0.35)
    individualBonus = Math.max(-0.35, Math.min(0.35, individualClash / 75));
  }

  // 5. Injeção de Fundo / Orçamento Partidário nesta Pauta
  let budgetBonus = 0;
  if (law.orcamentoInjetadoPartidario && law.orcamentoInjetadoPartidario > 0) {
    budgetBonus = Math.min(0.25, (law.orcamentoInjetadoPartidario / 1000) * 0.10);
  }

  // 6. Efeito da Tag "Acusado de Roubo" (Volatilidade e Alta Taxa de Traição Parlamentar)
  let betrayalModifier = 0;
  if (dep.tagAcusadoRoubo) {
    // Deputados acusados de roubo e desgastados pelo STF tornam-se imprevisíveis e votam contra o governo
    if (orientacao === 'favoravel') {
      betrayalModifier = -0.25; // 25% mais chance de votar NÃO
    } else if (orientacao === 'contraria') {
      betrayalModifier = 0.20; // 20% mais chance de trair e votar SIM
    }
  }

  // Probabilidade Final combinada
  let finalLikelihood = baseLikelihood + partyIdeologyBonus + publicPressureBonus + individualBonus + budgetBonus + betrayalModifier;
  finalLikelihood = Math.max(0.03, Math.min(0.97, finalLikelihood));

  // Determinar voto
  if (finalLikelihood >= 0.58) return 'sim';
  if (finalLikelihood <= 0.36) return 'nao';
  return 'absten';
}

export function calculateLawVoteEstimate(law: LawProject, state: GameState): LawVoteEstimateResult {
  const parties = state.partidos || [];
  const agreements = state.acordosBarganha || [];
  const deputados = state.deputados || [];

  const activeLawPacts = agreements.filter(
    a => a.tipoPauta === 'governabilidade_geral' || a.leiId === law.id
  );

  // Call the new, deterministic 513-deputy individual simulation engine
  const { votes } = calculateDeputyVotes(state, law);

  let totalSim = 0;
  let totalNao = 0;
  let totalAbsten = 0;
  
  const partyVotes: Record<string, { sim: number; nao: number; absten: number }> = {};
  parties.forEach(p => partyVotes[p.id] = { sim: 0, nao: 0, absten: 0 });

  deputados.forEach(dep => {
    const party = parties.find(p => p.id === dep.partidoId);
    if (!party) return;

    // Use simulated vote for this deputy
    const vote = votes[dep.id] || 'ABSTENCAO';

    if (vote === 'FAVOR') {
      totalSim++;
      partyVotes[party.id].sim++;
    } else if (vote === 'CONTRA') {
      totalNao++;
      partyVotes[party.id].nao++;
    } else {
      totalAbsten++;
      partyVotes[party.id].absten++;
    }
  });

  const partyEstimates: PartyVoteEstimate[] = parties.map(p => {
    const votes = partyVotes[p.id];
    const total = votes.sim + votes.nao + votes.absten;
    const percent = total > 0 ? Math.round((votes.sim / total) * 100) : 0;
    
    let inclinacao: 'favoravel' | 'dividido' | 'contrario' = 'dividido';
    if (percent >= 65) inclinacao = 'favoravel';
    else if (percent <= 35) inclinacao = 'contrario';

    return {
      partyId: p.id,
      sigla: p.sigla,
      cor: p.cor,
      totalSeats: total,
      sim: votes.sim,
      nao: votes.nao,
      absten: votes.absten,
      hasBargain: !!activeLawPacts.find(a => a.partidoId === p.id),
      inclinacao,
      percentualApoio: percent
    };
  });

  const quorumNecessario = law.votosNecessariosCamara || (law.tipo === 'PEC' ? 308 : 257);
  const margem = totalSim - quorumNecessario;
  const percentualAprovacao = Math.round((totalSim / (totalSim + totalNao + totalAbsten || 1)) * 100);

  let statusPrevisao: 'aprovacao_provavel' | 'votacao_apertada' | 'rejeicao_provavel' = 'votacao_apertada';
  if (margem >= 15) {
    statusPrevisao = 'aprovacao_provavel';
  } else if (margem < -10) {
    statusPrevisao = 'rejeicao_provavel';
  }

  return {
    totalSim,
    totalNao,
    totalAbsten,
    quorumNecessario,
    margem,
    statusPrevisao,
    percentualAprovacao,
    partyEstimates,
    pactosAtivos: activeLawPacts
  };
}

export interface VetoVoteEstimateResult {
  votosDerrubada: number; // SIM (quer derrubar o veto)
  votosManutencao: number; // NÃO (quer manter o veto do Planalto)
  votosAbsten: number;
  quorumDerrubada: number; // 257
  margemDerrubada: number; // positive = veto will fall, negative = veto will be sustained
  statusPrevisao: 'derrubada_provavel' | 'disputa_acirrada' | 'manutencao_provavel';
  partyEstimates: Array<{
    partyId: string;
    sigla: string;
    cor: string;
    totalSeats: number;
    votosDerrubada: number;
    votosManutencao: number;
    votosAbsten: number;
    inclinacao: 'derrubar' | 'manter' | 'dividido';
    hasBargain: boolean;
  }>;
}

/**
 * Calculates parliamentary vote estimate for Veto Deliberation (Art. 66, §4º da CF/88)
 * - SIM / VotosDerrubada = Rejeitar o veto e promulgar a lei
 * - NÃO / VotosManutencao = Apoiar o veto do Planalto e manter a lei vetada
 * Quorum for override: 257 votes (absolute majority of Chamber)
 */
export function calculateVetoOverrideEstimate(law: LawProject, state: GameState): VetoVoteEstimateResult {
  const parties = state.partidos || [];
  const agreements = state.acordosBarganha || [];
  const deputados = state.deputados || [];

  const activeLawPacts = agreements.filter(
    a => a.tipoPauta === 'governabilidade_geral' || a.leiId === law.id
  );

  let totalDerrubada = 0;
  let totalManutencao = 0;
  let totalAbsten = 0;

  const partyVotes: Record<string, { derrubada: number; manutencao: number; absten: number }> = {};
  parties.forEach(p => partyVotes[p.id] = { derrubada: 0, manutencao: 0, absten: 0 });

  deputados.forEach(dep => {
    const party = parties.find(p => p.id === dep.partidoId);
    if (!party) return;

    const pact = activeLawPacts.find(a => a.partidoId === party.id);
    let votePower = dep.cadeirasControle;
    if (dep.traits.includes('lider')) votePower += 6;

    // Probabilidade de votar pela DERRUBADA do veto
    let overrideLikelihood = 0.5;

    if (pact) {
      // Pactuou com o governo: vota pela MANUTENÇÃO (apenas 5% de chance de trair e derrubar)
      overrideLikelihood = 0.05;
    } else if (party.posicaoAtual === 'base') {
      // Base governista defende o veto do Presidente (a menos que a lealdade seja baixíssima)
      overrideLikelihood = 0.08 + ((100 - party.lealdade) / 100) * 0.30; // 8% a 38%
    } else if (party.posicaoAtual === 'oposicao') {
      // Oposição se mobiliza fortemente para derrubar o veto do Executivo
      overrideLikelihood = 0.85 + (party.lealdade < 40 ? 0.10 : 0); // 85% a 95%
    } else {
      // Centrão: depende da lealdade e de quem foi o autor da lei
      const isAuthor = (law.origem === 'centrao') || (law.autor?.toLowerCase().includes(party.sigla.toLowerCase()));
      if (isAuthor) {
        overrideLikelihood = 0.80;
      } else {
        overrideLikelihood = 0.60 - (party.lealdade / 100) * 0.35; // 25% a 60%
      }
    }

    // Se a lei gerou benefício fortíssimo para um setor com bancada temática forte
    if (dep.traits.includes('ruralista') && (law.impactoAgro || 0) > 10) {
      overrideLikelihood += 0.25;
    }
    if (dep.traits.includes('seguranca') && (law.impactoCriminalidade || 0) < -10) {
      overrideLikelihood += 0.25;
    }
    if (dep.traits.includes('evangelico') && (law.impactoEvangelicos || 0) > 10) {
      overrideLikelihood += 0.25;
    }

    overrideLikelihood = Math.max(0.02, Math.min(0.98, overrideLikelihood));

    if (overrideLikelihood >= 0.58) {
      totalDerrubada += votePower;
      partyVotes[party.id].derrubada += votePower;
    } else if (overrideLikelihood <= 0.38) {
      totalManutencao += votePower;
      partyVotes[party.id].manutencao += votePower;
    } else {
      totalAbsten += votePower;
      partyVotes[party.id].absten += votePower;
    }
  });

  const quorumDerrubada = 257; // Maioria Absoluta (Art. 66, §4º da CF/88)
  const margemDerrubada = totalDerrubada - quorumDerrubada;

  let statusPrevisao: 'derrubada_provavel' | 'disputa_acirrada' | 'manutencao_provavel' = 'disputa_acirrada';
  if (margemDerrubada >= 12) {
    statusPrevisao = 'derrubada_provavel';
  } else if (margemDerrubada < -15) {
    statusPrevisao = 'manutencao_provavel';
  }

  const partyEstimates = parties.map(p => {
    const v = partyVotes[p.id];
    const total = v.derrubada + v.manutencao + v.absten;
    const pctDerrubada = total > 0 ? Math.round((v.derrubada / total) * 100) : 0;
    let inclinacao: 'derrubar' | 'manter' | 'dividido' = 'dividido';
    if (pctDerrubada >= 60) inclinacao = 'derrubar';
    else if (pctDerrubada <= 40) inclinacao = 'manter';

    return {
      partyId: p.id,
      sigla: p.sigla,
      cor: p.cor,
      totalSeats: total,
      votosDerrubada: v.derrubada,
      votosManutencao: v.manutencao,
      votosAbsten: v.absten,
      inclinacao,
      hasBargain: !!activeLawPacts.find(a => a.partidoId === p.id)
    };
  });

  return {
    votosDerrubada: totalDerrubada,
    votosManutencao: totalManutencao,
    votosAbsten: totalAbsten,
    quorumDerrubada,
    margemDerrubada,
    statusPrevisao,
    partyEstimates
  };
}

/**
 * Pauta a bill from 'aguardando_pauta' to 'pronta_votacao' (Single proposal per month).
 * If another proposal was already on the Ordem do Dia, it returns to 'aguardando_pauta'.
 */
export function pautarLeiNoPlenario(state: GameState, targetLawId: string): GameState {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const targetLaw = (next.leis || []).find(l => l.id === targetLawId);
  if (!targetLaw) return state;

  // Move existing 'pronta_votacao' back to 'aguardando_pauta'
  (next.leis || []).forEach(l => {
    if (l.status === 'pronta_votacao' && l.id !== targetLawId) {
      l.status = 'aguardando_pauta';
      l.comissaoAtual = 'Aguardando Pauta no Plenário';
    }
  });

  targetLaw.status = 'pronta_votacao';
  targetLaw.comissaoAtual = 'Plenário da Câmara (Ordem do Dia)';
  return next;
}

/**
 * Dynamic pool of additional legislative ideas generated organically in Congress
 */
const DYNAMIC_LAW_TEMPLATES = [
  {
    titulo: 'PL da Transição Energética e Incentivo à Energia Solar',
    tipo: 'PL' as const,
    descricao: 'Isenta tributação sobre equipamentos de energia fotovoltaica e cria subsídios para cooperativas rurais e famílias de baixa renda.',
    ritoVotacao: 'turno_unico' as const,
    votosNecessariosCamara: 257,
    votosNecessariosSenado: 41,
    quorumPercentualMinimo: 50,
    quorumDescricao: 'Maioria Simples (50% + 1 dos votos válidos)',
    impactoFiscal: -8,
    impactoPIB: 0.8,
    impactoPopularidade: 10,
    impactoIDH: 0.012,
    impactoMeioAmbiente: 18,
    impactoInfraestrutura: 14,
    impactoMercado: 6,
    impactoAgro: 12,
    impactoEvangelicos: 2,
    impactoClasses: { classe_ab: 6, classe_c: 12, classe_de: 14 },
    dificuldadeAprovacao: 42,
    autor: 'Frente Parlamentar Ambientalista & Agro Sustentável',
    comissoes: ['CME', 'CMADS', 'CFT', 'CCJC']
  },
  {
    titulo: 'PL do Combate ao Crime Cibernético e Fraudes Bancárias',
    tipo: 'PL' as const,
    descricao: 'Aumenta penas para golpes digitais, PIX fraudulento e responsabiliza instituições financeiras por vazamento de dados bancários.',
    ritoVotacao: 'turno_unico' as const,
    votosNecessariosCamara: 257,
    votosNecessariosSenado: 41,
    quorumPercentualMinimo: 50,
    quorumDescricao: 'Maioria Simples (50% + 1 dos votos válidos)',
    impactoFiscal: 0,
    impactoPIB: 0.1,
    impactoPopularidade: 12,
    impactoIDH: 0.006,
    impactoCriminalidade: -14, // Reduz criminalidade virtual
    impactoMercado: -2,
    impactoAgro: 0,
    impactoEvangelicos: 8,
    impactoClasses: { classe_ab: 8, classe_c: 16, classe_de: 14 },
    dificuldadeAprovacao: 35,
    autor: 'Bancada da Segurança Pública',
    comissoes: ['CSPCCO', 'CCTI', 'CCJC']
  },
  {
    titulo: 'PLP da Autonomia Orçamentária e Piso da Saúde Federal',
    tipo: 'PLP' as const,
    descricao: 'Fixa repasse mínimo de 15% da receita líquida da União exclusivamente para a atenção primária do SUS e hospitais filantrópicos.',
    ritoVotacao: 'turno_unico' as const,
    votosNecessariosCamara: 257,
    votosNecessariosSenado: 41,
    quorumPercentualMinimo: 50,
    quorumDescricao: 'Maioria Absoluta (50% + 1 de todos os membros = 257 votos)',
    impactoFiscal: -20,
    impactoPIB: 0.6,
    impactoPopularidade: 18,
    impactoIDH: 0.025,
    impactoSaude: 26, // Grande salto na Saúde
    impactoMercado: -4,
    impactoAgro: 0,
    impactoEvangelicos: 6,
    impactoClasses: { classe_ab: 2, classe_c: 14, classe_de: 24 },
    dificuldadeAprovacao: 55,
    autor: 'Frente Parlamentar da Saúde',
    comissoes: ['CSAUDE', 'CFT', 'CCJC']
  },
  {
    titulo: 'PEC da Desvinculação Parcial de Receitas da União (DRU)',
    tipo: 'PEC' as const,
    descricao: 'Permite ao Governo Federal realocar até 30% das receitas vinculadas para despesas prioritárias e controle do endividamento público.',
    ritoVotacao: 'dois_turnos' as const,
    turnoAtual: 1,
    votosNecessariosCamara: 308,
    votosNecessariosSenado: 49,
    quorumPercentualMinimo: 60,
    quorumDescricao: 'Maioria Qualificada Constitucional (3/5 - 308 votos em 2 turnos)',
    impactoFiscal: 35,
    impactoPIB: 0.7,
    impactoPopularidade: -3,
    impactoIDH: -0.004,
    impactoMercado: 20,
    impactoAgro: 4,
    impactoEvangelicos: 2,
    impactoClasses: { classe_ab: 14, classe_c: 0, classe_de: -8 },
    dificuldadeAprovacao: 68,
    autor: 'Liderança do Governo no Congresso',
    comissoes: ['CDE', 'CFT', 'CCJC']
  },
  {
    titulo: 'PL da Tarifa Zero no Transporte Público Metropolitano',
    tipo: 'PL' as const,
    descricao: 'Institui fundo nacional cofinanciado pela União e Estados para garantir passe livre a estudantes e trabalhadores de baixa renda.',
    ritoVotacao: 'turno_unico' as const,
    votosNecessariosCamara: 257,
    votosNecessariosSenado: 41,
    quorumPercentualMinimo: 50,
    quorumDescricao: 'Maioria Simples (50% + 1 dos votos válidos)',
    impactoFiscal: -16,
    impactoPIB: 0.6,
    impactoPopularidade: 15,
    impactoIDH: 0.016,
    impactoInfraestrutura: 10,
    impactoEducacao: 6,
    impactoMercado: -3,
    impactoAgro: 0,
    impactoEvangelicos: 4,
    impactoClasses: { classe_ab: -4, classe_c: 12, classe_de: 20 },
    dificuldadeAprovacao: 58,
    autor: 'Frente Parlamentar em Defesa do Transporte Público',
    comissoes: ['CVT', 'CDU', 'CFT', 'CCJC']
  },
  {
    titulo: 'PL de Combate à Violência Contra a Mulher e Medidas Protetivas',
    tipo: 'PL' as const,
    descricao: 'Amplia a rede de delegacias da mulher 24h, agiliza medidas protetivas de urgência e cria auxílio emergencial habitacional.',
    ritoVotacao: 'turno_unico' as const,
    votosNecessariosCamara: 257,
    votosNecessariosSenado: 41,
    quorumPercentualMinimo: 50,
    quorumDescricao: 'Maioria Simples (50% + 1 dos votos válidos)',
    impactoFiscal: -4,
    impactoPIB: 0.1,
    impactoPopularidade: 14,
    impactoIDH: 0.012,
    impactoCriminalidade: -12, // Reduz violência contra a mulher
    impactoMercado: 0,
    impactoAgro: 2,
    impactoEvangelicos: 10,
    impactoClasses: { classe_ab: 6, classe_c: 14, classe_de: 16 },
    dificuldadeAprovacao: 30,
    autor: 'Bancada Feminina da Câmara dos Deputados',
    comissoes: ['CMULHER', 'CSPCCO', 'CCJC']
  },
  {
    titulo: 'PL do Marco Legal dos Jogos Responsáveis e Loterias',
    tipo: 'PL' as const,
    descricao: 'Regulamenta cassinos em resorts integrados, apostas e jogos, com tributação de 18% da receita bruta destinada à Saúde e Segurança.',
    ritoVotacao: 'turno_unico' as const,
    votosNecessariosCamara: 257,
    votosNecessariosSenado: 41,
    quorumPercentualMinimo: 50,
    quorumDescricao: 'Maioria Simples (50% + 1 dos votos válidos)',
    impactoFiscal: 22,
    impactoPIB: 0.7,
    impactoPopularidade: -4,
    impactoIDH: 0.005,
    impactoSaude: 6,
    impactoCriminalidade: 2,
    impactoMercado: 12,
    impactoAgro: 2,
    impactoEvangelicos: -22,
    impactoClasses: { classe_ab: 10, classe_c: -2, classe_de: -6 },
    dificuldadeAprovacao: 65,
    autor: 'Frente Parlamentar do Turismo e Desenvolvimento',
    comissoes: ['CTUR', 'CDE', 'CFT', 'CCJC']
  }
];

/**
 * Monthly progression of laws in Congress:
 * - Advances bills through their assigned permanent thematic committees (CRFB/88)
 * - Transitions bills to 'aguardando_pauta' once all committees approve
 * - Enforces RULE: EXACTLY AT MOST ONE law in 'pronta_votacao' per month
 * - Introduces new proposals into initial permanent committees
 */
export function advanceLegislativeMonth(state: GameState): {
  updatedLaws: LawProject[];
  newsItems: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
} {
  const laws = JSON.parse(JSON.stringify(state.leis || [])) as LawProject[];
  const newsItems: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];

  // 0. Unarchive bills from previous legislative years (Art. 67 da CF/88 - Princípio da Irenovabilidade)
  laws.forEach(l => {
    if (l.status === 'arquivada' && l.anoArquivamento && l.anoArquivamento < state.ano) {
      l.status = 'em_comissao';
      l.indiceComissaoAtual = 0;
      l.mesesEmDiscussao = 0;
      if (!l.comissoesTramitacao || l.comissoesTramitacao.length === 0) {
        l.comissoesTramitacao = ['CDE', 'CFT', 'CCJC'];
      }
      l.comissaoAtual = l.comissoesTramitacao[0];
      const firstCom = getComissaoBySigla(l.comissaoAtual);
      l.historicoTramitacao = [
        {
          comissaoSigla: l.comissaoAtual,
          comissaoNome: firstCom ? firstCom.nome : l.comissaoAtual,
          status: 'em_andamento',
          relator: `Dep. Relator (${firstCom?.partidoPresidente || 'Centrão'}) - Novo Ano`
        }
      ];
      newsItems.push({
        manchete: `🏛️ DESARQUIVAMENTO PARLAMENTAR: Iniciada a nova Sessão Legislativa (Ano ${state.ano}), o projeto "${l.titulo}" foi desarquivado (Art. 67 CF/88) e recomeça a tramitação nas Comissões.`,
        jornal: 'Diário Oficial do Congresso',
        tipo: 'neutra'
      });
    }
  });

  // 1. Advance bills through their Multi-Committee route (CRFB/88)
  const lawsByComissao: Record<string, LawProject[]> = {};

  laws.forEach(law => {
    if (law.status === 'em_comissao') {
      // Ensure committee route is initialized
      if (!law.comissoesTramitacao || law.comissoesTramitacao.length === 0) {
        law.comissoesTramitacao = ['CDE', 'CFT', 'CCJC'];
        law.indiceComissaoAtual = 0;
      }
      if (law.indiceComissaoAtual === undefined) {
        law.indiceComissaoAtual = 0;
      }
      
      const sigla = law.comissoesTramitacao[law.indiceComissaoAtual] || 'CCJC';
      law.comissaoAtual = sigla;

      if (!lawsByComissao[sigla]) lawsByComissao[sigla] = [];
      lawsByComissao[sigla].push(law);
    }
  });

  // Process queue for each commission
  Object.keys(lawsByComissao).forEach(sigla => {
    const queue = lawsByComissao[sigla];
    
    // VERIFICAR OBSTRUÇÃO DA OPOSIÇÃO / CENTRÃO DESCONTENTE
    const comissao = getComissaoBySigla(sigla);
    let isObstructed = false;
    let blockingParty = undefined;
    
    if (comissao && comissao.partidoPresidente) {
      const party = state.partidos.find(p => p.sigla === comissao.partidoPresidente);
      if (party) {
        // Bloqueio ocorre se a lealdade for muito baixa ou (popularidade baixa E não é base fiel)
        if (party.lealdade < 25 || ((state.popularidade?.geral ?? 50) < 35 && party.posicaoAtual !== 'base')) {
          isObstructed = true;
          blockingParty = party;
        }
      }
    }

    // Find if there's already an active law in this commission
    let activeLaw = queue.find(l => l.comissaoAtualAnaliseAtiva);

    // If no active law, pick one randomly
    if (!activeLaw && queue.length > 0) {
      activeLaw = queue[Math.floor(Math.random() * queue.length)];
      activeLaw.comissaoAtualAnaliseAtiva = true;
      activeLaw.mesesEmDiscussao = 0;
      // Lança 1d6 para o tempo de análise da comissão
      activeLaw.mesesNecessariosComissao = Math.floor(Math.random() * 6) + 1;
    }

    if (activeLaw) {
      if (isObstructed && blockingParty && activeLaw.origem !== 'oposicao') {
        // Lei não avança neste mês devido a obstrução na comissão
        const existingNews = newsItems.find(n => n.manchete.includes('OBSTRUÇÃO na'));
        if (!existingNews) {
           newsItems.push({
             manchete: `🛑 OBSTRUÇÃO na ${sigla}: Sob o comando do ${blockingParty.sigla}, a comissão travou o andamento do projeto "${activeLaw.titulo}" devido à crise política. Negocie cargos e emendas para destravar.`,
             jornal: 'Congresso em Foco',
             tipo: 'ruim'
           });
        }
        
        if (!activeLaw.historicoTramitacao) activeLaw.historicoTramitacao = [];
        const existingEtapa = activeLaw.historicoTramitacao.find(h => h.comissaoSigla === sigla);
        if (existingEtapa) {
           existingEtapa.status = 'pendente';
           existingEtapa.relator = `Relator (${blockingParty.sigla}) - OBSTRUÍDO`;
        }
      } else {
        activeLaw.mesesEmDiscussao = (activeLaw.mesesEmDiscussao || 0) + 1;
        const neededPerCommission = activeLaw.mesesNecessariosComissao || 1;

        // When committee debates finish
        if (activeLaw.mesesEmDiscussao >= neededPerCommission) {
        activeLaw.comissaoAtualAnaliseAtiva = false; // Reset the active flag so next month the commission picks another

        const currentComissaoSigla = activeLaw.comissoesTramitacao![activeLaw.indiceComissaoAtual!];
        const currentComissao = getComissaoBySigla(currentComissaoSigla);
        
        // Record this stage as completed in historico
        if (!activeLaw.historicoTramitacao) activeLaw.historicoTramitacao = [];
        const existingEtapa = activeLaw.historicoTramitacao.find(h => h.comissaoSigla === currentComissaoSigla);
        if (existingEtapa) {
          existingEtapa.status = 'concluido';
          existingEtapa.parecer = 'favoravel';
          existingEtapa.mesConclusao = state.mes;
        } else {
          activeLaw.historicoTramitacao.push({
            comissaoSigla: currentComissaoSigla,
            comissaoNome: currentComissao ? currentComissao.nome : currentComissaoSigla,
            status: 'concluido',
            parecer: 'favoravel',
            relator: `Dep. Relator (${currentComissao?.partidoPresidente || 'Base'})`,
            mesConclusao: state.mes
          });
        }

        // Check if there is a next committee in the route
        if (activeLaw.indiceComissaoAtual! + 1 < activeLaw.comissoesTramitacao!.length) {
          activeLaw.indiceComissaoAtual! += 1;
          activeLaw.mesesEmDiscussao = 0;
          activeLaw.mesesNecessariosComissao = undefined; // Will be set when picked by next commission
          
          const nextSigla = activeLaw.comissoesTramitacao![activeLaw.indiceComissaoAtual!];
          activeLaw.comissaoAtual = nextSigla;

          // Add next stage in historico
          const nextComissao = getComissaoBySigla(nextSigla);
          activeLaw.historicoTramitacao.push({
            comissaoSigla: nextSigla,
            comissaoNome: nextComissao ? nextComissao.nome : nextSigla,
            status: 'em_andamento',
            relator: `Dep. Relator (${nextComissao?.partidoPresidente || 'Centrão'})`
          });

          const hasParecerNews = newsItems.some(n => n.manchete.includes('Parecer aprovado na'));
          if (!hasParecerNews) {
            newsItems.push({
              manchete: `Parecer aprovado na ${currentComissaoSigla}: Projeto "${activeLaw.titulo}" avança e aguarda na fila da ${nextSigla}!`,
              jornal: 'Agência Câmara de Notícias',
              tipo: 'neutra'
            });
          }
        } else {
          // Finished ALL committees! Ready for Plenário backlog
          activeLaw.status = 'aguardando_pauta';
          activeLaw.comissaoAtual = 'Aguardando Pauta no Plenário';
          newsItems.push({
            manchete: `CCJC e Comissões de Mérito concluem análise de "${activeLaw.titulo}" — Matéria aprovada e apta para a Ordem do Dia do Plenário!`,
            jornal: 'Diário do Congresso',
            tipo: 'boa'
          });
        }
      }
    }
      }
  });

  // 2. ENFORCE RULE: EXACTLY AT MOST ONE PROPOSAL IN 'pronta_votacao' PER MONTH
  const currentProntaVotacao = laws.filter(l => l.status === 'pronta_votacao');

  // If there are multiple (e.g. from legacy state), keep only the first and send rest to 'aguardando_pauta'
  if (currentProntaVotacao.length > 1) {
    for (let i = 1; i < currentProntaVotacao.length; i++) {
      currentProntaVotacao[i].status = 'aguardando_pauta';
      currentProntaVotacao[i].comissaoAtual = 'Aguardando Pauta no Plenário';
    }
  } else if (currentProntaVotacao.length === 0) {
    // Determine the current calendar month (1 to 12)
    const calendarMonth = ((state.mes - 1) % 12) + 1;
    const isRecess = calendarMonth === 1 || calendarMonth === 7; // January and July are Legislative Recesses

    if (isRecess) {
      newsItems.push({
        manchete: `🏛️ RECESSO PARLAMENTAR: O Congresso Nacional entrou em recesso este mês. Nenhuma nova lei será votada no Plenário até o retorno dos parlamentares.`,
        jornal: 'Agência Câmara',
        tipo: 'neutra'
      });
    } else {
      // Pick the first available from 'aguardando_pauta' to be the single proposal of the new month
      const nextInLine = laws.find(l => l.status === 'aguardando_pauta');
      
      // To avoid having a law voted every single month and making the game repetitive, 
      // the Chamber President only puts a law on the agenda 35% of the time, simulating political pacing and negotiations.
      if (nextInLine && Math.random() < 0.35) {
        nextInLine.status = 'pronta_votacao';
        nextInLine.comissaoAtual = 'Plenário da Câmara (Ordem do Dia)';
        newsItems.push({
          manchete: `🏛️ ORDEM DO DIA DEFINIDA: O Presidente da Câmara pautou "${nextInLine.titulo}" como pauta única de deliberação do Plenário para este mês!`,
          jornal: 'Poder360',
          tipo: 'neutra'
        });
      }
    }
  }

  // 3. Organically introduce new bills into the permanent committees (40% chance per month)
  const totalActive = laws.filter(l => 
    l.status === 'em_comissao' || 
    l.status === 'aguardando_pauta' || 
    l.status === 'pronta_votacao' || 
    l.status === 'aguardando_sancao'
  ).length;

  if (totalActive < 7 && Math.random() < 0.6) {
    const unusedCatalog = CATALOG_LAWS.filter(c => !laws.some(l => l.id === c.id || l.titulo === c.titulo));
    
    if (unusedCatalog.length > 0) {
      const selected = JSON.parse(JSON.stringify(unusedCatalog[Math.floor(Math.random() * unusedCatalog.length)])) as LawProject;
      selected.status = 'em_comissao';
      selected.mesesEmDiscussao = 0;
      selected.indiceComissaoAtual = 0;
      selected.mesApresentacao = state.mes;
      if (!selected.comissoesTramitacao || selected.comissoesTramitacao.length === 0) {
        selected.comissoesTramitacao = ['CDE', 'CFT', 'CCJC'];
      }
      selected.comissaoAtual = selected.comissoesTramitacao[0];
      const initialCom = getComissaoBySigla(selected.comissaoAtual);
      selected.historicoTramitacao = [
        {
          comissaoSigla: selected.comissaoAtual,
          comissaoNome: initialCom ? initialCom.nome : selected.comissaoAtual,
          status: 'em_andamento',
          relator: `Dep. Relator (${initialCom?.partidoPresidente || 'Centrão'})`
        }
      ];
      laws.push(selected);

      newsItems.push({
        manchete: `Nova Proposição Protocolada: "${selected.titulo}" inicia tramitação na ${selected.comissaoAtual}`,
        jornal: 'Agência Câmara',
        tipo: 'neutra'
      });
    } else {
      // Pick dynamic template
      const dynamicTemplate = DYNAMIC_LAW_TEMPLATES[Math.floor(Math.random() * DYNAMIC_LAW_TEMPLATES.length)];
      const newDynamicId = `dyn_law_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const route = dynamicTemplate.comissoes || ['CDE', 'CFT', 'CCJC'];
      const firstCom = getComissaoBySigla(route[0]);

      const dynamicLaw: LawProject = {
        id: newDynamicId,
        titulo: dynamicTemplate.titulo,
        tipo: dynamicTemplate.tipo,
        descricao: dynamicTemplate.descricao,
        votosNecessariosCamara: dynamicTemplate.tipo === 'PEC' ? 308 : 257,
        votosNecessariosSenado: dynamicTemplate.tipo === 'PEC' ? 49 : 41,
        impactoFiscal: dynamicTemplate.impactoFiscal,
        impactoPIB: dynamicTemplate.impactoPIB,
        impactoPopularidade: dynamicTemplate.impactoPopularidade,
        impactoMercado: dynamicTemplate.impactoMercado,
        impactoAgro: dynamicTemplate.impactoAgro,
        impactoEvangelicos: dynamicTemplate.impactoEvangelicos,
        impactoClasses: dynamicTemplate.impactoClasses,
        dificuldadeAprovacao: dynamicTemplate.dificuldadeAprovacao,
        status: 'em_comissao',
        autor: dynamicTemplate.autor,
        comissoesTramitacao: route,
        indiceComissaoAtual: 0,
        comissaoAtual: route[0],
        mesesEmDiscussao: 0,
        mesesNecessariosComissao: 1,
        mesApresentacao: state.mes,
        historicoTramitacao: [
          {
            comissaoSigla: route[0],
            comissaoNome: firstCom ? firstCom.nome : route[0],
            status: 'em_andamento',
            relator: `Dep. Relator (${firstCom?.partidoPresidente || 'Centrão'})`
          }
        ]
      };
      laws.push(dynamicLaw);

      newsItems.push({
        manchete: `Proposição Protocolada: "${dynamicLaw.titulo}" distribuída para a ${dynamicLaw.comissaoAtual}`,
        jornal: 'Poder360',
        tipo: 'neutra'
      });
    }
  }

  return {
    updatedLaws: laws,
    newsItems
  };
}
