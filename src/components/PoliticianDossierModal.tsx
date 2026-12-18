import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  X, 
  ShieldAlert,
  UserX,
  FileSignature,
  Clock,
  CheckCircle2,
  HeartHandshake,
  GripHorizontal
} from 'lucide-react';
import { GameState, PoliticianDNA, PoliticalParty } from '../types';
import { Avatar } from './Avatar';
import { DebugBadge } from './DebugBadge';
import { openDebugEntityEditor } from '../utils/entityDebugger';
import { PartyDossierModal } from './PartyDossierModal';
import { 
  TITLE_IDS, 
  getTitleDefinition 
} from '../types/office';
import { resolveEntityData } from '../utils/entityResolver';
import { 
  getCharacterActiveTraits, 
  getTraitDefinition,
  formatModifierLabel, 
  resolveCharacterTitleId,
  getCategoryLabel,
  getCategoryBadgeColor,
  getPoliticianSkills,
  getPoliticianDefaultTraits,
  formatExtraEffectText,
  getTraitPoliticalScores,
  calculateEntityPoliticalCompass
} from '../utils/traitEvaluator';
import { CharacterStats } from '../types/character';
import { INITIAL_TRAITS } from '../data/traitsData';
import { isBiographicTrait } from '../data/biographicTraits';
import { 
  getCompetenceStateDescription,
  getPoliticianDynamicAge,
  getPoliticianQualitativeHealth
} from '../utils/politicianEvaluator';
import { evaluatePoliticianOpinion, OpinionCategory } from '../utils/opinionEvaluator';
import { replacePolitician, TurnoverReason } from '../utils/congressTurnover';
import { 
  initializeDeputyRelations, 
  getLoyaltyStatus, 
  getDeputyAllies, 
  getDeputyRivals 
} from '../data/relationshipSystem';
import { sound } from '../utils/audio';
import { calculateInitialOpinionTowardsPresident } from '../utils/relationshipEngine';
import { shouldPGRInvestigate } from '../data/justiceSystem';
import { getOrSeedPoliticianCaixaPessoal } from '../utils/politicalWealthLogic';

export interface PoliticianDossierData {
  characterId: number;
  nome: string;
  sobrenome?: string;
  foto?: string;
  dna?: PoliticianDNA;
  partido?: string;
  estado?: string;
  cargo?: string;
  titleId?: number;
  traits?: string[];
  idade?: number;
  anoNascimento?: number;
  idadeInicial?: number;
  biografia?: string;
  competencia?: number;
  lealdade?: number;
  alinhamento?: number;
  perfil?: string;
  indicadoPor?: string;
  aposentado?: boolean;
  partyLoyalty?: number;
  personalAffinities?: Record<string, number>;
  caixaPessoal?: number;
  patrimonioDeclarado?: number;
  isPlayer?: boolean;
}

interface PoliticianDossierModalProps {
  politician: PoliticianDossierData | null;
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState?: (newState: GameState) => void;
}

// Definição do Tooltip Flutuante Inteligente (Safe Floating Viewport Portal)
type ActiveTooltip = 
  | { type: 'trait'; trait: any; targetRect: DOMRect }
  | { type: 'opinion'; targetRect: DOMRect }
  | { 
      type: 'competence'; 
      stat: string; 
      finalVal: number; 
      baseVal: number; 
      buffs: Array<{ name: string; val: number; icon: string; category?: string }>; 
      debuffs: Array<{ name: string; val: number; icon: string; category?: string }>; 
      statLabel: string; 
      stateDesc: string; 
      targetRect: DOMRect 
    }
  | { type: 'title'; name: string; description: string; targetRect: DOMRect }
  | { type: 'health'; label: string; desc: string; targetRect: DOMRect }
  | { type: 'age'; age: number; targetRect: DOMRect }
  | { type: 'caixa'; valor: number; targetRect: DOMRect }
  | null;

