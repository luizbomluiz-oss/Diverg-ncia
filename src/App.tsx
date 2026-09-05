/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Ideology, 
  GameState, 
  Deputy, 
  Minister, 
  LawProject, 
  SocialClass, 
  SpecialGroup, 
  BargainAgreement, 
  AVAILABLE_PROMISES 
} from './types';
import { createInitialGameState, PRESET_SCENARIOS } from './data/scenarios';
import { 
  advanceMonthSimulation, 
  sancionarLei, 
  vetarTotalmenteLei, 
  vetarParcialmenteLei, 
  applyLawEffects,
  checkImpeachmentAutoRecovery,
  executeMinisterProject
} from './utils/simulation';
import { IDEOLOGY_PROFILES, PROFESSION_PROFILES } from './data/politicalProfiles';
import { applyGovernmentActionOnSegment } from './utils/economySimulation';
import { pautarLeiNoPlenario } from './utils/legislative';
import { consumePresidentialAction } from './utils/actionLogic';
import { sound } from './utils/audio';
import { saveGame } from './utils/storage';
import { Header } from './components/Header';
import { GabineteTab } from './components/GabineteTab';
import { CongressoTab } from './components/CongressoTab';
import { EconomiaTab } from './components/EconomiaTab';
import { SocialTab } from './components/SocialTab';
import { MinisteriosTab } from './components/MinisteriosTab';
import { OpiniaoTab } from './components/OpiniaoTab';
import { FederacaoTab } from './components/FederacaoTab';
import { STFTab } from './components/STFTab';
import { PGRTab } from './components/PGRTab';
import { ImpeachmentBanner } from './components/ImpeachmentBanner';
import { VotingModal } from './components/VotingModal';
import { BargainModal } from './components/BargainModal';
import { SancaoVetoModal } from './components/SancaoVetoModal';
import { VetoDeliberationModal } from './components/VetoDeliberationModal';
import { D20RollModal } from './components/D20RollModal';
import { AnnualBudgetModal } from './components/AnnualBudgetModal';
import { judicializeLawInSTF, checkAndTriggerPartyJudicialization } from './utils/stfLogic';
import { deliberarVetoPresidencialNoCongresso } from './utils/simulation';
import { GameOverModal } from './components/GameOverModal';
import { ReelectionModal } from './components/ReelectionModal';
import { MainMenu } from './components/MainMenu';
import { MinisterialManagementModal } from './components/MinisterialManagementModal';
import { MonthlyNewspaperModal } from './components/MonthlyNewspaperModal';
import { TutorialModal } from './components/TutorialModal';

