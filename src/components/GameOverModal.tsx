import React, { useState } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { MandateStatisticsModal } from './MandateStatisticsModal';
import { 
  Award, 
  RotateCcw, 
  Share2, 
  BarChart2,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface GameOverModalProps {
  state: GameState;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  onRestart
}) => {
  const [showStats, setShowStats] = useState(false);

  const res = state.resultadoFinal || {
    pontuacao: 500,
    tituloConquistado: 'Fim do Mandato',
    motivoFim: 'Mandato encerrado.',
    destaques: []
  };

  const isImpeachment = state.statusJogo === 'impeachment';
  const isReelection = state.statusJogo === 'reeleito';

  if (showStats) {
    return (
      <MandateStatisticsModal 
        state={state} 
        onClose={() => setShowStats(false)} 
        onRestart={onRestart}
        isEndGame={true}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 font-sans">
      <div className="bg-[#0c101d] rounded-lg border-2 border-[#d4af37]/30 p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-6 text-center">
        {/* Presidential Crest & Icon */}
        <div className="space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 border-2 border-amber-500/60 flex items-center justify-center text-3xl mx-auto shadow-lg">
            {isImpeachment ? '🔨' : isReelection ? '🏆' : '🇧🇷'}
          </div>
          <span className="text-xs uppercase font-mono tracking-widest text-amber-400 font-bold block">
            Livro de Registro Histórico da República
          </span>
          <h2 className="text-2xl font-bold font-cinzel text-slate-100">
            {res.tituloConquistado}
          </h2>
          <p className="text-xs text-slate-400">
            Presidente {state.presidente.nome} {state.presidente.sobrenome} ({state.presidente.partido})
          </p>
        </div>

        {/* Narrative Motivation */}
        <div className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed ${
          isImpeachment 
            ? 'bg-rose-950/60 border-rose-800 text-rose-200' 
            : isReelection
            ? 'bg-emerald-950/60 border-emerald-800 text-emerald-200'
            : 'bg-slate-950 border-slate-800 text-slate-300'
        }`}>
          {res.motivoFim}
        </div>

        {/* Score & Key Highlights */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800/80 pb-2">
            <span>Pontuação Presidencial:</span>
            <strong className="text-xl font-mono text-amber-300 font-black">
              {res.pontuacao} pts
            </strong>
          </div>

          <div className="space-y-1.5 text-left text-xs text-slate-300 pt-1">
            {res.destaques.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-emerald-400">&bull;</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={() => {
              sound.playClick();
              setShowStats(true);
            }}
            className="w-full py-3.5 rounded-sm bg-[#060911]/80 hover:bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 font-bold text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 uppercase tracking-wider font-mono"
          >
            <BarChart2 size={16} />
            <span>Ver Estatísticas Detalhadas & Exportar Card</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onRestart();
            }}
            className="w-full py-3.5 rounded-sm bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 border border-amber-400/40 uppercase tracking-wider"
          >
            <RotateCcw size={16} />
            <span>Iniciar Novo Mandato Presidencial</span>
          </button>
        </div>
      </div>
    </div>
  );
};
