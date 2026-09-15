import React, { useState, useEffect } from 'react';
import { GameState, VicePresident, ElectionCampaignState, PollResults, RegionId, SocialClass } from '../types';
import { 
  Tv, 
  TrendingUp, 
  Coins, 
  MessageSquare, 
  MapPin, 
  Users, 
  CheckCircle2, 
  Zap, 
  ChevronRight, 
  Volume2, 
  Award, 
  ShieldAlert,
  ArrowRight,
  Handshake,
  BarChart2,
  Lock,
  UserCheck
} from 'lucide-react';
import { sound } from '../utils/audio';
import { evaluateCharismaCampaign, evaluateIntegrityCampaign } from '../utils/campaignEvaluator';

interface CampanhaTabProps {
  state: GameState;
  onUpdateState: (next: GameState) => void;
}

const REGION_NAMES: Record<RegionId, string> = {
  nordeste: 'Nordeste',
  sudeste: 'Sudeste',
  sul: 'Sul',
  centro_oeste: 'Centro-Oeste',
  norte: 'Norte'
};

const CLASS_NAMES: Record<SocialClass, string> = {
  classe_ab: 'Classe A/B (Alta Renda)',
  classe_c: 'Classe C (Média)',
  classe_de: 'Classe D/E (Baixa Renda)'
};

// Candidates for Vice President
const VICE_CANDIDATES: VicePresident[] = [
  {
    nome: 'Geraldo',
    sobrenome: 'Alckmin',
    partido: 'PSB',
    ideologia: 'centro',
    traco: 'Articulador',
    apoioCongressoBonus: 10,
    apoioRegiaoId: 'sudeste',
    apoioRegiaoBonus: 15,
    lealdade: 90,
    descricao: 'Político clássico, mestre em costurar apoios no Sudeste e acalmar o mercado.'
  },
  {
    nome: 'Ciro',
    sobrenome: 'Nogueira',
    partido: 'PP',
    ideologia: 'direita',
    traco: 'Pragmático',
    apoioCongressoBonus: 18,
    apoioRegiaoId: 'nordeste',
    apoioRegiaoBonus: 8,
    lealdade: 50,
    descricao: 'Líder do Centrão. Garante um apoio massivo e imbatível no Congresso, mas cobra caro.'
  },
  {
    nome: 'Simone',
    sobrenome: 'Tebet',
    partido: 'MDB',
    ideologia: 'centro',
    traco: 'Carismático',
    apoioCongressoBonus: 8,
    apoioRegiaoId: 'centro_oeste',
    apoioRegiaoBonus: 18,
    lealdade: 85,
    descricao: 'Centrista moderada, forte no agronegócio e com grande apelo junto ao eleitorado feminino.'
  },
  {
    nome: 'Guilherme',
    sobrenome: 'Boulos',
    partido: 'PSOL',
    ideologia: 'esquerda',
    traco: 'Radical',
    apoioCongressoBonus: 2,
    apoioRegiaoId: 'sudeste',
    apoioRegiaoBonus: 12,
    lealdade: 95,
    descricao: 'Líder de movimentos sociais. Mobiliza a militância de esquerda e periferias, mas assusta liberais.'
  }
];

// Interactive Debate Scenarios
interface DebateQuestion {
  id: string;
  opponentQuestion: string;
  options: {
    text: string;
    description: string;
    effect: (s: GameState) => {
      msg: string;
      playerPollChange: number;
      opponentPollChange: number;
      rejectionChange: number;
    };
  }[];
}

const DEBATE_QUESTIONS: DebateQuestion[] = [
  {
    id: 'deb_1',
    opponentQuestion: '"Presidente, a inflação corroeu o poder de compra da população e seu governo continua gastando mais do que arrecada. Como o senhor justifica esse descalabro fiscal?"',
    options: [
      {
        text: 'Defesa Técnica e Austeridade',
        description: 'Argumentar sobre a herança fiscal recebida e prometer controle rígido de gastos e superávit.',
        effect: (s) => ({
          msg: 'Você acalmou o mercado e a classe alta, mas o eleitorado popular achou o discurso frio.',
          playerPollChange: 1.5,
          opponentPollChange: -1,
          rejectionChange: -2
        })
      },
      {
        text: 'Contra-ataque Social (PAC)',
        description: 'Afirmar que o "gasto" na verdade é investimento no povo, em hospitais e no PAC.',
        effect: (s) => ({
          msg: 'Você inflamou as classes D/E e militantes, mas sofreu críticas severas do mercado nas redes sociais.',
          playerPollChange: 3,
          opponentPollChange: 0,
          rejectionChange: 3
        })
      },
      {
        text: 'Desviar e Atacar o Passado do Oponente',
        description: 'Evadir a resposta técnica e relembrar escândalos de corrupção ou descasos da gestão anterior do oponente.',
        effect: (s) => ({
          msg: 'O debate virou baixaria! Ambos os lados subiram as rejeições, mas você neutralizou o oponente.',
          playerPollChange: 0.5,
          opponentPollChange: -2,
          rejectionChange: 5
        })
      }
    ]
  },
  {
    id: 'deb_2',
    opponentQuestion: '"Seu governo se aliou ao Centrão, loteando ministérios e distribuindo bilhões em emendas parlamentares em troca de apoio. Onde ficou a sua promessa de nova política?"',
    options: [
      {
        text: 'Pragmatismo Constitucional',
        description: 'Argumentar que a governabilidade exige diálogo republicano com as forças eleitas pelo povo no Congresso.',
        effect: (s) => ({
          msg: 'Uma resposta institucional robusta que consolidou seu apoio de bastidores, mantendo números estáveis.',
          playerPollChange: 1,
          opponentPollChange: -0.5,
          rejectionChange: -1
        })
      },
      {
        text: 'Negar Loteamento e Destacar Obras',
        description: 'Dizer que as emendas são destinadas diretamente para obras nos municípios, gerando emprego real.',
        effect: (s) => ({
          msg: 'O discurso municipalista colou bem no interior do país, gerando votos locais.',
          playerPollChange: 2.5,
          opponentPollChange: -1,
          rejectionChange: 0
        })
      },
      {
        text: 'Denunciar Hipocrisia do Oponente',
        description: 'Expor que o próprio partido do oponente também governa com emendas e cobra cargos onde atua.',
        effect: (s) => ({
          msg: 'O eleitor de centro desaprovou a agressividade, mas a base governista aplaudiu o posicionamento firme.',
          playerPollChange: 1.5,
          opponentPollChange: -1.5,
          rejectionChange: 2
        })
      }
    ]
  }
];

