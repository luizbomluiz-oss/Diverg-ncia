import React, { useMemo, useState } from 'react';
import { GameState, Ideology } from '../types';
import { CharacterStats } from '../types/character';
import { Avatar } from './Avatar';
import { 
  Building2, 
  Landmark, 
  Award, 
  Shield, 
  Sparkles, 
  MapPin, 
  DollarSign, 
  HeartHandshake, 
  TrendingUp, 
  FileText, 
  CheckCircle2, 
  Compass, 
  Activity,
  Layers,
  Calendar,
  Briefcase,
  Crown
} from 'lucide-react';
import { 
  getTraitDefinition, 
  getCategoryBadgeColor, 
  getCategoryLabel 
} from '../utils/traitEvaluator';
import { TITLE_IDS } from '../types/office';
import { IDEOLOGY_PROFILES } from '../data/politicalProfiles';
import { resolveEntityData, ResolvedEntityData } from '../utils/entityResolver';

interface DossieEntidadeJogavelScreenProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  onNavigateToSecretarias?: () => void;
  entity?: any;
}

export const DossieEntidadeJogavelScreen: React.FC<DossieEntidadeJogavelScreenProps> = ({
  state,
  onNavigateToSecretarias,
  entity
}) => {
  const isGovernador = state.cargoJogavel === 'GOVERNADOR';
  const isPrefeito = state.cargoJogavel === 'PREFEITO';

  // Dados consolidados da entidade carregados rigorosamente pelo seu ID e vinculados ao Título/Cargo/Função
  const entityData: ResolvedEntityData | null = useMemo(() => {
    let target = entity;
    if (!target) {
      if (isGovernador) target = state.jogadorGovernador;
      else if (isPrefeito) target = state.jogadorPrefeito;
      else target = state.presidente;
    }
    if (!target) return null;
    return resolveEntityData(target, state);
  }, [state, isGovernador, isPrefeito, entity]);

  const uniqueActiveTraits = useMemo(() => {
    if (!entityData?.activeTraits) return [];
    const seen = new Set<string>();
    return entityData.activeTraits.filter(t => {
      if (!t || !t.id || seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });
  }, [entityData]);

  const [hoveredSkill, setHoveredSkill] = useState<{
    key: string;
    label: string;
    val: number;
    baseVal: number;
    buffs: Array<{ name: string; val: number; icon: string }>;
    debuffs: Array<{ name: string; val: number; icon: string }>;
    desc: string;
    rect: DOMRect;
  } | null>(null);

  const skillEntries: Array<{ key: string; label: string; val: number; baseVal: number; desc: string }> = useMemo(() => {
    if (!entityData) return [];
    const rawSkills = entityData.skills;
    const activeTraits = entityData.activeTraits;

    return [
      { key: 'articulation', label: 'Articulação Política', desc: 'Capacidade de diálogo com parlamento e bancadas partidárias' },
      { key: 'management', label: 'Gestão Pública', desc: 'Eficiência administrativa, execução orçamentária e entregas' },
      { key: 'charisma', label: 'Carisma & Popularidade', desc: 'Conexão com os cidadãos, comunicação de massa e apelo popular' },
      { key: 'integrity', label: 'Integridade & Ética', desc: 'Respeito à legalidade, transparência e combate a desvios' },
      { key: 'strategy', label: 'Visão Estratégica', desc: 'Planejamento de médio e longo prazo para a localidade' },
      { key: 'pragmatism', label: 'Pragmatismo', desc: 'Capacidade de tomar decisões difíceis e fechar acordos práticos' }
    ].map(entry => {
      const baseVal = rawSkills[entry.key as keyof CharacterStats] || 10;
      let mod = 0;
      activeTraits.forEach(t => {
        const m = t.statModifiers?.[entry.key as keyof CharacterStats];
        if (typeof m === 'number') mod += m;
      });
      return {
        ...entry,
        baseVal,
        val: Math.max(0, baseVal + mod)
      };
    });
  }, [entityData]);

  // Se não houver entidade, exibe aviso limpo
  if (!entityData) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-slate-400 font-mono">
        <Building2 size={48} className="mx-auto mb-4 text-slate-600" />
        <p className="text-base text-slate-300">Nenhuma autoridade selecionada.</p>
        <p className="text-xs text-slate-500 mt-2">Retorne ao menu principal para escolher uma autoridade pública.</p>
      </div>
    );
  }

  const ideologiaKey = (entityData.ideologia || 'centro') as Ideology;
  const ideologiaProfile = IDEOLOGY_PROFILES[ideologiaKey] || IDEOLOGY_PROFILES['centro'];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 pt-2 animate-in fade-in duration-300">
      
      {/* Top Banner Informativo: Tela Limpa Preparatória */}
      <div className="bg-[#0c101d] border border-amber-500/20 p-4 rounded-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 text-[#d4af37] border border-amber-500/30 rounded-sm">
            {entityData.titleId === TITLE_IDS.TITLE_PRESIDENT ? <Building2 size={20} /> : entityData.titleId === TITLE_IDS.TITLE_GOVERNOR ? <Landmark size={20} /> : <Building2 size={20} />}
          </div>
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#d4af37]">
              {entityData.titleId === TITLE_IDS.TITLE_PRESIDENT
                ? 'Gabinete da Presidência da República'
                : entityData.titleId === TITLE_IDS.TITLE_GOVERNOR
                ? 'Gabinete do Governador do Estado'
                : 'Gabinete do Prefeito Municipal'}
            </div>
            <div className="text-xs text-slate-300">
              Espaço de governança dedicado. Dados e competências vinculados dinamicamente à Entidade pública e ao Cargo ocupado.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onNavigateToSecretarias && (
            <button
              onClick={onNavigateToSecretarias}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-xs font-mono font-bold text-[#d4af37] transition cursor-pointer shrink-0"
              title="Acessar composição das secretarias estruturais"
            >
              <Briefcase size={14} />
              <span>Secretarias de Governo</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#060911] border border-slate-800 rounded text-[11px] font-mono text-emerald-400 shrink-0">
            <CheckCircle2 size={14} />
            <span>{entityData.statusPolitico}</span>
          </div>
        </div>
      </div>

      {/* Cartão Principal do Dossiê da Autoridade */}
      <div className="bg-[#0c101d] border border-slate-800 rounded-sm shadow-2xl overflow-hidden">
        
        {/* Faixa decorativa superior */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-600 via-[#d4af37] to-emerald-600" />

        <div className="p-6 md:p-8">
          <div className="flex flex-col lg:flex-row items-start gap-8">
            
            {/* Foto Oficial e Identificação */}
            <div className="flex flex-col items-center shrink-0 w-full lg:w-56 text-center">
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-md overflow-hidden bg-slate-950 border-2 border-[#d4af37]/40 shadow-2xl relative">
                <Avatar
                  src={entityData.foto}
                  name={entityData.nomeCompleto}
                  dna={entityData.dna}
                  partyId={entityData.partido}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-3.5 space-y-1 w-full">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#060911] border border-slate-800 text-xs font-mono font-bold text-slate-200">
                  <span className="text-[#d4af37]">{entityData.partido}</span>
                  <span className="text-slate-600">•</span>
                  <span style={{ color: ideologiaProfile.cor }}>{ideologiaProfile.nome}</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 block">
                  Jurisdição: <span className="text-slate-200 font-bold">{entityData.jurisdicao}</span>
                </div>
              </div>
            </div>

            {/* Nome, Cargo e Biografia Oficial */}
            <div className="flex-1 space-y-5 min-w-0">
              
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-500/10 text-[#d4af37] border border-amber-500/30">
                    {entityData.titleDef.name}
                  </span>
                  {state.debugMode && (
                    <>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#141d33] text-amber-300 border border-amber-500/30">
                        ID Cargo/Função: #{entityData.titleId}
                      </span>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-800 text-slate-300">
                        ID Entidade: #{entityData.characterId}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-black font-serif text-slate-100 tracking-tight">
                  {entityData.nomeCompleto}
                </h1>
                
                <div className="text-sm font-medium text-amber-400 font-sans mt-0.5">
                  {entityData.cargo}
                </div>

                {entityData.funcao && (
                  <div className="text-xs text-slate-300 font-sans mt-1 leading-relaxed">
                    <span className="font-semibold text-slate-400">Função: </span>
                    <span>{entityData.funcao}</span>
                  </div>
                )}

                {entityData.slogan && (
                  <p className="text-xs text-slate-400 italic mt-2 border-l-2 border-[#d4af37]/40 pl-3">
                    "{entityData.slogan}"
                  </p>
                )}
              </div>

              {/* Indicadores Chave de Gestão */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-[#060911] border border-slate-800 p-3.5 rounded">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <TrendingUp size={13} className="text-emerald-400" /> Aprovação Popular
                  </div>
                  <div className="text-xl font-black font-mono text-emerald-400 mt-1">
                    {entityData.aprovacao ?? state.popularidade?.geral ?? 60}%
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">Avaliação popular direta</div>
                </div>

                <div className="bg-[#060911] border border-slate-800 p-3.5 rounded">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <DollarSign size={13} className="text-[#d4af37]" /> Poder Financeiro / Caixa
                  </div>
                  <div className="text-xl font-black font-mono text-[#d4af37] mt-1">
                    R$ {entityData.caixaPessoal ?? 75} Mi
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">Patrimônio pessoal & de gestão</div>
                </div>

                <div className="bg-[#060911] border border-slate-800 p-3.5 rounded">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <HeartHandshake size={13} className="text-cyan-400" /> Harmonia Federativa
                  </div>
                  <div className="text-xl font-black font-mono text-cyan-400 mt-1">
                    {entityData.lealdade ?? 50}%
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">Estabilidade institucional</div>
                </div>
              </div>

              {/* Biografia Oficial */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <FileText size={14} className="text-[#d4af37]" /> Histórico & Trajetória Política
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#060911]/60 border border-slate-800/80 p-4 rounded text-justify">
                  {entityData.biografia}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Grid: Competências Políticas & Traços de Personalidade */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Painel de Competências Políticas */}
        <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm space-y-4">
          <div className="border-b border-slate-800 pb-2.5 flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Award size={15} className="text-[#d4af37]" /> Competências da Autoridade
            </span>
            <span className="text-[10px] font-mono text-slate-500">Escala de 0 a 20</span>
          </div>

          <div className="space-y-3.5 pt-1 relative">
            {skillEntries.map((skill) => {
              const pct = Math.min(100, Math.round((skill.val / 20) * 100));
              const isHigh = skill.val >= 14;
              const isMedium = skill.val >= 10;

              const buffs: Array<{ name: string; val: number; icon: string }> = [];
              const debuffs: Array<{ name: string; val: number; icon: string }> = [];

              entityData.activeTraits.forEach(trait => {
                const mod = trait.statModifiers?.[skill.key as keyof CharacterStats];
                if (typeof mod === 'number' && mod !== 0) {
                  if (mod > 0) {
                    buffs.push({
                      name: trait.name,
                      val: mod,
                      icon: trait.icon || '✨'
                    });
                  } else {
                    debuffs.push({
                      name: trait.name,
                      val: mod,
                      icon: trait.icon || '⚠️'
                    });
                  }
                }
              });

              const baseVal = skill.baseVal;

              return (
                <div 
                  key={skill.key} 
                  className="space-y-1 p-2 rounded-lg hover:bg-slate-900/60 transition-colors cursor-help border border-transparent hover:border-slate-700/60"
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setHoveredSkill({
                      key: skill.key,
                      label: skill.label,
                      val: skill.val,
                      baseVal,
                      buffs,
                      debuffs,
                      desc: skill.desc,
                      rect
                    });
                  }}
                  onMouseLeave={() => setHoveredSkill(null)}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200 flex items-center gap-1.5">
                      <span>{skill.key === 'articulation' ? '🤝' : skill.key === 'management' ? '📋' : skill.key === 'charisma' ? '🌟' : skill.key === 'integrity' ? '⚖️' : skill.key === 'strategy' ? '🎯' : '♟️'}</span>
                      <span>{skill.label}</span>
                    </span>
                    <span className={`font-mono font-bold px-1.5 py-0.2 rounded ${
                      isHigh ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : isMedium ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {skill.val}/20
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isHigh ? 'bg-emerald-500' : isMedium ? 'bg-amber-400' : 'bg-slate-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center justify-between">
                    <span>{skill.desc}</span>
                    <span className="text-[9px] text-amber-400/80 font-mono">Passe o mouse para buffs/debuffs</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Painel de Traços Ativos & Perfil Político */}
        <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-800 pb-2.5 flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Sparkles size={15} className="text-[#d4af37]" /> Traços & Perfil Político
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {uniqueActiveTraits.length} Traços Ativos
              </span>
            </div>

            <div className="space-y-3">
              {uniqueActiveTraits.length === 0 ? (
                <div className="p-4 bg-[#060911] border border-slate-800 rounded text-center text-xs text-slate-500">
                  Nenhum traço extraordinário registrado para este perfil.
                </div>
              ) : (
                uniqueActiveTraits.map((t, idx) => {
                  const def = getTraitDefinition(t.id);
                  const badgeColor = getCategoryBadgeColor(def?.category || 'political');
                  const categoryName = getCategoryLabel(def?.category || 'political');

                  return (
                    <div 
                      key={`dossie-trait-${t.id}_${idx}`} 
                      className="p-3 bg-[#060911] border border-slate-800/90 rounded space-y-1 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-200 flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-black/50 border border-slate-700/80 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                            {def?.icon || '⭐'}
                          </span>
                          <span className="text-sm font-bold text-amber-200">{def?.name || t.id}</span>
                        </span>
                        <span className={`text-[9px] font-mono uppercase font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                          {categoryName}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed pl-10.5">
                        {def?.description || 'Perfil político que orienta a governança e o posicionamento da autoridade.'}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500 flex items-center justify-between">
            <span>Mandato: 2026 - 2030</span>
            <span className="text-amber-400/80">Poder Executivo</span>
          </div>
        </div>

      </div>

      {/* Floating Skill Buffs & Debuffs Tooltip */}
      {hoveredSkill && (() => {
        const { rect } = hoveredSkill;
        const tooltipWidth = 300;
        let left = rect.left + rect.width / 2 - tooltipWidth / 2;
        if (left < 16) left = 16;
        if (left + tooltipWidth > window.innerWidth - 16) {
          left = window.innerWidth - tooltipWidth - 16;
        }

        let top = rect.bottom + 8;
        if (top + 220 > window.innerHeight) {
          top = Math.max(16, rect.top - 210);
        }

        const totalBuffs = hoveredSkill.buffs.reduce((acc, b) => acc + b.val, 0);
        const totalDebuffs = hoveredSkill.debuffs.reduce((acc, d) => acc + d.val, 0);

        return (
          <div 
            className="fixed z-[9999] pointer-events-none animate-in fade-in zoom-in-95 duration-100 font-sans"
            style={{
              left: `${left}px`,
              top: `${top}px`,
              width: `${tooltipWidth}px`
            }}
          >
            <div className="bg-[#0f172a] text-slate-200 border-2 border-amber-500/50 rounded-xl p-3.5 shadow-2xl space-y-2.5 text-xs backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                  <span>{hoveredSkill.key === 'articulation' ? '🤝' : hoveredSkill.key === 'management' ? '📋' : hoveredSkill.key === 'charisma' ? '🌟' : hoveredSkill.key === 'integrity' ? '⚖️' : hoveredSkill.key === 'strategy' ? '🎯' : '♟️'}</span>
                  <span>{hoveredSkill.label}</span>
                </span>
                <span className="font-mono text-xs px-2 py-0.5 rounded font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {hoveredSkill.val}/20
                </span>
              </div>

              <p className="text-[11px] text-slate-400 italic bg-slate-900/80 p-2 rounded border border-slate-800">
                "{hoveredSkill.desc}"
              </p>

              <div className="space-y-1.5 text-[11px]">
                <div className="space-y-1 text-slate-400 pb-1.5 border-b border-slate-800/60">
                  <div className="flex items-center justify-between">
                    <span>Base Fixa Universal:</span>
                    <span className="font-mono font-bold text-slate-200">10 pts</span>
                  </div>
                  {hoveredSkill.baseVal > 10 && (
                    <div className="flex items-center justify-between text-amber-300 bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-800/40">
                      <span className="flex items-center gap-1 font-medium">
                        <span>🎂</span>
                        <span>Maturidade por Idade ({entityData.idade || 50} anos):</span>
                      </span>
                      <strong className="font-mono font-bold text-amber-300">+{hoveredSkill.baseVal - 10} pts</strong>
                    </div>
                  )}
                </div>

                {/* Buffs */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                    <span>✨</span>
                    <span>Buffs & Bônus de Traços ({hoveredSkill.buffs.length})</span>
                  </div>
                  {hoveredSkill.buffs.length > 0 ? (
                    <div className="space-y-1 pl-1">
                      {hoveredSkill.buffs.map((b, idx) => (
                        <div key={`buff-${idx}`} className="flex items-center justify-between text-[10px] bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                          <span className="flex items-center gap-1 text-emerald-300 truncate max-w-[190px]">
                            <span>{b.icon}</span>
                            <span className="font-medium truncate">{b.name}</span>
                          </span>
                          <strong className="font-mono text-emerald-400 font-bold shrink-0">+{b.val}</strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-500 italic pl-2">Nenhum bônus ativo</div>
                  )}
                </div>

                {/* Debuffs */}
                <div className="space-y-1 pt-0.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
                    <span>⚠️</span>
                    <span>Debuffs & Penalidades de Traços ({hoveredSkill.debuffs.length})</span>
                  </div>
                  {hoveredSkill.debuffs.length > 0 ? (
                    <div className="space-y-1 pl-1">
                      {hoveredSkill.debuffs.map((d, idx) => (
                        <div key={`debuff-${idx}`} className="flex items-center justify-between text-[10px] bg-rose-950/40 px-2 py-0.5 rounded border border-rose-800/40">
                          <span className="flex items-center gap-1 text-rose-300 truncate max-w-[190px]">
                            <span>{d.icon}</span>
                            <span className="font-medium truncate">{d.name}</span>
                          </span>
                          <strong className="font-mono text-rose-400 font-bold shrink-0">{d.val}</strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-500 italic pl-2">Nenhuma penalidade ativa</div>
                  )}
                </div>
              </div>

              <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Cálculo:</span>
                <span className="font-bold text-slate-200">
                  10 {hoveredSkill.baseVal > 10 ? `+ ${hoveredSkill.baseVal - 10} (Idade)` : ''} {totalBuffs > 0 ? `+ ${totalBuffs} (Buffs)` : ''} {totalDebuffs < 0 ? `- ${Math.abs(totalDebuffs)} (Debuffs)` : ''} = <strong className="text-amber-300 font-black">{hoveredSkill.val} Pontos</strong>
                </span>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
