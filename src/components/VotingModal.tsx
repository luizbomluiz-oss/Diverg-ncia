import React, { useState } from 'react';
import { LawProject, GameState, PoliticalParty } from '../types';
import { sound } from '../utils/audio';
import { calculateLawVoteEstimate } from '../utils/legislative';
import { LawImpactBadges } from './LawImpactBadges';
import confetti from 'canvas-confetti';
import { 
  Gavel, 
  CheckCircle2, 
  XCircle, 
  Users, 
  Sparkles, 
  ArrowRight, 
  ShieldAlert, 
  BarChart3, 
  Handshake, 
  FileCheck,
  PenTool,
  Scale,
  Building2,
  AlertTriangle,
  Globe2
} from 'lucide-react';

interface VotingModalProps {
  law: LawProject;
  state: GameState;
  onClose: () => void;
  onFinishVoting: (lawId: string, approved: boolean) => void;
  onOpenBargain?: (partyId: string, lawId?: string) => void;
  onOpenSancao?: (lawId: string) => void;
  onSetOrientacaoGoverno?: (lawId: string, orientacao: 'favoravel' | 'liberada' | 'contraria') => void;
}

export const VotingModal: React.FC<VotingModalProps> = ({
  law,
  state,
  onClose,
  onFinishVoting,
  onOpenBargain,
  onOpenSancao,
  onSetOrientacaoGoverno
}) => {
  const [orientacao, setOrientacao] = useState<'favoravel' | 'liberada' | 'contraria'>(
    law.orientacaoGoverno || (law.origem === 'oposicao' ? 'liberada' : 'favoravel')
  );
  const [phase, setPhase] = useState<'intro' | 'voting' | 'result'>('intro');
  const [simVotes, setSimVotes] = useState(0);
  const [naoVotes, setNaoVotes] = useState(0);
  const [abstenVotes, setAbstenVotes] = useState(0);
  const [partyProgress, setPartyProgress] = useState<Array<{
    partyId: string;
    sigla: string;
    cor: string;
    totalSeats: number;
    sim: number;
    nao: number;
    absten: number;
    hasBargain: boolean;
  }>>([]);

  const parties = state.partidos || [];
  const agreements = state.acordosBarganha || [];

  // Active agreements for this specific law or general governability
  const activeLawPacts = agreements.filter(
    a => a.tipoPauta === 'governabilidade_geral' || a.leiId === law.id
  );

  // Law with current presidential orientation
  const currentLaw = { ...law, orientacaoGoverno: orientacao };

  // Compute estimate using the centralized legislative calculation
  const estimate = calculateLawVoteEstimate(currentLaw, state);
  const quorumMinimo = estimate.quorumNecessario;
  const isPassing = estimate.totalSim >= quorumMinimo;
  const margin = estimate.totalSim - quorumMinimo;

  const handleOrientationChange = (newOrient: 'favoravel' | 'liberada' | 'contraria') => {
    setOrientacao(newOrient);
    sound.playClick();
    if (onSetOrientacaoGoverno) {
      onSetOrientacaoGoverno(law.id, newOrient);
    }
  };

  const startVoting = () => {
    setPhase('voting');
    sound.playGavel();

    let step = 0;
    const totalSteps = 24;
    const interval = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      setSimVotes(Math.round(estimate.totalSim * progress));
      setNaoVotes(Math.round(estimate.totalNao * progress));
      setAbstenVotes(Math.round(estimate.totalAbsten * progress));

      setPartyProgress(estimate.partyEstimates.map(p => ({
        partyId: p.partyId,
        sigla: p.sigla,
        cor: p.cor,
        totalSeats: p.totalSeats,
        sim: Math.round(p.sim * progress),
        nao: Math.round(p.nao * progress),
        absten: Math.round(p.absten * progress),
        hasBargain: p.hasBargain
      })));

      if (step % 4 === 0) {
        sound.playClick();
      }

      if (step >= totalSteps) {
        clearInterval(interval);
        setSimVotes(estimate.totalSim);
        setNaoVotes(estimate.totalNao);
        setAbstenVotes(estimate.totalAbsten);
        setPartyProgress(estimate.partyEstimates);
        setPhase('result');

        if (isPassing) {
          sound.playVictory();
          try {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch {
            // ignore
          }
        } else {
          sound.playDefeat();
        }
      }
    }, 70);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 rounded-2xl border border-indigo-500/50 p-5 sm:p-7 max-w-2xl w-full shadow-2xl space-y-5 my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-block">
            <span className="stamp-deliberativa">🏛️ SESSÃO DELIBERATIVA NOMINAL</span>
          </div>
          <div className="w-12 h-12 rounded-md bg-[#060911] border border-[#d4af37]/50 text-[#d4af37] flex items-center justify-center mx-auto text-xl shadow">
            <Gavel size={24} />
          </div>
          <span className="text-xs uppercase tracking-widest font-mono text-indigo-400 font-bold block">
            Plenário Ulysses Guimarães &bull; Painel Eletrônico Nominal
          </span>
          <h2 className="text-base sm:text-lg font-bold font-serif tracking-wider uppercase text-slate-100">
            {law.titulo}
          </h2>
          <p className="text-xs text-slate-400 max-w-lg mx-auto">
            {law.descricao}
          </p>
        </div>

        {/* Active Bargain Pacts Banner */}
        {activeLawPacts.length > 0 && (
          <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/40 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-300">
              <Handshake size={16} className="shrink-0 text-emerald-400" />
              <span>
                <strong>{activeLawPacts.length} Acordo(s) de Bancada Ativo(s):</strong>{' '}
                {activeLawPacts.map(a => a.partidoSigla).join(', ')}
              </span>
            </div>
            <span className="bg-emerald-950 px-2 py-0.5 rounded text-[11px] font-mono text-emerald-300 font-bold border border-emerald-800 shrink-0">
              Votos Garantidos
            </span>
          </div>
        )}

        {/* Government Orientation Selector */}
        {phase === 'intro' && (
          <div className="bg-slate-950 p-3.5 rounded-xl border border-indigo-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Globe2 size={14} className="text-indigo-400" />
                Orientação da Liderança do Governo:
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {orientacao === 'favoravel' && '🟢 Base Governamental mobilizada a aprovar'}
                {orientacao === 'liberada' && '⚪ Voto por convicção ideológica e setorial'}
                {orientacao === 'contraria' && '🔴 Base Governamental orientada a BARRAR a pauta'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleOrientationChange('favoravel')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                  orientacao === 'favoravel'
                    ? 'bg-emerald-950 border-emerald-400 text-emerald-300 ring-1 ring-emerald-500/50 shadow-sm'
                    : 'bg-slate-900 border-slate-800 hover:border-emerald-800 text-slate-400'
                }`}
              >
                <span>🟢 Apoiar (SIM)</span>
              </button>

              <button
                type="button"
                onClick={() => handleOrientationChange('liberada')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                  orientacao === 'liberada'
                    ? 'bg-slate-800 border-slate-400 text-slate-200 ring-1 ring-slate-400/50 shadow-sm'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400'
                }`}
              >
                <span>⚪ Liberar Bancada</span>
              </button>

              <button
                type="button"
                onClick={() => handleOrientationChange('contraria')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                  orientacao === 'contraria'
                    ? 'bg-rose-950 border-rose-400 text-rose-300 ring-1 ring-rose-500/50 shadow-sm'
                    : 'bg-slate-900 border-slate-800 hover:border-rose-800 text-slate-400'
                }`}
              >
                <span>🔴 Obstruir / Barrar (NÃO)</span>
              </button>
            </div>
          </div>
        )}

        {/* Quorum Info & Main Vote Scoreboard */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tipo: <strong className="text-slate-200">{law.tipo}</strong></span>
            <span>Quórum Mínimo: <strong className="text-amber-400 font-mono">{quorumMinimo} votos favoráveis</strong></span>
          </div>

          {/* Voting Display */}
          <div className="grid grid-cols-3 gap-3 text-center pt-1">
            <div className="bg-emerald-950/40 p-3 rounded-lg border border-emerald-800/60">
              <span className="text-[11px] text-emerald-400 font-bold block">SIM</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-300">
                {phase === 'intro' ? estimate.totalSim : simVotes}
              </span>
            </div>

            <div className="bg-rose-950/40 p-3 rounded-lg border border-rose-800/60">
              <span className="text-[11px] text-rose-400 font-bold block">NÃO</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-rose-300">
                {phase === 'intro' ? estimate.totalNao : naoVotes}
              </span>
            </div>

            <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-700/60">
              <span className="text-[11px] text-slate-400 font-bold block">ABSTENÇÃO</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-slate-300">
                {phase === 'intro' ? estimate.totalAbsten : abstenVotes}
              </span>
            </div>
          </div>

          {phase === 'intro' && (
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs pb-1.5">
                <span className="text-slate-400 font-semibold">Estimativa Prévia:</span>
                <span className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded ${
                  isPassing 
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' 
                    : 'bg-rose-950 text-rose-300 border border-rose-700'
                }`}>
                  {isPassing 
                    ? `🟢 Aprovação Projetada (+${margin} votos)` 
                    : `🔴 Rejeição Projetada (Faltam ${Math.abs(margin)} votos)`}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
                <div 
                  className="bg-emerald-500 h-full" 
                  style={{ width: `${(estimate.totalSim / 513) * 100}%` }} 
                />
                <div 
                  className="bg-rose-500 h-full" 
                  style={{ width: `${(estimate.totalNao / 513) * 100}%` }} 
                />
                <div 
                  className="bg-slate-500 h-full" 
                  style={{ width: `${(estimate.totalAbsten / 513) * 100}%` }} 
                />
              </div>
            </div>
          )}
        </div>

        {/* Party-by-Party Vote Breakdown (Bancadas Partidárias) */}
        {phase !== 'intro' && partyProgress.length > 0 && (
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2.5 max-h-[220px] overflow-y-auto">
            <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-1.5">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <BarChart3 size={14} className="text-indigo-400" />
                Votação por Bancadas Partidárias
              </span>
              <span className="text-[10px] font-mono">SIM / NÃO / ABS</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {partyProgress.map(p => (
                <div 
                  key={p.partyId}
                  className={`flex items-center justify-between p-2 rounded border ${
                    p.hasBargain 
                      ? 'bg-emerald-950/30 border-emerald-600/50' 
                      : 'bg-slate-900 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.cor }} />
                    <span className="font-bold text-slate-200">{p.sigla}</span>
                    <span className="text-slate-500 text-[10px]">({p.totalSeats})</span>
                    {p.hasBargain && (
                      <span className="text-[9px] bg-emerald-900/80 text-emerald-300 px-1 rounded font-bold">
                        🤝 Pacto
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-emerald-400 font-semibold">{p.sim}S</span>
                    <span className="text-rose-400 font-semibold">{p.nao}N</span>
                    <span className="text-slate-400">{p.absten}A</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Phase: Intro Actions */}
        {phase === 'intro' && (
          <div className="space-y-3 pt-2">
            {!isPassing && (
              <div className="bg-rose-950/60 p-3 rounded-xl border border-rose-800/60 text-xs text-rose-200 flex items-start gap-2">
                <AlertTriangle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Atenção:</strong> Pela estimativa atual, o projeto não alcançará o quórum de <strong>{quorumMinimo} votos</strong>. Recomenda-se negociar com as bancadas do Centrão ou Oposição através da <strong>Barganha</strong> antes de abrir a votação definitiva.
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {onOpenBargain ? (
                <button
                  onClick={() => {
                    const firstCentraoOrOposicao = parties.find(p => p.posicaoAtual !== 'base') || parties[0];
                    if (firstCentraoOrOposicao) {
                      onOpenBargain(firstCentraoOrOposicao.id, law.id);
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-sm bg-[#060911]/80 hover:bg-slate-800 text-[#d4af37] border border-[#d4af37]/40 uppercase tracking-wider text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <Handshake size={15} />
                  <span>Negociar com Bancadas (Barganha)</span>
                </button>
              ) : <div />}

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-sm bg-[#060911]/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 uppercase tracking-wider text-xs font-semibold cursor-pointer transition-all"
                >
                  Fechar
                </button>
                <button
                  onClick={startVoting}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-sm bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-bold uppercase tracking-wider text-xs shadow-lg border border-amber-400/40 cursor-pointer transition-all active:scale-95"
                >
                  <Gavel size={16} />
                  <span>Iniciar Votação Nominal</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Phase: Voting Animation */}
        {phase === 'voting' && (
          <div className="text-center py-4 space-y-2">
            <div className="inline-block animate-spin text-indigo-400 text-2xl">⏳</div>
            <p className="text-xs font-mono text-slate-400 animate-pulse">
              Bancadas partidárias registrando votos no painel eletrônico...
            </p>
          </div>
        )}

        {/* Phase: Result */}
        {phase === 'result' && (
          <div className="space-y-4 pt-2">
            <div className={`p-4 rounded-xl border text-center space-y-2 ${
              isPassing 
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                : 'bg-rose-950/80 border-rose-500 text-rose-200'
            }`}>
              <div className="flex items-center justify-center gap-2 font-bold text-base font-cinzel">
                {isPassing ? <CheckCircle2 className="text-emerald-400" /> : <XCircle className="text-rose-400" />}
                <span>{isPassing ? 'PROPOSIÇÃO APROVADA PELO PLENÁRIO!' : 'PROPOSIÇÃO REJEITADA PELO PLENÁRIO!'}</span>
              </div>
              <p className="text-xs opacity-90 leading-relaxed">
                {isPassing 
                  ? law.tipo === 'PEC'
                    ? `Com ${simVotes} votos favoráveis, a Proposta de Emenda Constitucional atingiu os 3/5 exigidos (${quorumMinimo} votos) e é promulgada diretamente pelas Mesas Diretoras (Art. 60, §3º da CF/88)!`
                    : `Com ${simVotes} votos favoráveis, o projeto atingiu o quórum de ${quorumMinimo} votos. O Autógrafo de Lei segue ao Palácio do Planalto para Sanção ou Veto Presidencial!`
                  : `Com apenas ${simVotes} votos favoráveis, a matéria não atingiu os ${quorumMinimo} votos exigidos e foi ARQUIVADA (Art. 67 da CF/88 - Princípio da Irenovabilidade). A pauta fica suspensa para nova votação até o próximo Ano Legislativo, quando poderá ser desarquivada para passar novamente pelas Comissões.`}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              {isPassing && law.tipo !== 'PEC' && onOpenSancao ? (
                <button
                  onClick={() => {
                    onFinishVoting(law.id, true);
                    onOpenSancao(law.id);
                  }}
                  className="w-full py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <PenTool size={16} />
                  <span>Ir para Mesa de Despacho (Sancionar / Vetar)</span>
                </button>
              ) : null}

              <button
                onClick={() => onFinishVoting(law.id, isPassing)}
                className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm shadow-lg transition-colors cursor-pointer"
              >
                Confirmar e Concluir Votação
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
