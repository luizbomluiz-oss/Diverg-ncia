import React from 'react';
import { Ideology } from '../types';
import { 
  IDEOLOGY_PROFILES, 
  PROFESSION_PROFILES,
  getPartidosDisponiveisParaIdeologia
} from '../data/politicalProfiles';
import { ShieldCheck, ShieldAlert, Sparkles, Building2, CheckCircle2, XCircle } from 'lucide-react';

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
    <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-3 shadow-inner">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-amber-400" />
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
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-lg p-3 space-y-2.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xl">{prof.icone}</span>
                <div>
                  <h5 className="text-xs font-bold text-slate-100">{prof.nome}</h5>
                  <span className="text-[10px] text-amber-400/90 font-medium">{prof.categoria}</span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug mb-2.5">
              {prof.descricao}
            </p>

            {/* Buffs */}
            <div className="space-y-1 mb-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                <ShieldCheck size={12} />
                <span>Vantagens (Buffs):</span>
              </div>
              <ul className="space-y-1">
                {(prof.buffs || []).map((v, i) => (
                  <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5 pl-1">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Debuffs */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                <ShieldAlert size={12} />
                <span>Desvantagens (Debuffs):</span>
              </div>
              <ul className="space-y-1">
                {(prof.debuffs || []).map((d, i) => (
                  <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5 pl-1">
                    <span className="text-rose-400 font-bold">✕</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/70 text-[10px] text-slate-400 bg-slate-950/50 p-2 rounded">
            <span className="text-amber-400 font-semibold block mb-0.5">⚡ Efeito Mensal Contínuo:</span>
            {prof.efeitoMensalDescricao}
          </div>
        </div>

        {/* Ideologia Card */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-lg p-3 space-y-2.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xl">{ideo.icone}</span>
                <div>
                  <h5 className="text-xs font-bold text-slate-100">{ideo.nome}</h5>
                  <span className="text-[10px] text-indigo-400/90 font-medium">Espectro: {ideo.espectro}</span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug mb-2.5">
              {ideo.descricao}
            </p>

            {/* Buffs */}
            <div className="space-y-1 mb-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                <ShieldCheck size={12} />
                <span>Vantagens (Buffs):</span>
              </div>
              <ul className="space-y-1">
                {(ideo.buffs || []).map((v, i) => (
                  <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5 pl-1">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Debuffs */}
            <div className="space-y-1 mb-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                <ShieldAlert size={12} />
                <span>Desvantagens (Debuffs):</span>
              </div>
              <ul className="space-y-1">
                {(ideo.debuffs || []).map((d, i) => (
                  <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5 pl-1">
                    <span className="text-rose-400 font-bold">✕</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Party filter / restriction */}
            <div className="space-y-1 pt-1 border-t border-slate-800/60">
              <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300">
                <span className="flex items-center gap-1">
                  <Building2 size={11} className="text-amber-400" />
                  Legendas que Aceitam Esta Ideologia:
                </span>
                <span className="text-emerald-400 font-bold">{partidosCompativeis.length} partidos</span>
              </div>
              <div className="flex flex-wrap gap-1 pt-0.5">
                {partidosCompativeis.map((p) => {
                  const isSelected = selectedPartidoSigla && (
                    selectedPartidoSigla.toLowerCase() === p.sigla.toLowerCase() ||
                    selectedPartidoSigla.toLowerCase().includes(p.sigla.toLowerCase())
                  );
                  return (
                    <span 
                      key={p.sigla} 
                      className={`text-[9px] px-1.5 py-0.5 rounded border font-medium ${
                        isSelected 
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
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

          <div className="pt-2 border-t border-slate-800/70 text-[10px] text-slate-400 bg-slate-950/50 p-2 rounded">
            <span className="text-indigo-400 font-semibold block mb-0.5">⚡ Efeito Mensal Contínuo:</span>
            {ideo.efeitoMensalDescricao}
          </div>
        </div>
      </div>
    </div>
  );
};
