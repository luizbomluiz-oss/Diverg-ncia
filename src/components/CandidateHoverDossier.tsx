import React, { useMemo, useState } from 'react';
import { PresetScenario } from '../data/scenarios';
import { Ideology } from '../types';
import { CharacterStats } from '../types/character';
import { IDEOLOGY_PROFILES } from '../data/politicalProfiles';
import { TITLE_IDS } from '../types/office';
import { 
  getCharacterActiveTraits, 
  getPoliticianSkills, 
  getPoliticianDefaultTraits,
  formatModifierLabel,
  getCategoryBadgeColor,
  getCategoryLabel,
  getTraitDefinition
} from '../utils/traitEvaluator';
import { INITIAL_TRAITS } from '../data/traitsData';
import { isBiographicTrait } from '../data/biographicTraits';
import { Avatar } from './Avatar';
import { Sparkles, Shield, User, Award, Compass, Flag } from 'lucide-react';

export interface CandidateHoverDossierProps {
  candidate: PresetScenario | any | null;
}

export const CandidateHoverDossier: React.FC<CandidateHoverDossierProps> = ({ candidate }) => {
  if (!candidate) return null;

  const presidente = candidate.presidenteDefault || candidate;
  const fullName = presidente.sobrenome 
    ? `${presidente.nome} ${presidente.sobrenome}`
    : presidente.nome || candidate.nome;
  
  const partido = presidente.partido || candidate.partido || 'IND';
  const ideologiaKey = (presidente.ideologia || candidate.ideologia || 'centro') as Ideology;
  const ideologiaProfile = IDEOLOGY_PROFILES[ideologiaKey] || IDEOLOGY_PROFILES['centro'];
  const foto = presidente.foto || candidate.foto;
  const dna = presidente.dna || candidate.dna;
  const subtitulo = candidate.subtitulo || candidate.slogan || presidente.slogan || 'Candidato Presidencial';
  const candidateAge = (presidente as any)?.idade || candidate?.idade || 50;

  // Carrega cálculo de competências e traços ativos
  const politicianData = useMemo(() => {
    return {
      characterId: presidente.characterId || candidate.characterId || 100001,
      nome: fullName,
      cargo: 'Presidente da República',
      partido,
      foto,
      traits: presidente.traits || candidate.traits,
      idade: candidateAge
    };
  }, [presidente, candidate, fullName, partido, foto, candidateAge]);

  const baseStats = useMemo(() => {
    return getPoliticianSkills(politicianData, candidateAge);
  }, [politicianData, candidateAge]);

  const defaultTraits = useMemo(() => {
    return getPoliticianDefaultTraits(politicianData);
  }, [politicianData]);

  const traitEvaluation = useMemo(() => {
    return getCharacterActiveTraits(
      politicianData.characterId,
      TITLE_IDS.TITLE_PRESIDENT,
      defaultTraits
    );
  }, [politicianData, defaultTraits]);

  // Lista única de traços ativos sem duplicatas
  const uniqueTraits = useMemo(() => {
    const seen = new Set<string>();
    return traitEvaluation.activeTraits.filter(t => {
      if (!t || !t.id) return false;
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });
  }, [traitEvaluation]);

  // Tooltip interativo para competências
  const [hoveredStat, setHoveredStat] = useState<{
    statKey: keyof CharacterStats;
    label: string;
    finalVal: number;
    baseVal: number;
    buffs: Array<{ name: string; val: number; icon: string }>;
    debuffs: Array<{ name: string; val: number; icon: string }>;
  } | null>(null);

  // Lista de 6 competências formatadas
  const statsKeys: (keyof CharacterStats)[] = [
    'articulation',
    'management',
    'charisma',
    'integrity',
    'strategy',
    'pragmatism'
  ];

  return (
    <div 
      className="fixed right-6 lg:right-12 top-1/2 -translate-y-1/2 z-50 w-84 sm:w-92 bg-[#0c101d]/95 backdrop-blur-md border-2 border-amber-500/50 rounded-xl p-4 shadow-[0_0_50px_rgba(212,175,55,0.25)] pointer-events-none transition-all duration-200 animate-in fade-in zoom-in-95 text-slate-100 font-sans"
      style={{
        boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.8), 0 0 35px rgba(212, 175, 55, 0.25)'
      }}
    >
      {/* Top Badge Header */}
      <div className="flex items-center justify-between border-b border-amber-500/30 pb-2.5 mb-3">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
            Dossiê Prévio Presidencial
          </span>
        </div>
        {candidate.dificuldade && (
          <span className={`text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded font-bold border ${
            candidate.dificuldade === 'hardcore' 
              ? 'bg-rose-950/60 text-rose-300 border-rose-600/60' 
              : 'bg-emerald-950/60 text-emerald-300 border-emerald-600/60'
          }`}>
            {candidate.dificuldade}
          </span>
        )}
      </div>

      {/* Main Candidate Info Header */}
      <div className="flex items-start gap-3 mb-3.5">
        <div className="w-16 h-20 rounded-lg overflow-hidden border-2 border-amber-500/60 bg-slate-950 shrink-0 shadow-md relative">
          <Avatar
            src={foto}
            alt={fullName}
            dna={dna}
            className="w-full h-full object-cover"
            fallbackIcon="🏛️"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap mb-1">
            <span className="text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40">
              {partido}
            </span>
            <span 
              className="text-[10px] font-sans font-semibold px-1.5 py-0.5 rounded border flex items-center gap-1"
              style={{
                backgroundColor: `${ideologiaProfile.cor}25`,
                borderColor: `${ideologiaProfile.cor}80`,
                color: '#f8fafc'
              }}
            >
              <span>{ideologiaProfile.icone}</span>
              <span className="truncate">{ideologiaProfile.rotuloCurto}</span>
            </span>
          </div>

          <h3 className="text-sm font-bold font-serif text-slate-100 truncate tracking-wide">
            {fullName}
          </h3>

          <p className="text-[11px] text-amber-200/80 italic line-clamp-2 leading-tight mt-0.5">
            "{subtitulo}"
          </p>
        </div>
      </div>

      {/* 6 Competências Base Grid */}
      <div className="bg-[#060911]/80 rounded-lg border border-amber-500/20 p-2.5 mb-3 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-mono text-amber-300/90 font-bold uppercase tracking-wider border-b border-amber-500/20 pb-1">
          <span>6 Competências de Governo</span>
          <span className="text-slate-400 font-normal">Escala (0-20)</span>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 relative">
          {statsKeys.map(statKey => {
            const mod = traitEvaluation.aggregatedStatModifiers[statKey] || 0;
            const baseVal = baseStats[statKey] || 10;
            const finalVal = Math.max(0, baseVal + mod);
            const label = formatModifierLabel(statKey);
            
            const buffs: Array<{ name: string; val: number; icon: string }> = [];
            const debuffs: Array<{ name: string; val: number; icon: string }> = [];

            (traitEvaluation.activeTraits || []).forEach(trait => {
              const m = trait.statModifiers?.[statKey];
              if (typeof m === 'number' && m !== 0) {
                if (m > 0) buffs.push({ name: trait.name, val: m, icon: trait.icone || '✨' });
                else debuffs.push({ name: trait.name, val: m, icon: trait.icone || '⚠️' });
              }
            });

            // Cor do valor
            const valueColor = finalVal > 10 
              ? 'text-emerald-400' 
              : finalVal < 10 
                ? 'text-rose-400' 
                : 'text-slate-200';

            const barColor = finalVal > 10
              ? 'bg-emerald-500'
              : finalVal < 10
                ? 'bg-rose-500'
                : 'bg-amber-400';

            const barPercent = Math.min(100, Math.max(5, (finalVal / 20) * 100));

            return (
              <div 
                key={statKey} 
                className="space-y-0.5 p-1 rounded hover:bg-slate-800/60 transition-colors cursor-help"
                onMouseEnter={() => setHoveredStat({ statKey, label, finalVal, baseVal, buffs, debuffs })}
                onMouseLeave={() => setHoveredStat(null)}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-300 font-medium truncate">{label}</span>
                  <span className={`font-mono font-bold ${valueColor}`}>
                    {finalVal}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${barPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating Breakdown Tooltip */}
        {hoveredStat && (
          <div className="mt-2 bg-[#0c101d] border border-amber-500/40 rounded p-2 text-xs space-y-1.5 shadow-xl animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1">
              <span className="font-bold text-amber-300 text-[11px] flex items-center gap-1">
                <span>📊</span>
                <span>{hoveredStat.label}</span>
              </span>
              <span className={`font-mono text-[11px] font-black px-1.5 py-0.2 rounded ${
                hoveredStat.finalVal > 10 ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                hoveredStat.finalVal < 10 ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                'bg-slate-800 text-slate-300'
              }`}>
                {hoveredStat.finalVal} pts
              </span>
            </div>

            <div className="space-y-1 text-[10px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Base Fixa Universal:</span>
                <span className="font-mono font-bold text-slate-200">10 pts</span>
              </div>
              {hoveredStat.baseVal > 10 && (
                <div className="flex items-center justify-between text-amber-300 bg-amber-950/40 px-1 py-0.5 rounded border border-amber-800/40">
                  <span className="flex items-center gap-1">
                    <span>🎂</span>
                    <span>Maturidade por Idade ({candidateAge} anos):</span>
                  </span>
                  <strong className="font-mono text-amber-300">+{hoveredStat.baseVal - 10} {hoveredStat.baseVal - 10 === 1 ? 'pt' : 'pts'}</strong>
                </div>
              )}

              {hoveredStat.buffs.length > 0 && (
                <div className="space-y-0.5 pt-0.5">
                  <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block">Buffs:</span>
                  {hoveredStat.buffs.map((b, i) => (
                    <div key={`c-buff-${i}`} className="flex items-center justify-between text-emerald-300 bg-emerald-950/30 px-1 py-0.2 rounded">
                      <span className="truncate max-w-[170px]">{b.icon} {b.name}</span>
                      <strong className="font-mono font-bold">+{b.val}</strong>
                    </div>
                  ))}
                </div>
              )}

              {hoveredStat.debuffs.length > 0 && (
                <div className="space-y-0.5 pt-0.5">
                  <span className="text-[9px] uppercase tracking-wider text-rose-400 font-bold block">Debuffs:</span>
                  {hoveredStat.debuffs.map((d, i) => (
                    <div key={`c-deb-${i}`} className="flex items-center justify-between text-rose-300 bg-rose-950/30 px-1 py-0.2 rounded">
                      <span className="truncate max-w-[170px]">{d.icon} {d.name}</span>
                      <strong className="font-mono font-bold">{d.val}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Active Traits Badges */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono text-amber-300/90 font-bold uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <Sparkles size={11} className="text-amber-400" />
            Traços Ativos ({uniqueTraits.length})
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-hidden">
          {uniqueTraits.map((trait, idx) => {
            const traitObj = INITIAL_TRAITS[trait.id] || getTraitDefinition(trait.id) || trait;
            const cat = (traitObj.category || trait.category || '').toLowerCase();
            const isDark = cat === 'dark';
            const isProfession = cat === 'profession';
            const isBackground = cat === 'background';
            const isOrigin = cat === 'origin';
            const isBiographic = isBiographicTrait(trait.id) || isProfession || isOrigin || isBackground || trait.id.startsWith('ex_');
            const iconDisplay = trait.icone || (traitObj as any).icon || (isDark ? '⚠️' : '🌟');
            const badgeColorClass = getCategoryBadgeColor(traitObj.category || trait.category);

            return (
              <div 
                key={`cand-trait-${trait.id || 'trait'}-${idx}`}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs border shadow-xs ${badgeColorClass}`}
                title={traitObj.description || trait.description}
              >
                <span className="text-base leading-none">{iconDisplay}</span>
                <span className="font-semibold truncate max-w-[120px]">
                  {traitObj.name || trait.name}
                </span>
                {isBiographic && (
                  <span className="text-[8px] bg-amber-950 text-amber-200 px-1 rounded font-mono font-bold">
                    BIO
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
