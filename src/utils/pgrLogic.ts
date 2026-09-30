import { GameState, PGRCandidate, PGRNominationProcess, PGRProfile, PGRSabatinaPergunta } from '../types';
import { consumePresidentialAction } from './actionLogic';
import { INITIAL_PGR_CANDIDATES, PGR_SABATINA_PERGUNTAS_POOL } from '../data/pgrDatabase';

export function createPGRNomination(
  state: GameState,
  candidate: PGRCandidate,
  tipoEscolha: 'lista_triplice_1' | 'lista_triplice_2' | 'lista_triplice_3' | 'fora_da_lista' | 'reconducao'
): { success: boolean; state: GameState; message: string } {
  // Consumir ação governamental
  const actionRes = consumePresidentialAction(state, `Indicação Constitucional do Procurador-Geral da República (${candidate.nome})`);
  if (!actionRes.success) {
    return { success: false, state, message: actionRes.message };
  }

  // Validação constitucional de idade (Art. 128, § 1º: maior de trinta e cinco anos)
  if (candidate.idade < 35) {
    return {
      success: false,
      state,
      message: `Inconstitucionalidade (Art. 128, § 1º): O indicado possui ${candidate.idade} anos, mas a Constituição exige idade mínima de 35 anos.`
    };
  }

  const next = JSON.parse(JSON.stringify(actionRes.state)) as GameState;

  // Score inicial baseado na legitimidade corporativa e prestígio
  let initialScore = 55;
  if (tipoEscolha === 'lista_triplice_1') {
    initialScore += 15;
  } else if (tipoEscolha === 'lista_triplice_2' || tipoEscolha === 'lista_triplice_3') {
    initialScore += 8;
  } else if (tipoEscolha === 'reconducao') {
    initialScore += (next.pgr.alinhamentoGoverno || 60) >= 60 ? 10 : -5;
  } else if (tipoEscolha === 'fora_da_lista') {
    initialScore -= 10;
  }

  const scoreCCJ = Math.min(95, Math.max(30, initialScore + Math.round(((next.congresso.relacaoPresidenteSenado || 50) - 50) / 5)));
  const totalSenadoresCCJ = 27;
  const baseRatio = (next.congresso.senadoresBase || 35) / 81;
  const chanceApoio = (baseRatio * 0.45) + ((scoreCCJ / 100) * 0.45) + ((next.congresso.relacaoPresidenteSenado || 50) / 100 * 0.10);

  let votosSim = 0;
  for (let i = 0; i < totalSenadoresCCJ; i++) {
    if (Math.random() < Math.max(0.25, Math.min(0.95, chanceApoio))) votosSim++;
  }
  if (scoreCCJ >= 75) votosSim = Math.max(votosSim, 16);
  const votosNao = totalSenadoresCCJ - votosSim;
  const aprovado = votosSim >= 14;

  const nomination: PGRNominationProcess = {
    id: `pgr_nom_${Date.now()}`,
    candidato: candidate,
    tipoEscolha,
    etapaAtual: 'articulacao_plenario',
    perguntasSabatina: [],
    perguntasRespondidasCount: 0,
    scoreCCJ,
    resultadoCCJ: {
      votosSim,
      votosNao,
      aprovado,
      relato: aprovado
        ? `Sabatina do PGR na CCJ concluída automaticamente! Perfil ${candidate.perfil}. Parecer favorável aprovado por ${votosSim} votos a ${votosNao}. A indicação segue para votação em Plenário no Senado.`
        : `Sabatina do PGR na CCJ com forte oposição. Parecer rejeitado por ${votosNao} votos a ${votosSim}. A indicação segue para o Plenário com parecer desfavorável.`
    },
    articulacao: {
      emendasBi: 0,
      reuniaoLideres: false,
      pronunciamentoPublico: false,
      custoAcoes: 0
    }
  };

  next.pgr.processoIndicacao = nomination;

  return {
    success: true,
    state: next,
    message: `Mensagem Presidencial enviada! Sabatina do PGR na CCJ realizada automaticamente (${votosSim} votos favoráveis). O processo está pronto para Articulação e Votação no Plenário do Senado.`
  };
}

export function answerPGRSabatinaQuestion(
  process: PGRNominationProcess,
  questionId: string,
  optionId: string
): PGRNominationProcess {
  const updated = JSON.parse(JSON.stringify(process)) as PGRNominationProcess;
  const q = updated.perguntasSabatina.find(p => p.id === questionId);
  if (!q) return process;

  const opt = q.opcoesResposta.find(o => o.id === optionId);
  if (!opt) return process;

  q.respostaEscolhidaId = optionId;
  updated.perguntasRespondidasCount = updated.perguntasSabatina.filter(p => p.respostaEscolhidaId !== undefined).length;
  updated.scoreCCJ = Math.min(100, Math.max(10, updated.scoreCCJ + opt.impactoCCJ));

  if (opt.impactoAutonomiaMPF) {
    updated.candidato.autonomia = Math.min(100, Math.max(20, updated.candidato.autonomia + opt.impactoAutonomiaMPF));
  }

  return updated;
}

