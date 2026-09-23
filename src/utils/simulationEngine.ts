import { GameState, Deputy, Party, PoliticalParty, LawProject, Trait } from '../types';
import { simularDesviosMensais, processarInqueritosMensais } from './desvioCorrupcaoLogic';
import { evaluateAndTriggerMonthlyEvents } from './eventEngine';
import { getPoliticianEffectiveStats, getAttributeModifier, getPragmatismImpact } from './politicianEvaluator';
import { evaluateLeadershipPartyFidelity, evaluatePragmatismBargain } from './congressEvaluator';

/**
 * TRAIT_IMPACT_MAP maps deputy traits to the relevant impact fields in LawProject
 * to determine the thematic interest alignment.
 */
const TRAIT_IMPACT_MAP: Record<string, { impactKey: keyof LawProject, weight: number }[]> = {
  'ruralista': [{ impactKey: 'impactoAgro', weight: 2.0 }],
  'sindicalista': [{ impactKey: 'impactoClasses', weight: 1.5 }],
  'tecnico': [{ impactKey: 'impactoMercado', weight: 1.0 }, { impactKey: 'impactoFiscal', weight: 0.8 }],
  'progressista': [{ impactKey: 'impactoIDH', weight: 15.0 }, { impactKey: 'impactoPopularidade', weight: 0.8 }, { impactKey: 'impactoMeioAmbiente', weight: 1.5 }],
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
  'visionary': [{ impactKey: 'impactoIDH', weight: 15.0 }, { impactKey: 'impactoPopularidade', weight: 0.8 }, { impactKey: 'impactoMeioAmbiente', weight: 1.5 }],
  'reactionary': [{ impactKey: 'impactoEvangelicos', weight: 2.0 }],
  'austerity_focused': [{ impactKey: 'impactoMercado', weight: 2.0 }, { impactKey: 'impactoFiscal', weight: 1.0 }],
  'nationalist': [{ impactKey: 'impactoAgro', weight: 2.0 }],
  'populist': [{ impactKey: 'impactoPopularidade', weight: 1.5 }],
  'pragmatic': [{ impactKey: 'impactoInfraestrutura', weight: 1.0 }],
  'charismatic': [{ impactKey: 'impactoPopularidade', weight: 1.5 }]
};

/**
 * Calculates the official voting stance of a political party on a specific Law Project.
 */
export function getPartyOfficialStance(party: Party, law: LawProject): 'FAVOR' | 'CONTRA' | 'ABSTENCAO' {
  if (party.orientacaoBancada) {
    if (party.orientacaoBancada === 'BASE') {
      return law.orientacaoGoverno === 'contraria' ? 'CONTRA' : 'FAVOR';
    }
    if (party.orientacaoBancada === 'OPOSICAO') {
      return law.orientacaoGoverno === 'contraria' ? 'FAVOR' : 'CONTRA';
    }
    return 'ABSTENCAO';
  }

  // Fallback based on party alignment position
  if (party.posicaoAtual === 'base') {
    return law.orientacaoGoverno === 'contraria' ? 'CONTRA' : 'FAVOR';
  }
  if (party.posicaoAtual === 'oposicao') {
    return law.orientacaoGoverno === 'contraria' ? 'FAVOR' : 'CONTRA';
  }

  // Centrão / Independent
  if (law.orientacaoGoverno === 'contraria') {
    return party.lealdade >= 60 ? 'CONTRA' : 'FAVOR';
  } else {
    return party.lealdade >= 50 ? 'FAVOR' : 'ABSTENCAO';
  }
}

/**
 * Computes individual vote intentions for all deputies on a law project using a weighted score matrix.
 * Fulfills Score = (Alinhamento Ideológico) + (Lealdade Governo) + (Interesse Temático) + (Impacto Emendas) - (Insatisfação Partidária/Ciúme)
 */
