import React from 'react';
import { RecusaPGRData } from '../types';
import { sound } from '../utils/audio';
import { ShieldX, AlertOctagon, Clock, ArrowRight, UserX } from 'lucide-react';

interface RecusaPGRModalProps {
  recusa: RecusaPGRData;
  onConfirm: () => void;
}

export const RecusaPGRModal: React.FC<RecusaPGRModalProps> = ({ recusa, onConfirm }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#0b0e17] border-2 border-rose-600/80 rounded-2xl shadow-[0_0_50px_rgba(225,29,72,0.3)] overflow-hidden flex flex-col my-auto">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-rose-950/90 via-red-950/70 to-[#0b0e17] border-b border-rose-700/50 px-5 py-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-950 border border-rose-500 flex items-center justify-center text-rose-300 shadow-inner shrink-0">
            <ShieldX size={24} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono tracking-widest font-black px-2 py-0.5 rounded bg-rose-600/30 text-rose-300 border border-rose-500/60">
                AUDIÊNCIA RECUSADA
              </span>
              <span className="text-[10px] font-mono text-slate-400 font-semibold">
                MPF Independente
              </span>
            </div>
            <h2 className="text-lg font-bold font-serif text-slate-100 mt-0.5">
              PGR Ignorou o Pedido do Planalto
            </h2>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs sm:text-sm text-slate-200">
          
          {/* PGR Card */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-900/80 border border-slate-700">
            <img
              src={recusa.pgrFoto || '/photos/paulo_gonet.jpg'}
              alt={recusa.pgrNome}
              className="w-14 h-14 rounded-xl object-cover border border-rose-500/50 shadow-md shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/photos/governador_generic.jpg';
              }}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-100 text-sm font-serif truncate">
                  {recusa.pgrNome}
                </h4>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-rose-950 text-rose-300 border border-rose-800">
                  Desalinhado
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Procurador-Geral da República
              </p>
              <p className="text-[11px] text-rose-300 italic mt-1 font-serif">
                "Não admitirei que investigações em curso na PGR sejam pautadas por reuniões políticas no Palácio do Planalto."
              </p>
            </div>
          </div>

          {/* Context Box */}
          <div className="p-3.5 rounded-xl bg-[#07090e] border border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-rose-400 text-xs font-mono font-bold uppercase">
              <AlertOctagon size={14} />
              Motivo do Distanciamento:
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {recusa.motivo}
            </p>
          </div>

          {/* Consequence Tag */}
          <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-600/50 space-y-2">
            <span className="text-[10px] uppercase font-mono font-bold text-rose-300 flex items-center gap-1.5">
              <Clock size={13} className="text-rose-400" />
              Impacto Bilateral Institucional:
            </span>
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Penalidade Mútua (PGR &lt;-&gt; Presidente):</span>
              <span className="text-rose-400 font-bold">-10 de Opinião</span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Duração do Efeito:</span>
              <span className="text-amber-400 font-bold">12 Meses Consecutivos</span>
            </div>
            <p className="text-[11px] text-slate-400 pt-1 border-t border-rose-900/60 leading-tight">
              O processo penal segue os trâmites normais da Justiça sem qualquer tipo de acordo ou ingerência política.
            </p>
          </div>

          {/* Close Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onConfirm();
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-800 to-rose-700 hover:from-rose-700 hover:to-rose-600 text-white font-bold text-xs uppercase tracking-wider font-mono flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-rose-950/40 transition-all"
            >
              <span>Acusar Recebimento e Concluir</span>
              <ArrowRight size={15} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
