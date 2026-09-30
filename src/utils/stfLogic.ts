import { GameState, LawProject, STFJustice, Jurist, STFNominationProcess, PoliticalParty } from '../types';
import { consumePresidentialAction } from './actionLogic';
import { generateSabatinaQuestionsForJurist } from '../data/sabatinaPerguntas';
import { JURISTAS_DATABASE } from '../data/juristasDatabase';
import { getPoliticianDynamicAge } from './politicianEvaluator';

export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export interface PrincipleConflictResult {
  conflicts: boolean;
  conflictScore: number;
  motivo: string;
  tipoAcao: 'ADI' | 'ADPF';
}

/**
 * Avalia se um projeto de lei vai frontalmente contra os princípios ideológicos ou bases de um partido político.
 */
export function evaluatePartyPrincipleConflict(
  party: PoliticalParty,
  law: LawProject,
  isVetoOverride: boolean = false
): PrincipleConflictResult {
  // Se for derrubada de veto pelo Congresso, partidos fiéis à Presidência veem usurpação de competência privativa
  if (isVetoOverride) {
    const fiscalRisk = Math.abs(law.impactoFiscal || 0);
    return {
      conflicts: true,
      conflictScore: 45 + fiscalRisk * 1.5,
      motivo: 'Vício formal de iniciativa privativa do Presidente da República (Art. 61, §1º da CF) e risco ao equilíbrio fiscal da União decorrente da derrubada de veto.',
      tipoAcao: 'ADI'
    };
  }

  let conflictScore = 0;
  const reasons: string[] = [];

  const isLeft = party.espectro === 'esquerda' || party.espectro === 'extrema_esquerda' || party.espectro === 'centro_esquerda';
  const isRight = party.espectro === 'direita' || party.espectro === 'extrema_direita' || party.espectro === 'centro_direita' || (party.espectro as string) === 'liberal';
  const isCenter = party.espectro === 'centro' || party.posicaoAtual === 'centrao';

  if (isLeft) {
    // Esquerda: atritos com cortes sociais, perdas a sindicatos/servidores, degradação ambiental e privatizações
    if (law.impactoClasses?.classe_de && law.impactoClasses.classe_de < 0) {
      conflictScore += Math.abs(law.impactoClasses.classe_de) * 2.5;
      reasons.push('Afronta aos direitos sociais pétreos e vulnerabilização da população de baixa renda (Art. 6º da CF)');
    }
    if (law.impactoGrupos?.sindicatos && law.impactoGrupos.sindicatos < -2) {
      conflictScore += Math.abs(law.impactoGrupos.sindicatos) * 2.5;
      reasons.push('Desmonte de garantias trabalhistas e da autonomia da representação sindical (Art. 8º da CF)');
    }
    if (law.impactoGrupos?.servidores && law.impactoGrupos.servidores < -3) {
      conflictScore += Math.abs(law.impactoGrupos.servidores) * 2.0;
      reasons.push('Ataque a direitos e prerrogativas do funcionalismo público');
    }
    if (law.impactoGrupos?.operarios && law.impactoGrupos.operarios < -3) {
      conflictScore += Math.abs(law.impactoGrupos.operarios) * 2.0;
      reasons.push('Precarização das relações de trabalho e redução do poder de compra operário');
    }
    if (law.impactoMeioAmbiente && law.impactoMeioAmbiente < -2) {
      conflictScore += Math.abs(law.impactoMeioAmbiente) * 2.8;
      reasons.push('Retrocesso socioambiental e descumprimento do dever estatal de preservação ecológica (Art. 225 da CF)');
    }
    if ((law.impactoEducacao && law.impactoEducacao < -4) || (law.impactoSaude && law.impactoSaude < -4)) {
      conflictScore += 24;
      reasons.push('Afronta aos pisos constitucionais vinculados da saúde e da educação');
    }
    if (law.impactoIDH && law.impactoIDH < 0) {
      conflictScore += 18;
      reasons.push('Aprofundamento das desigualdades sociais e ofensa à dignidade da pessoa humana');
    }
  } else if (isRight) {
    // Direita: atritos com aumento de impostos, rombo orçamentário, intervenção no agro, desarmamento ou pautas progressistas
    if ((law.impactoMercado && law.impactoMercado < -3) || (law.impactoClasses?.classe_ab && law.impactoClasses.classe_ab < -4)) {
      conflictScore += 25;
      reasons.push('Confisco tributário, aumento abusivo de tributos e violação da livre iniciativa (Arts. 150 e 170 da CF)');
    }
    if (law.impactoFiscal && law.impactoFiscal < -10) {
      conflictScore += Math.abs(law.impactoFiscal) * 1.6;
      reasons.push('Violação flagrante da responsabilidade fiscal e criação de despesas orçamentárias desmedidas');
    }
    if (law.impactoAgro && law.impactoAgro < -3) {
      conflictScore += 30;
      reasons.push('Insegurança jurídica no campo e afronta às garantias constitucionais da propriedade privada (Art. 5º, XXII da CF)');
    }
    if (law.impactoEvangelicos && law.impactoEvangelicos < -4) {
      conflictScore += 25;
      reasons.push('Violação da liberdade religiosa e imposição de pautas morais contrárias aos valores da família');
    }
    if (law.impactoGrupos?.militares_seguranca && law.impactoGrupos.militares_seguranca < -4) {
      conflictScore += 22;
      reasons.push('Desmonte de garantias das forças de segurança pública e enfraquecimento da ordem penal');
    }
    if (law.impactoGrupos?.empresarios && law.impactoGrupos.empresarios < -4) {
      conflictScore += 20;
      reasons.push('Excessiva burocracia e intervenção estatal indevida na atividade econômica');
    }
  } else if (isCenter) {
    // Centro / Centrão
    if (law.impactoFiscal && law.impactoFiscal < -18) {
      conflictScore += 28;
      reasons.push('Risco fiscal sistêmico e irresponsabilidade com as contas públicas da União');
    }
    if (law.impactoClasses?.classe_c && law.impactoClasses.classe_c < -6) {
      conflictScore += 20;
      reasons.push('Sobrecarga desproporcional à classe média brasileira');
    }
  }

  // Verifica lesão direta a bases corporativas e setoriais nas quais o partido possui afinidade (>= 65%)
  if (party.alinhamentoSetores && law.impactoGrupos) {
    Object.entries(law.impactoGrupos).forEach(([grp, val]) => {
      const g = grp as keyof typeof party.alinhamentoSetores;
      if (party.alinhamentoSetores[g] && party.alinhamentoSetores[g] >= 65 && typeof val === 'number' && val <= -3) {
        conflictScore += Math.abs(val) * 2 + 15;
        const grpFormat = grp.replace('_', ' ');
        if (!reasons.some(r => r.toLowerCase().includes(grpFormat))) {
          reasons.push(`Lesão injustificada aos interesses e prerrogativas do segmento de ${grpFormat}`);
        }
      }
    });
  }

  const conflicts = conflictScore >= 16;
  const motivo = reasons[0] || 'Inconstitucionalidade material e ofensa aos princípios republicanos da Carta de 1988.';
  const tipoAcao = (law.tipo === 'PEC' || conflictScore > 35) ? 'ADI' : 'ADPF';

  return {
    conflicts,
    conflictScore,
    motivo,
    tipoAcao
  };
}