export function calculateDeputyVotes(state: GameState, law: LawProject): {
  votes: Record<string, 'FAVOR' | 'CONTRA' | 'ABSTENCAO'>;
  infidelities: string[];
  infidelityCount: number;
} {
  const votes: Record<string, 'FAVOR' | 'CONTRA' | 'ABSTENCAO'> = {};
  const infidelities: string[] = [];
  let infidelityCount = 0;

  const parties = state.partidos || [];
  const deputies = state.deputados || [];
  const agreements = state.acordosBarganha || [];

  // Active bargain agreements for this law or general governability
  const activePacts = agreements.filter(
    a => a.tipoPauta === 'governabilidade_geral' || a.leiId === law.id
  );

  // Efeitos das Competências Presidenciais (Articulação e Pragmatismo nos Bastidores)
  const presStats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const articulationMod = presStats ? getAttributeModifier(presStats.articulation) : 0;
  const pragmatismImpact = presStats ? getPragmatismImpact(presStats.pragmatism) : { pactFidelityMultiplier: 1, jealousyDampenerMultiplier: 1 };

  deputies.forEach(dep => {
    const party = parties.find(p => p.id === dep.partidoId);
    if (!party) {
      votes[dep.id] = 'ABSTENCAO';
      return;
    }

    // Inteligência Autônoma da Oposição (Fase 6): 
    // Se a aprovação presidencial estiver baixa (< 40%) e a economia em crise (inflação >= 5.5% ou desemprego >= 9%),
    // a oposição vota 100% em bloco contra Projetos do Executivo.
    const isPopularidadeBaixa = (state.popularidade?.geral || 50) < 40;
    const isEconomiaCrise = (state.economia?.inflation || 0) >= 5.5 || (state.economia?.unemployment || 0) >= 9.0;
    const isObstrucaoAtiva = isPopularidadeBaixa && isEconomiaCrise;

    if (isObstrucaoAtiva && party.posicaoAtual === 'oposicao' && law.origem === 'executivo') {
      votes[dep.id] = 'CONTRA';
      dep.votoProjetado = 'CONTRA';
      return;
    }

    // 1. Ideological Alignment Score (-25 to 25)
    let alignmentScore = 0;
    const espectro = party.espectro;

    if (espectro === 'direita' || espectro === 'extrema_direita' || espectro === 'centro_direita') {
      if ((law.impactoMercado || 0) > 0) alignmentScore += Math.min(10, (law.impactoMercado || 0) * 1.5);
      if ((law.impactoAgro || 0) > 0) alignmentScore += Math.min(10, (law.impactoAgro || 0) * 1.5);
      if ((law.impactoEvangelicos || 0) > 0) alignmentScore += Math.min(10, (law.impactoEvangelicos || 0) * 1.5);
      if ((law.impactoFiscal || 0) > 0) alignmentScore += Math.min(10, (law.impactoFiscal || 0) * 1.0);
      if ((law.impactoFiscal || 0) < 0) alignmentScore += Math.max(-15, (law.impactoFiscal || 0) * 1.2);
      if ((law.impactoCriminalidade || 0) < 0) alignmentScore += Math.min(10, Math.abs(law.impactoCriminalidade || 0) * 1.2);
    } else if (espectro === 'esquerda' || espectro === 'extrema_esquerda' || espectro === 'centro_esquerda') {
      if ((law.impactoIDH || 0) > 0) alignmentScore += Math.min(15, (law.impactoIDH || 0) * 20.0);
      if (law.impactoClasses?.classe_de && law.impactoClasses.classe_de > 0) {
        alignmentScore += Math.min(10, law.impactoClasses.classe_de * 1.5);
      }
      if (law.impactoClasses?.classe_c && law.impactoClasses.classe_c > 0) {
        alignmentScore += Math.min(5, law.impactoClasses.classe_c * 1.0);
      }
      if ((law.impactoSaude || 0) > 0) alignmentScore += Math.min(10, (law.impactoSaude || 0) * 1.5);
      if ((law.impactoEducacao || 0) > 0) alignmentScore += Math.min(10, (law.impactoEducacao || 0) * 1.5);
    } else {
      // Centro / Independents
      if ((law.impactoInfraestrutura || 0) > 0) alignmentScore += Math.min(12, (law.impactoInfraestrutura || 0) * 1.5);
      if ((law.impactoPIB || 0) > 0) alignmentScore += Math.min(12, (law.impactoPIB || 0) * 4.0);
      if ((law.impactoPopularidade || 0) > 0) alignmentScore += Math.min(8, (law.impactoPopularidade || 0) * 1.0);
    }
    alignmentScore = Math.max(-25, Math.min(25, alignmentScore));

    // 2. Government Loyalty Score (-30 to 30) com Liderança sobre Bancadas
    let loyaltyScore = 0;
    const orientacao = law.orientacaoGoverno || 'favoravel';
    const { partyFidelityMultiplier } = evaluateLeadershipPartyFidelity(state);
    const rawLoyalty = ((party.lealdade || 50) + (dep.fidelidadeGoverno || dep.lealdade || dep.opiniaoPresidente || 50)) / 2;
    const effectiveLoyalty = Math.min(100, Math.max(0, rawLoyalty * partyFidelityMultiplier));

    if (orientacao === 'favoravel') {
      if (party.posicaoAtual === 'base') {
        loyaltyScore = -10 + (effectiveLoyalty / 100) * 40; // -10 to 30
      } else if (party.posicaoAtual === 'centrao') {
        loyaltyScore = -20 + (effectiveLoyalty / 100) * 40; // -20 to 20
      } else {
        loyaltyScore = -30 + (effectiveLoyalty / 100) * 30; // -30 to 0
      }
    } else if (orientacao === 'contraria') {
      if (party.posicaoAtual === 'base') {
        loyaltyScore = 10 - (effectiveLoyalty / 100) * 40; // -30 to 10
      } else if (party.posicaoAtual === 'centrao') {
        loyaltyScore = 20 - (effectiveLoyalty / 100) * 40; // -20 to 20
      } else {
        loyaltyScore = 30 - (effectiveLoyalty / 100) * 30; // 0 to 30
      }
    }

    // Modulação por Articulação Política (Bônus de +1% por pt > 10; Penalidade de -5% por pt < 10)
    if (loyaltyScore > 0) {
      loyaltyScore = loyaltyScore * (1 + articulationMod);
    } else if (loyaltyScore < 0) {
      loyaltyScore = loyaltyScore * Math.max(0.4, 1 - (articulationMod * 0.5));
    }

    // 3. Thematic Faction Interest Score (-15 to 15)
    let themeScore = 0;
    dep.traits.forEach(trait => {
      const impacts = TRAIT_IMPACT_MAP[trait];
      if (impacts) {
        impacts.forEach(imp => {
          const val = typeof law[imp.impactKey] === 'number' ? (law[imp.impactKey] as number) : 0;
          themeScore += val * imp.weight;
        });
      }
    });
    themeScore = Math.max(-15, Math.min(15, themeScore));

    // 4. Amendments Received Score (0 to 30) com Pragmatismo nas Negociações
    const { emendaEfficacyMultiplier } = evaluatePragmatismBargain(state);
    let emendmentScore = Math.min(25, (dep.emendasRecebidas || 0) * 15.0 * emendaEfficacyMultiplier);
    
    // Add bonus if party is in an active bargain agreement for this vote (ampliado por Pragmatismo)
    const hasPact = activePacts.some(a => a.partidoId === party.id);
    if (hasPact) {
      emendmentScore += 10.0 * Math.max(0.5, pragmatismImpact.pactFidelityMultiplier);
    }

    // 5. Party Dissatisfaction / Jealousy Penalty (0 to 25 subtracted)
    let dissatisfactionPenalty = 0;
    if (party.insatisfacaoOrcamentaria) {
      dissatisfactionPenalty += 15;
    }
    
    // Pasta de Fachada / Ciúme Orçamentário: se o partido do deputado possui algum ministério ativo com orçamento < 3.000 Mi
    const hasFachada = state.ministros.some(m => m.partidoId === party.id && !m.cassadoPeloSTF && (m.orcamentoMinisterioMi || 0) < 3000);
    if (hasFachada) {
      dissatisfactionPenalty += 12; // Ciúme Orçamentário reduces supporting score
    }
    
    // Jealousy: if Centrao or Base and holds 0 ministries while other party holds >= 2 ministries
    const myMinistriesCount = state.ministros.filter(m => m.partidoId === party.id && !m.cassadoPeloSTF).length;
    if ((party.posicaoAtual === 'centrao' || party.posicaoAtual === 'base') && myMinistriesCount === 0) {
      const otherPartiesMinistries = parties.map(p => {
        if (p.id === party.id) return 0;
        return state.ministros.filter(m => m.partidoId === p.id && !m.cassadoPeloSTF).length;
      });
      const maxOtherMinistries = Math.max(...otherPartiesMinistries, 0);
      if (maxOtherMinistries >= 2) {
        dissatisfactionPenalty += 8; // jealousy penalty
      }
    }

    if (party.humorPresidente !== undefined) {
      dissatisfactionPenalty += Math.max(0, -party.humorPresidente / 10);
    }

    // Amortecimento ou exacerbação de atritos pelo Pragmatismo Presidencial
    dissatisfactionPenalty = dissatisfactionPenalty * pragmatismImpact.jealousyDampenerMultiplier;
    dissatisfactionPenalty = Math.min(30, dissatisfactionPenalty);

    // Score synthesis
    const finalScore = 30 + alignmentScore + loyaltyScore + themeScore + emendmentScore - dissatisfactionPenalty;
    const clampedScore = Math.max(0, Math.min(100, finalScore));

    // Threshold evaluation
    let vote: 'FAVOR' | 'CONTRA' | 'ABSTENCAO' = 'ABSTENCAO';
    if (law.tipo === 'PEC') {
      if (clampedScore >= 68) vote = 'FAVOR';
      else if (clampedScore <= 45) vote = 'CONTRA';
    } else {
      if (clampedScore >= 50) vote = 'FAVOR';
      else if (clampedScore <= 35) vote = 'CONTRA';
    }

    votes[dep.id] = vote;
    dep.votoProjetado = vote; // Persist projection in entity

    // Record infidelity if voted against party official stance
    const officialStance = getPartyOfficialStance(party, law);
    if (officialStance !== 'ABSTENCAO' && vote !== officialStance) {
      infidelities.push(dep.nome);
      infidelityCount++;
    }
  });

  return { votes, infidelities, infidelityCount };
}

