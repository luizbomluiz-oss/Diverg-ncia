import React from 'react';
import { InterferenciaPGRData } from '../types';
import { sound } from '../utils/audio';
import { Flame, ShieldAlert, TrendingDown, AlertTriangle, ArrowRight } from 'lucide-react';

interface InterferenciaPGRModalProps {
  interferencia: InterferenciaPGRData;
  onConfirm: () => void;
}

export const InterferenciaPGRModal: React.FC<InterferenciaPGRModalProps> = ({
  interferencia,
  onConfirm
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#0b0e17] border-2 border-red-600 rounded-2xl shadow-[0_0_60px_rgba(239,68,68,0.35)] overflow-hidden flex flex-col my-auto">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-red-950 via-rose-950 to-[#0b0e17] border-b border-red-700/60 px-5 py-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-red-950 border-2 border-red-500 flex items-center justify-center text-red-300 shadow-inner shrink-0">
            <Flame size={26} className="animate-pulse text-red-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono tracking-widest font-black px-2 py-0.5 rounded bg-red-600 text-white shadow-sm flex items-center gap-1">
                <AlertTriangle size={11} />
                CRISE DE ESTADO
              </span>
              <span className="text-[10px] font-mono text-red-400 font-bold uppercase">
                Vazamento na Imprensa
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-serif text-white mt-0.5">
              Presidente Tenta Interferir na Investigação
            </h2>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs sm:text-sm text-slate-200">
          
          {/* Breaking News Banner */}
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-600/50 flex items-start gap-3">
            <ShieldAlert size={20} className="text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-red-200 text-xs">
                A PGR rechaçou categoricamente a investida do Palácio do Planalto!
              </p>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                O Procurador-Geral da República não apenas recusou o pedido, como vazou os bastidores da reunião aos principais veículos de imprensa do país, denunciando flagrante tentativa de obstrução e ingerência política sobre a delação premiada.
              </p>
            </div>
          </div>

          {/* PGR & Tentativa Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 space-y-2">
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                Postura da Procuradoria:
              </span>
              <div className="flex items-center gap-2.5">
                <img
                  src={interferencia.pgrFoto || '/photos/paulo_gonet.jpg'}
                  alt={interferencia.pgrNome}
                  className="w-10 h-10 rounded-lg object-cover border border-red-500/60 shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/photos/governador_generic.jpg';
                  }}
                />
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-xs font-serif truncate">
                    {interferencia.pgrNome}
                  </h4>
                  <p className="text-[10px] text-red-300 font-mono">
                    "Repulsa Institucional Imediata"
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-slate-300 italic font-serif pt-1 border-t border-slate-800">
                "O Ministério Público não é balcão de negócios para blindar ou perseguir políticos."
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 space-y-2">
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                Tentativa Presidencial Rejeitada:
              </span>
              <div className="p-2 rounded bg-black/50 border border-slate-800">
                <span className="text-[11px] font-bold text-amber-300 font-mono block">
                  {interferencia.opcaoTentada}
                </span>
                <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                  {interferencia.descricaoTentativa}
                </p>
              </div>
            </div>
          </div>

          {/* Devastating Impact Box */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-red-950/70 to-rose-950/50 border-2 border-red-500/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-mono font-black text-red-300 flex items-center gap-1.5">
                <TrendingDown size={16} className="text-red-400 animate-bounce" />
                Danos Políticos Catastróficos:
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-red-600 font-mono font-black text-white">
                -25% Popularidade
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
              <div className="p-2 rounded bg-black/40 border border-red-800/60">
                <span className="text-slate-400 text-[10px] block">Aprovação Global:</span>
                <span className="text-red-400 font-black text-sm">-25% Geral</span>
              </div>
              <div className="p-2 rounded bg-black/40 border border-red-800/60">
                <span className="text-slate-400 text-[10px] block">Rejeição Popular:</span>
                <span className="text-rose-400 font-black text-sm">+20% Rejeição</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed pt-1">
              A oposição parlamentar protocolou de imediato pedidos de abertura de Comissão Parlamentar de Inquérito (CPI) por crime de responsabilidade e obstrução da Justiça.
            </p>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onConfirm();
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-700 via-rose-700 to-red-800 hover:from-red-600 hover:to-rose-600 text-white font-bold text-xs uppercase tracking-wider font-mono flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-red-950/50 transition-all"
            >
              <span>Enfrentar o Escândalo e Conter Danos</span>
              <ArrowRight size={15} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