export const CampanhaTab: React.FC<CampanhaTabProps> = ({ state, onUpdateState }) => {
  const [activeSubTab, setActiveSubTab] = useState<'estrategia' | 'vice' | 'debates' | 'pesquisas'>('estrategia');
  
  // Local state for campaign decisions
  const [mediaTV, setMediaTV] = useState(state.campanhaEleitoral?.allocated?.tvRadio ?? 25);
  const [mediaSocial, setMediaSocial] = useState(state.campanhaEleitoral?.allocated?.socialMedia ?? 25);
  const [mediaComicios, setMediaComicios] = useState(state.campanhaEleitoral?.allocated?.comicios ?? 25);
  const [mediaDebates, setMediaDebates] = useState(state.campanhaEleitoral?.allocated?.debates ?? 25);
  
  const [selectedPromises, setSelectedPromises] = useState<string[]>(state.campanhaEleitoral?.promises ?? []);
  const [selectedAlliance, setSelectedAlliance] = useState<string[]>(state.campanhaEleitoral?.alliances ?? []);
  
  // Active debate index
  const [debateIndex, setDebateIndex] = useState(state.campanhaEleitoral?.debatesOccurred ?? 0);
  const [debateFeedback, setDebateFeedback] = useState<string | null>(null);
  const [showingResults, setShowingResults] = useState(false);
  const [countingStep, setCountingStep] = useState(0);
  const [countingStateVotes, setCountingStateVotes] = useState<Record<string, { player: number; opponent: number; counted: boolean }>>({});
  const [countingNews, setCountingNews] = useState<string>('');
  const [electionWinner, setElectionWinner] = useState<'player' | 'opponent' | 'second_turn' | null>(null);
  const [finalPercentages, setFinalPercentages] = useState({ player: 0, opponent: 0 });

  // Initialize or update campaign state if not present
  useEffect(() => {
    if (!state.campanhaEleitoral) {
      const defaultOpponent = state.reeleicaoAdversario ?? {
        nome: 'Governador',
        sobrenome: 'da Oposição',
        partido: 'PSDB',
        ideologia: 'centro' as any,
        reputacao: 'Moderado',
        forcaEleitoral: 45
      };

      const initialCampaign: ElectionCampaignState = {
        active: true,
        budget: 150, // R$ 150 Milhões de Fundo Eleitoral
        allocated: {
          tvRadio: 25,
          socialMedia: 25,
          comicios: 25,
          debates: 25
        },
        alliances: [],
        promises: [],
        opponent: defaultOpponent,
        rejectionPlayer: Math.max(15, Math.round(100 - state.popularidade.geral - 10)),
        rejectionOpponent: Math.max(15, Math.round(100 - defaultOpponent.forcaEleitoral)),
        debatesOccurred: 0,
        polls: {
          regions: {
            nordeste: { player: 52, opponent: 38, undecided: 10 },
            sudeste: { player: 42, opponent: 44, undecided: 14 },
            sul: { player: 38, opponent: 48, undecided: 14 },
            centro_oeste: { player: 40, opponent: 46, undecided: 14 },
            norte: { player: 46, opponent: 40, undecided: 14 }
          },
          classes: {
            classe_ab: { player: 35, opponent: 52, undecided: 13 },
            classe_c: { player: 44, opponent: 42, undecided: 14 },
            classe_de: { player: 55, opponent: 33, undecided: 12 }
          },
          general: { player: 44, opponent: 42, undecided: 14 }
        }
      };

      onUpdateState({
        ...state,
        campanhaEleitoral: initialCampaign
      });
    }
  }, [state, onUpdateState]);

  const camp = state.campanhaEleitoral;
  if (!camp) return null;

  const totalAllocated = mediaTV + mediaSocial + mediaComicios + mediaDebates;

  // Save allocations
  const handleSaveStrategy = () => {
    sound.playClick();
    if (totalAllocated > 100) {
      alert('⚠️ A alocação total de recursos não pode exceder 100%!');
      return;
    }
    
    // Calculate new polls impact based on budget allocations com Carisma Presidencial
    const updatedPolls = JSON.parse(JSON.stringify(camp.polls));
    const { pollVoteGainMultiplier, rallyEffectivenessMultiplier } = evaluateCharismaCampaign(state);
    
    // TV allocation boosts general votes
    const tvBonus = (mediaTV - 25) * 0.15 * pollVoteGainMultiplier;
    // Social media boosts younger/D-E classes
    const socialBonus = (mediaSocial - 25) * 0.18 * pollVoteGainMultiplier;
    // Comicios boost north and nordeste com eficácia modulada pelo Carisma
    const comiciosBonus = (mediaComicios - 25) * 0.16 * rallyEffectivenessMultiplier;

    Object.keys(updatedPolls.regions).forEach((reg) => {
      const r = reg as RegionId;
      let bonus = tvBonus;
      if (r === 'nordeste' || r === 'norte') bonus += comiciosBonus;
      updatedPolls.regions[r].player = Math.max(10, Math.min(85, updatedPolls.regions[r].player + bonus));
      updatedPolls.regions[r].opponent = Math.max(10, Math.min(85, updatedPolls.regions[r].opponent - bonus * 0.5));
      updatedPolls.regions[r].undecided = Math.max(5, 100 - updatedPolls.regions[r].player - updatedPolls.regions[r].opponent);
    });

    // Update general poll average
    const totalRegions = Object.keys(updatedPolls.regions).length;
    let sumPlayer = 0;
    let sumOpponent = 0;
    Object.keys(updatedPolls.regions).forEach((reg) => {
      sumPlayer += updatedPolls.regions[reg as RegionId].player;
      sumOpponent += updatedPolls.regions[reg as RegionId].opponent;
    });

    updatedPolls.general.player = Math.round(sumPlayer / totalRegions);
    updatedPolls.general.opponent = Math.round(sumOpponent / totalRegions);
    updatedPolls.general.undecided = 100 - updatedPolls.general.player - updatedPolls.general.opponent;

    const nextState = {
      ...state,
      campanhaEleitoral: {
        ...camp,
        allocated: {
          tvRadio: mediaTV,
          socialMedia: mediaSocial,
          comicios: mediaComicios,
          debates: mediaDebates
        },
        promises: selectedPromises,
        alliances: selectedAlliance,
        polls: updatedPolls
      }
    };
    onUpdateState(nextState);
    alert('✅ Planejamento estratégico de campanha atualizado com sucesso!');
  };

  const handleSelectVice = (vp: VicePresident) => {
    sound.playClick();
    
    // Update State with selected Vice President
    const updatedPolls = JSON.parse(JSON.stringify(camp.polls));
    
    // Vice region bonus
    const regId = vp.apoioRegiaoId;
    if (updatedPolls.regions[regId]) {
      updatedPolls.regions[regId].player = Math.min(85, updatedPolls.regions[regId].player + vp.apoioRegiaoBonus * 0.4);
      updatedPolls.regions[regId].undecided = Math.max(5, 100 - updatedPolls.regions[regId].player - updatedPolls.regions[regId].opponent);
    }

    onUpdateState({
      ...state,
      vicePresident: vp,
      campanhaEleitoral: {
        ...camp,
        polls: updatedPolls
      }
    });
  };

  const handleAnswerDebate = (optionIdx: number) => {
    sound.playClick();
    const q = DEBATE_QUESTIONS[debateIndex];
    const option = q.options[optionIdx];
    
    const outcome = option.effect(state);
    const { debateGainMultiplier } = evaluateCharismaCampaign(state);
    const { nationalRejectionDampener } = evaluateIntegrityCampaign(state);

    const adjustedPlayerPollChange = outcome.playerPollChange > 0 
      ? Number((outcome.playerPollChange * debateGainMultiplier).toFixed(1)) 
      : outcome.playerPollChange;
    
    const adjustedRejectionChange = outcome.rejectionChange > 0 
      ? Number((outcome.rejectionChange * nationalRejectionDampener).toFixed(1))
      : outcome.rejectionChange;
    
    const updatedPolls = JSON.parse(JSON.stringify(camp.polls));
    updatedPolls.general.player = Math.max(10, Math.min(85, updatedPolls.general.player + adjustedPlayerPollChange));
    updatedPolls.general.opponent = Math.max(10, Math.min(85, updatedPolls.general.opponent + outcome.opponentPollChange));
    updatedPolls.general.undecided = 100 - updatedPolls.general.player - updatedPolls.general.opponent;

    // Apply outcome to regions
    Object.keys(updatedPolls.regions).forEach((reg) => {
      const r = reg as RegionId;
      updatedPolls.regions[r].player = Math.max(10, Math.min(85, updatedPolls.regions[r].player + adjustedPlayerPollChange * 0.8));
      updatedPolls.regions[r].opponent = Math.max(10, Math.min(85, updatedPolls.regions[r].opponent + outcome.opponentPollChange * 0.8));
      updatedPolls.regions[r].undecided = 100 - updatedPolls.regions[r].player - updatedPolls.regions[r].opponent;
    });

    setDebateFeedback(outcome.msg);
    
    const nextDebIdx = debateIndex + 1;
    setDebateIndex(nextDebIdx);

    onUpdateState({
      ...state,
      campanhaEleitoral: {
        ...camp,
        debatesOccurred: nextDebIdx,
        rejectionPlayer: Math.max(10, Math.min(95, camp.rejectionPlayer + adjustedRejectionChange)),
        polls: updatedPolls
      }
    });
  };

  // Run Real-time state election counting (Apuração)
  const handleStartCounting = () => {
    sound.playClick();
    setShowingResults(true);
    setCountingStep(0);
    setElectionWinner(null);

    const statesList = [
      { uf: 'SP', weight: 46, pBias: 0 },
      { uf: 'RJ', weight: 17, pBias: -2 },
      { uf: 'MG', weight: 21, pBias: 1 },
      { uf: 'BA', weight: 15, pBias: 12 },
      { uf: 'RS', weight: 11, pBias: -8 },
      { uf: 'PR', weight: 10, pBias: -10 },
      { uf: 'PE', weight: 9, pBias: 15 },
      { uf: 'CE', weight: 9, pBias: 14 },
      { uf: 'MA', weight: 7, pBias: 18 },
      { uf: 'SC', weight: 7, pBias: -15 },
      { uf: 'GO', weight: 7, pBias: -12 },
      { uf: 'PA', weight: 8, pBias: 6 },
      { uf: 'AM', weight: 4, pBias: 4 },
      { uf: 'DF', weight: 3, pBias: -5 }
    ];

    const finalVotes: Record<string, { player: number; opponent: number; counted: boolean }> = {};
    let step = 0;
    
    const interval = setInterval(() => {
      if (step < statesList.length) {
        const item = statesList[step];
        const basePlayer = camp.polls.general.player + item.pBias + (state.vicePresident?.apoioRegiaoId === 'sudeste' && ['SP','RJ','MG'].includes(item.uf) ? 4 : 0);
        const rand = (Math.random() - 0.5) * 6;
        const pVotes = Math.max(15, Math.min(85, basePlayer + rand));
        const oVotes = 100 - pVotes - Math.max(2, Math.random() * 6); // Blank/Null

        finalVotes[item.uf] = {
          player: Math.round(pVotes * 10) / 10,
          opponent: Math.round(oVotes * 10) / 10,
          counted: true
        };

        setCountingStateVotes({ ...finalVotes });
        setCountingNews(`🗳️ Apuração: Urnas apuradas em ${item.uf}! Votação acirrada no estado.`);
        setCountingStep(step + 1);
        step++;
      } else {
        clearInterval(interval);
        
        // Sum total weighted votes
        let totalPlayerScore = 0;
        let totalOpponentScore = 0;
        let totalWeight = 0;

        statesList.forEach(s => {
          const v = finalVotes[s.uf];
          totalPlayerScore += v.player * s.weight;
          totalOpponentScore += v.opponent * s.weight;
          totalWeight += s.weight;
        });

        const finalP = Math.round((totalPlayerScore / totalWeight) * 10) / 10;
        const finalO = Math.round((totalOpponentScore / totalWeight) * 10) / 10;

        setFinalPercentages({ player: finalP, opponent: finalO });

        if (finalP >= 50.0) {
          setElectionWinner('player');
          setCountingNews(`🎉 VITÓRIA EM PRIMEIRO TURNO! Você conquistou ${finalP}% dos votos válidos e garante mais 4 anos no Palácio do Planalto!`);
        } else if (finalO >= 50.0) {
          setElectionWinner('opponent');
          setCountingNews(`😢 DERROTA ELEITORAL. O candidato da oposição conquistou ${finalO}% e venceu o pleito no primeiro turno.`);
        } else {
          setElectionWinner('second_turn');
          setCountingNews(`⚔️ SEGUNDO TURNO DEFINIDO! Nenhum candidato alcançou a maioria absoluta. Você (${finalP}%) contra o Oponente (${finalO}%) disputam o Palácio do Planalto!`);
        }
      }
    }, 800);
  };

  const handleFinishElectionFlow = () => {
    sound.playClick();
    if (electionWinner === 'player') {
      // Re-elected! Move to Mandate 2
      onUpdateState({
        ...state,
        mes: state.mes + 1, // Advance month
        mandatoAtual: 2,
        statusJogo: 'jogando', // Reset status back to active playing
        campanhaEleitoral: undefined, // Clear campaign state
        noticiasRecentes: [
          {
            manchete: `🇧🇷 POSSE ELEITA: Reeleito, Presidente sobe a rampa e jura manter a soberania e democracia para o 2º mandato!`,
            jornal: 'G1 Política',
            tipo: 'boa'
          },
          ...state.noticiasRecentes
        ]
      });
    } else if (electionWinner === 'opponent') {
      // Game over defeat
      onUpdateState({
        ...state,
        statusJogo: 'derrota_eleitoral',
        resultadoFinal: {
          pontuacao: Math.round(state.popularidade.geral * 10 + state.economia.pibGrowth * 20),
          tituloConquistado: 'Ex-Presidente Democrático',
          motivoFim: `Você não conseguiu a reeleição. A oposição assume o governo sob promessas de reformas e privatizações amplas.`,
          destaques: [
            `Mandato encerrado na urna no Mês ${state.mes}`,
            `Popularidade final: ${state.popularidade.geral.toFixed(0)}%`,
            `Resultado da Urna: ${finalPercentages.player}% contra ${finalPercentages.opponent}%`
          ]
        }
      });
    } else if (electionWinner === 'second_turn') {
      // Run second turn roll or simple automated resolution based on rejection
      const roll = Math.random() * 100;
      const playerAdvantage = 50 + (camp.rejectionOpponent - camp.rejectionPlayer) * 0.4 + (state.popularidade.geral - 45) * 0.5;
      
      const success = roll < playerAdvantage;
      const finalP = success ? Math.round(50 + Math.random() * 8) : Math.round(42 + Math.random() * 7);
      const finalO = 100 - finalP;

      setFinalPercentages({ player: finalP, opponent: finalO });

      if (success) {
        setElectionWinner('player');
        setCountingNews(`🎉 VITÓRIA HISTÓRICA NO SEGUNDO TURNO! Você obteve ${finalP}% contra ${finalO}% do oponente e governará por mais 4 anos!`);
      } else {
        setElectionWinner('opponent');
        setCountingNews(`😢 DERROTA NO SEGUNDO TURNO. O oponente conquistou o Planalto com ${finalO}% dos votos. Seu mandato termina de forma republicana.`);
      }
    }
  };

  return (
    <div id="campanha-container" className="bg-[#0b0f19] border border-[#d4af37]/30 rounded-xl p-4 sm:p-6 shadow-2xl relative overflow-hidden animate-in fade-in duration-300">
      {/* Background Watermark/Aesthetic Details */}
      <div className="absolute top-0 right-0 p-8 text-[#d4af37]/5 pointer-events-none font-serif text-8xl">
        VOTE
      </div>

      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase tracking-widest">
            <Zap size={14} className="animate-pulse" />
            <span>Tribunal Superior Eleitoral (TSE) - Ano Eleitoral</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight font-serif flex items-center gap-2">
            🏛️ QUARTEL-GENERAL DE CAMPANHA
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gerencie o fundo eleitoral, defina alianças, debata e conquiste os eleitores em todo o território nacional.
          </p>
        </div>

        {/* Campaign Info Cards */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-950/80 border border-[#d4af37]/30 rounded-lg px-4 py-2 text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Fundo Eleitoral</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">
              R$ {camp.budget} Milhões
            </span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2 text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Pesquisa Geral</span>
            <span className="text-sm font-bold text-amber-400 font-mono">
              {camp.polls.general.player}% vs {camp.polls.general.opponent}%
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Succession Notice if Vice is Present */}
      {state.vicePresident && (
        <div className="bg-slate-950/80 border border-emerald-500/30 rounded-xl p-3 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <UserCheck size={18} />
            </div>
            <div>
              <span className="font-semibold text-slate-200">Sua Chapa Presidencial está registrada:</span>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Vice: <strong className="text-emerald-400">{state.vicePresident.nome} {state.vicePresident.sobrenome}</strong> ({state.vicePresident.partido}) — Traço: <em className="text-amber-300">{state.vicePresident.traco}</em>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 px-2 py-0.5 rounded font-mono">
              Lealdade: {state.vicePresident.lealdade}%
            </span>
          </div>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-800 mb-6 overflow-x-auto no-scrollbar">
        <button
          onClick={() => { sound.playClick(); setActiveSubTab('estrategia'); }}
          className={`px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all shrink-0 ${
            activeSubTab === 'estrategia'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          🎯 Alocação & Promessas
        </button>
        <button
          onClick={() => { sound.playClick(); setActiveSubTab('vice'); }}
          className={`px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all shrink-0 ${
            activeSubTab === 'vice'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          🤝 Chapa (Escolher Vice)
        </button>
        <button
          onClick={() => { sound.playClick(); setActiveSubTab('debates'); }}
          className={`px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all shrink-0 ${
            activeSubTab === 'debates'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          ⚔️ Sabatinas & Debates ({camp.debatesOccurred}/{DEBATE_QUESTIONS.length})
        </button>
        <button
          onClick={() => { sound.playClick(); setActiveSubTab('pesquisas'); }}
          className={`px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all shrink-0 ${
            activeSubTab === 'pesquisas'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          📊 Pesquisas de Intenção
        </button>
      </div>

      {/* TAB CONTENTS */}
      {activeSubTab === 'estrategia' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Media Sliders */}
          <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 flex flex-col gap-5">
            <h3 className="text-sm font-bold text-white tracking-wide border-b border-slate-800 pb-2">
              📺 Distribuição do Horário Eleitoral e Redes
            </h3>

            {/* TV & Radio */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1"><Tv size={14} /> TV e Rádio Clássico</span>
                <span className="font-mono text-amber-400">{mediaTV}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={mediaTV} 
                onChange={(e) => setMediaTV(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 h-1 rounded"
              />
              <p className="text-[10px] text-slate-500">
                Fundamental para atingir a classe média e o eleitorado conservador do interior.
              </p>
            </div>

            {/* Paid Social Media */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1"><Zap size={14} /> Redes Sociais e Tráfego Pago</span>
                <span className="font-mono text-amber-400">{mediaSocial}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={mediaSocial} 
                onChange={(e) => setMediaSocial(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 h-1 rounded"
              />
              <p className="text-[10px] text-slate-500">
                Engaja o público jovem e distribui cortes curtos, reduzindo a rejeição digital.
              </p>
            </div>

            {/* Comícios */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1"><MapPin size={14} /> Comícios & Mobilização</span>
                <span className="font-mono text-amber-400">{mediaComicios}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={mediaComicios} 
                onChange={(e) => setMediaComicios(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 h-1 rounded"
              />
              <p className="text-[10px] text-slate-500">
                Aumenta a votação orgânica em regiões periféricas e gera imagens fortes para a TV.
              </p>
            </div>

            {/* Media Training / Debates */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1"><MessageSquare size={14} /> Assessoria de Imprensa & Debates</span>
                <span className="font-mono text-amber-400">{mediaDebates}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={mediaDebates} 
                onChange={(e) => setMediaDebates(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 h-1 rounded"
              />
              <p className="text-[10px] text-slate-500">
                Aprimora seu rendimento nos confrontos diretos, acalmando o eleitor indeciso.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs">
              <span className="text-slate-400">Total Alocado:</span>
              <span className={`font-mono font-bold ${totalAllocated > 100 ? 'text-rose-500' : 'text-emerald-400'}`}>
                {totalAllocated}% / 100%
              </span>
            </div>
            
            <button
              onClick={handleSaveStrategy}
              disabled={totalAllocated > 100}
              className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-mono font-bold text-xs py-2 rounded-lg tracking-wider uppercase transition-colors"
            >
              Confirmar Plano de Mídia
            </button>
          </div>

          {/* Promises selection */}
          <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white tracking-wide border-b border-slate-800 pb-2">
              📜 3 Promessas para o Próximo Mandato
            </h3>
            <p className="text-xs text-slate-400">
              Escolha três compromissos. Cumprir essas metas no 2º Mandato gera bônus expressivo de apoio político. Descumprir acarreta crises.
            </p>

            <div className="grid grid-cols-1 gap-2">
              {[
                'Déficit Fiscal Zero',
                'Taxa de Juros abaixo de 8%',
                'Reduzir Desemprego para menos de 6%',
                'Construir 10 novas Obras Estruturais',
                'Garantir IDH de 0.820',
                'Acordo de Livre Comércio Global'
              ].map((promise) => {
                const selected = selectedPromises.includes(promise);
                return (
                  <button
                    key={promise}
                    onClick={() => {
                      sound.playClick();
                      if (selected) {
                        setSelectedPromises(selectedPromises.filter(p => p !== promise));
                      } else if (selectedPromises.length < 3) {
                        setSelectedPromises([...selectedPromises, promise]);
                      }
                    }}
                    className={`flex items-center justify-between p-3 rounded-lg border text-xs font-medium text-left transition-all ${
                      selected 
                        ? 'bg-amber-950/45 border-amber-500/50 text-amber-300' 
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{promise}</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                      selected ? 'bg-amber-500 border-amber-500 text-slate-950 font-black' : 'border-slate-700'
                    }`}>
                      {selected ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="text-slate-400 text-xs font-semibold text-right">
              {selectedPromises.length} de 3 selecionadas
            </div>
          </div>
        </div>
      )}

      {/* CHAPA / VICE-PRESIDENT SELECTION */}
      {activeSubTab === 'vice' && (
        <div className="flex flex-col gap-6">
          <div className="bg-slate-950/60 border border-[#d4af37]/20 p-4 rounded-xl text-xs text-slate-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                <Handshake size={16} className="text-amber-400" /> A Importância do Vice-Presidente
              </h4>
              <p className="text-slate-400 text-[11px] mt-1">
                Sua chapa com o Vice define seu bônus de governabilidade no parlamento e pode mudar os rumos do governo em caso de crises!
              </p>
            </div>
            {state.vicePresident && (
              <span className="px-3 py-1 bg-emerald-950 border border-emerald-500 text-emerald-300 rounded font-mono text-[10px]">
                Vice Registrado: {state.vicePresident.nome}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VICE_CANDIDATES.map((candidate) => {
              const isCurrent = state.vicePresident?.nome === candidate.nome;
              return (
                <div 
                  key={candidate.nome}
                  className={`border rounded-xl p-4 sm:p-5 flex flex-col gap-3 justify-between transition-all ${
                    isCurrent 
                      ? 'bg-[#121c29]/70 border-amber-500/80 shadow-[0_0_15px_rgba(212,175,55,0.1)]' 
                      : 'bg-slate-950/45 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-base font-bold text-white tracking-wide">
                          {candidate.nome} {candidate.sobrenome}
                        </h3>
                        <span className="text-[10px] font-mono tracking-wider font-semibold uppercase text-slate-400 flex items-center gap-1">
                          🏷️ Partido: {candidate.partido} • Ideologia: {candidate.ideologia}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                        candidate.traco === 'Articulador' ? 'bg-amber-950 text-amber-300 border border-amber-500/30' :
                        candidate.traco === 'Pragmático' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/30' :
                        candidate.traco === 'Carismático' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' :
                        'bg-purple-950 text-purple-300 border border-purple-500/30'
                      }`}>
                        {candidate.traco}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                      {candidate.descricao}
                    </p>

                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <div className="bg-slate-950 border border-slate-900 rounded p-2 text-center">
                        <span className="text-[9px] text-slate-500 block uppercase font-mono">Bônus Congresso</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono">
                          +{candidate.apoioCongressoBonus}% Gov
                        </span>
                      </div>
                      <div className="bg-slate-950 border border-slate-900 rounded p-2 text-center">
                        <span className="text-[9px] text-slate-500 block uppercase font-mono">Força Regional</span>
                        <span className="text-xs font-bold text-amber-400 font-mono">
                          +{candidate.apoioRegiaoBonus}% ({REGION_NAMES[candidate.apoioRegiaoId]})
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectVice(candidate)}
                    className={`w-full font-mono text-xs font-bold uppercase tracking-wider py-2 rounded-lg transition-colors border ${
                      isCurrent 
                        ? 'bg-amber-500 border-amber-500 text-slate-950' 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {isCurrent ? '✓ Chapa Registrada' : 'Selecionar para a Chapa'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DEBATES TAB */}
      {activeSubTab === 'debates' && (
        <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-5 flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
              <MessageSquare size={16} className="text-amber-400" /> Arena de Debates Oficiais - Band & Globo
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Sabatina {debateIndex} de {DEBATE_QUESTIONS.length}
            </span>
          </div>

          {debateIndex < DEBATE_QUESTIONS.length ? (
            <div className="flex flex-col gap-5">
              <div className="bg-slate-950 border-l-4 border-rose-600 rounded-r-lg p-4">
                <span className="text-[10px] text-rose-400 uppercase font-mono tracking-widest block font-bold">Adversário Eleitoral</span>
                <p className="text-xs sm:text-sm text-rose-200 mt-1 italic font-serif leading-relaxed">
                  {DEBATE_QUESTIONS[debateIndex].opponentQuestion}
                </p>
              </div>

              {debateFeedback && (
                <div className="bg-slate-900 border border-amber-500/30 rounded-lg p-3 text-xs text-amber-300">
                  ⚡ <strong>Feedback do Debate:</strong> {debateFeedback}
                </div>
              )}

              <div className="flex flex-col gap-3 mt-2">
                <span className="text-xs text-slate-400 font-mono">Selecione sua resposta estratégica:</span>
                {DEBATE_QUESTIONS[debateIndex].options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswerDebate(idx)}
                    className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 p-4 rounded-xl text-left hover:bg-slate-950/80 transition-all flex justify-between items-center gap-4 text-xs group"
                  >
                    <div>
                      <span className="font-bold text-white group-hover:text-amber-400 transition-colors block">
                        {option.text}
                      </span>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {option.description}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-slate-600 shrink-0 group-hover:text-amber-400 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400 mb-2">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="text-base font-bold text-white">Todos os Debates Concluídos!</h3>
              <p className="text-xs text-slate-400 max-w-sm">
                Você aproveitou ao máximo as oportunidades de embates diretos. Suas pesquisas gerais refletem sua performance.
              </p>
              {debateFeedback && (
                <div className="bg-slate-900 border border-emerald-500/30 rounded-lg p-3 text-xs text-emerald-300 max-w-md mt-2">
                  {debateFeedback}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* POLLS TAB */}
      {activeSubTab === 'pesquisas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* General Intention Poll */}
          <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-5 flex flex-col gap-5 justify-between">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <BarChart2 size={16} className="text-amber-400" /> Intenção de Voto Geral (Nacional)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Pesquisa simulada do Instituto DataFolha sobre todos os estratos demográficos.
              </p>
            </div>

            <div className="flex flex-col gap-3 my-4">
              {/* Player Progress Bar */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1">🟢 {state.presidente.nome} {state.presidente.sobrenome} (Governo)</span>
                  <span className="font-mono font-bold text-emerald-400">{camp.polls.general.player}%</span>
                </div>
                <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${camp.polls.general.player}%` }} />
                </div>
              </div>

              {/* Opponent Progress Bar */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1">🔴 {camp.opponent.nome} {camp.opponent.sobrenome} (Oposição)</span>
                  <span className="font-mono font-bold text-rose-400">{camp.polls.general.opponent}%</span>
                </div>
                <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full transition-all duration-500" style={{ width: `${camp.polls.general.opponent}%` }} />
                </div>
              </div>

              {/* Undecided Progress Bar */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-300">⚪ Brancos, Nulos e Indecisos</span>
                  <span className="font-mono font-bold text-slate-400">{camp.polls.general.undecided}%</span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-600 rounded-full transition-all duration-500" style={{ width: `${camp.polls.general.undecided}%` }} />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-xs text-slate-400">
              💡 <strong>Dica Estratégica:</strong> Aumente o investimento em Redes Sociais ou vença debates para capturar os eleitores indecisos e ultrapassar os 50%.
            </div>
          </div>

          {/* Regional Intention Polls */}
          <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white tracking-wide border-b border-slate-800 pb-2">
              🗺️ Força Eleitoral por Região do País
            </h3>

            <div className="flex flex-col gap-3">
              {Object.keys(camp.polls.regions).map((regKey) => {
                const reg = regKey as RegionId;
                const poll = camp.polls.regions[reg];
                return (
                  <div key={regKey} className="flex flex-col gap-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-300">{REGION_NAMES[reg]}</span>
                      <div className="flex gap-2 text-[11px] font-mono">
                        <span className="text-emerald-400">Gov: {poll.player}%</span>
                        <span className="text-slate-500">|</span>
                        <span className="text-rose-400">Opos: {poll.opponent}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden flex">
                      <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${poll.player}%` }} />
                      <div className="bg-rose-500 h-full transition-all duration-500" style={{ width: `${poll.opponent}%` }} />
                      <div className="bg-slate-600 h-full transition-all duration-500" style={{ width: `${poll.undecided}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DAY OF ELECTION ACTION BUTTON - Month 48 / 96 Trigger */}
      {((state.mes === 48 && state.mandatoAtual === 1) || (state.mes === 96 && state.mandatoAtual === 2)) && (
        <div className="mt-8 border-t border-[#d4af37]/30 pt-6 flex flex-col items-center gap-3">
          <div className="text-center">
            <span className="text-[10px] bg-amber-950/80 border border-amber-500/50 text-amber-300 px-3 py-1 rounded-full font-mono uppercase font-bold tracking-wider">
              Dia da Eleição Chegou!
            </span>
            <h3 className="text-lg font-bold text-white mt-2">Está preparado para a apuração oficial?</h3>
            <p className="text-xs text-slate-400 max-w-md mt-1 mx-auto">
              Ao iniciar a apuração, os votos de cada estado serão contados. Você precisa alcançar mais de 50% dos votos para garantir a reeleição!
            </p>
          </div>

          <button
            onClick={handleStartCounting}
            className="px-8 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-mono font-black text-sm rounded-xl tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(212,175,55,0.25)] flex items-center gap-2"
          >
            <Coins size={18} /> Iniciar Apuração de Votos <ArrowRight size={18} />
          </button>
        </div>
      )}

      {/* REAL-TIME VOTES COUNTING MODAL */}
      {showingResults && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b0e17] border-2 border-amber-500/80 rounded-2xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative overflow-hidden flex flex-col gap-6">
            
            {/* Header */}
            <div className="text-center border-b border-slate-800 pb-4">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                Apuração Eleitoral em Tempo Real
              </span>
              <h2 className="text-2xl font-black text-white tracking-tight mt-1 font-serif">
                🗳️ TRIBUNAL SUPERIOR ELEITORAL
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Boletins oficiais de urna divulgados estado por estado.
              </p>
            </div>

            {/* Live Count Progress Bars */}
            <div className="grid grid-cols-2 gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-xl">
              <div className="text-center">
                <span className="text-[10px] text-emerald-400 uppercase font-mono block">Você (Situação)</span>
                <span className="text-3xl font-black text-emerald-400 font-mono">
                  {finalPercentages.player > 0 ? `${finalPercentages.player}%` : `${camp.polls.general.player}%`}
                </span>
              </div>
              <div className="text-center border-l border-slate-800">
                <span className="text-[10px] text-rose-400 uppercase font-mono block">Oposição</span>
                <span className="text-3xl font-black text-rose-400 font-mono">
                  {finalPercentages.opponent > 0 ? `${finalPercentages.opponent}%` : `${camp.polls.general.opponent}%`}
                </span>
              </div>
            </div>

            {/* News and Bulletins Alert */}
            <div className="bg-slate-900 border border-[#d4af37]/30 rounded-xl p-4 text-xs text-amber-300 animate-pulse flex items-center gap-3">
              <Volume2 size={24} className="text-amber-400 shrink-0" />
              <div>
                <span className="font-mono font-bold block uppercase tracking-widest text-[9px] text-amber-500">Plantão TSE</span>
                <p className="mt-0.5 text-slate-100">{countingNews}</p>
              </div>
            </div>

            {/* State Count Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 max-h-48 overflow-y-auto pr-1 no-scrollbar border border-slate-800 p-3 rounded-lg bg-slate-950/30">
              {Object.keys(countingStateVotes).map((uf) => {
                const data = countingStateVotes[uf];
                const playerWins = data.player > data.opponent;
                return (
                  <div key={uf} className="bg-slate-950 border border-slate-900 rounded p-2 text-center flex flex-col gap-0.5">
                    <span className="font-mono font-bold text-white text-xs">{uf}</span>
                    <div className="flex justify-center gap-1.5 text-[10px]">
                      <span className={playerWins ? 'text-emerald-400 font-bold' : 'text-slate-500'}>{data.player}%</span>
                      <span className={!playerWins ? 'text-rose-400 font-bold' : 'text-slate-500'}>{data.opponent}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
              {electionWinner && (
                <button
                  onClick={handleFinishElectionFlow}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-mono font-bold text-xs rounded-lg tracking-wider uppercase transition-colors"
                >
                  Concluir Processo Eleitoral
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