/**
 * Directs amendment funds directly to a specific deputy ID, raising their loyalty.
 */
export function allocateIndividualAmendment(
  state: GameState,
  deputyId: string,
  amountBi: number
): GameState {
  const next = JSON.parse(JSON.stringify(state)) as GameState;

  if ((next.economia.orcamentoLivre || 0) < amountBi) {
    // Budget insufficient, fail gracefully
    return next;
  }

  // Deduct from free budget
  next.economia.orcamentoLivre = parseFloat((next.economia.orcamentoLivre - amountBi).toFixed(3));

  const deputy = next.deputados.find(d => d.id === deputyId);
  if (deputy) {
    deputy.emendasRecebidas = parseFloat(((deputy.emendasRecebidas || 0) + amountBi).toFixed(3));
    deputy.fidelidadeGoverno = Math.min(100, (deputy.fidelidadeGoverno || 50) + Math.round(amountBi * 25));
    deputy.lealdade = Math.min(100, (deputy.lealdade || 50) + Math.round(amountBi * 25));
    deputy.opiniaoPresidente = Math.min(100, (deputy.opiniaoPresidente || 50) + Math.round(amountBi * 30));

    // Slightly boost party loyalty as well
    const party = next.partidos.find(p => p.id === deputy.partidoId);
    if (party) {
      party.lealdade = Math.min(100, party.lealdade + Math.round(amountBi * 5.0));
    }
  }

  return next;
}