export const PoliticianDossierModal: React.FC<PoliticianDossierModalProps> = ({
  politician: initialPolitician,
  isOpen,
  onClose,
  state,
  onUpdateState
}) => {
  const [currentPolitician, setCurrentPolitician] = useState<PoliticianDossierData | null>(initialPolitician || null);
  const [activeTab, setActiveTab] = useState<'perfil' | 'relacoes'>('perfil');
  const [turnoverFeedback, setTurnoverFeedback] = useState<{
    headline: string;
    log: string;
    newPoliticianName: string;
    reason: TurnoverReason;
  } | null>(null);

  const [activeTooltip, setActiveTooltip] = useState<ActiveTooltip>(null);
  const [showAffinitiesNetwork, setShowAffinitiesNetwork] = useState<boolean>(false);
  const [selectedPartyForDossier, setSelectedPartyForDossier] = useState<PoliticalParty | null>(null);

  const resolvePoliticianInfo = (pid: string) => {
    const foundDep = (state.deputados || []).find(d => d.id === pid || String(d.characterId) === String(pid));
    if (foundDep) return { name: foundDep.nome, party: foundDep.partidoId || foundDep.partido || 'IND' };
    const foundMin = (state.ministros || []).find(m => m.id === pid || m.nome === pid);
    if (foundMin) return { name: foundMin.nome, party: foundMin.partido || 'GOV' };
    return { name: `Parlamentar #${pid.substring(0, 6)}`, party: 'IND' };
  };

  // Posição arrastável do modal (inicia 45px mais alto para visualização desobstruída)
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: -45 });
  const [isDragging, setIsDragging] = useState(false);
  
  const dragRef = useRef<{
    isDragging: boolean;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
  }>({
    isDragging: false,
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: -45
  });

  useEffect(() => {
    if (initialPolitician) {
      // Carrega os dados reais completos da autoridade pela Entidade vinculada ao Cargo
      const resolved = resolveEntityData(initialPolitician, state);

      // Garantir dados de relação inicializados se ausentes
      let relations = {
        partyLoyalty: initialPolitician.partyLoyalty ?? initialPolitician.lealdade ?? resolved.lealdade ?? 75,
        personalAffinities: initialPolitician.personalAffinities
      };
      if (!relations.personalAffinities || Object.keys(relations.personalAffinities).length === 0) {
        const allPids = (state.deputados || []).map(d => d.id || d.characterId);
        const initRel = initializeDeputyRelations(resolved.characterId || 100, resolved.partido || 'IND', allPids, resolved.nome);
        relations.partyLoyalty = relations.partyLoyalty || initRel.partyLoyalty;
        relations.personalAffinities = initRel.personalAffinities;
      }

      setCurrentPolitician({
        ...initialPolitician,
        ...(resolved.raw || {}),
        characterId: resolved.characterId,
        titleId: resolved.titleId,
        cargo: resolved.cargo,
        funcao: resolved.funcao,
        nome: resolved.nome,
        sobrenome: resolved.sobrenome,
        partido: resolved.partido,
        foto: resolved.foto,
        dna: resolved.dna || initialPolitician.dna,
        traits: resolved.traits,
        idade: resolved.idade,
        skills: resolved.skills,
        partyLoyalty: relations.partyLoyalty,
        personalAffinities: relations.personalAffinities
      });
      setActiveTab('perfil');
      setTurnoverFeedback(null);
      setActiveTooltip(null);
      setPosition({ x: 0, y: -45 });
      dragRef.current = {
        isDragging: false,
        startX: 0,
        startY: 0,
        initialX: 0,
        initialY: -45
      };
    }
  }, [initialPolitician, isOpen, state]);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Não iniciar arraste se o usuário clicar no botão fechar ou badge
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a')) {
      return;
    }
    e.preventDefault();
    dragRef.current.isDragging = true;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    dragRef.current.initialX = position.x;
    dragRef.current.initialY = position.y;
    setIsDragging(true);
    setActiveTooltip(null);

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (!dragRef.current.isDragging) return;
      const dx = moveEvent.clientX - dragRef.current.startX;
      const dy = moveEvent.clientY - dragRef.current.startY;
      setPosition({
        x: dragRef.current.initialX + dx,
        y: dragRef.current.initialY + dy
      });
      setActiveTooltip(null);
    };

    const onMouseUp = () => {
      dragRef.current.isDragging = false;
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a')) {
      return;
    }
    const touch = e.touches[0];
    dragRef.current.isDragging = true;
    dragRef.current.startX = touch.clientX;
    dragRef.current.startY = touch.clientY;
    dragRef.current.initialX = position.x;
    dragRef.current.initialY = position.y;
    setIsDragging(true);
    setActiveTooltip(null);

    const onTouchMove = (moveEvent: TouchEvent) => {
      if (!dragRef.current.isDragging || !moveEvent.touches[0]) return;
      const currentTouch = moveEvent.touches[0];
      const dx = currentTouch.clientX - dragRef.current.startX;
      const dy = currentTouch.clientY - dragRef.current.startY;
      setPosition({
        x: dragRef.current.initialX + dx,
        y: dragRef.current.initialY + dy
      });
      setActiveTooltip(null);
    };

    const onTouchEnd = () => {
      dragRef.current.isDragging = false;
      setIsDragging(false);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };

    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('touchend', onTouchEnd);
  };

  const isPlayer = useMemo(() => {
    if (!currentPolitician) return false;
    if ((currentPolitician as any).isPlayer || (currentPolitician as any).isPresident) {
      return true;
    }
    if (state.presidente) {
      if (state.presidente.characterId && currentPolitician.characterId === state.presidente.characterId) {
        return true;
      }
      if (state.presidente.nome && currentPolitician.nome && 
          currentPolitician.nome.trim().toLowerCase() === state.presidente.nome.trim().toLowerCase()) {
        return true;
      }
    }
    if (state.cargoJogavel === 'GOVERNADOR' && state.jogadorGovernador) {
      if (state.jogadorGovernador.characterId && currentPolitician.characterId === state.jogadorGovernador.characterId) {
        return true;
      }
      if (state.jogadorGovernador.nome && currentPolitician.nome && 
          state.jogadorGovernador.nome.trim().toLowerCase() === currentPolitician.nome.trim().toLowerCase()) {
        return true;
      }
    }
    if (state.cargoJogavel === 'PREFEITO' && state.jogadorPrefeito) {
      if (state.jogadorPrefeito.characterId && currentPolitician.characterId === state.jogadorPrefeito.characterId) {
        return true;
      }
      if (state.jogadorPrefeito.nome && currentPolitician.nome && 
          state.jogadorPrefeito.nome.trim().toLowerCase() === currentPolitician.nome.trim().toLowerCase()) {
        return true;
      }
    }
    const cargo = (currentPolitician.cargo || '').toLowerCase();
    if (cargo.includes('presidente da república') || cargo === 'presidente') {
      return true;
    }
    return false;
  }, [currentPolitician, state.presidente, state.cargoJogavel, state.jogadorGovernador, state.jogadorPrefeito]);

  const defaultTitleId = useMemo(() => {
    if (!currentPolitician) return TITLE_IDS.TITLE_DEPUTY;
    return currentPolitician.titleId || resolveCharacterTitleId(currentPolitician);
  }, [currentPolitician]);

  const fallbackTraits = useMemo(() => {
    if (!currentPolitician) return [];
    return getPoliticianDefaultTraits(currentPolitician);
  }, [currentPolitician]);

  const evaluation = useMemo(() => {
    if (!currentPolitician) return null;
    return getCharacterActiveTraits(
      currentPolitician.characterId,
      defaultTitleId,
      fallbackTraits,
      state
    );
  }, [currentPolitician, defaultTitleId, fallbackTraits, state]);

  const activeTitleDef = getTitleDefinition(defaultTitleId);

  const isJustice = defaultTitleId === TITLE_IDS.TITLE_STF_JUSTICE || 
                    defaultTitleId === TITLE_IDS.TITLE_STF_PRESIDENT ||
                    (currentPolitician?.cargo && (currentPolitician.cargo.toLowerCase().includes('stf') || currentPolitician.cargo.toLowerCase().includes('supremo tribunal')));
  const isPGR = defaultTitleId === TITLE_IDS.TITLE_PGR ||
                (currentPolitician?.cargo && currentPolitician.cargo.toLowerCase().includes('pgr'));
  const isMinister = (defaultTitleId === TITLE_IDS.TITLE_MINISTER || 
                     (currentPolitician?.cargo && currentPolitician.cargo.toLowerCase().includes('ministro'))) && !isJustice;
  const isDeputy = defaultTitleId === TITLE_IDS.TITLE_DEPUTY || defaultTitleId === TITLE_IDS.TITLE_CHAMBER_PRESIDENT;
  const isSenator = defaultTitleId === TITLE_IDS.TITLE_SENATOR || defaultTitleId === TITLE_IDS.TITLE_SENATE_PRESIDENT;
  const isGovernor = defaultTitleId === TITLE_IDS.TITLE_GOVERNOR;
  const isMayor = defaultTitleId === TITLE_IDS.TITLE_MAYOR;

  const opinion = useMemo(() => {
    if (!currentPolitician) {
      return {
        score: 0,
        formattedScore: '0',
        category: 'neutro' as OpinionCategory,
        categoryLabel: 'Neutro',
        categoryBadgeClass: '',
        statusEmoji: '🟡',
        factors: [],
        topFactors: []
      };
    }
    // Para Ministros do STF, utilizar o alinhamento institucional oficial da Suprema Corte
    if (isJustice && typeof (currentPolitician.alinhamento ?? currentPolitician.lealdade) === 'number') {
      const align = (currentPolitician.alinhamento ?? currentPolitician.lealdade) as number;
      const isPos = align >= 60;
      const isNeg = align < 45;
      return {
        score: align,
        formattedScore: `${align}%`,
        category: (isPos ? 'governista' : isNeg ? 'oposicao' : 'neutro') as OpinionCategory,
        categoryLabel: isPos ? 'Alinhamento Favorável' : isNeg ? 'Tensão Jurisdicional' : 'Equilíbrio Constitucional',
        categoryBadgeClass: isPos ? 'bg-emerald-950/20 text-emerald-800 border-emerald-600/40' : isNeg ? 'bg-red-950/20 text-red-800 border-red-600/40' : 'bg-amber-950/20 text-amber-800 border-amber-600/40',
        statusEmoji: isPos ? '🟢' : isNeg ? '🔴' : '🟡',
        factors: [
          { label: 'Indicação Presidencial', value: align >= 60 ? 20 : 0, description: currentPolitician.indicadoPor ? `Indicado por ${currentPolitician.indicadoPor}` : 'Magistratura de carreira' },
          { label: 'Harmonia entre Poderes', value: align, description: 'Índice de alinhamento com a agenda e estabilidade constitucional do governo' }
        ],
        topFactors: []
      };
    }
    return evaluatePoliticianOpinion(currentPolitician, state);
  }, [currentPolitician, state, isJustice]);

  const currentAge = useMemo(() => {
    if (!currentPolitician) return 50;
    const gameYear = 2026 + (state?.ano ? state.ano - 1 : 0);
    const gameMonth = ((Math.max(1, state?.mes || 1) - 1) % 12) + 1;
    return getPoliticianDynamicAge(currentPolitician, gameYear, gameMonth);
  }, [currentPolitician, state?.ano, state?.mes]);

  const baseStats = useMemo(() => {
    if (!currentPolitician) return { articulation: 10, management: 10, charisma: 10, integrity: 10, strategy: 10, pragmatism: 10 };
    return getPoliticianSkills(currentPolitician, currentAge);
  }, [currentPolitician, currentAge]);

  const healthStatus = useMemo(() => {
    if (!currentPolitician) return { label: 'Estável', desc: 'Saúde preservada.', color: 'text-stone-300' };
    return getPoliticianQualitativeHealth(currentPolitician, state);
  }, [currentPolitician, state]);

  const handleTurnoverAction = (reason: TurnoverReason) => {
    try {
      sound.playClick();
      const result = replacePolitician(
        state,
        String(currentPolitician.characterId),
        reason
      );

      if (onUpdateState) {
        onUpdateState(result.newState);
      }

      sound.playStamp();
      setTurnoverFeedback({
        headline: result.notificationHeadline,
        log: result.eventLog,
        newPoliticianName: result.newPolitician.nome,
        reason
      });

      setCurrentPolitician({
        characterId: result.newPolitician.characterId || 200000,
        nome: result.newPolitician.nome,
        partido: result.newPolitician.partido || result.newPolitician.partidoId.toUpperCase(),
        estado: result.newPolitician.estado,
        cargo: 'Deputado Federal (Suplente Empossado)',
        foto: result.newPolitician.foto,
        traits: result.newPolitician.traits,
        idade: result.newPolitician.idade,
        competencia: result.newPolitician.competencia,
        lealdade: result.newPolitician.lealdade,
        titleId: TITLE_IDS.TITLE_DEPUTY
      });
    } catch (err: any) {
      console.error('[PoliticianDossierModal] Erro ao realizar turnover:', err);
    }
  };

  // Helper para calcular posicionamento seguro e impedir cortes na tela (Floating Popover Clamping)
  const renderFloatingTooltip = () => {
    if (!activeTooltip || isDragging) return null;

    const { targetRect } = activeTooltip;
    const tooltipWidth = activeTooltip.type === 'competence' ? 310 : 320;
    
    // Posicionamento horizontal centralizado no elemento alvo, clamped dentro dos limites da viewport
    let left = targetRect.left + (targetRect.width / 2) - (tooltipWidth / 2);
    if (left < 16) left = 16;
    if (left + tooltipWidth > window.innerWidth - 16) {
      left = window.innerWidth - tooltipWidth - 16;
    }

    // Posicionamento vertical com tolerância dinâmica para nunca vazar tela
    const spaceBelow = window.innerHeight - targetRect.bottom;
    const spaceAbove = targetRect.top;
    let top = targetRect.bottom + 8;
    
    // Se não couber embaixo e houver mais espaço em cima
    if (spaceBelow < 220 && spaceAbove > spaceBelow) {
      top = Math.max(16, targetRect.top - 230);
    }

    // Garantir limite inferior absoluto
    if (top + 220 > window.innerHeight) {
      top = Math.max(16, window.innerHeight - 240);
    }

    return (
      <div 
        className="fixed z-[9999] pointer-events-none animate-in fade-in zoom-in-95 duration-100 font-sans"
        style={{
          left: `${left}px`,
          top: `${top}px`,
          width: `${tooltipWidth}px`,
          maxWidth: 'calc(100vw - 32px)'
        }}
      >
        {activeTooltip.type === 'trait' && (() => {
          const trait = activeTooltip.trait;
          const traitObj = INITIAL_TRAITS[trait.id] || getTraitDefinition(trait.id) || trait;
          const cat = (traitObj.category || trait.category || '').toLowerCase();
          const isDark = cat === 'dark';
          const isProfession = cat === 'profession';
          const isBackground = cat === 'background';
          const isOrigin = cat === 'origin';
          const isBiographic = isBiographicTrait(trait.id) || isProfession || isOrigin || isBackground || trait.id.startsWith('ex_');
          const iconDisplay = trait.icone || (traitObj as any).icon || (isDark ? '⚠️' : '🌟');

          const modifiersSummary = traitObj.statModifiers ? Object.entries(traitObj.statModifiers).map(([stat, val]) => {
            const num = Number(val) || 0;
            const statNameMap: Record<string, string> = {
              articulation: 'Articulação',
              management: 'Gestão',
              charisma: 'Carisma',
              integrity: 'Integridade',
              strategy: 'Estratégia',
              pragmatism: 'Pragmatismo'
            };
            return `${num > 0 ? '+' : ''}${num} ${statNameMap[stat] || stat}`;
          }).join(', ') : '';

          return (
            <div className={`p-3 rounded-lg border-2 shadow-2xl text-xs max-h-[75vh] overflow-y-auto ${
              isDark ? 'bg-[#2b1010] text-red-100 border-red-600' : 'bg-[#f4ebd0] text-[#2c1d0c] border-[#4a3b32]'
            }`}>
              <div className={`font-serif font-bold text-sm border-b pb-1.5 mb-2 flex items-center justify-between ${
                isDark ? 'text-red-200 border-red-800' : 'text-[#1c1613] border-[#c5a059]'
              }`}>
                <span className="flex items-center gap-2 font-bold">
                  <span className="text-xl sm:text-2xl leading-none">{iconDisplay}</span>
                  {traitObj.name || trait.name}
                </span>
                <div className="flex items-center gap-1">
                  <span className={`text-[8px] uppercase font-mono px-1 py-0.5 rounded font-bold ${
                    isBiographic ? 'bg-amber-900/60 text-amber-200 border border-amber-600' : 'bg-blue-900/60 text-blue-200 border border-blue-600'
                  }`}>
                    {isBiographic ? 'Biográfico' : 'Mandato'}
                  </span>
                  <span className={`text-[9px] uppercase font-mono px-1.5 py-0.5 rounded border ${getCategoryBadgeColor(traitObj.category || trait.category)}`}>
                    {getCategoryLabel(traitObj.category || trait.category)}
                  </span>
                </div>
              </div>

              <p className={`text-[11px] mb-2 italic leading-relaxed ${isDark ? 'text-red-300/90' : 'text-[#5c4428]'}`}>
                {traitObj.description || trait.description}
              </p>

              {modifiersSummary && (
                <div className={`p-1.5 rounded mb-2 text-[10px] font-bold border ${
                  isDark ? 'bg-red-950/80 text-red-200 border-red-800' : 'bg-[#c5a059]/20 text-[#3d2512] border-[#c5a059]/40'
                }`}>
                  <span className="block uppercase text-[8px] text-[#705325] font-extrabold mb-0.5">Resumo das Competências:</span>
                  {modifiersSummary}
                </div>
              )}

              {traitObj.statModifiers && (
                <div className="space-y-1">
                  <div className={`text-[9px] font-bold uppercase tracking-wider ${isDark ? 'text-red-400' : 'text-[#705325]'}`}>
                    Modificadores Detalhados:
                  </div>
                  {Object.entries(traitObj.statModifiers).map(([stat, val]) => {
                    const numVal = Number(val) || 0;
                    const isPos = numVal > 0;
                    return (
                      <div 
                        key={stat}
                        className={`flex items-center justify-between px-2 py-0.5 rounded text-[10px] font-bold ${
                          isPos 
                            ? 'text-emerald-800 bg-emerald-100 border border-emerald-300/60' 
                            : 'text-red-800 bg-red-100 border border-red-300/60 font-extrabold'
                        }`}
                      >
                        <span>{formatModifierLabel(stat)}</span>
                        <span>{isPos ? `+${numVal}` : `${numVal}`}</span>
                      </div>
                    );
                  })}
                  {traitObj.extraEffects && Object.entries(traitObj.extraEffects).map(([k, v]) => (
                    <div key={k} className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                      isDark ? 'text-red-300 bg-red-950/80 border border-red-800' : 'text-[#705325] bg-[#c5a059]/20 border border-[#c5a059]/30'
                    }`}>
                      {formatExtraEffectText(k, Number(v))}
                    </div>
                  ))}
                </div>
              )}

              {/* Bússola Política & Personalidade (Exclusivo do Modo Debug - Invisível para o Jogador Normal) */}
              {state?.debugMode && (() => {
                const scores = getTraitPoliticalScores(traitObj, state);
                return (
                  <div className="p-2 rounded mt-2 text-[10px] font-mono border bg-slate-950/95 text-amber-300 border-indigo-700/70 space-y-1">
                    <div className="flex items-center justify-between text-[9px] font-bold text-indigo-300 uppercase tracking-wider border-b border-indigo-900/60 pb-0.5">
                      <span>⚙️ Bússola Política (Modo Debug)</span>
                      <span className="text-[8px] bg-indigo-950 px-1 rounded text-indigo-300 border border-indigo-700/60">Invisível no Jogo Base</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Vertical (Autoritário / Liberal):</span>
                      <strong className={scores.autoritarioLiberal > 0 ? 'text-indigo-400 font-bold' : scores.autoritarioLiberal < 0 ? 'text-cyan-400 font-bold' : 'text-slate-400'}>
                        {scores.autoritarioLiberal > 0 ? `+${scores.autoritarioLiberal} (Autoritário)` : scores.autoritarioLiberal < 0 ? `${scores.autoritarioLiberal} (Liberal)` : '0 (Neutro)'}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Horizontal (Esquerda / Direita):</span>
                      <strong className={scores.esquerdaDireita > 0 ? 'text-rose-400 font-bold' : scores.esquerdaDireita < 0 ? 'text-blue-400 font-bold' : 'text-slate-400'}>
                        {scores.esquerdaDireita > 0 ? `+${scores.esquerdaDireita} (Esquerda)` : scores.esquerdaDireita < 0 ? `${scores.esquerdaDireita} (Direita)` : '0 (Centro)'}
                      </strong>
                    </div>
                  </div>
                );
              })()}
            </div>
          );
        })()}

        {activeTooltip.type === 'opinion' && (
          <div className="bg-[#f4ebd0] text-[#2c1d0c] border-2 border-[#4a3b32] rounded-lg p-3 shadow-2xl text-xs max-h-[75vh] overflow-y-auto">
            <div className="font-serif font-bold text-xs text-[#1c1613] border-b border-[#c5a059] pb-1.5 mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 min-w-0">
                <HeartHandshake size={14} className="text-[#8b5a2b] shrink-0" />
                <span className="truncate">Afinidade com o Governo</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${opinion.categoryBadgeClass}`}>
                {opinion.formattedScore} | {opinion.categoryLabel}
              </span>
            </div>

            {/* Barra Visual de Afinidade (-100 a +100) */}
            <div className="space-y-1 mb-2.5">
              <div className="flex justify-between text-[8px] font-mono text-[#705325] font-bold px-0.5">
                <span>-100 Inimigo</span>
                <span>0 Neutro</span>
                <span>+100 Leal</span>
              </div>
              <div className="relative w-full h-2 bg-[#d4c5a9] rounded-full overflow-hidden border border-[#c5a059]/80 shadow-inner">
                <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-[#8c7353] z-10 -translate-x-1/2" />
                {opinion.score >= 0 ? (
                  <div 
                    className="absolute top-0 bottom-0 left-1/2 bg-gradient-to-r from-amber-500 to-emerald-600 rounded-r-full transition-all duration-300"
                    style={{ width: `${(opinion.score / 100) * 50}%` }}
                  />
                ) : (
                  <div 
                    className="absolute top-0 bottom-0 right-1/2 bg-gradient-to-l from-amber-500 to-rose-600 rounded-l-full transition-all duration-300"
                    style={{ width: `${(Math.abs(opinion.score) / 100) * 50}%` }}
                  />
                )}
              </div>
            </div>

            {/* Fatores Determinantes */}
            <div className="space-y-1.5 pt-1.5 border-t border-[#c5a059]/40">
              <span className="text-[9px] font-sans uppercase font-bold text-[#8c6b39] block">
                Fatores Determinantes Ativos:
              </span>
              {opinion.factors.length > 0 ? (
                <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5">
                  {opinion.factors.map(f => {
                    const isPos = f.value > 0;
                    return (
                      <div 
                        key={f.id}
                        className={`px-2 py-1 rounded text-[10px] border flex flex-col gap-0.5 ${
                          isPos 
                            ? 'bg-emerald-900/10 border-emerald-600/30 text-emerald-950' 
                            : 'bg-rose-900/10 border-rose-600/30 text-rose-950'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1 font-bold truncate">
                            <span className="font-mono">{isPos ? '[+]' : '[-]'}</span>
                            <span className="truncate">{f.label}</span>
                          </div>
                          <strong className={`font-mono font-bold shrink-0 ${isPos ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {isPos ? `+${f.value}` : f.value}
                          </strong>
                        </div>
                        <p className="text-[9px] text-[#5c4428] leading-tight italic">
                          {f.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-[10px] text-[#705325] italic bg-[#e8deca] p-1.5 rounded text-center border border-[#c5a059]/40">
                  Posicionamento institucional neutro e equilibrado (0)
                </div>
              )}
            </div>
          </div>
        )}

        {activeTooltip.type === 'competence' && (() => {
          const statIcons: Record<string, string> = {
            articulation: '🤝',
            management: '📋',
            charisma: '🌟',
            integrity: '⚖️',
            strategy: '🎯',
            pragmatism: '♟️'
          };
          const icon = statIcons[activeTooltip.stat] || '📊';
          const totalBuffs = activeTooltip.buffs.reduce((acc, b) => acc + b.val, 0);
          const totalDebuffs = activeTooltip.debuffs.reduce((acc, d) => acc + d.val, 0);

          return (
            <div className="bg-[#f4ebd0] text-[#2c1d0c] border-2 border-[#4a3b32] rounded-lg p-3 shadow-2xl text-xs space-y-2 font-sans">
              {/* Header */}
              <div className="font-serif font-bold text-xs text-[#1c1613] border-b border-[#c5a059] pb-1.5 flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5 text-xs">
                  <span>{icon}</span>
                  <span>{activeTooltip.statLabel}</span>
                </span>
                <span className={`font-mono text-xs px-2 py-0.5 rounded font-black ${
                  activeTooltip.finalVal > 10 ? 'bg-emerald-900/20 text-emerald-800 border border-emerald-600/40' :
                  activeTooltip.finalVal < 10 ? 'bg-red-900/20 text-red-800 border border-red-600/40' :
                  'bg-stone-800/10 text-stone-800 border border-stone-400'
                }`}>
                  {activeTooltip.finalVal} pts
                </span>
              </div>

              {/* Qualitative Status */}
              <p className="text-[10.5px] leading-relaxed text-[#5c4428] italic bg-[#ede3c9]/80 p-2 rounded border border-[#c5a059]/40">
                "{activeTooltip.stateDesc}"
              </p>

              {/* Base & Breakdown */}
              <div className="space-y-1.5 text-[11px]">
                <div className="space-y-1 text-[#705325] pb-1.5 border-b border-[#c5a059]/30">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Base Fixa Universal:</span>
                    <span className="font-mono font-bold">10 pts</span>
                  </div>
                  {activeTooltip.baseVal > 10 && (
                    <div className="flex items-center justify-between text-amber-900 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-600/30">
                      <span className="flex items-center gap-1 font-medium">
                        <span>🎂</span>
                        <span>Maturidade por Idade ({currentAge} anos):</span>
                      </span>
                      <strong className="font-mono font-bold text-amber-800 shrink-0">+{activeTooltip.baseVal - 10} {activeTooltip.baseVal - 10 === 1 ? 'pt' : 'pts'}</strong>
                    </div>
                  )}
                </div>

                {/* Buffs */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                    <span>✨</span>
                    <span>Buffs & Bônus de Traços ({activeTooltip.buffs.length})</span>
                  </div>
                  {activeTooltip.buffs.length > 0 ? (
                    <div className="space-y-1 pl-1">
                      {activeTooltip.buffs.map((b, idx) => (
                        <div key={`buff-${idx}`} className="flex items-center justify-between text-[10px] bg-emerald-950/10 px-2 py-0.5 rounded border border-emerald-700/30">
                          <span className="flex items-center gap-1 text-emerald-950 truncate max-w-[200px]">
                            <span>{b.icon}</span>
                            <span className="font-medium truncate">{b.name}</span>
                          </span>
                          <strong className="font-mono text-emerald-700 font-bold shrink-0">+{b.val}</strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[10px] text-[#8c7353] italic pl-2">Nenhum bônus positivo ativo</div>
                  )}
                </div>

                {/* Debuffs */}
                <div className="space-y-1 pt-0.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1">
                    <span>⚠️</span>
                    <span>Debuffs & Penalidades de Traços ({activeTooltip.debuffs.length})</span>
                  </div>
                  {activeTooltip.debuffs.length > 0 ? (
                    <div className="space-y-1 pl-1">
                      {activeTooltip.debuffs.map((d, idx) => (
                        <div key={`debuff-${idx}`} className="flex items-center justify-between text-[10px] bg-rose-950/10 px-2 py-0.5 rounded border border-rose-700/30">
                          <span className="flex items-center gap-1 text-rose-950 truncate max-w-[200px]">
                            <span>{d.icon}</span>
                            <span className="font-medium truncate">{d.name}</span>
                          </span>
                          <strong className="font-mono text-rose-700 font-bold shrink-0">{d.val}</strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[10px] text-[#8c7353] italic pl-2">Nenhuma penalidade negativa ativa</div>
                  )}
                </div>
              </div>

              {/* Final Formula Summary */}
              <div className="pt-1.5 border-t border-[#c5a059] flex items-center justify-between text-[10px] text-[#5c4428] font-mono">
                <span>Cálculo:</span>
                <span className="font-semibold">
                  10 {activeTooltip.baseVal > 10 ? `+ ${activeTooltip.baseVal - 10} (Idade)` : ''} {totalBuffs > 0 ? `+ ${totalBuffs} (Buffs)` : ''} {totalDebuffs < 0 ? `- ${Math.abs(totalDebuffs)} (Debuffs)` : ''} = <strong className="text-[#1c1613] font-black">{activeTooltip.finalVal} pts</strong>
                </span>
              </div>
            </div>
          );
        })()}

        {activeTooltip.type === 'title' && (
          <div className="bg-[#f4ebd0] text-[#2c1d0c] border-2 border-[#4a3b32] rounded-lg p-2.5 shadow-2xl text-xs max-w-sm">
            <div className="font-serif font-bold text-xs text-[#1c1613] border-b border-[#c5a059] pb-1 mb-1 flex items-center gap-1.5">
              <span>🏛️</span>
              <span>{activeTooltip.name}</span>
            </div>
            {activeTooltip.cargo && activeTooltip.cargo !== activeTooltip.name && (
              <div className="text-[11px] font-bold text-[#3d2512] mb-0.5">
                Cargo Atual: {activeTooltip.cargo}
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-[#5c4428]">
              {activeTooltip.description}
            </p>
            {activeTooltip.funcao && (
              <div className="text-[10px] text-[#705325] mt-1.5 pt-1 border-t border-[#c5a059]/40 leading-snug">
                <strong className="text-[#3d2512]">Atribuição Constitucional / Função: </strong>
                <span>{activeTooltip.funcao}</span>
              </div>
            )}
          </div>
        )}

        {activeTooltip.type === 'health' && (
          <div className="bg-[#f4ebd0] text-[#2c1d0c] border-2 border-[#4a3b32] rounded-lg p-2.5 shadow-2xl text-xs">
            <div className="font-serif font-bold text-xs text-[#1c1613] border-b border-[#c5a059] pb-1 mb-1 flex items-center gap-1.5">
              <span>❤️</span>
              <span>Condição de Saúde: {activeTooltip.label}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5c4428] italic">
              {activeTooltip.desc}
            </p>
          </div>
        )}

        {activeTooltip.type === 'age' && (
          <div className="bg-[#f4ebd0] text-[#2c1d0c] border-2 border-[#4a3b32] rounded-lg p-2.5 shadow-2xl text-xs">
            <div className="font-serif font-bold text-xs text-[#1c1613] border-b border-[#c5a059] pb-1 mb-1 flex items-center gap-1.5">
              <span>🎂</span>
              <span>Idade Biológica: {activeTooltip.age} anos</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5c4428] italic">
              Idade biológica contínua calculada dinamicamente pelo calendário eleitoral e histórico do personagem.
            </p>
          </div>
        )}

        {activeTooltip.type === 'caixa' && (
          <div className="bg-[#f4ebd0] text-[#2c1d0c] border-2 border-[#4a3b32] rounded-lg p-2.5 shadow-2xl text-xs">
            <div className="font-serif font-bold text-xs text-[#1c1613] border-b border-[#c5a059] pb-1 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>💰</span>
                <span>Caixa Pessoal / Poder Financeiro</span>
              </span>
              <span className="font-mono font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-300">
                R$ {activeTooltip.valor.toFixed(1)} Mi
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5c4428] italic">
              Patrimônio financeiro e volume de caixa pessoal acumulado por salários, emendas e esquemas de articulação. Define o poder de comando para presidir o partido, liderar a Mesa Diretora do Congresso e escolher prioritariamente as presidências das Comissões Permanentes mais cobiçadas (CCJC, CFT, etc.).
            </p>
          </div>
        )}
      </div>
    );
  };

  if (!isOpen || !currentPolitician) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200 font-serif overflow-hidden"
      onClick={onClose}
    >
      {/* Portal Flutuante de Tooltips Seguro (Imune a Cortes de Overflow) */}
      {renderFloatingTooltip()}

      {/* Character HUD Window Frame (Arrastável) */}
      <div 
        className="bg-[#1c1613] text-[#e8deca] border-4 border-[#c5a059] rounded-lg w-full max-w-2xl max-h-[88vh] flex flex-col shadow-[0_0_60px_rgba(197,160,89,0.35)] overflow-hidden relative transition-shadow duration-150"
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
          boxShadow: isDragging 
            ? '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 60px rgba(197, 160, 89, 0.5)' 
            : '0 0 60px rgba(197,160,89,0.35)',
          userSelect: isDragging ? 'none' : 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
        onScroll={() => setActiveTooltip(null)}
      >
        {/* Top Header - Barra Arrastável com Ícone de Grip */}
        <div 
          className="bg-[#120e0b] px-4 py-2.5 border-b-2 border-[#c5a059] flex items-center justify-between shadow-md relative cursor-grab active:cursor-grabbing select-none"
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          title="Clique e arraste para mover o dossiê pela tela"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-3.5 bg-[#c5a059] rounded-b border border-[#ffd700]" />

          <div className="flex items-center gap-2 flex-wrap">
            <GripHorizontal size={15} className="text-[#c5a059]/70 shrink-0" />
            <span className="text-xs font-sans uppercase tracking-widest text-[#c5a059] font-bold">
              Dossiê da Autoridade
            </span>
            {state.debugMode && (
              <>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#3d2512] text-[#ffd700] border border-[#c5a059]/60">
                  ID Entidade: #{currentPolitician.characterId}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#141d33] text-amber-300 border border-amber-500/40">
                  ID Cargo/Função: #{defaultTitleId}
                </span>
                <div className="flex items-center gap-1">
                  <DebugBadge id={currentPolitician.characterId} />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDebugEntityEditor(currentPolitician.characterId);
                    }}
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-500 hover:bg-yellow-400 text-slate-950 transition-colors cursor-pointer shadow-sm flex items-center gap-1"
                    title="Editar dados desta autoridade no Modo Debug"
                  >
                    <span>✏️ Editar</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded bg-[#1c1613] hover:bg-[#2c221b] text-[#c5a059] border border-[#c5a059]/60 transition-colors cursor-pointer"
            title="Fechar"
          >
            <X size={16} />
          </button>
        </div>

        {/* Turnover Feedback se ativo */}
        {turnoverFeedback && (
          <div className="bg-[#132a21] border-b border-[#2d5a47] p-2.5 text-xs font-sans text-[#a3e6d0] flex items-start gap-2">
            <CheckCircle2 size={15} className="text-[#34d399] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#6ee7b7] font-bold">{turnoverFeedback.headline}</strong>
              <p className="text-[#a3e6d0]/90 mt-0.5">{turnoverFeedback.log}</p>
            </div>
          </div>
        )}

        {/* Tab Navigation Switcher */}
        <div className="bg-[#120e0b] px-4 py-1.5 border-b border-[#c5a059]/60 flex items-center gap-2">
          <button
            onClick={() => { sound.playClick(); setActiveTab('perfil'); }}
            className={`px-3 py-1 text-xs font-sans font-bold rounded cursor-pointer transition-colors ${
              activeTab === 'perfil'
                ? 'bg-[#c5a059] text-[#1c1613]'
                : 'bg-[#1c1613] text-[#c5a059] hover:bg-[#2c221b]'
            }`}
          >
            Perfil & Competências
          </button>
          <button
            onClick={() => { sound.playClick(); setActiveTab('relacoes'); }}
            className={`px-3 py-1 text-xs font-sans font-bold rounded cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeTab === 'relacoes'
                ? 'bg-[#c5a059] text-[#1c1613]'
                : 'bg-[#1c1613] text-[#c5a059] hover:bg-[#2c221b]'
            }`}
          >
            <HeartHandshake size={13} />
            Relações & Lealdade
          </button>
        </div>

        {/* Parchment Interior Body */}
        <div 
          className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 text-[#2b2118]"
          style={{ backgroundColor: '#e8deca', backgroundImage: 'radial-gradient(circle at center, #f4ebd0 0%, #e8deca 100%)' }}
          onScroll={() => setActiveTooltip(null)}
        >
          {activeTab === 'relacoes' && (
            <div className="space-y-4 bg-[#fbf6ec] p-4 rounded-lg border-2 border-[#c5a059] shadow-inner text-xs">
              {/* Header card with loyalty status */}
              {(() => {
                const loyalty = currentPolitician.partyLoyalty ?? currentPolitician.lealdade ?? 75;
                const status = getLoyaltyStatus(loyalty);
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-[#c5a059]/40 pb-2">
                      <div>
                        <h3 className="font-serif font-bold text-sm text-[#1c1613]">Fidelidade Partidária & Disciplina</h3>
                        <p className="text-[11px] text-[#705325]">Nível de alinhamento com as diretrizes da bancada e do líder partidário.</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${status.color}`}>
                        {status.label}
                      </span>
                    </div>

                    {/* Loyalty progress bar */}
                    <div className="space-y-1 bg-[#e8deca] p-3 rounded-lg border border-[#c5a059]/60">
                      <div className="flex justify-between items-center text-xs font-bold text-[#3d2512]">
                        <span>Índice de Fidelidade Partidária</span>
                        <span className="font-mono text-sm">{loyalty}%</span>
                      </div>
                      <div className="w-full h-3 bg-[#d4c5a9] rounded-full overflow-hidden border border-[#c5a059] shadow-inner">
                        <div 
                          className={`h-full transition-all duration-500 ${
                            loyalty < 40 ? 'bg-rose-600' : loyalty < 70 ? 'bg-amber-500' : 'bg-emerald-600'
                          }`}
                          style={{ width: `${loyalty}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-[#5c4428] italic mt-1">
                        {status.description}
                      </p>
                    </div>

                    {/* Corporate Loyalty & Institutional Engavetamento / Protection Index */}
                    <div className="space-y-1 bg-[#e8deca] p-3 rounded-lg border border-[#c5a059]/60">
                      <div className="flex justify-between items-center text-xs font-bold text-[#3d2512]">
                        <span>Lealdade Corporativa / Regras Institucionais</span>
                        <span className="font-mono text-sm">{currentPolitician.corporateLoyalty ?? 70}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-[#d4c5a9] rounded-full overflow-hidden border border-[#c5a059] shadow-inner">
                        <div 
                          className="h-full bg-[#8c6d36] transition-all duration-500"
                          style={{ width: `${currentPolitician.corporateLoyalty ?? 70}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-[#5c4428] italic mt-1">
                        Equilíbrio entre submissão a regras institucionais e conivência com acordos de proteção política.
                      </p>
                    </div>

                    {/* Opinião e Antagonismo em relação ao Presidente */}
                    {(() => {
                      const opinionData = calculateInitialOpinionTowardsPresident(currentPolitician, state.presidente);
                      const normalizedPct = Math.round(((opinionData.opinion + 100) / 200) * 100);
                      let badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
                      let barColor = 'bg-amber-500';
                      if (opinionData.opinion >= 40) {
                        badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                        barColor = 'bg-emerald-600';
                      } else if (opinionData.opinion >= 10) {
                        badgeColor = 'bg-blue-100 text-blue-800 border-blue-300';
                        barColor = 'bg-blue-500';
                      } else if (opinionData.opinion >= -30) {
                        badgeColor = 'bg-rose-100 text-rose-800 border-rose-300';
                        barColor = 'bg-rose-500';
                      } else {
                        badgeColor = 'bg-purple-100 text-purple-800 border-purple-300';
                        barColor = 'bg-purple-600';
                      }

                      return (
                        <div className="space-y-2.5 bg-[#f5eddc] p-3.5 rounded-lg border border-[#c5a059]/80 shadow-sm">
                          <div className="flex items-center justify-between border-b border-[#c5a059]/40 pb-2">
                            <div>
                              <h4 className="font-serif font-bold text-xs text-[#3d2512] flex items-center gap-1.5">
                                <span>🏛️</span>
                                <span>Relação com o Presidente ({state.presidente?.nome || 'Planaltino'})</span>
                              </h4>
                              <p className="text-[10px] text-[#705325]">Postura política calculada via alinhamento e atrito de traits</p>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${badgeColor}`}>
                              {opinionData.stanceLabel} ({opinionData.opinion > 0 ? `+${opinionData.opinion}` : opinionData.opinion})
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[11px] font-bold text-[#3d2512]">
                              <span>Índice de Opinião (-100 a +100)</span>
                              <span className="font-mono text-xs">{opinionData.opinion > 0 ? `+${opinionData.opinion}` : opinionData.opinion}</span>
                            </div>
                            <div className="w-full h-2.5 bg-[#d4c5a9] rounded-full overflow-hidden border border-[#c5a059] shadow-inner relative">
                              <div 
                                className={`h-full transition-all duration-500 ${barColor}`}
                                style={{ width: `${normalizedPct}%` }}
                              />
                            </div>
                          </div>

                          <div className="space-y-1 pt-1">
                            <span className="text-[10px] font-bold text-[#5c4428] uppercase tracking-wider block">Fatores de Atrito & Alinhamento:</span>
                            <div className="bg-white/80 p-2 rounded border border-[#c5a059]/40 space-y-1 max-h-32 overflow-y-auto">
                              {opinionData.breakdown.map((item, idx) => (
                                <div key={idx} className="text-[11px] text-[#2b2118] flex items-center gap-1.5 font-mono">
                                  <span className={item.startsWith('+') ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                                    {item.startsWith('+') ? '▲' : '▼'}
                                  </span>
                                  <span>{item}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Botão para Simplificar / Mostrar Rede de Alianças e Rivais */}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => { sound.playClick(); setShowAffinitiesNetwork(!showAffinitiesNetwork); }}
                        className="w-full py-2 px-3 rounded-lg bg-[#3d2512] hover:bg-[#4a2e17] text-[#ffd700] text-xs font-serif font-bold border border-[#c5a059] flex items-center justify-center gap-2 shadow cursor-pointer transition-all"
                      >
                        <span>{showAffinitiesNetwork ? '🔼 Ocultar Rede de Alianças e Rivais (+50 / -50)' : '👥 Ver Rede de Alianças e Rivais (+50 / -50)'}</span>
                      </button>
                    </div>

                    {showAffinitiesNetwork && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 animate-in fade-in duration-200">
                        {/* Key Allies / Protegidos (+50) */}
                        <div className="bg-[#eaf3ed] p-3 rounded-lg border border-emerald-600/40 space-y-2">
                          <div className="font-bold text-emerald-900 flex items-center gap-1.5 border-b border-emerald-600/30 pb-1 text-xs">
                            <span>🛡️</span>
                            <span>Protegidos / Aliados Chave (+50)</span>
                          </div>
                          {currentPolitician.personalAffinities && Object.entries(currentPolitician.personalAffinities).filter(([_, sc]) => Number(sc) >= 50).length > 0 ? (
                            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                              {Object.entries(currentPolitician.personalAffinities)
                                .filter(([_, sc]) => Number(sc) >= 50)
                                .sort((a, b) => Number(b[1]) - Number(a[1]))
                                .map(([pid, sc]) => {
                                  const info = resolvePoliticianInfo(pid);
                                  return (
                                    <div key={pid} className="flex items-center justify-between bg-white/80 px-2 py-1.5 rounded border border-emerald-200 text-[11px]">
                                      <div className="flex items-center gap-1.5 truncate">
                                        <span className="font-bold text-emerald-950 truncate">{info.name}</span>
                                        <span className="text-[9px] px-1 rounded bg-emerald-100 text-emerald-800 font-mono shrink-0">{info.party}</span>
                                      </div>
                                      <span className="font-mono font-bold text-emerald-700 shrink-0">+{sc}</span>
                                    </div>
                                  );
                                })}
                            </div>
                          ) : (
                            <div className="text-[11px] text-emerald-800/80 italic p-2 text-center">
                              Nenhum protegido ou aliado de altíssima afinidade registrado.
                            </div>
                          )}
                        </div>

                        {/* Declared Rivals / Alvos Prioritários (-50) */}
                        <div className="bg-[#fbe8e6] p-3 rounded-lg border border-rose-600/40 space-y-2">
                          <div className="font-bold text-rose-900 flex items-center gap-1.5 border-b border-rose-600/30 pb-1 text-xs">
                            <span>🎯</span>
                            <span>Alvos Prioritários / Rivais (-50)</span>
                          </div>
                          {currentPolitician.personalAffinities && Object.entries(currentPolitician.personalAffinities).filter(([_, sc]) => Number(sc) <= -50).length > 0 ? (
                            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                              {Object.entries(currentPolitician.personalAffinities)
                                .filter(([_, sc]) => Number(sc) <= -50)
                                .sort((a, b) => Number(a[1]) - Number(b[1]))
                                .map(([pid, sc]) => {
                                  const info = resolvePoliticianInfo(pid);
                                  return (
                                    <div key={pid} className="flex items-center justify-between bg-white/80 px-2 py-1.5 rounded border border-rose-200 text-[11px]">
                                      <div className="flex items-center gap-1.5 truncate">
                                        <span className="font-bold text-rose-950 truncate">{info.name}</span>
                                        <span className="text-[9px] px-1 rounded bg-rose-100 text-rose-800 font-mono shrink-0">{info.party}</span>
                                      </div>
                                      <span className="font-mono font-bold text-rose-700 shrink-0">{sc}</span>
                                    </div>
                                  );
                                })}
                            </div>
                          ) : (
                            <div className="text-[11px] text-rose-800/80 italic p-2 text-center">
                              Nenhum alvo prioritário ou rival severo registrado.
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {activeTab === 'perfil' && (
            <>
          {/* Top Section: Left Portrait + Info + Traits & Metrics | Right Vertical 6 Competencies */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch bg-[#fbf6ec] p-3.5 rounded-lg border-2 border-[#c5a059] shadow-inner">
            
            {/* Left Column (col-span-7/8): Portrait, Info, Opinião no Topo + Traços Unificados na Base */}
            <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-between gap-2.5 min-w-0">
              
              {/* Top Row: Portrait + Identity Details & Opinion */}
              <div className="flex items-start gap-3">
                {/* Portrait */}
                <div className="relative shrink-0">
                  <div className="w-18 h-22 sm:w-22 sm:h-26 rounded border-2 border-[#c5a059] overflow-hidden bg-[#1c1613] shadow-md relative group">
                    <Avatar 
                      src={currentPolitician.foto} 
                      name={currentPolitician.nome} 
                      partyId={currentPolitician.partido}
                      identifier={currentPolitician.characterId}
                      className="w-full h-full object-cover"
                      dna={currentPolitician.dna}
                      fallbackIcon="🏛️"
                    />
                    <div className="absolute bottom-1 right-1 bg-black/80 text-[#ffd700] text-[10px] font-mono px-1 rounded border border-[#c5a059]">
                      {currentAge}a
                    </div>
                  </div>
                </div>

                {/* Identity Details, Metrics & Opinion Card */}
                <div className="flex-1 min-w-0 space-y-1 w-full">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          const partySigla = currentPolitician.partido?.toUpperCase() || '';
                          const partyFound = (state.partidos || []).find(p => p.sigla.toUpperCase() === partySigla || p.id.toLowerCase() === currentPolitician.partido?.toLowerCase());
                          if (partyFound) {
                            setSelectedPartyForDossier(partyFound);
                          }
                        }}
                        className="text-[10px] font-sans uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#3d2512] hover:bg-[#523319] text-[#ffd700] border border-[#c5a059] flex items-center gap-1 cursor-pointer transition-colors"
                        title="Clique para ver o Dossiê do Partido"
                      >
                        <span>🏢 {currentPolitician.partido || 'IND'}</span>
                        <span className="text-[9px] text-[#c5a059] underline font-normal">(Dossiê)</span>
                      </button>
                      {currentPolitician.estado && (
                        <span className="text-[10px] font-sans uppercase font-semibold text-[#705325]">
                          &bull; {currentPolitician.estado}
                        </span>
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-bold font-serif text-[#1c1613] tracking-wide mt-0.5 truncate">
                      {currentPolitician.nome} {currentPolitician.sobrenome || ''}
                    </h2>

                    {/* Cargo e Função Institucional Vinculados à Entidade */}
                    <div className="space-y-0.5 mt-1 pb-1.5 border-b border-[#c5a059]/30">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs text-[#3d2512]">
                          {currentPolitician.cargo || activeTitleDef.name}
                        </span>
                        {state.debugMode && (
                          <>
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-[#141d33] text-amber-300 border border-amber-500/40" title="ID do Cargo/Função Institucional (Modo Debug)">
                              Cargo #{defaultTitleId}
                            </span>
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-[#3d2512]/15 text-[#3d2512] border border-[#c5a059]/60" title="ID Próprio da Entidade Política (Modo Debug)">
                              Entidade #{currentPolitician.characterId}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="text-[11px] text-[#705325] leading-relaxed">
                        <span className="font-semibold text-[#5c4428]">Função: </span>
                        <span>{currentPolitician.funcao || activeTitleDef.description}</span>
                      </div>
                    </div>

                    {/* Linha Horizontal Integrada: Título Institucional, Saúde e Idade */}
                    <div className="flex items-center gap-2 text-xs font-sans text-[#3d2512] flex-wrap mt-1 pb-0.5">
                      {/* Título Institucional com Tooltip Flutuante */}
                      <div 
                        className="text-xs text-[#5c4428] font-sans flex items-center gap-1.5 cursor-help"
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveTooltip({
                            type: 'title',
                            name: activeTitleDef.name,
                            cargo: currentPolitician.cargo,
                            funcao: currentPolitician.funcao,
                            description: activeTitleDef.description,
                            targetRect: rect
                          });
                        }}
                        onMouseLeave={() => setActiveTooltip(null)}
                      >
                        <span className="font-semibold text-[#5c4428]">Título:</span>
                        <span className="font-bold text-[#3d2512] hover:underline underline-offset-2">
                          {activeTitleDef.name}
                        </span>
                      </div>

                      <span className="text-[#8c7353] select-none">•</span>

                      {/* Saúde Qualitativa com Tooltip Flutuante */}
                      <div 
                        className="flex items-center gap-1.5 cursor-help select-none"
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveTooltip({
                            type: 'health',
                            label: healthStatus.label,
                            desc: 'Condição física e vitalidade geral do personagem sob efeito da idade e rotina institucional.',
                            targetRect: rect
                          });
                        }}
                        onMouseLeave={() => setActiveTooltip(null)}
                      >
                        <span className={`text-sm leading-none shrink-0 ${healthStatus.iconColor}`}>
                          ❤️
                        </span>
                        <span>Saúde:</span>
                        <strong className={`font-serif ${healthStatus.colorClass}`}>{healthStatus.label}</strong>
                      </div>

                      <span className="text-[#8c7353] select-none">•</span>

                      {/* Idade Dinâmica com Tooltip Flutuante */}
                      <div 
                        className="flex items-center gap-1.5 cursor-help select-none"
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveTooltip({
                            type: 'age',
                            age: currentAge,
                            targetRect: rect
                          });
                        }}
                        onMouseLeave={() => setActiveTooltip(null)}
                      >
                        <span className="text-sm leading-none shrink-0">🎂</span>
                        <strong className="font-mono font-bold text-[#3d2512]">{currentAge} anos</strong>
                      </div>

                      <span className="text-[#8c7353] select-none">•</span>

                      {/* Caixa Pessoal / Poder Financeiro com Tooltip Flutuante */}
                      {(() => {
                        const caixaVal = getOrSeedPoliticianCaixaPessoal(currentPolitician, state);
                        return (
                          <div 
                            className="flex items-center gap-1.5 cursor-help select-none bg-amber-500/15 px-2 py-0.5 rounded border border-amber-600/40"
                            onMouseEnter={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setActiveTooltip({
                                type: 'caixa',
                                valor: caixaVal,
                                targetRect: rect
                              });
                            }}
                            onMouseLeave={() => setActiveTooltip(null)}
                          >
                            <span className="text-sm leading-none shrink-0">💰</span>
                            <span className="text-[11px] text-[#5c4428]">Caixa:</span>
                            <strong className="font-mono font-bold text-amber-800">
                              R$ {caixaVal.toFixed(1)} Mi
                            </strong>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Pílula Compacta de Opinião Pessoal sobre o Governo (Oculto para o próprio Presidente) */}
                  {!isPlayer && (
                    <div className="relative inline-block mt-0.5">
                      <div 
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border shadow-2xs text-[10px] sm:text-xs font-sans font-bold cursor-help transition-all hover:scale-105 select-none ${opinion.categoryBadgeClass}`}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveTooltip({
                            type: 'opinion',
                            targetRect: rect
                          });
                        }}
                        onMouseLeave={() => setActiveTooltip(null)}
                      >
                        <HeartHandshake size={13} className="shrink-0" />
                        <span>{opinion.formattedScore} | {opinion.statusEmoji} {opinion.categoryLabel.split('/')[0].trim()}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Row: Traços de Personalidade e Mandato Unificados em Linha Horizontal Contínua */}
              <div className="pt-2 border-t border-[#c5a059]/40">
                {(() => {
                  const seenIds = new Set<string>();
                  const uniqueActiveTraits = evaluation.activeTraits.filter(t => {
                    if (!t || !t.id) return false;
                    if (seenIds.has(t.id)) return false;
                    seenIds.add(t.id);
                    return true;
                  });

                  const renderTraitBadge = (trait: any, idx: number) => {
                    const traitObj = INITIAL_TRAITS[trait.id] || getTraitDefinition(trait.id) || trait;
                    const cat = (traitObj.category || trait.category || '').toLowerCase();
                    const isDark = cat === 'dark';
                    const isProfession = cat === 'profession';
                    const isBackground = cat === 'background';
                    const isOrigin = cat === 'origin';
                    const isBiographic = isBiographicTrait(trait.id) || isProfession || isOrigin || isBackground || trait.id.startsWith('ex_');

                    let iconContainerStyle = isBiographic
                      ? "w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center text-2xl sm:text-3xl shadow-sm cursor-help transition-all hover:scale-115 relative select-none bg-[#241a12] text-[#ffd700] border-[#d4af37] hover:border-[#ffd700]"
                      : "w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center text-2xl sm:text-3xl shadow-xs cursor-help transition-all hover:scale-115 relative select-none bg-[#1c1613]/90 text-stone-200 border-[#8c7353]/70 hover:border-[#c5a059]";

                    if (isDark) {
                      iconContainerStyle = "w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center text-2xl sm:text-3xl shadow-md cursor-help transition-all hover:scale-115 relative select-none bg-[#3b0a0a] text-red-200 border-red-600 hover:border-red-400";
                    } else if (isProfession) {
                      iconContainerStyle = "w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center text-2xl sm:text-3xl shadow-sm cursor-help transition-all hover:scale-115 relative select-none bg-[#0d2a1a] text-emerald-200 border-emerald-600/80 hover:border-emerald-400";
                    } else if (isBackground) {
                      iconContainerStyle = "w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center text-2xl sm:text-3xl shadow-sm cursor-help transition-all hover:scale-115 relative select-none bg-[#241535] text-purple-200 border-purple-600/80 hover:border-purple-400";
                    }

                    const iconDisplay = trait.icone || (traitObj as any).icon || (isDark ? '⚠️' : '🌟');

                    return (
                      <div 
                        key={`dossier-trait-${trait.id || 'trait'}-${idx}`}
                        className="relative shrink-0"
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveTooltip({
                            type: 'trait',
                            trait,
                            targetRect: rect
                          });
                        }}
                        onMouseLeave={() => setActiveTooltip(null)}
                      >
                        <div className={iconContainerStyle}>
                          <span className="text-2xl sm:text-3xl leading-none select-none">{iconDisplay}</span>
                          {isBiographic && (
                            <span className="absolute -top-1 -right-1 text-[7px] bg-[#1c1613] text-amber-300 border border-[#d4af37] rounded-full w-3.5 h-3.5 flex items-center justify-center leading-none">
                              🔒
                            </span>
                          )}
                          {isDark && (
                            <span className="absolute -top-1 -left-1 text-[7px] bg-red-950 text-red-300 border border-red-600 rounded-full w-3.5 h-3.5 flex items-center justify-center leading-none">
                              ⚠️
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  };

                  if (uniqueActiveTraits.length === 0) return null;

                  return (
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-sans text-[#705325] font-bold uppercase tracking-wider">
                          Traços de Personalidade & Mandato
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-950/40 text-amber-300 border border-amber-800/60 font-semibold">
                          {uniqueActiveTraits.length}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 relative">
                        {uniqueActiveTraits.map((trait, idx) => renderTraitBadge(trait, idx))}
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>

            {/* Right Column (col-span-5/4): Bloco Vertical Retangular de 6 Competências */}
            <div className="md:col-span-5 lg:col-span-4 flex flex-col justify-between bg-[#fbf6ec] sm:bg-[#f6ebd5]/60 p-2.5 rounded-lg border-2 border-[#c5a059] shadow-inner shrink-0">
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#705325] block mb-1.5 text-center border-b border-[#c5a059]/40 pb-1">
                6 Competências
              </span>

              <div className="grid grid-cols-2 gap-1.5 h-full content-between">
                {Object.entries(evaluation.aggregatedStatModifiers).map(([stat, val]) => {
                  const numVal = Number(val) || 0;
                  const baseVal = baseStats[stat as keyof CharacterStats] || 10;
                  const finalVal = Math.max(0, baseVal + numVal);
                  const statLabel = formatModifierLabel(stat);
                  const stateDesc = getCompetenceStateDescription(stat, finalVal);

                  const buffs: Array<{ name: string; val: number; icon: string; category?: string }> = [];
                  const debuffs: Array<{ name: string; val: number; icon: string; category?: string }> = [];

                  (evaluation.activeTraits || []).forEach(trait => {
                    const mod = trait.statModifiers?.[stat as keyof CharacterStats];
                    if (typeof mod === 'number' && mod !== 0) {
                      if (mod > 0) {
                        buffs.push({
                          name: trait.name,
                          val: mod,
                          icon: trait.icone || '✨',
                          category: trait.category
                        });
                      } else {
                        debuffs.push({
                          name: trait.name,
                          val: mod,
                          icon: trait.icone || '⚠️',
                          category: trait.category
                        });
                      }
                    }
                  });

                  return (
                    <div 
                      key={stat}
                      className="relative bg-[#e8deca] px-2 py-1 rounded border border-[#c5a059]/60 flex flex-col items-center justify-center text-center shadow-2xs transition-colors hover:bg-[#dfd1b8] cursor-help"
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setActiveTooltip({
                          type: 'competence',
                          stat,
                          finalVal,
                          baseVal,
                          buffs,
                          debuffs,
                          statLabel,
                          stateDesc,
                          targetRect: rect
                        });
                      }}
                      onMouseLeave={() => setActiveTooltip(null)}
                    >
                      <span className="text-[9px] font-sans text-[#705325] uppercase tracking-tighter truncate w-full font-bold">
                        {statLabel}
                      </span>
                      <strong className={`text-sm font-bold font-serif mt-0.5 leading-none ${
                        finalVal > 10 ? 'text-[#15803d]' : finalVal < 10 ? 'text-[#b91c1c]' : 'text-[#2b2118]'
                      }`}>
                        {finalVal}
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Biografia e Trajetória Política */}
          {currentPolitician.biografia && (
            <div className="bg-[#fbf6ec] p-3 rounded-lg border border-[#c5a059] shadow-2xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-[#1c1613] uppercase tracking-wider border-b border-[#c5a059]/40 pb-1">
                <span>📜</span>
                <span>Trajetória & Perfil Biográfico</span>
              </div>
              <p className="text-xs font-sans text-[#3d2512] leading-relaxed">
                {currentPolitician.biografia}
              </p>
            </div>
          )}

          {/* Painel Institucional para Governadores */}
          {isGovernor && (
            <div className="bg-[#fbf6ec] p-3.5 rounded-lg border border-[#c5a059] shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#c5a059]/40 pb-2">
                <h4 className="text-xs font-serif font-bold text-[#1c1613] uppercase tracking-wider flex items-center gap-1.5">
                  <span>🏛️</span>
                  <span>Pacto Federativo & Gestão Estadual ({currentPolitician.estado || 'UF'})</span>
                </h4>
                <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold">
                  Poder Executivo Estadual
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Articulação Federativa:</span>
                  <p className="text-[#2b2118] font-medium">
                    Diálogo constante com a bancada federal e consórcios regionais de governadores.
                  </p>
                </div>
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Demandas Regionais:</span>
                  <p className="text-[#2b2118] font-medium">
                    Investimentos estruturantes, renegociação de dívidas e repasses constitucionais.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Painel Institucional para Prefeitos */}
          {isMayor && (
            <div className="bg-[#fbf6ec] p-3.5 rounded-lg border border-[#c5a059] shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#c5a059]/40 pb-2">
                <h4 className="text-xs font-serif font-bold text-[#1c1613] uppercase tracking-wider flex items-center gap-1.5">
                  <span>🏙️</span>
                  <span>Administração Municipalista & Governança Local</span>
                </h4>
                <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold">
                  Poder Executivo Municipal
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Gestão Urbana & Serviços:</span>
                  <p className="text-[#2b2118] font-medium">
                    Execução direta de serviços públicos essenciais, postos de saúde e mobilidade municipal.
                  </p>
                </div>
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Pacto & Convênios:</span>
                  <p className="text-[#2b2118] font-medium">
                    Integração com consórcios intermunicipais e programas de repasse voluntário do PAC.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Painel Institucional para Ministros */}
          {isMinister && (
            <div className="bg-[#fbf6ec] p-3.5 rounded-lg border border-[#c5a059] shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#c5a059]/40 pb-2">
                <h4 className="text-xs font-serif font-bold text-[#1c1613] uppercase tracking-wider flex items-center gap-1.5">
                  <span>💼</span>
                  <span>Pasta Ministerial & Fidelidade Executiva</span>
                </h4>
                <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300 font-bold">
                  Gabinete Presidencial
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Execução Orçamentária:</span>
                  <p className="text-[#2b2118] font-medium">
                    Supervisão de projetos, programas ministeriais e alinhamento com a Casa Civil.
                  </p>
                </div>
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Relação com o Congresso:</span>
                  <p className="text-[#2b2118] font-medium">
                    Articulação com bancadas setoriais e liberação de emendas temáticas.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Painel Institucional de Observação (Separação de Poderes para Deputados/Senadores) */}
          {isDeputy && (
            <div className="bg-[#fbf6ec] p-3.5 rounded-lg border border-[#c5a059] shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#c5a059]/40 pb-2">
                <h4 className="text-xs font-serif font-bold text-[#1c1613] uppercase tracking-wider flex items-center gap-1.5">
                  <span>⚖️</span>
                  <span>Controle Institucional & Processos (Separação de Poderes)</span>
                </h4>
                <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold">
                  Competência Exclusiva do Legislativo / Judiciário
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Status no Conselho de Ética:</span>
                  <p className="text-[#2b2118] font-medium">
                    {currentPolitician.characterId % 2 === 0 ? 'Sem representação disciplinar formal em andamento.' : 'Em análise preliminar regimental (Corregedoria).'}
                  </p>
                </div>
                <div className="bg-white/70 p-2.5 rounded border border-[#c5a059]/40 space-y-1">
                  <span className="font-bold text-[#705325] text-[10px] uppercase tracking-wider block">Inquéritos STF / TSE:</span>
                  <p className="text-[#2b2118] font-medium">
                    {currentPolitician.characterId % 3 === 0 ? 'Investigação preliminar aberta no STF.' : 'Nenhuma investigação criminal ativa registrada.'}
                  </p>
                </div>
              </div>

              <p className="text-[10px] text-[#705325] italic leading-tight">
                Nota: O Executivo (Presidente) não possui prerrogativa constitucional de cassar ou afastar parlamentares diretamente. A perda de mandato depende de deliberação do Plenário da Câmara/Senado ou trânsito em julgado judicial.
              </p>

              {/* Ações de Pressão Política Indireta */}
              <div className="pt-1 border-t border-[#c5a059]/30 flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => {
                    sound.playClick();
                    alert(`[Articulação no Conselho de Ética]\n\nO Planalto mobilizou líderes partidários da base para influenciar a tramitação regimental de ${currentPolitician.nome}. A pressão institucional sobre as comissões foi aplicada.`);
                  }}
                  className="flex-1 p-2 rounded bg-[#faedcd] hover:bg-[#f6dfb3] text-[#705325] border border-[#c5a059] transition-all text-left flex flex-col gap-0.5 cursor-pointer"
                >
                  <span className="font-bold text-xs flex items-center gap-1">
                    <span>🤝</span>
                    Articular no Conselho de Ética
                  </span>
                  <span className="text-[10px] opacity-80 leading-tight">Mobilizar base parlamentar para acelerar ou blindar processos.</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    const pgr = state.pgr || { personalAffinities: {}, corporateLoyalty: 70, perfil: 'técnico' };
                    const evidence = 50 + (currentPolitician.characterId % 40);
                    const result = shouldPGRInvestigate(pgr, currentPolitician, evidence);
                    alert(`[Representação ao Procurador-Geral da República]\n\nAlvo: ${currentPolitician.nome}\nNível Probatório: ${evidence}/100\n\nResposta do PGR:\n${result.reason}`);
                  }}
                  className="flex-1 p-2 rounded bg-[#fbe8e6] hover:bg-[#f7d6d3] text-[#b91c1c] border border-[#b91c1c]/40 transition-all text-left flex flex-col gap-0.5 cursor-pointer"
                >
                  <span className="font-bold text-xs flex items-center gap-1">
                    <span>🏛️</span>
                    Pressionar PGR por Representação
                  </span>
                  <span className="text-[10px] opacity-80 leading-tight">Acionar o MPF para envio de denúncia formal ao STF.</span>
                </button>
              </div>
            </div>
          )}

          </>)}

        </div>

        {/* Bottom Footer - Limpo e sem textos poluídos */}
        <div className="p-2.5 bg-[#120e0b] border-t-2 border-[#c5a059] flex items-center justify-between text-xs font-sans text-[#e8deca]">
          <span className="text-[10px] text-[#c5a059]/80 italic">Arraste pela barra superior para reposicionar</span>
          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded bg-[#c5a059] hover:bg-[#b08d44] text-[#1c1613] font-bold transition-all cursor-pointer shadow text-xs"
          >
            Fechar
          </button>
        </div>

      </div>

      {/* Embedded Party Dossier Modal */}
      {selectedPartyForDossier && (
        <PartyDossierModal
          isOpen={Boolean(selectedPartyForDossier)}
          onClose={() => setSelectedPartyForDossier(null)}
          state={state}
          party={selectedPartyForDossier}
          onOpenPoliticianDossier={(pol) => {
            setSelectedPartyForDossier(null);
            setCurrentPolitician(pol);
          }}
        />
      )}
    </div>
  );
};
