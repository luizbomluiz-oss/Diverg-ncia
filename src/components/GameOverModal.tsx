import React from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  Award, 
  RotateCcw, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  Landmark,
  Share2
} from 'lucide-react';

interface GameOverModalProps {
  state: GameState;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  onRestart
}) => {
  const res = state.resultadoFinal || {
    pontuacao: 500,
    tituloConquistado: 'Fim do Mandato',
    motivoFim: 'Mandato encerrado.',
    destaques: []
  };

  const isImpeachment = state.statusJogo === 'impeachment';
  const isReelection = state.statusJogo === 'reeleito';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-2xl border border-amber-500/50 p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-6 text-center">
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

        {/* Restart Button */}
        <button
          onClick={() => {
            sound.playClick();
            onRestart();
          }}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
        >
          <RotateCcw size={16} />
          <span>Iniciar Novo Mandato Presidencial</span>
        </button>
      </div>
    </div>
  );
};