/**
 * Calculates the average party bench loyalty based on satisfaction with the budget of managed ministries.
 */
export function calculatePartyLobby(state: GameState, partyId: string): number {
  const party = state.partidos.find(p => p.id === partyId);
  if (!party) return 50;

  // Find all ministries controlled by ministers of this party
  const partyMinistries = state.ministros.filter(
    m => m.partidoId === partyId && !m.cassadoPeloSTF
  );

  const totalSeats = party.deputados || 10;

  if (partyMinistries.length === 0) {
    // Base/Centrao parties with no ministries feel neglected
    if (party.posicaoAtual === 'base' || party.posicaoAtual === 'centrao') {
      return 35; 
    }
    // Opposition doesn't care about portfolios
    return party.lealdade || 20;
  }

  const totalBudgetMi = partyMinistries.reduce(
    (sum, m) => sum + (m.orcamentoMinisterioMi || 0), 
    0
  );

  const budgetPerSeat = totalBudgetMi / totalSeats;
  const lobbySatisfaction = Math.min(100, Math.round(35 + budgetPerSeat / 15));

  return lobbySatisfaction;
}

/**
 * Handles the sequential monthly simulation tick (economy, corruption, public opinion, event triggers).
 */
export function processMonthlyTick(state: GameState): GameState {
  let next = JSON.parse(JSON.stringify(state)) as GameState;

  // ==========================================
  // 1. MACROECONOMIC FLUCTUATIONS
  // ==========================================
  const eco = next.economia;

  // High Selic cools down inflation and PIB, increases unemployment
  if (eco.selic > 11.0) {
    eco.inflation = parseFloat(Math.max(2.0, eco.inflation - 0.05).toFixed(2));
    eco.pibGrowth = parseFloat(Math.max(-2.5, eco.pibGrowth - 0.04).toFixed(2));
    eco.unemployment = parseFloat(Math.min(15.0, eco.unemployment + 0.03).toFixed(2));
  } 
  // Low Selic heats economy, risk of inflation spike
  else if (eco.selic < 7.0) {
    eco.inflation = parseFloat(Math.min(12.0, eco.inflation + 0.08).toFixed(2));
    eco.pibGrowth = parseFloat(Math.min(6.5, eco.pibGrowth + 0.05).toFixed(2));
    eco.unemployment = parseFloat(Math.max(4.0, eco.unemployment - 0.04).toFixed(2));
  }

  // Debt pressure spikes dollar exchange and inflation
  if (eco.dividaPib > 78.0) {
    eco.dolar = parseFloat(Math.min(6.5, eco.dolar + 0.02).toFixed(2));
    eco.inflation = parseFloat(Math.min(12.0, eco.inflation + 0.03).toFixed(2));
  }

  // Confidence impacts
  if (eco.confiancaEmpresarial > 60) {
    eco.pibGrowth = parseFloat(Math.min(6.5, eco.pibGrowth + 0.03).toFixed(2));
    eco.unemployment = parseFloat(Math.max(4.0, eco.unemployment - 0.02).toFixed(2));
  } else if (eco.confiancaEmpresarial < 45) {
    eco.pibGrowth = parseFloat(Math.max(-2.5, eco.pibGrowth - 0.05).toFixed(2));
    eco.unemployment = parseFloat(Math.min(15.0, eco.unemployment + 0.03).toFixed(2));
  }

  // Accumulate debt from primary deficits
  if (eco.superavitDeficit < 0) {
    eco.dividaPib = parseFloat(Math.min(100.0, eco.dividaPib + Math.abs(eco.superavitDeficit) / 450).toFixed(2));
  } else if (eco.superavitDeficit > 0) {
    eco.dividaPib = parseFloat(Math.max(45.0, eco.dividaPib - eco.superavitDeficit / 450).toFixed(2));
  }

  // Geopolitical Macroeconomic Impact
  if (next.countries) {
    const china = next.countries['china'];
    const eua = next.countries['eua'];
    
    let geoPibDrag = 0;
    let geoInflaPress = 0;

    if (china) {
      if (china.relacaoDiplomatica < 40) {
        // China represents our largest commodities buyer. Weak relations hurts export PIB
        geoPibDrag += (40 - china.relacaoDiplomatica) * 0.003;
        geoInflaPress += (40 - china.relacaoDiplomatica) * 0.0025; // Import costs of electronics/inputs
      } else if (china.relacaoDiplomatica > 75) {
        geoPibDrag -= 0.04; // small boost
      }
    }

    if (eua) {
      if (eua.relacaoDiplomatica < 40) {
        // Weak relations with USA hurts dollar and industrial inputs
        geoPibDrag += (40 - eua.relacaoDiplomatica) * 0.002;
        geoInflaPress += (40 - eua.relacaoDiplomatica) * 0.002;
      } else if (eua.relacaoDiplomatica > 75) {
        geoPibDrag -= 0.03;
      }
    }

    eco.pibGrowth = parseFloat(Math.max(-2.5, eco.pibGrowth - geoPibDrag).toFixed(2));
    eco.inflation = parseFloat(Math.min(12.0, eco.inflation + geoInflaPress).toFixed(2));
  }

  // ==========================================
  // 2. CORRUPTION RISK AND DEVIATION SIMULATION
  // ==========================================
  const corruptionResult = simularDesviosMensais(next);
  next = corruptionResult.updatedState;

  const pgrResult = processarInqueritosMensais(next);
  next = pgrResult.updatedState;

  // Add corruption news to recent notices
  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift(...corruptionResult.noticias);
  next.noticiasRecentes.unshift(...pgrResult.noticias);

  // ==========================================
  // 3. PUBLIC OPINION & POPULARITY REJECTION
  // ==========================================
  let approvalChange = 0;

  // PIB effect
  if (eco.pibGrowth > 2.0) {
    approvalChange += (eco.pibGrowth - 2.0) * 0.7;
  } else {
    approvalChange -= (2.0 - eco.pibGrowth) * 0.5;
  }

  // Inflation effect
  if (eco.inflation > 4.5) {
    approvalChange -= (eco.inflation - 4.5) * 0.8;
  }

  // Unemployment effect
  if (eco.unemployment > 7.0) {
    approvalChange -= (eco.unemployment - 7.0) * 1.0;
  }

  // Dollar effect
  if (eco.dolar > 5.50) {
    approvalChange -= (eco.dolar - 5.50) * 0.4;
  }

  // Corruption inquiries effect
  const activeInquiries = next.pgr?.investigacoesAtivas?.length || 0;
  approvalChange -= activeInquiries * 0.3;

  next.popularidade.geral = Math.max(5, Math.min(95, Math.round(next.popularidade.geral + approvalChange)));
  
  // Rejection change is asymmetric and correlates with negatives
  let rejectionChange = -approvalChange * 0.85;
  if (eco.inflation > 5.5 || eco.unemployment > 8.5) {
    rejectionChange += 1.0; // inflation/unemployment frustration spikes rejection faster
  }
  next.popularidade.rejeicao = Math.max(5, Math.min(95, Math.round(next.popularidade.rejeicao + rejectionChange)));

  // ==========================================
  // 4. VERIFY STATIC EVENT TRIGGERS
  // ==========================================
  next = evaluateAndTriggerMonthlyEvents(next);

  return next;
}
