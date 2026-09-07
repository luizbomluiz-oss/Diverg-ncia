import React from 'react';
import { Ideology } from '../types';
import { 
  IDEOLOGY_PROFILES, 
  PROFESSION_PROFILES,
  getPartidosDisponiveisParaIdeologia
} from '../data/politicalProfiles';
import { ShieldCheck, ShieldAlert, Sparkles, Building2, Info } from 'lucide-react';
import { parseToStatPill } from '../utils/statPills';

interface PresidentialBuffsCardProps {
  profissaoId: string;
  ideologiaId: Ideology;
  selectedPartidoSigla?: string;
}

export const PresidentialBuffsCard: React.FC<PresidentialBuffsCardProps> = ({
  profissaoId,
  ideologiaId,
  selectedPartidoSigla
}) => {
  const prof = PROFESSION_PROFILES[profissaoId] || PROFESSION_PROFILES['politico'];
  const ideo = IDEOLOGY_PROFILES[ideologiaId] || IDEOLOGY_PROFILES['centro'];
  const partidosCompativeis = getPartidosDisponiveisParaIdeologia(ideologiaId);

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-sm p-3.5 space-y-3 shadow-inner">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-amber-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Mecânicas da Chapa: Buffs & Debuffs Presidenciais
          </h4>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">
          Sistema de Traços Políticos &bull; Simulação Ativa
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Profissão Card */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-sm p-3 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/60 pb-1.5 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl" role="img" aria-label="Profissão">{prof.icone}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h5 className="text-xs font-bold text-slate-100">{prof.nome}</h5>
                    <span 
                      title={prof.descricao} 
                      className="text-slate-400 hover:text-amber-400 cursor-help transition-colors p-0.5"
                    >
                      <Info size={12} className="stroke-[2.5]" />
                    </span>
                  </div>
                  <span className="text-[10px] text-amber-400/90 font-medium font-mono uppercase tracking-wider">{prof.categoria}</span>
                </div>
              </div>
            </div>

            {/* Buffs */}
            <div className="space-y-1.5 mb-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-wider font-mono">
                <ShieldCheck size={12} />
                <span>Vantagens (Buffs):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(prof.buffs || []).map((v, i) => {
                  const pill = parseToStatPill(v, 'buff');
                  return (
                    <span
                      key={i}
                      title={pill.original}
                      className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] px-2.5 py-1 rounded-sm cursor-help flex items-center gap-1 hover:bg-emerald-900/40 transition-colors select-none"
                    >
                      {pill.icon && <span>{pill.icon}</span>}
                      <span>{pill.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Debuffs */}
            <div className="space-y-1.5 mb-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-400 uppercase tracking-wider font-mono">
                <ShieldAlert size={12} />
                <span>Desvantagens (Debuffs):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(prof.debuffs || []).map((d, i) => {
                  const pill = parseToStatPill(d, 'debuff');
                  return (
                    <span
                      key={i}
                      title={pill.original}
                      className="bg-rose-950/40 border border-rose-500/30 text-rose-400 font-mono text-[11px] px-2.5 py-1 rounded-sm cursor-help flex items-center gap-1 hover:bg-rose-900/40 transition-colors select-none"
                    >
                      {pill.icon && <span>{pill.icon}</span>}
                      <span>{pill.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/70 text-[10px] text-slate-400 bg-slate-950/50 p-2 rounded-sm font-mono leading-relaxed">
            <span className="text-amber-400 font-bold block mb-0.5 uppercase tracking-wide">⚡ Efeito Mensal:</span>
            {prof.efeitoMensalDescricao}
          </div>
        </div>

        {/* Ideologia Card */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-sm p-3 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/60 pb-1.5 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl" role="img" aria-label="Ideologia">{ideo.icone}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h5 className="text-xs font-bold text-slate-100">{ideo.nome}</h5>
                    <span 
                      title={ideo.descricao} 
                      className="text-slate-400 hover:text-indigo-400 cursor-help transition-colors p-0.5"
                    >
                      <Info size={12} className="stroke-[2.5]" />
                    </span>
                  </div>
                  <span className="text-[10px] text-indigo-400/90 font-medium font-mono uppercase tracking-wider">Espectro: {ideo.espectro.replace('_', ' ')}</span>
                </div>
              </div>
            </div>

            {/* Buffs */}
            <div className="space-y-1.5 mb-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-wider font-mono">
                <ShieldCheck size={12} />
                <span>Vantagens (Buffs):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(ideo.buffs || []).map((v, i) => {
                  const pill = parseToStatPill(v, 'buff');
                  return (
                    <span
                      key={i}
                      title={pill.original}
                      className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] px-2.5 py-1 rounded-sm cursor-help flex items-center gap-1 hover:bg-emerald-900/40 transition-colors select-none"
                    >
                      {pill.icon && <span>{pill.icon}</span>}
                      <span>{pill.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Debuffs */}
            <div className="space-y-1.5 mb-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-400 uppercase tracking-wider font-mono">
                <ShieldAlert size={12} />
                <span>Desvantagens (Debuffs):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(ideo.debuffs || []).map((d, i) => {
                  const pill = parseToStatPill(d, 'debuff');
                  return (
                    <span
                      key={i}
                      title={pill.original}
                      className="bg-rose-950/40 border border-rose-500/30 text-rose-400 font-mono text-[11px] px-2.5 py-1 rounded-sm cursor-help flex items-center gap-1 hover:bg-rose-900/40 transition-colors select-none"
                    >
                      {pill.icon && <span>{pill.icon}</span>}
                      <span>{pill.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Party filter / restriction */}
            <div className="space-y-1.5 pt-1.5 border-t border-slate-800/60 mb-1">
              <div className="flex items-center justify-between text-[9px] font-bold font-mono text-slate-300 uppercase tracking-wide">
                <span className="flex items-center gap-1">
                  <Building2 size={11} className="text-amber-400" />
                  Legendas Compatíveis:
                </span>
                <span className="text-emerald-400">{partidosCompativeis.length} partidos</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {partidosCompativeis.map((p) => {
                  const isSelected = selectedPartidoSigla && (
                    selectedPartidoSigla.toLowerCase() === p.sigla.toLowerCase() ||
                    selectedPartidoSigla.toLowerCase().includes(p.sigla.toLowerCase())
                  );
                  return (
                    <span 
                      key={p.sigla} 
                      className={`text-[9px] px-1.5 py-0.5 rounded-sm border font-mono font-semibold tracking-wider ${
                        isSelected 
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold shadow-sm'
                          : 'bg-slate-950 border-slate-850 text-slate-400'
                      }`}
                      title={`${p.nome} (${p.espectroLabel})`}
                    >
                      {p.sigla}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/70 text-[10px] text-slate-400 bg-slate-950/50 p-2 rounded-sm font-mono leading-relaxed">
            <span className="text-indigo-400 font-bold block mb-0.5 uppercase tracking-wide">⚡ Efeito Mensal:</span>
            {ideo.efeitoMensalDescricao}
          </div>
        </div>
      </div>
    </div>
  );
};
