import React, { useState, useEffect } from 'react';
import { sound } from '../utils/audio';
import { Dices, Scale, AlertTriangle, CheckCircle2, X, Clock } from 'lucide-react';

interface D20RollModalProps {
  d20Result: number;
  lawTitle: string;
  onClose: () => void;
}

export const D20RollModal: React.FC<D20RollModalProps> = ({
  d20Result,
  lawTitle,
  onClose
}) => {
  const [displayValue, setDisplayValue] = useState<number>(1);
  const [isRolling, setIsRolling] = useState<boolean>(true);

  useEffect(() => {
    let count = 0;
    const interval = setInterval(() => {
      setDisplayValue(Math.floor(Math.random() * 20) + 1);
      count++;
      if (count >= 15) {
        clearInterval(interval);
        setDisplayValue(d20Result);
        setIsRolling(false);
        sound.playGavel();
      }
    }, 80);

    return () => clearInterval(interval);
  }, [d20Result]);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-[#0c101d] border-2 border-[#d4af37]/30 rounded-lg w-full max-w-lg p-6 space-y-5 shadow-2xl relative text-center">
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-md bg-[#060911]/80 text-[#d4af37] border border-[#d4af37]/30 hover:bg-[#d4af37]/10 transition cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex justify-center">
          <div className="p-3 bg-amber-950/80 border border-amber-500/60 rounded-2xl text-amber-400">
            <Scale size={32} />
          </div>
        </div>

        <div>
          <span className="text-[11px] font-mono font-bold uppercase text-amber-400 tracking-wider">
            Ação Direta de Inconstitucionalidade (ADI) &bull; STF
          </span>
          <h2 className="text-xl font-black font-cinzel text-slate-100 mt-1">
            Rolo do Dado D20 Constitucional
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Judicialização da pauta <span className="text-amber-300 font-bold">"{lawTitle}"</span>
          </p>
        </div>

        {/* Animated D20 Dice Box */}
        <div className="my-4 py-6 bg-slate-950 rounded-xl border border-amber-500/40 relative flex flex-col items-center justify-center space-y-2">
          <div className={`w-24 h-24 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 border-2 border-yellow-200 text-slate-950 flex items-center justify-center shadow-xl transition-all ${
            isRolling ? 'animate-bounce scale-105 rotate-12' : 'scale-100 shadow-amber-500/20'
          }`}>
            <span className="text-4xl font-black font-mono tracking-tighter">
              {displayValue}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Clock size={16} className="text-amber-400" />
            <span className="text-sm font-bold text-slate-200 font-mono">
              {isRolling ? 'Rolando D20 no STF...' : `${d20Result} MÊS(ES) ATÉ O JULGAMENTO NO PLENÁRIO`}
            </span>
          </div>
        </div>

        {/* Dynamic warning about Judicialization penalty */}
        {!isRolling && (
          <div className="p-3.5 bg-rose-950/40 border border-rose-900/60 rounded-xl text-left space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-rose-300">
              <AlertTriangle size={16} />
              Impacto no Supremo Tribunal Federal:
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              &bull; <strong className="text-rose-400">Desgaste com os Ministros:</strong> O alinhamento de todos os 11 Ministros caiu (-5%), pois a Corte critica a transferência constante de disputas políticas ao Judiciário.
              <br />
              &bull; <strong className="text-amber-300">Reuniões de Aproximação:</strong> Agende audiências no Palácio do Planalto com cada Ministro na aba STF para apresentar argumentos ideológicos e recuperar a simpatia dos membros.
            </p>
          </div>
        )}

        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          disabled={isRolling}
          className="w-full py-3.5 rounded-sm bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg transition-all disabled:opacity-50 border border-amber-400/40"
        >
          Entendido (Acompanhar no STF)
        </button>
      </div>
    </div>
  );
};