import { 
  Building2, 
  Landmark, 
  DollarSign, 
  Briefcase, 
  Users, 
  MapPin, 
  Scale,
  Sparkles,
  Handshake,
  Heart,
  ShieldAlert,
  Newspaper
} from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isMinisterialManagementOpen, setIsMinisterialManagementOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'gabinete' | 'congresso' | 'economia' | 'social' | 'ministerios' | 'opiniao' | 'federacao' | 'stf' | 'pgr'>('gabinete');
  const [targetEconomySegmentId, setTargetEconomySegmentId] = useState<string | undefined>(undefined);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeVotingLaw, setActiveVotingLaw] = useState<LawProject | null>(null);
  const [activeSancaoLaw, setActiveSancaoLaw] = useState<LawProject | null>(null);
  const [activeVetoLaw, setActiveVetoLaw] = useState<LawProject | null>(null);
  const [activeBargainPartyId, setActiveBargainPartyId] = useState<string | null>(null);
  const [bargainPreselectedLawId, setBargainPreselectedLawId] = useState<string | undefined>(undefined);
  const [d20ModalData, setD20ModalData] = useState<{ d20Result: number; lawTitle: string } | null>(null);
  const [isAnnualBudgetModalOpen, setIsAnnualBudgetModalOpen] = useState<boolean>(false);
  const [isMonthlyNewspaperOpen, setIsMonthlyNewspaperOpen] = useState<boolean>(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);
  const [nominationBlock, setNominationBlock] = useState<'stf' | 'pgr' | null>(null);
  const [autoOpenSTF, setAutoOpenSTF] = useState(false);
  const [autoOpenPGR, setAutoOpenPGR] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (gameState) {
      if (gameState.isNegotiatingMinisterios) {
        setIsMinisterialManagementOpen(true);
      }
      
      if (gameState.processoImpeachment?.aberto) {
        const { state: updatedState, recovered, message } = checkImpeachmentAutoRecovery(gameState);
        if (recovered) {
          showToast(message || '🎉 Impeachment Arquivado! Você atingiu 60% no Congresso e na População!');
          sound.playVictory();
          setGameState(updatedState);
          return;
        }
      }
      saveGame(gameState);
    }
  }, [gameState]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    sound.enabled = nextVal;
  };

  // Advance 1 Month in Presidency
  const handleAdvanceMonth = () => {
    if (gameState && gameState.planoOrcamentarioAnual && gameState.planoOrcamentarioAnual.status !== 'promulgado') {
      showToast('⚠️ ATENÇÃO: Você não pode avançar o mês sem concluir o Planejamento Orçamentário Anual do exercício corrente!');
      setIsAnnualBudgetModalOpen(true);
      return;
    }

    if (gameState) {
      // 1. Check STF vacant seats
      const stfVacancies = gameState.stf.vagasAbertas ?? Math.max(0, 11 - gameState.stf.ministros.length);
      if (stfVacancies > 0) {
        sound.playClick();
        setNominationBlock('stf');
        return;
      }

      // 2. Check PGR Mandate Expiration
      if (gameState.pgr && gameState.mes >= gameState.pgr.mandatoTerminoMes) {
        sound.playClick();
        setNominationBlock('pgr');
        return;
      }
    }

    setGameState(prev => {
      if (!prev) return prev;
      const next = advanceMonthSimulation(prev);
      if (next.statusJogo !== 'jogando') {
        if (next.statusJogo === 'impeachment') {
          sound.playDefeat();
        } else {
          sound.playVictory();
        }
      } else {
        sound.playNotification();
        setIsMonthlyNewspaperOpen(true);
      }
      return next;
    });
  };

  // Apply a presidential decree/decision on monthly dispatch
  const handleApplyDecision = (decisionId: string, optionId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Decreto Presidencial');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      const decision = next.decisoesPendentes.find(d => d.id === decisionId);
      if (!decision) return prev;

      const option = decision.opcoes.find(o => o.id === optionId);
      if (!option) return prev;

      const e = option.efeitos;

      // Apply budget & economy effects
      if (e.orcamento) {
        next.economia.orcamentoLivre = Math.max(0, next.economia.orcamentoLivre + e.orcamento);
      }
      if (e.inflacao) next.economia.inflation = Math.max(1, Number((next.economia.inflation + e.inflacao).toFixed(2)));
      if (e.pib) next.economia.pibGrowth = Number((next.economia.pibGrowth + e.pib).toFixed(2));
      if (e.dolar) next.economia.dolar = Number((next.economia.dolar + e.dolar).toFixed(2));
      if (e.selic) next.economia.selic = Number((next.economia.selic + e.selic).toFixed(2));

      // Apply popularity effects
      if (e.popularidade) {
        next.popularidade.geral = Math.max(5, Math.min(95, next.popularidade.geral + e.popularidade));
        next.popularidade.rejeicao = Math.max(5, Math.min(95, 100 - next.popularidade.geral));
      }

      // Apply Congress effects
      if (e.baseCongresso) {
        next.congresso.deputadosBase = Math.max(80, Math.min(380, next.congresso.deputadosBase + e.baseCongresso));
        next.congresso.deputadosCentrao = Math.max(50, 513 - next.congresso.deputadosBase - next.congresso.deputadosOposicao);
      }
      if (e.relacaoCentrao) {
        next.congresso.relacaoPresidenteCamara = Math.max(0, Math.min(100, next.congresso.relacaoPresidenteCamara + e.relacaoCentrao));
      }
      if (e.relacaoSTF) {
        next.stf.climaHarmonia = Math.max(0, Math.min(100, next.stf.climaHarmonia + e.relacaoSTF));
      }

      // Apply classes and groups
      if (e.classes) {
        Object.entries(e.classes).forEach(([cls, val]) => {
          const k = cls as SocialClass;
          next.popularidade.classes[k] = Math.max(0, Math.min(100, next.popularidade.classes[k] + (val || 0)));
        });
      }
      if (e.mercado) next.popularidade.grupos.mercado = Math.max(0, Math.min(100, next.popularidade.grupos.mercado + e.mercado));
      if (e.empresarios) next.popularidade.grupos.empresarios = Math.max(0, Math.min(100, next.popularidade.grupos.empresarios + e.empresarios));
      if (e.agro) next.popularidade.grupos.agro = Math.max(0, Math.min(100, next.popularidade.grupos.agro + e.agro));
      if (e.evangelicos) next.popularidade.grupos.evangelicos = Math.max(0, Math.min(100, next.popularidade.grupos.evangelicos + e.evangelicos));
      if (e.sindicatos) next.popularidade.grupos.sindicatos = Math.max(0, Math.min(100, next.popularidade.grupos.sindicatos + e.sindicatos));
      if (e.operarios) next.popularidade.grupos.operarios = Math.max(0, Math.min(100, next.popularidade.grupos.operarios + e.operarios));
      if (e.professores) next.popularidade.grupos.professores = Math.max(0, Math.min(100, next.popularidade.grupos.professores + e.professores));
      if (e.advogados) next.popularidade.grupos.advogados = Math.max(0, Math.min(100, next.popularidade.grupos.advogados + e.advogados));
      if (e.servidores) next.popularidade.grupos.servidores = Math.max(0, Math.min(100, next.popularidade.grupos.servidores + e.servidores));
      if (e.militares_seguranca) next.popularidade.grupos.militares_seguranca = Math.max(0, Math.min(100, next.popularidade.grupos.militares_seguranca + e.militares_seguranca));
      if (e.unemployment) next.economia.unemployment = Math.max(3, Number((next.economia.unemployment + e.unemployment).toFixed(1)));
      if (e.confiancaEmpresarial) next.economia.confiancaEmpresarial = Math.max(0, Math.min(100, next.economia.confiancaEmpresarial + e.confiancaEmpresarial));

      // Remove from pending and record in history
      next.decisoesPendentes = next.decisoesPendentes.filter(d => d.id !== decisionId);
      next.decisoesTomadas.push({
        mes: next.mes,
        ano: next.ano,
        titulo: decision.titulo,
        opcaoEscolhida: option.texto
      });

      showToast(`Decreto publicado no Diário Oficial da União: ${option.texto.slice(0, 45)}...`);
      return next;
    });
  };

  // Parliamentary amendments release
  const handleLiberarEmendas = (valorBi: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Liberação de Emendas');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      if (next.economia.orcamentoLivre < valorBi) return prev;

      next.economia.orcamentoLivre -= valorBi;
      next.emendasDisponibilizadasEsteMes += valorBi;
      next.congresso.emendasPagasAno += valorBi;

      const gainedVotes = Math.round(valorBi * 2.8);
      next.congresso.deputadosBase = Math.min(380, next.congresso.deputadosBase + gainedVotes);
      next.congresso.deputadosCentrao = Math.max(50, 513 - next.congresso.deputadosBase - next.congresso.deputadosOposicao);
      next.congresso.relacaoPresidenteCamara = Math.min(100, next.congresso.relacaoPresidenteCamara + Math.round(valorBi * 1.5));

      showToast(`Liberados R$ ${valorBi} Bi em emendas. A base aliada ganhou +${gainedVotes} deputados.`);
      return next;
    });
  };

  // Direct negotiation with specific party bench
  const handleNegociarComPartido = (partyId: string, valorBi: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Articulação Partidária');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      if (next.economia.orcamentoLivre < valorBi) return prev;

      next.economia.orcamentoLivre -= valorBi;
      next.emendasDisponibilizadasEsteMes += valorBi;
      next.congresso.emendasPagasAno += valorBi;

      if (!next.partidos) return prev;
      const targetParty = next.partidos.find(p => p.id === partyId);
      if (targetParty) {
        const loyaltyGain = Math.round(valorBi * 8);
        targetParty.lealdade = Math.min(100, targetParty.lealdade + loyaltyGain);
        if (targetParty.lealdade >= 60) targetParty.posicaoAtual = 'base';
        else if (targetParty.lealdade >= 35) targetParty.posicaoAtual = 'centrao';

        const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
        const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
        const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
        next.congresso.deputadosBase = baseCalc;
        next.congresso.deputadosCentrao = centraoCalc;
        next.congresso.deputadosOposicao = oposicaoCalc;
        next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);

        showToast(`Acordo firmado: R$ ${valorBi} Bi empenhados à bancada do ${targetParty.sigla} (+${loyaltyGain}% lealdade).`);
      }

      return next;
    });
  };

  // Definir pauta única do Plenário no mês
  const handlePautarLei = (lawId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Definir Pauta do Plenário');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = pautarLeiNoPlenario(consumed.state, lawId);
      const target = next.leis.find(l => l.id === lawId);
      if (target) {
        showToast(`🏛️ Matéria "${target.titulo}" definida como a pauta única do Plenário da Câmara neste mês!`);
      }
      return next;
    });
  };

  // Convocação de Votação em Plenário
  const handleOpenVotingModal = (lawId: string) => {
    if (!gameState) return;
    const consumed = consumePresidentialAction(gameState, 'Convocação de Votação em Plenário');
    if (!consumed.success) {
      showToast(consumed.message);
      return;
    }
    setGameState(consumed.state);
    const law = consumed.state.leis.find(l => l.id === lawId);
    if (law) setActiveVotingLaw(law);
  };

  // Bargain Agreement Execution
  const handleSealBargainAgreement = (agreement: BargainAgreement) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Pacto de Articulação');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;

      // 1. Deduct budget for emendas
      if (agreement.emendasBi > 0) {
        next.economia.orcamentoLivre = Math.max(0, next.economia.orcamentoLivre - agreement.emendasBi);
        next.emendasDisponibilizadasEsteMes += agreement.emendasBi;
        next.congresso.emendasPagasAno += agreement.emendasBi;
      }

      // 2. Update Party loyalty, humor and position
      if (next.partidos) {
        const party = next.partidos.find(p => p.id === agreement.partidoId);
        if (party) {
          party.lealdade = Math.min(100, party.lealdade + agreement.lealdadeBonus);
          if (party.humorPresidente !== undefined) {
            party.humorPresidente = Math.min(100, party.humorPresidente + Math.round(agreement.lealdadeBonus * 0.6));
          }
          if (party.lealdade >= 60) {
            party.posicaoAtual = 'base';
          } else if (party.lealdade >= 35) {
            party.posicaoAtual = 'centrao';
          }
        }

        // Recalculate Congress Seats
        const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
        const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
        const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
        next.congresso.deputadosBase = baseCalc;
        next.congresso.deputadosCentrao = centraoCalc;
        next.congresso.deputadosOposicao = oposicaoCalc;
        next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);
      }

      // 3. Appoint party minister if offered
      if (agreement.ministerioCedido) {
        const mNome = agreement.ministerioCedido.ministerioNome;
        const existingMin = next.ministros.find(m => m.pasta.toLowerCase().includes(mNome.toLowerCase().slice(0, 8)) || m.id === agreement.ministerioCedido.ministerioId);
        if (existingMin) {
          const availableDeps = next.deputados.filter(
            d => d.partidoId === agreement.partidoId && 
            !next.ministros.some(m => m.nome === d.nome) &&
            !d.cassadoPeloSTF
          );

          let chosenDepName = `Indicado do ${agreement.partidoSigla}`;
          let chosenDepFoto = "🏛️";
          let chosenDepCompetence = 50;

          if (availableDeps.length > 0) {
            const randDep = availableDeps[Math.floor(Math.random() * availableDeps.length)];
            chosenDepName = randDep.nome;
            chosenDepFoto = randDep.foto || "🏛️";
            chosenDepCompetence = randDep.competencia || 50;
          }

          existingMin.nome = chosenDepName;
          existingMin.foto = chosenDepFoto;
          existingMin.partidoId = agreement.partidoId;
          existingMin.partidoSigla = agreement.partidoSigla;
          existingMin.competencia = chosenDepCompetence;
          existingMin.perfil = 'politico_centrao';
          existingMin.forcaPolitica = Math.min(85, existingMin.forcaPolitica + 20);
          existingMin.lealdade = 25; // Baixa lealdade com o Presidente (indicado pelo partido)
          existingMin.integridade = 25; // Baixa integridade (prioriza desvios para o caixa paralelo do partido)
          existingMin.biografia = `${chosenDepName} foi indicado(a) pelo ${agreement.partidoSigla} em negociação política de coalizão para assumir esta pasta. Possui total fidelidade ao partido, mas baixa lealdade com o Planalto (25%), atuando para desviar fundos do ministério ao caixa da legenda.`;
        }
      }

      // 4. Text concession on target law
      if (agreement.concessaoTexto && agreement.leiId) {
        const targetLaw = next.leis.find(l => l.id === agreement.leiId);
        if (targetLaw) {
          targetLaw.dificuldadeAprovacao = Math.max(10, targetLaw.dificuldadeAprovacao - 20);
        }
      }

      // 5. Store agreement
      if (!next.acordosBarganha) next.acordosBarganha = [];
      next.acordosBarganha = next.acordosBarganha.filter(
        a => !(a.partidoId === agreement.partidoId && a.leiId === agreement.leiId)
      );
      next.acordosBarganha.push(agreement);

      showToast(`🤝 Pacto selado com o ${agreement.partidoSigla}! Bancada de ${agreement.votosGarantidos} deputados mobilizada.`);
      return next;
    });

    setActiveBargainPartyId(null);
    setBargainPreselectedLawId(undefined);
  };

  // Tax rate adjustments
  const handleUpdateTaxRate = (aliquota: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Ajuste Tributário');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }

      const nextState = { ...consumed.state };
      nextState.aliquotaImposto = aliquota;

      if (nextState.impostoUnicoAtivo) {
        nextState.impostoConsumo = Number((aliquota * 0.6).toFixed(1));
        nextState.impostoIndustria = 0.0;
        nextState.impostoRenda = Number((aliquota * 0.4).toFixed(1));
      } else {
        const prevConsumo = nextState.impostoConsumo ?? 15.0;
        const prevIndustria = nextState.impostoIndustria ?? 10.0;
        const prevRenda = nextState.impostoRenda ?? 8.0;
        const sum = prevConsumo + prevIndustria + prevRenda;
        const ratio = sum > 0 ? aliquota / sum : 1.0;

        nextState.impostoConsumo = Number((prevConsumo * ratio).toFixed(1));
        nextState.impostoIndustria = Number((prevIndustria * ratio).toFixed(1));
        nextState.impostoRenda = Number((prevRenda * ratio).toFixed(1));
      }

      return nextState;
    });
  };

  // Infrastructure investment
  const handleUpdateInfraInvestment = (valorBi: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Investimento em Infraestrutura');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      return {
        ...consumed.state,
        investimentoInfra: valorBi
      };
    });
  };

  // Segment Government Intervention Handler
  const handleGovernmentActionOnSegment = (
    segmentId: string, 
    actionType: 'incentivo_fiscal' | 'credito_bndes' | 'subvencao' | 'investimento_estruturante' | 'importar_insumos' | 'estocar_reserva_12m' | 'estocar_reserva_24m' | 'estocar_reserva_36m',
    valorSubvencaoBi?: number
  ) => {
    if (!gameState) return;
    const { state: updatedState, success, message } = applyGovernmentActionOnSegment(
      gameState, 
      segmentId, 
      actionType, 
      valorSubvencaoBi
    );
    if (success) {
      sound.playStamp();
      showToast(message);
      setGameState(updatedState);
    } else {
      sound.playCrisis();
      showToast(message);
    }
  };

  // Replace minister
  
  const getRealInfluence = (dep, partidoId, state) => {
    let power = dep.cadeirasControle;
    if (dep.traits.includes('lider')) {
      power += 8;
      const p = state.partidos.find(x => x.id === partidoId);
      if (p && p.posicaoAtual === 'centrao') power += 7;
    }
    if (dep.traits.includes('popular')) power += 5;
    if (dep.traits.includes('impopular')) power = Math.max(1, power - 3);
    return power;
  };

  const handleReplaceMinister = (pastaId: string, newMinister: Minister) => {
    setGameState(prev => {
      if (!prev) return prev;
      
      // If we are in initial negotiation, don't consume actions yet
      let next: GameState;
      if (!prev.isNegotiatingMinisterios) {
        const consumed = consumePresidentialAction(prev, 'Nomeação de Ministro');
        if (!consumed.success) {
          showToast(consumed.message);
          return prev;
        }
        next = consumed.state;
      } else {
        next = JSON.parse(JSON.stringify(prev));
      }

      const idx = next.ministros.findIndex(m => m.id === pastaId || m.pasta === pastaId);
      if (idx !== -1) {
        const oldMinister = next.ministros[idx];
        next.ministros[idx] = { 
          ...newMinister, 
          id: oldMinister.id, 
          pasta: oldMinister.pasta,
          orcamentoMinisterioMi: oldMinister.orcamentoMinisterioMi || newMinister.orcamentoMinisterioMi || 5000,
          mesesSobEscandalo: 0,
          sobInvestigacaoMPF: false,
          tagAcusadoRoubo: false
        };

        // Handle Party Loyalty Impact (A "Briga por Ministérios")
        // Did any party demand this ministry?
        const demandingParty = next.partidos.find(p => p.exigenciaMinisterio?.toLowerCase() === oldMinister.pasta.toLowerCase());
        
        if (demandingParty) {
          // Are we giving it to the party that demanded it?
          // We can check if the new minister is from that party by looking up the deputados
          const dep = next.deputados.find(d => d.nome === newMinister.nome);
          const newMinisterParty = dep ? dep.partidoId : null;

          if (newMinisterParty === demandingParty.id) {
            // Party got what it wanted
            demandingParty.lealdade = Math.min(100, demandingParty.lealdade + 25);
            demandingParty.exigenciaMinisterio = undefined; // Demand met
            if (!prev.isNegotiatingMinisterios) showToast(`🤝 O partido ${demandingParty.sigla} ficou satisfeito com a nomeação!`);
          } else {
            // Party was bypassed
            demandingParty.lealdade = Math.max(0, demandingParty.lealdade - 30);
            if (!prev.isNegotiatingMinisterios) showToast(`⚠️ O partido ${demandingParty.sigla} se sentiu traído pela perda do ministério!`);
          }
        } else {
          // If no specific demand, reward the party and bring their linked deputies & support
          const dep = next.deputados.find(d => d.nome === newMinister.nome);
          if (dep && dep.partidoId && dep.partidoId !== 'SEM PARTIDO') {
             const party = next.partidos.find(p => p.id === dep.partidoId);
             if (party) {
               party.lealdade = Math.min(100, party.lealdade + 30);
               party.posicaoAtual = 'base';

               // Party appointee is loyal to party, has low loyalty to President (25%) and low integrity (25%) to divert funds
               next.ministros[idx].partidoId = party.id;
               next.ministros[idx].partidoSigla = party.sigla;
               next.ministros[idx].lealdade = 25; // Baixa lealdade com o Presidente
               next.ministros[idx].integridade = 25; // Baixa integridade (prioriza caixa paralelo do partido)
               next.ministros[idx].perfil = 'politico_centrao';

               if (!next.acordosBarganha) next.acordosBarganha = [];
               next.acordosBarganha = next.acordosBarganha.filter(a => a.partidoId !== party.id);
               next.acordosBarganha.push({
                 id: `pacto_min_${party.id}_${Date.now()}`,
                 partidoId: party.id,
                 partidoSigla: party.sigla,
                 tipoPauta: 'governabilidade_geral',
                 mesFirmado: next.mes,
                 duracaoMeses: 24,
                 emendasBi: 0,
                 ministerioCedido: {
                   ministerioId: pastaId,
                   ministerioNome: oldMinister.pasta || pastaId,
                   ministroNome: dep.nome
                 }
               } as any);

               const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
               const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
               const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
               next.congresso.deputadosBase = baseCalc;
               next.congresso.deputadosCentrao = centraoCalc;
               next.congresso.deputadosOposicao = oposicaoCalc;
               next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);

               if (!prev.isNegotiatingMinisterios) {
                 showToast(`🤝 ${dep.nome} (${party.sigla}) assumiu a pasta e integrou sua bancada de ${party.deputados} deputados à base aliada (+30% lealdade)!`);
               }
             }
          }
        }
      }
      
      if (!prev.isNegotiatingMinisterios) {
        showToast(`Nomeação confirmada: ${newMinister.nome} assume o ${newMinister.pasta || pastaId}.`);
      }
      return next;
    });
  };

  // Fire minister
  const handleFireMinister = (pastaId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Exoneração de Ministro');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      const minister = next.ministros.find(m => m.id === pastaId);
      if (minister) {
        const dep = next.deputados.find(d => d.nome === minister.nome);
        const partidoId = dep ? dep.partidoId : minister.partidoId;

        if (partidoId) {
          const partido = next.partidos.find(p => p.id === partidoId || p.sigla === minister.partidoSigla);
          if (partido) {
            // Perda de opinião massiva com o partido do ministro demitido (-40% lealdade)
            partido.lealdade = Math.max(0, partido.lealdade - 40);
            if (partido.lealdade < 30) {
              partido.posicaoAtual = 'oposicao';
            }

            // Atualiza governabilidade congresso
            const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
            const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
            const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
            next.congresso.deputadosBase = baseCalc;
            next.congresso.deputadosCentrao = centraoCalc;
            next.congresso.deputadosOposicao = oposicaoCalc;
            next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);

            // Deputados do partido
            const partidoDeputados = next.deputados.filter(d => d.partidoId === partido.id);
            partidoDeputados.forEach(d => {
              if (d.lealdadeComprada || (d.traits && d.traits.includes('fiel_comprado' as any))) {
                // Perda expressiva com deputados que têm a tag Voto Fiel Comprado
                d.opiniaoPresidente = Math.max(0, (d.opiniaoPresidente ?? 50) - 30);
              } else {
                // Perda menor ao restante dos deputados do partido que não têm a tag
                d.opiniaoPresidente = Math.max(0, (d.opiniaoPresidente ?? 50) - 10);
              }
            });

            showToast(`⚠️ Demissão de ${minister.nome}: O partido ${partido.sigla} rompeu com o Planalto (-40% Lealdade) e bancada se revoltou!`);
          }
        }

        minister.nome = 'A Definir';
        minister.perfil = 'tecnico';
        minister.partidoId = undefined;
        minister.partidoSigla = undefined;
        minister.caixaPessoal = 0;
        minister.sobSuspeita = false;
        minister.sobInvestigacaoMPF = false;
        minister.tagAcusadoRoubo = false;
        minister.mesesSobEscandalo = 0;
        minister.cassadoPeloSTF = false;

        showToast(`Exoneração publicada: ${minister.pasta || pastaId} está sem titular.`);
      }
      return next;
    });
  };

  // Execute minister project
  const handleExecuteMinisterProject = (pastaId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const result = executeMinisterProject(prev, pastaId);
      if (result.success) {
        sound.playStamp();
        showToast(result.message);
      } else {
        sound.playCrisis();
        showToast(result.message);
      }
      return result.state;
    });
  };

  // Navigate to tab and optionally focus a specific segment
  const handleNavigateToTab = (
    tab: 'gabinete' | 'congresso' | 'economia' | 'social' | 'ministerios' | 'opiniao' | 'federacao' | 'stf' | 'pgr',
    targetSegmentId?: string
  ) => {
    setActiveTab(tab);
    if (targetSegmentId) {
      setTargetEconomySegmentId(targetSegmentId);
    }
  };

  // Attend governor demand
  const handleAttendGovernorDemand = (uf: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Repasse Estadual');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      const gov = next.governadores.find(g => g.uf === uf);
      if (gov && !gov.atendida) {
        gov.atendida = true;
        gov.afinidadeGoverno = Math.min(100, gov.afinidadeGoverno + 30);
        next.popularidade.regioes[gov.regiao] = Math.min(100, next.popularidade.regioes[gov.regiao] + 4);
        next.economia.orcamentoLivre = Math.max(0, next.economia.orcamentoLivre - 1.5);
        showToast(`Repasse extraordinário autorizado para o Estado de ${gov.estado} (${gov.uf}).`);
      }
      return next;
    });
  };

  // Harmonize STF
  const handleHarmonizeSTF = () => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Jantar Institucional STF');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 15);
      showToast(`Reunião de conciliação institucional com os ministros da Suprema Corte realizada.`);
      return next;
    });
  };

  // Finish voting in Congress
  const handleFinishVoting = (lawId: string, approved: boolean) => {
    setGameState(prev => {
      if (!prev) return prev;
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const law = (next.leis || []).find(l => l.id === lawId);
      if (!law) return prev;

      if (approved) {
        if (law.tipo === 'PEC') {
          law.status = 'aprovada';
          applyLawEffects(next, law, 1.0);
          showToast(`🏛️ PEC promulgada pelas Mesas Diretoras (Art. 60, §3º da CF/88)!`);

          // Verifica se partidos da oposição ou da base judicializam a Emenda Constitucional
          const judCheck = checkAndTriggerPartyJudicialization(next, law, 'promulgacao_pec');
          if (judCheck.judicialized) {
            showToast(`⚖️ ${judCheck.partySigla} judicializou a Emenda no STF para tentar revertê-la!`);
            return judCheck.state;
          }
        } else {
          law.status = 'aguardando_sancao';
          showToast(`📜 Autógrafo de Lei aprovado! Encaminhado ao Planalto para Sanção ou Veto.`);
        }
      } else {
        law.status = 'rejeitada';
        showToast(`❌ ${law.titulo} foi rejeitada e arquivada pelo Congresso.`);
      }

      return next;
    });
    setActiveVotingLaw(null);
  };

  // Presidential Sanction / Veto handlers
  const handleSancionar = (lawId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Sanção Presidencial');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = sancionarLei(consumed.state, lawId);
      const targetLaw = next.leis.find(l => l.id === lawId);
      if (targetLaw?.status === 'judicializada_stf' && targetLaw.autorJudicializacao) {
        showToast(`⚖️ Ação no STF: O partido ${targetLaw.autorJudicializacao.partidoSigla} judicializou a norma aprovada no Supremo!`);
      } else {
        showToast(`✒️ Lei sancionada e publicada no Diário Oficial da União!`);
      }
      return next;
    });
    setActiveSancaoLaw(null);
  };

  const handleVetarTotal = (lawId: string, motivo: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Veto Total');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = vetarTotalmenteLei(consumed.state, lawId, motivo);
      showToast(`🚫 Veto Total comunicado ao Congresso Nacional.`);
      return next;
    });
    setActiveSancaoLaw(null);
  };

  const handleVetarParcial = (lawId: string, motivo: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Veto Parcial');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = vetarParcialmenteLei(consumed.state, lawId, motivo);
      const targetLaw = next.leis.find(l => l.id === lawId);
      if (targetLaw?.status === 'judicializada_stf' && targetLaw.autorJudicializacao) {
        showToast(`⚖️ Ação no STF: O partido ${targetLaw.autorJudicializacao.partidoSigla} judicializou os dispositivos sancionados!`);
      } else {
        showToast(`✂️ Lei sancionada com Veto Parcial publicada no DOU.`);
      }
      return next;
    });
    setActiveSancaoLaw(null);
  };

  const handleJudicializarSTF = (lawId: string, motivo?: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Judicialização no STF');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      let baseState = consumed.state;
      const targetLaw = baseState.leis.find(l => l.id === lawId);
      const lawTitle = targetLaw?.titulo || 'Projeto de Lei';

      let nextState = baseState;
      if (targetLaw && targetLaw.status !== 'vetada') {
        nextState = vetarTotalmenteLei(baseState, lawId, motivo || 'Arguição de inconstitucionalidade material perante o STF.');
      }

      const res = judicializeLawInSTF(lawId, nextState, 'veto_presidencial');
      if (res.success) {
        setD20ModalData({ d20Result: res.d20, lawTitle });
        showToast(`🎲 Ação judicializada no STF! Dado D20: ${res.d20} mês(es) até o julgamento.`);
        return res.state;
      } else {
        showToast(res.message);
        return nextState;
      }
    });
    setActiveSancaoLaw(null);
  };

  const handleDeliberarVeto = (lawId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const res = deliberarVetoPresidencialNoCongresso(prev, lawId);
      showToast(res.mensagem);
      return res.state;
    });
    setActiveVetoLaw(null);
  };

  const handleSetOrientacaoGoverno = (lawId: string, orientacao: 'favoravel' | 'liberada' | 'contraria') => {
    setGameState(prev => {
      if (!prev) return prev;
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const law = (next.leis || []).find(l => l.id === lawId);
      if (law) {
        law.orientacaoGoverno = orientacao;
      }
      return next;
    });
  };

  // Start new game
  const handleStartNewGame = (scenarioId: string, customData?: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: any;
    slogan: string;
    foto?: string;
    idade?: number;
    profissao?: string;
    corPele?: string;
    genero?: 'masculino' | 'feminino';
    promessas?: string[];
  }) => {
    const fresh = createInitialGameState(scenarioId);
    fresh.promessas = [];
    
    if (customData) {
      fresh.presidente.nome = customData.nome;
      fresh.presidente.sobrenome = customData.sobrenome;
      fresh.presidente.partido = customData.partido;
      fresh.presidente.ideologia = customData.ideologia;
      fresh.presidente.slogan = customData.slogan;
      if (customData.foto) fresh.presidente.foto = customData.foto;
      if (customData.idade) fresh.presidente.idade = customData.idade;
      if (customData.profissao) fresh.presidente.profissao = customData.profissao;
      if (customData.corPele) fresh.presidente.corPele = customData.corPele;
      if (customData.genero) fresh.presidente.genero = customData.genero;

      if (customData.partido || customData.ideologia) {
        const pPartyStr = (customData.partido || '').toLowerCase();
        const ideol = customData.ideologia as Ideology;

        if (fresh.partidos) {
          fresh.partidos.forEach(p => {
            const isPlayerParty = p.sigla.toLowerCase().includes(pPartyStr) || 
                                  p.id.toLowerCase() === pPartyStr ||
                                  pPartyStr.includes(p.sigla.toLowerCase());
            if (isPlayerParty) {
              p.posicaoAtual = 'base';
              p.lealdade = 95;
              return;
            }

            // Mapeamento dinâmico de espectro e lealdade partidária no Congresso
            if (ideol === 'extrema_esquerda') {
              if (['psol_rede', 'pt'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = p.id === 'psol_rede' ? 95 : 85;
              } else if (['psb', 'pdt'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 70;
              } else if (['psd', 'mdb', 'pode', 'psdb_cid'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 40;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 10;
              }
            } else if (ideol === 'esquerda' || ideol === 'social_democrata') {
              if (['pt', 'psol_rede', 'psb', 'pdt'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = p.id === 'pt' ? 95 : (p.id === 'psb' ? 85 : 80);
              } else if (['psd', 'mdb', 'uniao', 'pp', 'republicanos', 'pode', 'psdb_cid', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = ['psd', 'mdb'].includes(p.id) ? 65 : 50;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 15;
              }
            } else if (ideol === 'ecologista') {
              if (['psol_rede', 'psb', 'pdt', 'psdb_cid'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 85;
              } else if (['pt', 'psd', 'mdb', 'pode', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 15;
              }
            } else if (ideol === 'centro') {
              if (['psd', 'mdb', 'pode', 'psdb_cid', 'uniao'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 85;
              } else if (['pp', 'republicanos', 'psb', 'pdt', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 60;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 25;
              }
            } else if (ideol === 'liberal' || ideol === 'libertario') {
              if (['novo', 'uniao', 'psdb_cid', 'pp'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = ideol === 'libertario' ? (p.id === 'novo' ? 95 : 75) : 85;
              } else if (['pl', 'republicanos', 'psd', 'mdb', 'pode', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 15;
              }
            } else if (ideol === 'conservador' || ideol === 'direita') {
              if (['pl', 'republicanos', 'pp', 'uniao'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = p.id === 'pl' ? 95 : 85;
              } else if (['novo', 'psd', 'mdb', 'pode', 'psdb_cid', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 10;
              }
            } else if (ideol === 'extrema_direita') {
              if (['pl', 'republicanos'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 95;
              } else if (['pp', 'uniao', 'novo', 'pode', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 5;
              }
            }
          });

          const baseCalc = fresh.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
          const centraoCalc = fresh.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
          const oposicaoCalc = fresh.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
          fresh.congresso.deputadosBase = baseCalc;
          fresh.congresso.deputadosCentrao = centraoCalc;
          fresh.congresso.deputadosOposicao = oposicaoCalc;
          fresh.congresso.governabilidade = Math.round((baseCalc / 513) * 100);
        }
      }

      // Modifiers for age
      if (customData.idade && customData.idade < 45) {
        fresh.popularidade.classes.classe_ab = Math.max(0, fresh.popularidade.classes.classe_ab - 5);
        fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 5);
      } else if (customData.idade && customData.idade > 70) {
        fresh.popularidade.classes.classe_de = Math.max(0, fresh.popularidade.classes.classe_de - 5);
        fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 5);
      }

      // Dynamic Modifiers for Profession (Buffs & Debuffs)
      if (customData.profissao && PROFESSION_PROFILES[customData.profissao]) {
        const profImpact = PROFESSION_PROFILES[customData.profissao].impactoInicial;
        if (profImpact.classes) {
          Object.entries(profImpact.classes).forEach(([cls, delta]) => {
            const key = cls as SocialClass;
            fresh.popularidade.classes[key] = Math.max(5, Math.min(95, fresh.popularidade.classes[key] + (delta || 0)));
          });
        }
        if (profImpact.grupos) {
          Object.entries(profImpact.grupos).forEach(([grp, delta]) => {
            const key = grp as SpecialGroup;
            fresh.popularidade.grupos[key] = Math.max(5, Math.min(95, (fresh.popularidade.grupos[key] || 50) + (delta || 0)));
          });
        }
        if (profImpact.governabilidade) {
          fresh.congresso.relacaoPresidenteCamara = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteCamara + profImpact.governabilidade));
          fresh.congresso.relacaoPresidenteSenado = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteSenado + profImpact.governabilidade));
        }
        if (profImpact.stfHarmonia) {
          fresh.stf.climaHarmonia = Math.max(15, Math.min(95, fresh.stf.climaHarmonia + profImpact.stfHarmonia));
        }
        if (profImpact.mercadoConfianca) {
          fresh.economia.confiancaEmpresarial = Math.max(15, Math.min(95, fresh.economia.confiancaEmpresarial + profImpact.mercadoConfianca));
        }
        if (profImpact.orcamento) {
          fresh.economia.orcamentoLivre = Math.max(5, fresh.economia.orcamentoLivre + profImpact.orcamento);
        }
      }

      // Dynamic Modifiers for Ideology (Buffs & Debuffs)
      if (customData.ideologia && IDEOLOGY_PROFILES[customData.ideologia as Ideology]) {
        const ideoImpact = IDEOLOGY_PROFILES[customData.ideologia as Ideology].impactoInicial;
        if (ideoImpact.classes) {
          Object.entries(ideoImpact.classes).forEach(([cls, delta]) => {
            const key = cls as SocialClass;
            fresh.popularidade.classes[key] = Math.max(5, Math.min(95, fresh.popularidade.classes[key] + (delta || 0)));
          });
        }
        if (ideoImpact.grupos) {
          Object.entries(ideoImpact.grupos).forEach(([grp, delta]) => {
            const key = grp as SpecialGroup;
            fresh.popularidade.grupos[key] = Math.max(5, Math.min(95, (fresh.popularidade.grupos[key] || 50) + (delta || 0)));
          });
        }
        if (ideoImpact.governabilidade) {
          fresh.congresso.relacaoPresidenteCamara = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteCamara + ideoImpact.governabilidade));
          fresh.congresso.relacaoPresidenteSenado = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteSenado + ideoImpact.governabilidade));
        }
        if (ideoImpact.stfHarmonia) {
          fresh.stf.climaHarmonia = Math.max(15, Math.min(95, fresh.stf.climaHarmonia + ideoImpact.stfHarmonia));
        }
        if (ideoImpact.mercadoConfianca) {
          fresh.economia.confiancaEmpresarial = Math.max(15, Math.min(95, fresh.economia.confiancaEmpresarial + ideoImpact.mercadoConfianca));
        }
        if (ideoImpact.orcamento) {
          fresh.economia.orcamentoLivre = Math.max(5, fresh.economia.orcamentoLivre + ideoImpact.orcamento);
        }
      }

      // Recalcular aprovação inicial demográfica baseada nas novas pontuações de classe
      const weightedInit = Math.round(
        (fresh.popularidade.classes.classe_ab * 0.10) +
        (fresh.popularidade.classes.classe_c * 0.40) +
        (fresh.popularidade.classes.classe_de * 0.50)
      );
      fresh.popularidade.geral = Math.max(5, Math.min(95, weightedInit));
      fresh.popularidade.rejeicao = Math.max(5, Math.min(95, 100 - fresh.popularidade.geral - 8));

      // Modifiers for skin color
      if (customData.corPele) {
        if (['614335', 'd08b5b', 'ae5d29'].includes(customData.corPele)) {
          fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
        }
      }

      if (customData.promessas) {
        fresh.promessas = customData.promessas
          .map(id => AVAILABLE_PROMISES.find(p => p.id === id))
          .filter(Boolean) as any;
          
        // Apply initial modifiers based on all 16 campaign promises
        customData.promessas.forEach(id => {
          if (id === 'pib') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 20);
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 20);
            fresh.popularidade.classes.classe_de = Math.max(5, fresh.popularidade.classes.classe_de - 10);
          } else if (id === 'desemprego') {
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 15);
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 15);
            fresh.popularidade.grupos.sindicatos = Math.min(100, fresh.popularidade.grupos.sindicatos + 10);
          } else if (id === 'inflacao') {
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 10);
          } else if (id === 'superavit') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 25);
            fresh.economia.confiancaEmpresarial = Math.min(100, fresh.economia.confiancaEmpresarial + 15);
            fresh.popularidade.classes.classe_de = Math.max(5, fresh.popularidade.classes.classe_de - 15);
            fresh.popularidade.grupos.servidores = Math.max(5, fresh.popularidade.grupos.servidores - 20);
          } else if (id === 'dolar') {
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 15);
            fresh.popularidade.classes.classe_ab = Math.min(100, fresh.popularidade.classes.classe_ab + 15);
            fresh.popularidade.grupos.agro = Math.max(5, fresh.popularidade.grupos.agro - 10);
          } else if (id === 'orcamento_livre') {
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 20);
            fresh.popularidade.grupos.sindicatos = Math.min(100, fresh.popularidade.grupos.sindicatos + 15);
            fresh.popularidade.grupos.mercado = Math.max(5, fresh.popularidade.grupos.mercado - 15);
          } else if (id === 'salario_minimo') {
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 25);
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 20);
            fresh.popularidade.grupos.empresarios = Math.max(5, fresh.popularidade.grupos.empresarios - 15);
          } else if (id === 'educacao') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 30);
            fresh.popularidade.grupos.servidores = Math.min(100, fresh.popularidade.grupos.servidores + 10);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 10);
          } else if (id === 'saude') {
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 15);
            fresh.popularidade.grupos.servidores = Math.min(100, fresh.popularidade.grupos.servidores + 15);
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
          } else if (id === 'popularidade') {
            fresh.popularidade.geral = Math.min(100, fresh.popularidade.geral + 15);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 10);
            fresh.congresso.relacaoPresidenteCamara = Math.max(10, fresh.congresso.relacaoPresidenteCamara - 10);
            fresh.congresso.relacaoPresidenteSenado = Math.max(10, fresh.congresso.relacaoPresidenteSenado - 10);
          } else if (id === 'governabilidade') {
            fresh.congresso.relacaoPresidenteCamara = Math.min(100, fresh.congresso.relacaoPresidenteCamara + 20);
            fresh.congresso.relacaoPresidenteSenado = Math.min(100, fresh.congresso.relacaoPresidenteSenado + 20);
            fresh.popularidade.geral = Math.max(5, fresh.popularidade.geral - 10);
          } else if (id === 'anticorrupcao') {
            fresh.popularidade.classes.classe_ab = Math.min(100, fresh.popularidade.classes.classe_ab + 20);
            fresh.popularidade.grupos.advogados = Math.min(100, fresh.popularidade.grupos.advogados + 20);
            if (fresh.pgr) fresh.pgr.alinhamentoGoverno = Math.min(100, (fresh.pgr.alinhamentoGoverno || 60) + 15);
            (fresh.partidos || []).forEach(p => {
              if (p.posicaoAtual === 'centrao') p.lealdade = Math.max(10, p.lealdade - 20);
            });
          } else if (id === 'stf_harmonia') {
            fresh.stf.climaHarmonia = Math.min(100, fresh.stf.climaHarmonia + 25);
            fresh.popularidade.grupos.advogados = Math.min(100, fresh.popularidade.grupos.advogados + 15);
            fresh.popularidade.grupos.evangelicos = Math.max(5, fresh.popularidade.grupos.evangelicos - 10);
          } else if (id === 'seguranca') {
            fresh.popularidade.grupos.militares_seguranca = Math.min(100, fresh.popularidade.grupos.militares_seguranca + 35);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 10);
            fresh.popularidade.grupos.sindicatos = Math.max(5, fresh.popularidade.grupos.sindicatos - 20);
            fresh.popularidade.grupos.professores = Math.max(5, fresh.popularidade.grupos.professores - 15);
          } else if (id === 'agro') {
            fresh.popularidade.grupos.agro = Math.min(100, fresh.popularidade.grupos.agro + 35);
            fresh.popularidade.grupos.professores = Math.max(5, fresh.popularidade.grupos.professores - 20);
            fresh.economia.reservaInternacional = Number(((fresh.economia.reservaInternacional || 350) + 1.0).toFixed(1));
          } else if (id === 'ecologia') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 30);
            fresh.popularidade.grupos.agro = Math.max(5, fresh.popularidade.grupos.agro - 25);
            fresh.economia.reservaInternacional = Number(((fresh.economia.reservaInternacional || 350) + 0.5).toFixed(1));
          } else if (id === 'infraestrutura') {
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 20);
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 20);
            fresh.economia.confiancaEmpresarial = Math.min(100, fresh.economia.confiancaEmpresarial + 15);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.infraestrutura = Math.min(100, fresh.indicadoresSociais.infraestrutura + 6);
          } else if (id === 'reforma_tributaria') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 25);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 15);
            fresh.popularidade.classes.classe_ab = Math.max(5, fresh.popularidade.classes.classe_ab - 15);
            fresh.congresso.relacaoPresidenteCamara = Math.max(10, fresh.congresso.relacaoPresidenteCamara - 10);
            fresh.congresso.relacaoPresidenteSenado = Math.max(10, fresh.congresso.relacaoPresidenteSenado - 10);
          } else if (id === 'habitacao_saneamento') {
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 25);
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 20);
            fresh.popularidade.grupos.mercado = Math.max(5, fresh.popularidade.grupos.mercado - 10);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.pobrezaExtrema = Math.max(1.0, fresh.indicadoresSociais.pobrezaExtrema - 0.4);
            fresh.indicadoresSociais.saudePublica = Math.min(100, fresh.indicadoresSociais.saudePublica + 4);
          } else if (id === 'ciencia_tecnologia') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 35);
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 15);
            fresh.popularidade.grupos.militares_seguranca = Math.max(5, fresh.popularidade.grupos.militares_seguranca - 10);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.educacaoIdeb = Math.min(100, fresh.indicadoresSociais.educacaoIdeb + 4);
          } else if (id === 'reforma_politica') {
            fresh.popularidade.geral = Math.min(100, fresh.popularidade.geral + 25);
            fresh.popularidade.classes.classe_ab = Math.min(100, fresh.popularidade.classes.classe_ab + 20);
            (fresh.partidos || []).forEach(p => {
              if (p.posicaoAtual === 'centrao' || p.posicaoAtual === 'oposicao') {
                p.lealdade = Math.max(5, p.lealdade - 20);
              }
            });
          } else if (id === 'defesa_nacional') {
            fresh.popularidade.grupos.militares_seguranca = Math.min(100, fresh.popularidade.grupos.militares_seguranca + 40);
            fresh.popularidade.grupos.professores = Math.max(5, fresh.popularidade.grupos.professores - 20);
            fresh.popularidade.classes.classe_de = Math.max(5, fresh.popularidade.classes.classe_de - 15);
          } else if (id === 'politica_externa_multilateral') {
            fresh.economia.reservaInternacional = Number(((fresh.economia.reservaInternacional || 350) + 2.0).toFixed(1));
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 10);
            fresh.popularidade.grupos.mercado = Math.max(5, fresh.popularidade.grupos.mercado - 10);
            fresh.popularidade.classes.classe_ab = Math.max(5, fresh.popularidade.classes.classe_ab - 10);
          } else if (id === 'povos_indigenas') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 35);
            fresh.popularidade.grupos.agro = Math.max(5, fresh.popularidade.grupos.agro - 30);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.meioAmbiente = Math.min(100, fresh.indicadoresSociais.meioAmbiente + 6);
          }
        });
      }
    }
    setGameState(fresh);
    setActiveTab('gabinete');
    showToast(`Novo mandato iniciado! Boa sorte na Presidência da República.`);
  };

  if (!gameState) {
    return (
      <MainMenu
        onStartNewGame={handleStartNewGame}
        onLoadGame={setGameState}
      />
    );
  }

  const pendingSanctionsCount = gameState.leis.filter(l => l.status === 'aguardando_sancao').length;
  const readyVotingCount = gameState.leis.filter(l => l.status === 'pronta_votacao' || l.status === 'disponivel').length;

  const navTabs = [
    { 
      id: 'gabinete' as const, 
      label: 'Gabinete & Despacho', 
      icon: Building2, 
      count: gameState.decisoesPendentes.length + pendingSanctionsCount 
    },
    { 
      id: 'congresso' as const, 
      label: 'Congresso (513)', 
      icon: Landmark, 
      count: readyVotingCount + pendingSanctionsCount > 0 ? readyVotingCount + pendingSanctionsCount : null 
    },
    { id: 'economia' as const, label: 'Economia & Indústria', icon: DollarSign, count: null },
    { id: 'social' as const, label: 'Social & Povo', icon: Heart, count: null },
    { id: 'ministerios' as const, label: 'Ministérios (10)', icon: Briefcase, count: null },
    { id: 'opiniao' as const, label: 'Opinião & Redes', icon: Users, count: null },
    { id: 'federacao' as const, label: 'Federação (27)', icon: MapPin, count: null },
    { id: 'stf' as const, label: 'STF & Justiça', icon: Scale, count: null },
    { id: 'pgr' as const, label: 'PGR & MPF', icon: ShieldAlert, count: (gameState.inqueritosMPF || []).length > 0 ? (gameState.inqueritosMPF || []).length : null }
  ];

  const targetBargainParty = gameState.partidos.find(p => p.id === activeBargainPartyId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Header */}
      <Header
        state={gameState}
        onAdvanceMonth={handleAdvanceMonth}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onExitToMenu={() => setGameState(null)}
        onOpenTutorial={() => setIsTutorialOpen(true)}
      />

      {/* Main Navigation Bar */}
      <div className="bg-slate-900 border-b border-slate-800 sticky top-[93px] z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 no-scrollbar">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                  {tab.count !== null && tab.count > 0 && (
                    <span className={`px-1.5 py-0.2 text-[10px] font-black rounded-full ${
                      isActive ? 'bg-slate-950 text-amber-300' : 'bg-amber-500 text-slate-950'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Newspaper Button */}
          <button
            onClick={() => {
              sound.playClick();
              setIsMonthlyNewspaperOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold transition-all shrink-0 cursor-pointer"
            title="Ler Edição do Jornal do Mês"
          >
            <Newspaper size={16} />
            <span className="hidden sm:inline">📰 Jornal do Mês</span>
          </button>
        </div>
      </div>

      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/80 text-amber-300 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <Sparkles size={16} className="text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-4">
        {isMinisterialManagementOpen && (
          <MinisterialManagementModal 
            state={gameState} 
            onAppoint={(pastaId, deputy) => {
              handleReplaceMinister(pastaId, {
                id: `min_${deputy.id}`,
                pasta: pastaId,
                nome: deputy.nome,
                perfil: deputy.traits.includes('tecnico') ? 'tecnico' : 'politico_centrao',
                competencia: deputy.competencia,
                forcaPolitica: getRealInfluence(deputy, deputy.partidoId, gameState) * 5,
                lealdade: 60,
                integridade: 70,
                foto: '👤',
                biografia: `Deputado(a) com perfil: ${deputy.traits.join(', ')}.`,
                salario: 41650,
                traits: deputy.traits
              });
            }}
            onClose={() => {
              setIsMinisterialManagementOpen(false);
              if (gameState.isNegotiatingMinisterios) {
                setGameState(s => ({ ...s, isNegotiatingMinisterios: false }));
              }
            }}
          />
        )}
        <ImpeachmentBanner state={gameState} />

        {/* Annual Budget Plan (PLOA / LOA) Highlight Bar */}
        <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md transition-all ${
          gameState.planoOrcamentarioAnual?.status === 'promulgado'
            ? 'bg-slate-900/90 border-slate-800'
            : 'bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/70 border-amber-500/50 animate-pulse'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0">
              <Landmark size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <strong className="text-sm font-bold text-slate-100 font-cinzel">
                  Plano Orçamentário Anual &bull; Exercício {gameState.ano}
                </strong>
                <span className={`px-2 py-0.2 rounded-full text-[10px] font-mono font-bold uppercase ${
                  gameState.planoOrcamentarioAnual?.status === 'promulgado'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : gameState.planoOrcamentarioAnual?.status === 'aguardando_sancao'
                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                    : 'bg-blue-950 text-blue-300 border border-blue-800'
                }`}>
                  {gameState.planoOrcamentarioAnual?.status === 'promulgado' 
                    ? 'LOA Promulgada' 
                    : gameState.planoOrcamentarioAnual?.status === 'aguardando_sancao' 
                    ? 'Aguardando Sanção/Veto' 
                    : 'Elaboração / Tramitação'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {gameState.planoOrcamentarioAnual?.status === 'promulgado'
                  ? `Emendas Fixadas: R$ ${gameState.congresso.emendasOrcamentoTotal} Bi | Custo Parlamentar: ${(gameState.custoBarganhaMultiplicador || 1.0).toFixed(2)}x`
                  : 'Defina impostos, emendas, investimentos, saúde e salário mínimo para submeter ao Congresso.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsAnnualBudgetModalOpen(true);
            }}
            className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-lg shadow cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
          >
            <Landmark size={14} />
            <span>{gameState.planoOrcamentarioAnual?.status === 'promulgado' ? 'Consultar LOA e Fundos Partidários' : 'Abrir e Deliberar Orçamento'}</span>
          </button>
        </div>

        {activeTab === 'gabinete' && (
          <GabineteTab
            state={gameState}
            onApplyDecision={handleApplyDecision}
            onOpenVotingModal={handleOpenVotingModal}
            onOpenSancaoModal={(lawId) => {
              const law = gameState.leis.find(l => l.id === lawId);
              if (law) setActiveSancaoLaw(law);
            }}
          />
        )}

        {activeTab === 'congresso' && (
          <CongressoTab
            state={gameState}
            onLiberarEmendas={handleLiberarEmendas}
            onNegociarComPartido={handleNegociarComPartido}
            onPautarLei={handlePautarLei}
            onOpenVotingModal={handleOpenVotingModal}
            onOpenSancaoModal={(lawId) => {
              const law = gameState.leis.find(l => l.id === lawId);
              if (law) setActiveSancaoLaw(law);
            }}
            onOpenVetoModal={(lawId) => {
              const law = gameState.leis.find(l => l.id === lawId);
              if (law) setActiveVetoLaw(law);
            }}
            onSetOrientacaoGoverno={handleSetOrientacaoGoverno}
            onOpenBargainModal={(partyId, lawId) => {
              setActiveBargainPartyId(partyId);
              setBargainPreselectedLawId(lawId);
            }}
            onUpdateState={(newState) => setGameState(newState)}
          />
        )}

        {activeTab === 'economia' && (
          <EconomiaTab
            state={gameState}
            onUpdateTaxRate={handleUpdateTaxRate}
            onUpdateInfraInvestment={handleUpdateInfraInvestment}
            onGovernmentActionOnSegment={handleGovernmentActionOnSegment}
            initialTargetSegmentId={targetEconomySegmentId}
          />
        )}

        {activeTab === 'social' && (
          <SocialTab
            state={gameState}
            onUpdateState={(newState) => setGameState(newState)}
            onNavigateToTab={handleNavigateToTab}
            onGovernmentActionOnSegment={handleGovernmentActionOnSegment}
          />
        )}

        {activeTab === 'ministerios' && (
          <MinisteriosTab
            state={gameState}
            onReplaceMinister={handleReplaceMinister}
            onFireMinister={handleFireMinister}
            onExecuteMinisterProject={handleExecuteMinisterProject}
            onOpenMinisterialManagement={() => setIsMinisterialManagementOpen(true)}
          />
        )}

        {activeTab === 'opiniao' && (
          <OpiniaoTab state={gameState} />
        )}

        {activeTab === 'federacao' && (
          <FederacaoTab
            state={gameState}
            onAttendGovernorDemand={handleAttendGovernorDemand}
          />
        )}

        {activeTab === 'stf' && (
          <STFTab
            state={gameState}
            onHarmonizeSTF={handleHarmonizeSTF}
            onUpdateState={(newState) => setGameState(newState)}
            onJudicializeLaw={handleJudicializarSTF}
            autoOpenNomination={autoOpenSTF}
            onCloseAutoOpen={() => setAutoOpenSTF(false)}
          />
        )}

        {activeTab === 'pgr' && (
          <PGRTab
            state={gameState}
            onUpdateState={(newState) => setGameState(newState)}
            showToast={showToast}
            autoOpenNomination={autoOpenPGR}
            onCloseAutoOpen={() => setAutoOpenPGR(false)}
          />
        )}
      </main>

      {/* Voting Roll-Call Modal */}
      {activeVotingLaw && (
        <VotingModal
          law={activeVotingLaw}
          state={gameState}
          onClose={() => setActiveVotingLaw(null)}
          onFinishVoting={handleFinishVoting}
          onSetOrientacaoGoverno={handleSetOrientacaoGoverno}
          onOpenBargain={(partyId, lawId) => {
            setActiveVotingLaw(null);
            setActiveBargainPartyId(partyId);
            setBargainPreselectedLawId(lawId);
          }}
          onOpenSancao={(lawId) => {
            const law = gameState.leis.find(l => l.id === lawId);
            if (law) setActiveSancaoLaw(law);
          }}
        />
      )}

      {/* Presidential Sanction / Veto Modal (Art. 66 CF/88) */}
      {activeSancaoLaw && (
        <SancaoVetoModal
          law={activeSancaoLaw}
          state={gameState}
          onClose={() => setActiveSancaoLaw(null)}
          onSancionar={handleSancionar}
          onVetarTotal={handleVetarTotal}
          onVetarParcial={handleVetarParcial}
          onJudicializarSTF={handleJudicializarSTF}
        />
      )}

      {/* Joint Congress Session for Veto Deliberation Modal (Art. 66, §4º CF/88) */}
      {activeVetoLaw && (
        <VetoDeliberationModal
          law={activeVetoLaw}
          state={gameState}
          onClose={() => setActiveVetoLaw(null)}
          onFinishDeliberation={handleDeliberarVeto}
          onOpenBargain={(partyId, lawId) => {
            setActiveVetoLaw(null);
            setActiveBargainPartyId(partyId);
            setBargainPreselectedLawId(lawId);
          }}
          onJudicializarSTF={handleJudicializarSTF}
        />
      )}

      {/* D20 Roll Modal for STF Judicialization */}
      {d20ModalData && (
        <D20RollModal
          d20Result={d20ModalData.d20Result}
          lawTitle={d20ModalData.lawTitle}
          onClose={() => setD20ModalData(null)}
        />
      )}

      {/* Political Bargaining & Planalto Backroom Modal */}
      {targetBargainParty && (
        <BargainModal
          party={targetBargainParty}
          state={gameState}
          preselectedLawId={bargainPreselectedLawId}
          onClose={() => {
            setActiveBargainPartyId(null);
            setBargainPreselectedLawId(undefined);
          }}
          onSealAgreement={handleSealBargainAgreement}
        />
      )}

      {/* Annual Budget Plan (PLOA / LOA) Modal */}
      {isAnnualBudgetModalOpen && (
        <AnnualBudgetModal
          state={gameState}
          onClose={() => setIsAnnualBudgetModalOpen(false)}
          onUpdateState={(newState) => setGameState(newState)}
          onToast={showToast}
        />
      )}

      {/* Game Over / Victory / Mandate Completion Modal */}
      {gameState.statusJogo !== 'jogando' && gameState.statusJogo !== 'aguardando_reeleicao' && (
        <GameOverModal
          state={gameState}
          onRestart={() => setGameState(null)}
        />
      )}

      {/* Reelection Modal */}
      {gameState.statusJogo === 'aguardando_reeleicao' && (
        <ReelectionModal
          state={gameState}
          onComplete={(win, newState) => {
            if (win) {
              setGameState({
                ...newState,
                statusJogo: 'jogando',
                mandatoAtual: 2,
                noticiasRecentes: [
                  {
                    manchete: `🔥 VITÓRIA NAS URNAS! Presidente ${newState.presidente.sobrenome} é reeleito para mais 4 anos no Palácio do Planalto!`,
                    jornal: 'TSE Oficial',
                    tipo: 'boa'
                  },
                  ...(newState.noticiasRecentes || [])
                ]
              });
              sound.playVictory();
            } else {
              setGameState({
                ...newState,
                statusJogo: 'derrota_eleitoral',
                resultadoFinal: {
                  pontuacao: Math.round(newState.popularidade.geral * 5 + newState.economia.pibGrowth * 20),
                  tituloConquistado: 'Oposição Vence as Eleições',
                  motivoFim: 'Você foi derrotado nas urnas! A população preferiu a mudança, encerrando seu ciclo político.',
                  destaques: [
                    '4 anos de mandato (Não reeleito)',
                    `PIB final: ${newState.economia.pibGrowth}%`,
                    `Aprovação nas urnas insuficiente`
                  ]
                }
              });
              sound.playDefeat();
            }
          }}
        />
      )}

      {/* Monthly Newspaper Modal */}
      {isMonthlyNewspaperOpen && gameState && (
        <MonthlyNewspaperModal
          state={gameState}
          onClose={() => setIsMonthlyNewspaperOpen(false)}
        />
      )}

      {/* Block Nomination Popup (STF / PGR) */}
      {nominationBlock && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-500/60 rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-5 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <Scale size={32} />
              </div>
              <h3 className="text-lg font-bold font-cinzel text-slate-100 uppercase tracking-wide">
                Exigência Constitucional (CF/88)
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {nominationBlock === 'stf' ? (
                  "Há vaga(s) em aberto no Supremo Tribunal Federal (STF). Pela Carta de 1988, o Chefe de Estado não pode postergar a indicação de ministros para a suprema corte, devendo indicar juristas de notável saber jurídico e reputação ilibada."
                ) : (
                  "O mandato bienal constitucional do Procurador-Geral da República (PGR) expirou. É obrigação do Presidente reconduzir o atual PGR ou indicar um novo nome dentre a carreira para sabatina no Senado."
                )}
              </p>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono text-amber-300/90 text-left">
                <strong>Efeito de Bloqueio:</strong> Você não pode avançar para o próximo mês da presidência com cargos fundamentais da República vagos ou expirados.
              </div>
            </div>
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex gap-2">
              <button
                onClick={() => {
                  sound.playClick();
                  setNominationBlock(null);
                }}
                className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  if (nominationBlock === 'stf') {
                    setActiveTab('stf');
                    setAutoOpenSTF(true);
                  } else {
                    setActiveTab('pgr');
                    setAutoOpenPGR(true);
                  }
                  setNominationBlock(null);
                }}
                className="flex-1 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black text-xs cursor-pointer shadow-lg shadow-amber-950/20"
              >
                Realizar Nomeação
              </button>
            </div>
          </div>
        </div>
      )}

      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />
    </div>
  );
}