export function concludePGRCCJ(process: PGRNominationProcess, state: GameState): PGRNominationProcess {
  const updated = JSON.parse(JSON.stringify(process)) as PGRNominationProcess;
  const totalSenadoresCCJ = 27;

  const baseRatio = (state.congresso.senadoresBase || 35) / 81;
  const centrãoRatio = 0.40;
  const oposicaoRatio = (state.congresso.senadoresOposicao || 25) / 81;

  const ccjBase = Math.round(totalSenadoresCCJ * baseRatio);
  const ccjCentrao = Math.round(totalSenadoresCCJ * centrãoRatio);
  const ccjOposicao = Math.max(1, totalSenadoresCCJ - ccjBase - ccjCentrao);

  const performanceBonus = (updated.scoreCCJ - 50) / 10;
  const listaBonus = updated.tipoEscolha === 'lista_triplice_1' ? 4 : (updated.tipoEscolha === 'fora_da_lista' ? -3 : 1);

  let votosSim = Math.round(ccjBase * 0.90 + performanceBonus + listaBonus);
  votosSim += Math.round(ccjCentrao * (updated.scoreCCJ >= 60 ? 0.80 : 0.50));
  if (updated.scoreCCJ >= 75) {
    votosSim += Math.round(ccjOposicao * 0.35);
  }

  votosSim = Math.min(totalSenadoresCCJ, Math.max(4, votosSim));
  const votosNao = totalSenadoresCCJ - votosSim;
  const aprovado = votosSim >= 14; // Maioria simples da CCJ (14 de 27)

  updated.resultadoCCJ = {
    votosSim,
    votosNao,
    aprovado,
    relato: aprovado
      ? `A Comissão de Constituição e Justiça aprovou o parecer favorável à indicação de ${updated.candidato.nome} por ${votosSim} votos a ${votosNao}. A matéria segue com urgência para o Plenário do Senado Federal.`
      : `A CCJ rejeitou o parecer por ${votosNao} votos contrários a ${votosSim} favoráveis. A indicação segue com parecer desfavorável para deliberação final em Plenário.`
  };

  updated.etapaAtual = 'articulacao_plenario';
  return updated;
}

export function applyPGRPoliticalArticulation(
  process: PGRNominationProcess,
  options: { emendasBi: number; reuniaoLideres: boolean; pronunciamentoPublico: boolean },
  state: GameState
): { success: boolean; state: GameState; updatedProcess: PGRNominationProcess; message: string } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const updated = JSON.parse(JSON.stringify(process)) as PGRNominationProcess;

  let custoAcoes = 0;
  if (options.reuniaoLideres) custoAcoes += 1;
  if (options.pronunciamentoPublico) custoAcoes += 1;

  if (options.emendasBi > 0) {
    const custoOrcamento = options.emendasBi;
    if (next.economia.orcamentoLivre < custoOrcamento) {
      return { success: false, state, updatedProcess: process, message: 'Orçamento livre insuficiente para liberação de emendas.' };
    }
    next.economia.orcamentoLivre -= custoOrcamento;
    next.economia.superavitDeficit -= custoOrcamento * 0.8;
  }

  if (custoAcoes > 0) {
    if (next.acoesRestantes !== undefined && next.acoesRestantes < custoAcoes) {
      return { success: false, state, updatedProcess: process, message: `Você precisa de ${custoAcoes} Ação(ões) Governamental(is) restante(s).` };
    }
    if (next.acoesRestantes !== undefined) {
      next.acoesRestantes -= custoAcoes;
    }
  }

  updated.articulacao = {
    emendasBi: options.emendasBi,
    reuniaoLideres: options.reuniaoLideres,
    pronunciamentoPublico: options.pronunciamentoPublico,
    custoAcoes
  };

  updated.etapaAtual = 'votacao_plenario';
  next.pgr.processoIndicacao = updated;

  return {
    success: true,
    state: next,
    updatedProcess: updated,
    message: 'Articulação política concluída! As lideranças partidárias encaminham seus votos para a votação secreta no Plenário do Senado.'
  };
}

