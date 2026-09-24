import React from 'react';
import { GameState } from '../types';
import { ShieldAlert, Dices, Clock, CheckCircle2, AlertOctagon } from 'lucide-react';

interface ImpeachmentBannerProps {
  state: GameState;
}

export const ImpeachmentBanner: React.FC<ImpeachmentBannerProps> = ({ state }) => {
  const proc = state.processoImpeachment;
  if (!proc || !proc.aberto) return null;

  const congressoAprov = state.congresso.governabilidade;
  const popularAprov = state.popularidade?.geral ?? 50;

  const congressoOK = congressoAprov >= 60;
  const popularOK = popularAprov >= 60;

  return (
    <div className="bg-gradient-to-r from-rose-950 via-red-900 to-amber-950 border-2 border-rose-600 rounded-xl p-4 sm:p-5 text-white shadow-2xl relative overflow-hidden my-4 animate-pulse-slow">
      {/* Background Subtle Pattern Overlay */}
      <div className="absolute top-0 right-0 -mt-6 -mr-6 opacity-10 pointer-events-none">
        <AlertOctagon size={180} className="text-rose-300" />
      </div>

      <div className="relative z-10 flex flex-col gap-4">
        {/* Header Title */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-700/60 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center text-white shadow-lg animate-bounce">
              <ShieldAlert size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-rose-500 text-slate-950 font-black text-xs uppercase tracking-wider">
                  Processo Instauralo
                </span>
                <h3 className="text-lg font-bold text-white tracking-wide">
                  PROCESSO DE IMPEACHMENT EM ANDAMENTO!
                </h3>
              </div>
              <p className="text-xs text-rose-200 mt-0.5">
                Aprovação no Congresso ({congressoAprov.toFixed(0)}%) e Popular ({popularAprov.toFixed(0)}%) caíram abaixo de 50%. A Mesa instaurou o pedido de cassação.
              </p>
            </div>
          </div>

          {/* D6 and D12 Badges */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-rose-900/80 border border-rose-500/50 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-rose-200" title="Sorteio rolado: resultado menor que 3 abriu o processo">
              <Dices size={16} className="text-amber-400" />
              <span>Sorteio Abertura: <strong className="text-amber-300">{proc.d6Abertura}</strong> (&lt; 3)</span>
            </div>
            <div className="flex items-center gap-1.5 bg-amber-950/90 border border-amber-500/60 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-amber-200" title="D12 rolado: definiu os meses até a votação do impeachment">
              <Clock size={16} className="text-amber-400" />
              <span>D12 Votação: <strong className="text-amber-300">{proc.d12Votacao} Meses</strong></span>
            </div>
          </div>
        </div>

        {/* Status and Meters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Countdown Box */}
          <div className="bg-slate-950/70 border border-rose-800/80 rounded-lg p-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs uppercase font-mono tracking-wider text-rose-300 block">Tempo Restante</span>
              <div className="text-2xl font-black text-amber-400 font-mono mt-0.5">
                {proc.mesesRestantes} {proc.mesesRestantes === 1 ? 'Mês' : 'Meses'}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">Status da Sessão</span>
              <span className="text-xs font-semibold text-rose-300">Afastamento no Plenário</span>
            </div>
          </div>

          {/* Meter 1: Congresso Approval (Target 60%) */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                🏛️ Aprovação no Congresso
              </span>
              <span className={`font-mono font-bold ${congressoOK ? 'text-emerald-400' : 'text-rose-400'}`}>
                {congressoAprov.toFixed(0)}% / 60%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden relative">
              <div 
                className={`h-full transition-all duration-500 ${congressoOK ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                style={{ width: `${Math.min(100, (congressoAprov / 60) * 100)}%` }}
              />
              <div className="absolute top-0 right-0 w-1/3 h-full border-l border-amber-400/80 opacity-50" title="Meta: 60%" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Atual: {congressoAprov.toFixed(0)}%</span>
              {congressoOK ? (
                <span className="text-emerald-400 flex items-center gap-1 font-bold">
                  <CheckCircle2 size={12} /> Meta Atingida!
                </span>
              ) : (
                <span className="text-rose-300">Faltam {(60 - congressoAprov).toFixed(0)}%</span>
              )}
            </div>
          </div>

          {/* Meter 2: Popular Opinion (Target 60%) */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                👥 Opinião Popular (Povo)
              </span>
              <span className={`font-mono font-bold ${popularOK ? 'text-emerald-400' : 'text-rose-400'}`}>
                {popularAprov.toFixed(0)}% / 60%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden relative">
              <div 
                className={`h-full transition-all duration-500 ${popularOK ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                style={{ width: `${Math.min(100, (popularAprov / 60) * 100)}%` }}
              />
              <div className="absolute top-0 right-0 w-1/3 h-full border-l border-amber-400/80 opacity-50" title="Meta: 60%" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Atual: {popularAprov.toFixed(0)}%</span>
              {popularOK ? (
                <span className="text-emerald-400 flex items-center gap-1 font-bold">
                  <CheckCircle2 size={12} /> Meta Atingida!
                </span>
              ) : (
                <span className="text-rose-300">Faltam {(60 - popularAprov).toFixed(0)}%</span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Directive Footer */}
        <div className="text-xs bg-rose-950/60 border border-rose-800/40 rounded-lg p-2.5 text-center text-rose-200 font-medium">
          💡 <strong>Objetivo de Sobrevivência:</strong> Eleve a aprovação no Congresso e a Opinião Popular para pelo menos 60% ambas para arquivar o Impeachment! Se o prazo de {proc.mesesRestantes} mês(es) expirar sem atingir 60% em ambas, o mandato será cassado.
        </div>
      </div>
    </div>
  );
};