/**
 * Avalia se partidos de oposição ou partidos da base acionam o STF para tentar reverter uma lei
 * a depender do relacionamento (lealdade) com o Presidente da República e dos princípios do partido.
 */
export function checkAndTriggerPartyJudicialization(
  state: GameState,
  law: LawProject,
  context: 'sancao' | 'promulgacao_pec' | 'derrubada_veto'
): { state: GameState; judicialized: boolean; partySigla?: string; message?: string } {
  if (law.judicializada || law.status === 'judicializada_stf' || law.status === 'arquivada') {
    return { state, judicialized: false };
  }

  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const targetLaw = (next.leis || []).find(l => l.id === law.id);
  if (!targetLaw) return { state, judicialized: false };

  const parties = next.partidos || [];
  let candidateParty: PoliticalParty | null = null;
  let candidateConflict: PrincipleConflictResult | null = null;
  let candidateSide: 'oposicao' | 'base' = 'oposicao';

  // CENÁRIO 1: Derrubada de Veto Presidencial pelo Congresso
  // Partidos da BASE leais ao Presidente acionam o STF para salvar a autoridade do Planalto
  if (context === 'derrubada_veto' || targetLaw.vetoDerrubado) {
    const baseParties = parties.filter(p => p.posicaoAtual === 'base');
    baseParties.sort((a, b) => b.lealdade - a.lealdade);

    for (const p of baseParties) {
      // Chance proporcional à lealdade partidária (sem valores inflados fixos de 70%-90%)
      const chance = Math.max(0.10, Math.min(0.55, (p.lealdade * 0.60) / 100));

      if (Math.random() < chance) {
        candidateParty = p;
        candidateSide = 'base';
        candidateConflict = {
          conflicts: true,
          conflictScore: 40 + Math.round(p.lealdade * 0.3),
          motivo: 'Vício formal de iniciativa privativa do Presidente da República (Art. 61, §1º da CF) e violação da responsabilidade fiscal decorrente da derrubada de veto.',
          tipoAcao: 'ADI'
        };
        break;
      }
    }
  }

  // CENÁRIO 2: Lei sancionada ou promulgada (PEC)
  if (!candidateParty) {
    // 2A: Partidos de OPOSIÇÃO verificam se a lei aprovada vai contra seus princípios
    const oposicaoParties = parties.filter(p => p.posicaoAtual === 'oposicao');
    const evaluatedOposicao = oposicaoParties
      .map(p => ({
        party: p,
        eval: evaluatePartyPrincipleConflict(p, targetLaw, false)
      }))
      .filter(item => item.eval.conflicts);

    evaluatedOposicao.sort((a, b) => b.eval.conflictScore - a.eval.conflictScore);

    for (const item of evaluatedOposicao) {
      const p = item.party;
      // Probabilidade modulada dinamicamente: distância da lealdade + gravidade do conflito ideológico
      const oppositionScore = 100 - p.lealdade;
      const conflictWeight = Math.min(50, item.eval.conflictScore);
      const chance = Math.max(0.08, Math.min(0.58, ((oppositionScore * 0.35) + (conflictWeight * 0.50)) / 100));

      if (Math.random() < chance) {
        candidateParty = p;
        candidateSide = 'oposicao';
        candidateConflict = item.eval;
        break;
      }
    }

    // 2B: Se a oposição não judicializou, avalia RACHA NA BASE (partidos aliados contrariados pela lei sancionada)
    if (!candidateParty) {
      const baseParties = parties.filter(p => p.posicaoAtual === 'base');
      const evaluatedBase = baseParties
        .map(p => ({
          party: p,
          eval: evaluatePartyPrincipleConflict(p, targetLaw, false)
        }))
        .filter(item => item.eval.conflicts && item.eval.conflictScore >= 20);

      evaluatedBase.sort((a, b) => b.eval.conflictScore - a.eval.conflictScore);

      for (const item of evaluatedBase) {
        const p = item.party;
        // Racha na base ocorre apenas quando a lealdade está criticamente desgastada (< 42%) e a lei fere suas bandeiras
        if (p.lealdade < 42) {
          const chance = Math.max(0.05, Math.min(0.35, (((42 - p.lealdade) * 0.55) + (item.eval.conflictScore * 0.35)) / 100));
          if (Math.random() < chance) {
            candidateParty = p;
            candidateSide = 'base';
            candidateConflict = item.eval;
            break;
          }
        }
      }
    }

    // 2C: Centrão / Não-alinhados também podem judicializar se o relacionamento for baixo e a pauta ferir princípios
    if (!candidateParty) {
      const centraoParties = parties.filter(p => p.posicaoAtual === 'centrao');
      const evaluatedCentrao = centraoParties
        .map(p => ({
          party: p,
          eval: evaluatePartyPrincipleConflict(p, targetLaw, false)
        }))
        .filter(item => item.eval.conflicts && item.eval.conflictScore >= 25);

      evaluatedCentrao.sort((a, b) => b.eval.conflictScore - a.eval.conflictScore);

      for (const item of evaluatedCentrao) {
        const p = item.party;
        if (p.lealdade < 38) {
          const chance = Math.max(0.05, Math.min(0.30, ((38 - p.lealdade) * 0.6) / 100));
          if (Math.random() < chance) {
            candidateParty = p;
            candidateSide = 'oposicao';
            candidateConflict = item.eval;
            break;
          }
        }
      }
    }
  }

  // Se algum partido decidiu judicializar no STF:
  if (candidateParty && candidateConflict) {
    const d20 = Math.floor(Math.random() * 8) + 2; // Prazo de 2 a 10 meses
    const liminarConcedida = Math.random() < 0.40; // 40% de chance de medida cautelar/liminar

    targetLaw.status = 'judicializada_stf';
    targetLaw.judicializada = true;
    targetLaw.d20Rolado = d20;
    targetLaw.mesesRestantesSTF = d20;
    targetLaw.tipoJudicializacao = 'inconstitucionalidade_direta';
    targetLaw.liminarConcedida = liminarConcedida;
    targetLaw.autorJudicializacao = {
      partidoId: candidateParty.id,
      partidoSigla: candidateParty.sigla,
      tipoAcao: candidateConflict.tipoAcao,
      lado: candidateSide,
      motivo: candidateConflict.motivo,
      relacaoComPresidente: candidateParty.lealdade
    };

    targetLaw.comissaoAtual = `⚖️ STF - ${candidateConflict.tipoAcao} ajuizada pelo ${candidateParty.sigla} (${candidateSide === 'oposicao' ? 'Oposição' : 'Base Aliada'})`;

    // Impacto institucional: clima de judicialização desgasta harmonia do STF
    next.stf.climaHarmonia = Math.max(10, next.stf.climaHarmonia - 5);

    if (!next.noticiasRecentes) next.noticiasRecentes = [];

    let manchete = '';
    if (candidateSide === 'oposicao') {
      manchete = `⚖️ ${candidateConflict.tipoAcao} NO STF: Bancada do ${candidateParty.sigla} (Oposição) ajuíza ação no Supremo para anular a Lei "${targetLaw.titulo}"! Motivo: ${candidateConflict.motivo}. Relação com Planalto: ${candidateParty.lealdade}% (Oposição). Prazo estimado: ${d20} meses.`;
    } else if (context === 'derrubada_veto' || targetLaw.vetoDerrubado) {
      manchete = `⚖️ BASE GOVERNISTA ACIONA O STF: Bancada do ${candidateParty.sigla} (Base Aliada) protocola ${candidateConflict.tipoAcao} no Supremo para anular a promulgação de "${targetLaw.titulo}" imposta pelo Congresso!`;
    } else {
      manchete = `⚖️ RACHA NA BASE NO STF: Inconformado com a aprovação de "${targetLaw.titulo}", o partido aliado ${candidateParty.sigla} (Lealdade: ${candidateParty.lealdade}%) recorre ao Supremo contra a norma! Motivo: ${candidateConflict.motivo}`;
    }

    if (liminarConcedida) {
      manchete += ` [⚠️ LIMINAR: Relator suspende temporariamente os efeitos da norma!]`;
    }

    next.noticiasRecentes.unshift({
      manchete,
      jornal: 'Consultor Jurídico (ConJur)',
      tipo: candidateSide === 'oposicao' ? 'ruim' : 'neutra'
    });

    return {
      state: next,
      judicialized: true,
      partySigla: candidateParty.sigla,
      message: manchete
    };
  }

  return { state, judicialized: false };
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

/**
 * Calcula a propensão e o voto individual de um Ministro do STF no Plenário,
 * integrando os 3 Pilares Constitucionais:
 * 1. Aprovação do Governo (Popularidade Geral e Governabilidade no Congresso)
 * 2. Relação Governo-Ministro (Alinhamento individual, audiências no Planalto, quem indicou e harmonia institucional)
 * 3. Ideologia e Perfil do Ministro vs. Conteúdo da Norma Julgada
 */
export function calculateSTFJusticeVote(
  just: STFJustice,
  law: LawProject,
  state: GameState,
  isAcaoContraGoverno: boolean,
  autor?: LawProject['autorJudicializacao']
): {
  voto: 'sim' | 'nao';
  justificativa: string;
  scoreAprovacao: number;
  scoreRelacao: number;
  scoreIdeologico: number;
  chanceSimPct: number;
} {
  // =========================================================================
  // PILAR 1: APROVAÇÃO DO GOVERNO (Legitimidade Popular e Apoio Político)
  // =========================================================================
  const popularidade = state.popularidade?.geral ?? 50;
  const governabilidade = state.congresso?.governabilidade ?? 50;

  // Governos com alta aprovação (ex: 65%+) geram deferência institucional do Judiciário;
  // Governos impopulares (< 35%) sofrem maior controle de constitucionalidade e limites do STF.
  const pesoPopularidade = (popularidade - 50) * 0.35; // [-17.5 a +17.5]
  const pesoGovernabilidade = (governabilidade - 50) * 0.15; // [-7.5 a +7.5]
  const scoreAprovacao = Number((pesoPopularidade + pesoGovernabilidade).toFixed(1));

  // =========================================================================
  // PILAR 2: RELAÇÃO GOVERNO-MINISTROS (Alinhamento, Diálogo e Harmonia)
  // =========================================================================
  const alinhamento = just.alinhamento ?? 50;
  const climaHarmonia = state.stf?.climaHarmonia ?? 50;

  const pesoAlinhamento = (alinhamento - 50) * 0.45; // [-22.5 a +22.5]
  const pesoHarmonia = (climaHarmonia - 50) * 0.15; // [-7.5 a +7.5]

  // Bônus por audiências institucionais mantidas pelo Presidente com o Ministro (+3 por audiência, até +12)
  const audienciasBonus = Math.min(12, (just.audienciasRealizadas || 0) * 3);

  // Bônus se indicado pelo atual Governo (+10)
  const isIndicadoPeloGoverno = (
    just.indicadoPor?.toLowerCase().includes('atual') ||
    (state.presidente?.nome && just.indicadoPor?.toLowerCase().includes(state.presidente.nome.toLowerCase())) ||
    (state.presidente?.sobrenome && just.indicadoPor?.toLowerCase().includes(state.presidente.sobrenome.toLowerCase()))
  );
  const indicadoBonus = isIndicadoPeloGoverno ? 10 : 0;

  const scoreRelacao = Number((pesoAlinhamento + pesoHarmonia + audienciasBonus + indicadoBonus).toFixed(1));

  // =========================================================================
  // PILAR 3: IDEOLOGIA E PERFIL DO MINISTRO vs. CONTEÚDO DA LEI
  // Avalia se o ministro considera a lei constitucionalmente virtuosa (+score)
  // ou inconstitucional/ofensiva aos seus princípios (-score).
  // =========================================================================
  let scoreIdeologico = 0;
  const motivosIdeologicos: string[] = [];

  const perfil = just.perfil;

  if (perfil === 'progressista') {
    // Progressista: Defesa de direitos sociais (Classes D/E), meio ambiente, educação, saúde e sindicatos
    if (law.impactoClasses?.classe_de && law.impactoClasses.classe_de < 0) {
      scoreIdeologico -= 22;
      motivosIdeologicos.push('vedação ao retrocesso social de camadas vulneráveis (Art. 6º)');
    } else if (law.impactoClasses?.classe_de && law.impactoClasses.classe_de > 0) {
      scoreIdeologico += 18;
      motivosIdeologicos.push('ampliação da justiça distributiva e dignidade humana');
    }

    if (law.impactoMeioAmbiente && law.impactoMeioAmbiente < 0) {
      scoreIdeologico -= 24;
      motivosIdeologicos.push('violação do dever estatal de preservação ecológica (Art. 225)');
    } else if (law.impactoMeioAmbiente && law.impactoMeioAmbiente > 0) {
      scoreIdeologico += 16;
    }

    if (law.impactoGrupos?.sindicatos && law.impactoGrupos.sindicatos < -2) {
      scoreIdeologico -= 18;
      motivosIdeologicos.push('ofensa à autonomia da representação dos trabalhadores (Art. 8º)');
    }

    if ((law.impactoSaude && law.impactoSaude < -3) || (law.impactoEducacao && law.impactoEducacao < -3)) {
      scoreIdeologico -= 20;
      motivosIdeologicos.push('risco ao piso constitucional da saúde e educação');
    }
  } else if (perfil === 'conservador') {
    // Conservador: Defesa da livre iniciativa, equilíbrio orçamentário, agro, valores da família e ordem penal
    if ((law.impactoMercado && law.impactoMercado < -3) || (law.impactoClasses?.classe_ab && law.impactoClasses.classe_ab < -5)) {
      scoreIdeologico -= 24;
      motivosIdeologicos.push('intervenção excessiva e confisco tributário à livre iniciativa (Arts. 150 e 170)');
    } else if (law.impactoMercado && law.impactoMercado > 2) {
      scoreIdeologico += 18;
      motivosIdeologicos.push('respeito à segurança jurídica e à liberdade econômica');
    }

    if (law.impactoEvangelicos && law.impactoEvangelicos < -3) {
      scoreIdeologico -= 25;
      motivosIdeologicos.push('ofensa à liberdade de consciência e valores morais tradicionais');
    } else if (law.impactoEvangelicos && law.impactoEvangelicos > 0) {
      scoreIdeologico += 18;
    }

    if (law.impactoAgro && law.impactoAgro < -3) {
      scoreIdeologico -= 22;
      motivosIdeologicos.push('ameaça à segurança do direito de propriedade no campo (Art. 5º, XXII)');
    }

    if (law.impactoFiscal && law.impactoFiscal < -12) {
      scoreIdeologico -= 18;
      motivosIdeologicos.push('afronta à responsabilidade orçamentária');
    }

    if (law.impactoCriminalidade && law.impactoCriminalidade < 0) {
      scoreIdeologico += 15;
      motivosIdeologicos.push('reforço da segurança pública e combate ao crime');
    }
  } else if (perfil === 'garantista') {
    // Garantista: Devido processo legal, presunção de inocência e proporcionalidade penal
    if (law.impactoCriminalidade && law.impactoCriminalidade < -10) {
      // Leis penais excessivamente duras/punitivistas
      scoreIdeologico -= 20;
      motivosIdeologicos.push('desproporcionalidade punitiva e risco a direitos e garantias individuais (Art. 5º)');
    } else {
      scoreIdeologico += 12;
      motivosIdeologicos.push('observância às garantias do devido processo constitucional');
    }

    if (law.tipoVeto === 'total') {
      scoreIdeologico += 10;
    }
  } else if (perfil === 'punibilista') {
    // Punibilista: Rigor penal e fortalecimento das forças de segurança
    if (law.impactoCriminalidade && law.impactoCriminalidade < 0) {
      scoreIdeologico += 25;
      motivosIdeologicos.push('imperativo de pacificação social e tolerância zero ao crime');
    } else if (law.impactoCriminalidade && law.impactoCriminalidade > 5) {
      scoreIdeologico -= 20;
      motivosIdeologicos.push('fragilização indevida do sistema repressivo penal');
    }

    if (law.impactoGrupos?.militares_seguranca && law.impactoGrupos.militares_seguranca > 0) {
      scoreIdeologico += 16;
    }
  } else if (perfil === 'tecnico') {
    // Técnico / Legalista: Rigor formal, competência de iniciativa e responsabilidade fiscal
    if (law.impactoFiscal && law.impactoFiscal < -15) {
      scoreIdeologico -= 25;
      motivosIdeologicos.push('violação do equilíbrio fiscal e da Lei de Responsabilidade Fiscal');
    } else if (law.impactoFiscal && law.impactoFiscal >= 0) {
      scoreIdeologico += 18;
      motivosIdeologicos.push('adequação orçamentária e higidez fiscal');
    }

    if (law.tipo === 'PEC' && law.votosPrimeiroTurno && law.votosPrimeiroTurno.sim < 308) {
      scoreIdeologico -= 30;
      motivosIdeologicos.push('vício formal no quórum qualificado exigido pelo Art. 60, §2º');
    } else {
      scoreIdeologico += 10;
      motivosIdeologicos.push('rigor da técnica legislativa e legalidade formal');
    }
  } else if (perfil === 'corporativista') {
    // Corporativista: Proteção a carreiras do serviço público e autonomia do Poder Judiciário
    if (law.impactoGrupos?.servidores && law.impactoGrupos.servidores < -3) {
      scoreIdeologico -= 26;
      motivosIdeologicos.push('lesão a prerrogativas e estabilidade do funcionalismo público');
    } else if (law.impactoGrupos?.servidores && law.impactoGrupos.servidores > 0) {
      scoreIdeologico += 20;
      motivosIdeologicos.push('valorização das carreiras de Estado');
    }
  } else if (perfil === 'governista') {
    // Governista: Presunção de constitucionalidade de atos do Executivo
    scoreIdeologico += 22;
    motivosIdeologicos.push('deferência e presunção de legitimidade dos atos do Poder Executivo');
  } else if (perfil === 'ativista') {
    // Ativista: Aplicação direta da Carta Magna na defesa de grupos sub-representados
    if ((law.impactoClasses?.classe_de && law.impactoClasses.classe_de > 0) || (law.impactoMeioAmbiente && law.impactoMeioAmbiente > 0)) {
      scoreIdeologico += 22;
      motivosIdeologicos.push('efetivação transformadora dos preceitos fundamentais da República');
    } else if (law.impactoClasses?.classe_de && law.impactoClasses.classe_de < 0) {
      scoreIdeologico -= 22;
      motivosIdeologicos.push('vedação à regressão social e violação de cláusulas pétreas');
    }
  }

  scoreIdeologico = Number(scoreIdeologico.toFixed(1));

  // =========================================================================
  // INTEGRAÇÃO DOS 3 PILARES NO ESCORE GLOBAL PRO-GOVERNO
  // =========================================================================
  // - scoreTotalProGoverno positivo: o Ministro quer preservar a posição do Governo
  // - scoreTotalProGoverno negativo: o Ministro quer julgar contra o Governo
  const scoreTotalProGoverno = (scoreAprovacao * 0.25) + (scoreRelacao * 0.45) + (scoreIdeologico * 0.30);

  let chanceSimPct = 50;

  if (isAcaoContraGoverno) {
    // Ação da oposição/dissidência para ANULAR a lei do Governo.
    // SIM = Procedente = Anula a Lei (Governo Perde)
    // NÃO = Improcedente = Mantém a Lei (Governo Ganha)
    // Quanto maior o apoio ao Governo, menor a chance de votar SIM.
    chanceSimPct = Math.round(50 - (scoreTotalProGoverno * 0.65));
  } else {
    // Ação da Base Aliada para SALVAR o veto do Governo derrubado pelo Congresso.
    // SIM = Procedente = Anula ato do Congresso e Restaura o Veto (Governo Ganha)
    // NÃO = Improcedente = Mantém ato do Congresso (Governo Perde)
    // Quanto maior o apoio ao Governo, maior a chance de votar SIM.
    chanceSimPct = Math.round(50 + (scoreTotalProGoverno * 0.65));
  }

  // Limite constitucional orgânico (evita probabilidades estáticas de 70-75%)
  chanceSimPct = Math.max(10, Math.min(90, chanceSimPct));

  const isSim = (Math.random() * 100) < chanceSimPct;
  const voto: 'sim' | 'nao' = isSim ? 'sim' : 'nao';

  // =========================================================================
  // CONSTRUÇÃO DA JUSTIFICATIVA CONSTITUCIONAL DETALHADA
  // =========================================================================
  const motivoPrincipal = motivosIdeologicos[0] || (
    perfil === 'progressista' ? 'pela ótica dos direitos fundamentais e sociais' :
    perfil === 'conservador' ? 'em observância à segurança jurídica e ordem econômica' :
    perfil === 'garantista' ? 'sob o primado do devido processo legal constitucional' :
    perfil === 'punibilista' ? 'em defesa da ordem pública e da repressão penal' :
    perfil === 'tecnico' ? 'sob estrito escrutínio da conformidade orçamentária e formal' :
    perfil === 'corporativista' ? 'em atenção à higidez institucional' :
    perfil === 'governista' ? 'em deferência à soberania das escolhas do Poder Executivo' :
    'com base na interpretação teleológica da Constituição'
  );

  let justificativa = '';
  if (isAcaoContraGoverno) {
    if (isSim) {
      justificativa = `Voto PELA PROCEDÊNCIA. ${motivoPrincipal.charAt(0).toUpperCase() + motivoPrincipal.slice(1)}, reconheço o vício de inconstitucionalidade arguido na ${autor?.tipoAcao || 'ação'} do ${autor?.partidoSigla || 'autor'} e voto pela nulidade da norma.`;
    } else {
      justificativa = `Voto PELA IMPROCEDÊNCIA. ${motivoPrincipal.charAt(0).toUpperCase() + motivoPrincipal.slice(1)} e com respeito à prerrogativa do Executivo (Aprovação: ${popularidade}%, Alinhamento: ${alinhamento}%), afasto a arguição de inconstitucionalidade e mantenho a plena eficácia da lei.`;
    }
  } else {
    if (isSim) {
      justificativa = `Voto PELA PROCEDÊNCIA. Acolho o recurso da Base Governista (${autor?.partidoSigla || 'Base'}) para resguardar a iniciativa privativa do Presidente da República e a higidez fiscal do Estado.`;
    } else {
      justificativa = `Voto PELA IMPROCEDÊNCIA. Prevalece a soberania da deliberação legislativa do Congresso Nacional, sem violação evidente a cláusula pétrea.`;
    }
  }

  return {
    voto,
    justificativa,
    scoreAprovacao,
    scoreRelacao,
    scoreIdeologico,
    chanceSimPct
  };
}

export function processMonthlySTFJudgements(state: GameState): {
  updatedLaws: LawProject[];
  newsItems: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
  annulledLaws: LawProject[];
  validatedLaws: LawProject[];
} {
  const laws = JSON.parse(JSON.stringify(state.leis || [])) as LawProject[];
  const newsItems: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];
  const annulledLaws: LawProject[] = [];
  const validatedLaws: LawProject[] = [];

  laws.forEach(law => {
    if (law.status === 'judicializada_stf' && law.mesesRestantesSTF !== undefined) {
      law.mesesRestantesSTF -= 1;

      if (law.mesesRestantesSTF <= 0) {
        const detalhesVotos: Array<{
          ministroId: string | number;
          ministroNome: string;
          voto: 'sim' | 'nao';
          justificativa: string;
          scoreAprovacao?: number;
          scoreRelacao?: number;
          scoreIdeologico?: number;
          chanceSimPct?: number;
        }> = [];
        let simCount = 0;

        const autor = law.autorJudicializacao;
        // Se a ação foi movida pela oposição ou por dissidência da base contra lei sancionada pelo Governo:
        // SIM = Procedente = ANULA A LEI DO GOVERNO (Derrota do Planalto)
        // NÃO = Improcedente = MANTÉM A LEI DO GOVERNO (Vitória do Planalto)
        // Se a ação foi movida pela Base Aliada para reverter derrubada de veto pelo Congresso:
        // SIM = Procedente = ANULA A LEI DO CONGRESSO (Salva o veto do Governo)
        // NÃO = Improcedente = MANTÉM A LEI DO CONGRESSO
        const isAcaoContraGoverno = !autor || autor.lado === 'oposicao' || (!law.vetoDerrubado && autor.lado === 'base');

        state.stf.ministros.forEach(just => {
          const voteResult = calculateSTFJusticeVote(just, law, state, isAcaoContraGoverno, autor);

          if (voteResult.voto === 'sim') {
            simCount++;
          }

          detalhesVotos.push({
            ministroId: just.id,
            ministroNome: just.nome,
            voto: voteResult.voto,
            justificativa: voteResult.justificativa,
            scoreAprovacao: voteResult.scoreAprovacao,
            scoreRelacao: voteResult.scoreRelacao,
            scoreIdeologico: voteResult.scoreIdeologico,
            chanceSimPct: voteResult.chanceSimPct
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
          anoJulgamento: state.ano,
          autorSigla: autor?.partidoSigla || 'Governo',
          efeitoPratico: isAcaoContraGoverno
            ? (procedente ? 'Lei Declarada Inconstitucional (Efeitos Anulados)' : 'Constitucionalidade Confirmada (Lei Mantida)')
            : (procedente ? 'Derrubada de Veto Anulada (Veto Restaurado)' : 'Lei do Congresso Mantida Válida')
        };

        if (isAcaoContraGoverno) {
          if (procedente) {
            // Oposição / racha venceu: a lei sancionada pelo Governo foi ANULADA pelo STF!
            law.status = 'vetada';
            law.anuladaPeloSTF = true;
            law.comissaoAtual = `⚖️ STF: Declarada INCONSTITUCIONAL (Ação do ${autor?.partidoSigla || 'Oposição'} Procedente)`;
            annulledLaws.push(law);

            newsItems.push({
              manchete: `⚖️ STF ANULA LEI DO GOVERNO: Por ${simCount} a ${naoCount}, o Plenário acolhe a ${autor?.tipoAcao || 'ADI'} do ${autor?.partidoSigla || 'Oposição'} e declara INCONSTITUCIONAL a "${law.titulo}"! Decisão fundamentada no controle de constitucionalidade e limites institucionais.`,
              jornal: 'Consultor Jurídico (ConJur)',
              tipo: 'ruim'
            });
          } else {
            // Governo venceu: STF rejeitou a ação da oposição e manteve a lei válida!
            law.status = 'aprovada';
            law.anuladaPeloSTF = false;
            law.comissaoAtual = `⚖️ STF: Constitucionalidade Confirmada pelo Plenário (${naoCount} x ${simCount})`;
            validatedLaws.push(law);

            newsItems.push({
              manchete: `⚖️ VITÓRIA DO GOVERNO NO STF: Por ${naoCount} a ${simCount}, a Suprema Corte rejeita a ação do partido ${autor?.partidoSigla || 'Oposição'} e confirma a plena constitucionalidade da Lei "${law.titulo}"!`,
              jornal: 'Valor Econômico',
              tipo: 'boa'
            });
          }
        } else {
          // Ação da Base Aliada em defesa do Planalto contra derrubada de veto
          if (procedente) {
            // Base Aliada venceu: STF anulou a promulgação forçada pelo Congresso!
            law.status = 'vetada';
            law.anuladaPeloSTF = true;
            law.comissaoAtual = `⚖️ STF: Promulgação Anulada (Recurso da Base Procedente)`;
            annulledLaws.push(law);

            newsItems.push({
              manchete: `⚖️ VITÓRIA DO PLANALTO NO STF: Por ${simCount} a ${naoCount}, o Supremo acolhe pedido da Base Governista (${autor?.partidoSigla}) e anula a derrubada de veto na "${law.titulo}"!`,
              jornal: 'Agência Brasil',
              tipo: 'boa'
            });
          } else {
            // Congresso venceu: STF manteve a lei do Congresso
            law.status = 'aprovada';
            law.anuladaPeloSTF = false;
            law.comissaoAtual = `⚖️ STF: Ação Improcedente (Prevalece Decisão do Congresso)`;
            validatedLaws.push(law);

            newsItems.push({
              manchete: `⚖️ STF MANTÉM LEI DO CONGRESSO: Por ${naoCount} a ${simCount}, o Plenário rejeita ação da Base Aliada (${autor?.partidoSigla}) e mantém em vigor a norma "${law.titulo}".`,
              jornal: 'Estadão Política',
              tipo: 'ruim'
            });
          }
        }
      }
    }
  });

  return { updatedLaws: laws, newsItems, annulledLaws, validatedLaws };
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

  const currentYear = 2026 + (next.ano ? next.ano - 1 : 0);
  const currentMonth = ((Math.max(1, next.mes || 1) - 1) % 12) + 1;

  // 1. Atualização dinâmica e determinística de idade para todos os ministros do STF
  next.stf.ministros.forEach(m => {
    m.idade = getPoliticianDynamicAge(m, currentYear, currentMonth);
  });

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
      ensureSTFJusticeTraits(aposentado, true);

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
  justiceId: string | number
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
  ensureSTFJusticeTraits(aposentado, true);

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
  const scoreCCJ = 55 + Math.round((jurist.competencia + jurist.reputacao) / 4) + Math.round(((next.congresso.relacaoPresidenteSenado || 50) - 50) / 5);

  const scoreCCJNormalized = scoreCCJ / 100;
  const baseFraction = (next.congresso.senadoresBase || 35) / 81;
  const chanceApoio = (baseFraction * 0.45) + (scoreCCJNormalized * 0.45) + ((next.congresso.relacaoPresidenteSenado || 50) / 100 * 0.10);
  let votosSim = 0;
  for (let i = 0; i < 27; i++) {
    if (Math.random() < Math.max(0.25, Math.min(0.95, chanceApoio))) votosSim++;
  }
  if (scoreCCJ >= 75) votosSim = Math.max(votosSim, 18);
  const votosNao = 27 - votosSim;
  const aprovado = votosSim >= 14;

  const nomination: STFNominationProcess = {
    id: `nom_${Date.now()}`,
    jurista: jurist,
    etapaAtual: 'articulacao_plenario',
    perguntasSabatina: [],
    perguntasRespondidasCount: 0,
    scoreCCJ,
    resultadoCCJ: {
      votosSim,
      votosNao,
      aprovado,
      relato: aprovado
        ? `Sabatina Constitucional na CCJ concluída com sucesso! O perfil ${jurist.perfil} de ${jurist.nome} foi debatido e aprovado na comissão por ${votosSim} votos a ${votosNao}. A indicação segue para apreciação final no Plenário do Senado.`
        : `Sabatina tensa na CCJ. O perfil de ${jurist.nome} enfrentou forte resistência da oposição. Parecer rejeitado por ${votosNao} votos a ${votosSim}. A indicação segue para o Plenário com parecer desfavorável.`
    },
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
    manchete: `📜 INDICAÇÃO AO STF: Presidente da República encaminha indicação de ${jurist.nome}. Sabatina na CCJ concluída (${votosSim}x${votosNao}). Indicação segue para o Plenário do Senado!`,
    jornal: 'Agência Senado',
    tipo: 'boa'
  });

  return {
    success: true,
    message: `Indicação de ${jurist.nome} formalizada! Sabatina na CCJ realizada automaticamente (${votosSim} votos favoráveis). O processo está pronto para Articulação e Votação no Plenário do Senado.`,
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
    ensureSTFJusticeTraits(novoMinistro, false);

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

/**
 * Garante e gera traços diversificados e contextuais para os magistrados do STF,
 * eliminando a monotonia de traços padrão e aplicando traços obrigatórios.
 */
export function ensureSTFJusticeTraits(just: STFJustice, isRetired: boolean = false): string[] {
  if (isRetired || just.aposentado) {
    const current = just.traits || [];
    const cleaned = current.filter(t => !['stf_left_nominee', 'stf_center_nominee', 'stf_right_nominee', 'technocrat'].includes(t));
    const finalTraits = Array.from(new Set(['stf_ex_member', 'stf_legado_institucional', ...cleaned]));
    just.traits = finalTraits;
    return finalTraits;
  }

  const current = just.traits || [];
  const hasNomination = current.some(t => ['stf_left_nominee', 'stf_center_nominee', 'stf_right_nominee'].includes(t));
  const hasJuridico = current.some(t => [
    'stf_garantista', 'stf_punitivista', 'stf_constitucionalista', 
    'stf_jurisprudente', 'stf_ativista_judicial', 'stf_conservador', 'stf_geral_tecnico'
  ].includes(t));

  if (hasNomination && hasJuridico && current.length >= 2) {
    just.traits = current.filter(t => t !== 'technocrat');
    if (just.traits.length === 0) {
      just.traits = ['stf_left_nominee', 'stf_geral_tecnico'];
    }
    return just.traits;
  }

  const newTraits: string[] = [];

  // 1. Traço de Indicação Política (obrigatório 1 por ministro)
  const indicado = (just.indicadoPor || '').toLowerCase();
  if (
    indicado.includes('lula') || 
    indicado.includes('dilma') || 
    indicado.includes('rousseff') || 
    indicado.includes('esquerda') || 
    indicado.includes('silva') || 
    indicado.includes('pt')
  ) {
    newTraits.push('stf_left_nominee');
  } else if (
    indicado.includes('bolsonaro') || 
    indicado.includes('direita') || 
    indicado.includes('pl') || 
    indicado.includes('mendonça') || 
    indicado.includes('nunes')
  ) {
    newTraits.push('stf_right_nominee');
  } else {
    // Fernando Henrique, Michel Temer, ou centro
    newTraits.push('stf_center_nominee');
  }

  // 2. Traços Jurídicos / Perfil (sortear de 1 a 2)
  const perfil = (just.perfil || '').toLowerCase();
  const seed = Math.abs(String(just.nome).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0));
  const poolJuridico: string[] = [];

  if (perfil.includes('garantista')) {
    poolJuridico.push('stf_garantista');
    if (seed % 2 === 0) poolJuridico.push('stf_jurisprudente');
    else poolJuridico.push('stf_constitucionalista');
  } else if (perfil.includes('punibilista') || perfil.includes('punitivista') || perfil.includes('punibil')) {
    poolJuridico.push('stf_punitivista');
    if (seed % 2 === 0) poolJuridico.push('stf_conservador');
    else poolJuridico.push('stf_geral_tecnico');
  } else if (perfil.includes('progressista') || perfil.includes('ativista')) {
    poolJuridico.push('stf_ativista_judicial');
    if (seed % 2 === 0) poolJuridico.push('stf_constitucionalista');
    else poolJuridico.push('stf_garantista');
  } else if (perfil.includes('conservador')) {
    poolJuridico.push('stf_conservador');
    if (seed % 2 === 0) poolJuridico.push('stf_constitucionalista');
    else poolJuridico.push('stf_punitivista');
  } else if (perfil.includes('tecnico') || perfil.includes('legalista')) {
    poolJuridico.push('stf_geral_tecnico');
    if (seed % 2 === 0) poolJuridico.push('stf_jurisprudente');
    else poolJuridico.push('stf_constitucionalista');
  } else {
    poolJuridico.push('stf_geral_tecnico');
    if (seed % 2 === 0) poolJuridico.push('stf_jurisprudente');
    else poolJuridico.push('stf_constitucionalista');
  }

  newTraits.push(...poolJuridico);

  // Higieniza para evitar duplicados e não reter 'technocrat'
  const finalTraits = Array.from(new Set([...newTraits, ...current.filter(t => !t.includes('stf_') && t !== 'technocrat')]));
  just.traits = finalTraits;
  return finalTraits;
}