export function votePGRSenatePlenary(
  process: PGRNominationProcess,
  state: GameState
): { state: GameState; success: boolean; votesSim: number; votesNao: number; message: string } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const updated = JSON.parse(JSON.stringify(process)) as PGRNominationProcess;

  const totalSenadores = 81;
  const senadoresBase = state.congresso.senadoresBase || 35;
  const senadoresOposicao = state.congresso.senadoresOposicao || 25;
  const senadoresCentrao = totalSenadores - senadoresBase - senadoresOposicao;

  let baseVotos = Math.round(senadoresBase * 0.95);
  let centraoRatio = 0.50;
  let oposicaoRatio = 0.10;

  // Ajustes de pontuação e articulação
  const scoreFactor = (updated.scoreCCJ - 50) / 100;
  centraoRatio += scoreFactor * 0.4;
  oposicaoRatio += scoreFactor * 0.2;

  // Efeito da escolha (Lista Tríplice vs Fora da Lista)
  if (updated.tipoEscolha === 'lista_triplice_1') {
    centraoRatio += 0.15;
    oposicaoRatio += 0.10;
  } else if (updated.tipoEscolha === 'fora_da_lista') {
    centraoRatio -= 0.10;
    oposicaoRatio -= 0.08;
  }

  // Efeitos da articulação política
  if (updated.articulacao) {
    if (updated.articulacao.emendasBi > 0) {
      centraoRatio += updated.articulacao.emendasBi * 0.06;
    }
    if (updated.articulacao.reuniaoLideres) {
      centraoRatio += 0.10;
      baseVotos = senadoresBase;
    }
    if (updated.articulacao.pronunciamentoPublico) {
      oposicaoRatio += 0.05;
    }
  }

  let votosSim = baseVotos + Math.round(senadoresCentrao * Math.min(0.95, Math.max(0.1, centraoRatio))) + Math.round(senadoresOposicao * Math.min(0.8, Math.max(0.02, oposicaoRatio)));
  votosSim = Math.min(81, Math.max(15, votosSim));
  const votosNao = 81 - votosSim;
  const votosAbsten = 0;

  // QUÓRUM CONSTITUCIONAL DE MAIORIA ABSOLUTA (Art. 128, § 1º da CRFB/88)
  const aprovado = votosSim >= 41;

  updated.resultadoPlenario = {
    votosSim,
    votosNao,
    votosAbsten,
    aprovado,
    relato: aprovado
      ? `O Plenário do Senado Federal aprovou a indicação de ${updated.candidato.nome} para a Procuradoria-Geral da República com ${votosSim} votos favoráveis (maioria absoluta de 41 atingida).`
      : `O Plenário do Senado Federal rejeitou a indicação de ${updated.candidato.nome}, obtendo apenas ${votosSim} votos favoráveis (abaixo dos 41 votos exigidos pelo Art. 128, § 1º da CF/88).`
  };

  updated.etapaAtual = aprovado ? 'concluido' : 'rejeitado';

  if (aprovado) {
    // Registrar histórico do PGR anterior se houver
    const historico = next.pgr.historicoPGRs || [];
    if (next.pgr.nome && next.pgr.nome !== updated.candidato.nome) {
      historico.push({
        nome: next.pgr.nome,
        mandatoPeriodo: `Mês ${next.pgr.mesInicioMandato || 1} ao ${next.mes}`,
        origem: next.pgr.origemEscolha === 'lista_triplice_1' ? '1º Lista Tríplice' : next.pgr.origemEscolha === 'fora_da_lista' ? 'Fora da Lista' : 'Recondução',
        foto: next.pgr.foto,
        motivoFim: 'fim_mandato_bienal'
      });
    }

    const mandatos = (next.pgr.nome === updated.candidato.nome) ? (next.pgr.mandatosCumpridos || 1) + 1 : 1;

    const newPGR: PGRProfile = {
      id: updated.candidato.id || `pgr-${Date.now()}`,
      nome: updated.candidato.nome,
      cargo: 'Procurador-Geral da República',
      idade: updated.candidato.idade,
      tempoCarreiraMPF: updated.candidato.tempoCarreiraMPF,
      perfil: updated.candidato.perfil,
      mesInicioMandato: next.mes,
      mandatoTerminoMes: next.mes + 24, // 2 anos de mandato bienal (Art. 128, § 1º)
      mesesMandatoCumpridos: 0,
      mandatosCumpridos: mandatos,
      origemEscolha: updated.tipoEscolha,
      posicaoListaTriplice: updated.candidato.posicaoListaTriplice,
      alinhamentoGoverno: updated.candidato.alinhamentoGoverno,
      autonomia: updated.candidato.autonomia,
      reputacaoMPF: updated.candidato.reputacaoMPF,
      investigacoesAtivas: next.pgr.investigacoesAtivas || [],
      foto: updated.candidato.foto,
      biografia: updated.candidato.biografia,
      acoesPropostasSTFCount: next.pgr.acoesPropostasSTFCount || 0,
      historicoPGRs: historico
    };

    next.pgr = newPGR;
    next.congresso.governabilidade = Math.min(100, next.congresso.governabilidade + 6);
    next.popularidade.geral = Math.min(100, next.popularidade.geral + 4);

    next.noticiasRecentes.unshift({
      manchete: `📜 POSSE NA PGR (Art. 128 da CF/88): Presidente da República promulga decreto de nomeação de ${updated.candidato.nome} como Procurador-Geral da República após aprovação por ${votosSim} votos no Senado!`,
      jornal: 'Diário Oficial da União',
      tipo: 'boa'
    });

    return {
      state: next,
      success: true,
      votesSim: votosSim,
      votesNao: votosNao,
      message: `Vitória Constitucional no Senado! ${updated.candidato.nome} é aprovado com ${votosSim} votos (min. 41) e empossado como Procurador-Geral da República para mandato de 2 anos.`
    };
  } else {
    next.pgr.processoIndicacao = undefined;
    next.congresso.governabilidade = Math.max(10, next.congresso.governabilidade - 8);
    next.popularidade.geral = Math.max(10, next.popularidade.geral - 5);

    next.noticiasRecentes.unshift({
      manchete: `❌ DERROTA NO SENADO: Senado Federal rejeita indicação presidencial para a Procuradoria-Geral da República (${votosSim} votos SIM / 41 necessários).`,
      jornal: 'O Globo',
      tipo: 'ruim'
    });

    return {
      state: next,
      success: false,
      votesSim: votosSim,
      votesNao: votosNao,
      message: `Derrota Política no Senado! A indicação obteve apenas ${votosSim} votos favoráveis (são necessários 41 votos de maioria absoluta). A chefia da PGR requer uma nova indicação.`
    };
  }
}

