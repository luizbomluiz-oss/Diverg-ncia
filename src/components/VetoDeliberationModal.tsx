import React, { useState } from 'react';
import { LawProject, GameState, PoliticalParty } from '../types';
import { sound } from '../utils/audio';
import { calculateVetoOverrideEstimate } from '../utils/legislative';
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
  Globe2,
  X,
  FileText
} from 'lucide-react';

interface VetoDeliberationModalProps {
  law: LawProject;
  state: GameState;
  onClose: () => void;
  onFinishDeliberation: (lawId: string) => void;
  onOpenBargain?: (partyId: string, lawId?: string) => void;
  onJudicializarSTF?: (lawId: string, motivo?: string) => void;
}

export const VetoDeliberationModal: React.FC<VetoDeliberationModalProps> = ({
  law,
  state,
  onClose,
  onFinishDeliberation,
  onOpenBargain,
  onJudicializarSTF
}) => {
  const [phase, setPhase] = useState<'intro' | 'voting' | 'result'>('intro');
  const [derrubadaVotes, setDerrubadaVotes] = useState(0);
  const [manutencaoVotes, setManutencaoVotes] = useState(0);
  const [abstenVotes, setAbstenVotes] = useState(0);
  const [partyProgress, setPartyProgress] = useState<Array<{
    partyId: string;
    sigla: string;
    cor: string;
    totalSeats: number;
    votosDerrubada: number;
    votosManutencao: number;
    votosAbsten: number;
    inclinacao: 'derrubar' | 'manter' | 'dividido';
    hasBargain: boolean;
  }>>([]);

  const parties = state.partidos || [];
  const agreements = state.acordosBarganha || [];

  const activeLawPacts = agreements.filter(
    a => a.tipoPauta === 'governabilidade_geral' || a.leiId === law.id
  );

  const estimate = calculateVetoOverrideEstimate(law, state);
  const quorumDerrubada = 257; // Art. 66, §4º da CF/88
  const isVetoDerrubado = estimate.votosDerrubada >= quorumDerrubada;
  const margin = estimate.votosDerrubada - quorumDerrubada;

  const startVoting = () => {
    setPhase('voting');
    sound.playGavel();

    let step = 0;
    const totalSteps = 24;
    const interval = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      setDerrubadaVotes(Math.round(estimate.votosDerrubada * progress));
      setManutencaoVotes(Math.round(estimate.votosManutencao * progress));
      setAbstenVotes(Math.round(estimate.votosAbsten * progress));

      setPartyProgress(estimate.partyEstimates.map(p => ({
        ...p,
        votosDerrubada: Math.round(p.votosDerrubada * progress),
        votosManutencao: Math.round(p.votosManutencao * progress),
        votosAbsten: Math.round(p.votosAbsten * progress)
      })));

      if (step % 4 === 0) {
        sound.playClick();
      }

      if (step >= totalSteps) {
        clearInterval(interval);
        setDerrubadaVotes(estimate.votosDerrubada);
        setManutencaoVotes(estimate.votosManutencao);
        setAbstenVotes(estimate.votosAbsten);
        setPartyProgress(estimate.partyEstimates);
        setPhase('result');

        if (!isVetoDerrubado) {
          // Veto Mantido = Vitória do Governo!
          sound.playVictory();
          try {
            confetti({
              particleCount: 90,
              spread: 60,
              origin: { y: 0.6 }
            });
          } catch {
            // ignore
          }
        } else {
          // Veto Derrubado = Derrota do Planalto
          sound.playDefeat();
        }
      }
    }, 70);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0c101d] rounded-lg border-2 border-[#d4af37]/30 p-5 sm:p-7 max-w-2xl w-full shadow-2xl space-y-5 my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center space-y-2 border-b border-slate-800 pb-4">
          <div className="w-12 h-12 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300 flex items-center justify-center mx-auto text-xl shadow">
            <Gavel size={24} />
          </div>
          <span className="text-xs uppercase tracking-widest font-mono text-rose-400 font-bold block">
            Congresso Nacional &bull; Sessão Conjunta de Apreciação de Veto (Art. 66 da CF/88)
          </span>
          <h2 className="text-base sm:text-lg font-bold font-cinzel text-slate-100">
            {law.titulo}
          </h2>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-left space-y-1 text-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">
              Mensagem de Veto Presidencial:
            </span>
            <p className="text-xs text-rose-300 italic">
              "{law.motivoVeto || 'Contrariedade ao interesse público e risco ao equilíbrio fiscal da União.'}"
            </p>
          </div>
        </div>

        {/* Active Bargain Pacts Banner */}
        {activeLawPacts.length > 0 && (
          <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/40 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-300">
              <Handshake size={16} className="shrink-0 text-emerald-400" />
              <span>
                <strong>{activeLawPacts.length} Bancada(s) Articulada(s) para Manter o Veto:</strong>{' '}
                {activeLawPacts.map(a => a.partidoSigla).join(', ')}
              </span>
            </div>
            <span className="bg-emerald-950 px-2 py-0.5 rounded text-[11px] font-mono text-emerald-300 font-bold border border-emerald-800 shrink-0">
              Voto Fiel ao Governo
            </span>
          </div>
        )}

        {/* Quorum Info & Main Vote Scoreboard */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Rito Constitucional: <strong className="text-slate-200">Sessão Conjunta</strong></span>
            <span>Quórum p/ Derrubar: <strong className="text-rose-400 font-mono">257 votos (Maioria Absoluta)</strong></span>
          </div>

          {/* Voting Display */}
          <div className="grid grid-cols-3 gap-3 text-center pt-1">
            <div className="bg-rose-950/40 p-3 rounded-lg border border-rose-800/60">
              <span className="text-[11px] text-rose-400 font-bold block">DERRUBAR VETO</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-rose-300">
                {phase === 'intro' ? estimate.votosDerrubada : derrubadaVotes}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Meta: 257</span>
            </div>

            <div className="bg-emerald-950/40 p-3 rounded-lg border border-emerald-800/60">
              <span className="text-[11px] text-emerald-400 font-bold block">MANTER VETO</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-300">
                {phase === 'intro' ? estimate.votosManutencao : manutencaoVotes}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Apoio ao Planalto</span>
            </div>

            <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-700/60">
              <span className="text-[11px] text-slate-400 font-bold block">ABSTENÇÃO</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-slate-300">
                {phase === 'intro' ? estimate.votosAbsten : abstenVotes}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Sem posição</span>
            </div>
          </div>

          {phase === 'intro' && (
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs pb-1.5">
                <span className="text-slate-400 font-semibold">Projeção do Congresso:</span>
                <span className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded ${
                  !isVetoDerrubado 
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' 
                    : 'bg-rose-950 text-rose-300 border border-rose-700'
                }`}>
                  {!isVetoDerrubado 
                    ? `🟢 Veto Presidencial Blindado (Oposição tem apenas ${estimate.votosDerrubada}/257)` 
                    : `🔴 Risco de Derrubada do Veto (+${margin} votos sobre a meta)`}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
                <div 
                  className="bg-rose-500 h-full" 
                  style={{ width: `${(estimate.votosDerrubada / 513) * 100}%` }} 
                />
                <div 
                  className="bg-emerald-500 h-full" 
                  style={{ width: `${(estimate.votosManutencao / 513) * 100}%` }} 
                />
                <div 
                  className="bg-slate-500 h-full" 
                  style={{ width: `${(estimate.votosAbsten / 513) * 100}%` }} 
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
                Votação das Bancadas no Veto Presidencial
              </span>
              <span className="text-[10px] font-mono">DERRUBAR / MANTER / ABS</span>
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
                        🤝 Pactuado
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-rose-400 font-semibold">{p.votosDerrubada}D</span>
                    <span className="text-emerald-400 font-semibold">{p.votosManutencao}M</span>
                    <span className="text-slate-400">{p.votosAbsten}A</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Phase: Intro Actions */}
        {phase === 'intro' && (
          <div className="space-y-3 pt-2">
            {isVetoDerrubado && (
              <div className="bg-rose-950/60 p-3 rounded-xl border border-rose-800/60 text-xs text-rose-200 flex items-start gap-2">
                <AlertTriangle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Atenção:</strong> A oposição e bancadas descontentes têm votos suficientes para <strong>DERRUBAR seu veto (257+ votos)</strong> e promulgar a lei à revelia. Você pode negociar com líderes do Centrão antes de abrir o painel.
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
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border border-amber-500/30"
                >
                  <Handshake size={15} />
                  <span>Articular c/ Bancadas p/ Manter Veto</span>
                </button>
              ) : <div />}

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Adiar Sessão
                </button>
                <button
                  onClick={startVoting}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm shadow-lg cursor-pointer transition-all"
                >
                  <Gavel size={16} />
                  <span>Abrir Deliberação Nominal</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Phase: Voting Animation */}
        {phase === 'voting' && (
          <div className="text-center py-4 space-y-2">
            <div className="inline-block animate-spin text-rose-400 text-2xl">⏳</div>
            <p className="text-xs font-mono text-slate-400 animate-pulse">
              Deputados e Senadores registrando votos sobre o Veto Presidencial no painel...
            </p>
          </div>
        )}

        {/* Phase: Result */}
        {phase === 'result' && (
          <div className="space-y-4 pt-2">
            <div className={`p-4 rounded-xl border text-center space-y-2 ${
              !isVetoDerrubado 
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                : 'bg-rose-950/80 border-rose-500 text-rose-200'
            }`}>
              <div className="flex items-center justify-center gap-2 font-bold text-base font-cinzel">
                {!isVetoDerrubado ? <CheckCircle2 className="text-emerald-400" /> : <XCircle className="text-rose-400" />}
                <span>{!isVetoDerrubado ? 'VETO PRESIDENCIAL MANTIDO!' : 'VETO PRESIDENCIAL DERRUBADO PELO CONGRESSO!'}</span>
              </div>
              <p className="text-xs opacity-90 leading-relaxed">
                {!isVetoDerrubado 
                  ? `Com apenas ${derrubadaVotes} votos pela derrubada (inferior aos 257 exigidos pelo Art. 66, §4º da CF), o veto do Presidente da República foi referendado pelo Congresso Nacional e a proposição foi definitivamente arquivada!`
                  : `Com ${derrubadaVotes} votos favoráveis à derrubada (superando o quórum de 257 votos), o Congresso Nacional anulou o veto presidencial. O projeto será promulgado pelo Presidente do Congresso e entrará em vigor integralmente!`}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              {isVetoDerrubado && onJudicializarSTF && (
                <button
                  onClick={() => {
                    onFinishDeliberation(law.id);
                    onJudicializarSTF(law.id, 'Arguição de Inconstitucionalidade após Derrubada de Veto pelo Congresso.');
                  }}
                  className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Scale size={16} />
                  <span>Judicializar Lei Promulgada no STF (Dado D20)</span>
                </button>
              )}

              <button
                onClick={() => onFinishDeliberation(law.id)}
                className="w-full py-3.5 rounded-sm bg-[#060911]/85 hover:bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 font-bold text-xs sm:text-sm shadow-lg transition-all cursor-pointer uppercase tracking-wider"
              >
                Concluir e Registrar no Diário do Congresso
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