export function proposePGRDestitution(
  state: GameState,
  motivo: string
): { success: boolean; state: GameState; aprovada: boolean; votosSim: number; message: string } {
  // Destituição do PGR pelo Senado (Art. 128, § 2º da CF/88): Maioria Absoluta (41 votos)
  const next = JSON.parse(JSON.stringify(state)) as GameState;

  const baseSenadores = state.congresso.senadoresBase || 35;
  const centraoSenadores = 21;
  const oposicaoSenadores = state.congresso.senadoresOposicao || 25;

  let votosSim = Math.round(baseSenadores * 0.85);
  // Alinhamento baixo do PGR ajuda a convencer o Senado se houver escândalo
  if (state.pgr.investigacoesAtivas.some(i => i.gravidade === 'escandalo')) {
    votosSim += Math.round(centraoSenadores * 0.6);
  } else {
    votosSim += Math.round(centraoSenadores * 0.3);
  }

  // Oposição geralmente vota contra destituição a não ser que a governabilidade seja altíssima
  votosSim += Math.round(oposicaoSenadores * 0.1);

  const aprovada = votosSim >= 41;

  if (aprovada) {
    const historico = next.pgr.historicoPGRs || [];
    historico.push({
      nome: next.pgr.nome,
      mandatoPeriodo: `Até Mês ${next.mes}`,
      origem: 'Destituído pelo Senado',
      foto: next.pgr.foto,
      motivoFim: 'destituicao_senado'
    });

    // PGR Interino até nova indicação
    next.pgr = {
      id: 'pgr-elizeta-ramos',
      nome: 'Dra. Elizeta Ramos (Interina)',
      cargo: 'Procuradora-Geral da República (Interina)',
      idade: 69,
      perfil: 'institucionalista',
      mesInicioMandato: next.mes,
      mandatoTerminoMes: next.mes + 2,
      mesesMandatoCumpridos: 0,
      mandatosCumpridos: 0,
      origemEscolha: 'fora_da_lista',
      alinhamentoGoverno: 65,
      autonomia: 75,
      reputacaoMPF: 80,
      investigacoesAtivas: next.pgr.investigacoesAtivas || [],
      foto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      biografia: 'Assume a chefia interina do Ministério Público Federal após a destituição constitucional aprovada pelo Senado.',
      acoesPropostasSTFCount: next.pgr.acoesPropostasSTFCount || 0,
      historicoPGRs: historico
    };

    next.noticiasRecentes.unshift({
      manchete: `⚖️ DESTITUIÇÃO DO PGR (Art. 128, § 2º CF/88): Senado Federal autoriza destituição do Procurador-Geral da República por ${votosSim} votos favoráveis. Cargo está vago!`,
      jornal: 'Congresso em Foco',
      tipo: 'neutra'
    });

    return {
      success: true,
      state: next,
      aprovada: true,
      votosSim,
      message: `Destituição autorizada pelo Senado Federal por ${votosSim} votos! O cargo de PGR está vago e exige nova indicação presidencial.`
    };
  } else {
    next.congresso.governabilidade = Math.max(10, next.congresso.governabilidade - 10);
    return {
      success: false,
      state: next,
      aprovada: false,
      votosSim,
      message: `Pedido de destituição rejeitado no Senado (${votosSim} votos SIM / 41 necessários). O PGR permanece no cargo e a relação com o Planalto se deteriora.`
    };
  }
}
