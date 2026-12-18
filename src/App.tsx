/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Ideology, 
  GameState, 
  Deputy,
  Deputado, 
  Minister, 
  LawProject, 
  SocialClass, 
  SpecialGroup, 
  BargainAgreement, 
  AVAILABLE_PROMISES,
  PoliticianDNA,
  RegionId
} from './types';
import { createInitialGameState, PRESET_SCENARIOS } from './data/scenarios';
import { CANDIDATE_MINISTERS_POOL } from './data/ministers';
import { 
  advanceMonthSimulation, 
  sancionarLei, 
  vetarTotalmenteLei, 
  vetarParcialmenteLei, 
  applyLawEffects,
  checkImpeachmentAutoRecovery,
  executeMinisterProject
} from './utils/simulation';
import { applyGameEventDecision } from './utils/eventEngine';
import { IDEOLOGY_PROFILES, PROFESSION_PROFILES } from './data/politicalProfiles';
import { applyGovernmentActionOnSegment } from './utils/economySimulation';
import { generatePolitician } from './utils/politicianGenerator';
import { pautarLeiNoPlenario } from './utils/legislative';
import { consumePresidentialAction } from './utils/actionLogic';
import { sound } from './utils/audio';
import { saveGame, saveBaseGameParameters } from './utils/storage';
import { Header } from './components/Header';
import { GabineteTab } from './components/GabineteTab';
import { CongressoTab } from './components/CongressoTab';
import { EconomiaTab } from './components/EconomiaTab';
import { SocialTab } from './components/SocialTab';
import { MinisteriosTab } from './components/MinisteriosTab';
import { OpiniaoTab } from './components/OpiniaoTab';
import { FederacaoTab } from './components/FederacaoTab';
import { STFTab } from './components/STFTab';
import { PGRTab } from './components/PGRTab';
import { GeopoliticaTab } from './components/GeopoliticaTab';
import { MacrorregiaoTab } from './components/MacrorregiaoTab';
import { GovernadorPalacioTab } from './components/GovernadorPalacioTab';
import { AssembleiaLegislativaTab } from './components/AssembleiaLegislativaTab';
import { GovernadorPrefeitosTab } from './components/GovernadorPrefeitosTab';
import { GovernadorPlanaltoTab } from './components/GovernadorPlanaltoTab';
import { GovernadorSecretariasTab } from './components/GovernadorSecretariasTab';
import { GovernadorFazendaTab } from './components/GovernadorFazendaTab';
import { PrefeituraTab } from './components/PrefeituraTab';
import { CamaraMunicipalTab } from './components/CamaraMunicipalTab';
import { PrefeituraSecretariasTab } from './components/PrefeituraSecretariasTab';
import { PrefeituraFinancasTab } from './components/PrefeituraFinancasTab';
import { DossieEntidadeJogavelScreen } from './components/DossieEntidadeJogavelScreen';
import { ensureMacrorregiaoState } from './utils/macrorregiaoLogic';
import { ensureGovernadorState } from './utils/governorLogic';
import { BRAZIL_GOVERNORS } from './data/governors';
import { TITLE_IDS } from './types/office';
import { getMayorStaticDna, getMayorCanonicalId } from './utils/portraitGenerator';
import { resolveEntityForOffice, syncEntityToOffice, bindEntityToOffice } from './utils/entityResolver';
import { ImpeachmentBanner } from './components/ImpeachmentBanner';
import { CampanhaTab } from './components/CampanhaTab';
import { VotingModal } from './components/VotingModal';
import { BargainModal } from './components/BargainModal';
import { SancaoVetoModal } from './components/SancaoVetoModal';
import { VetoDeliberationModal } from './components/VetoDeliberationModal';
import { D20RollModal } from './components/D20RollModal';
import { AnnualBudgetModal } from './components/AnnualBudgetModal';
import { judicializeLawInSTF, checkAndTriggerPartyJudicialization } from './utils/stfLogic';
import { deliberarVetoPresidencialNoCongresso } from './utils/simulation';
import { GameOverModal } from './components/GameOverModal';
import { ReelectionModal } from './components/ReelectionModal';
import { MainMenu } from './components/MainMenu';
import { MinisterialManagementModal } from './components/MinisterialManagementModal';
import { MonthlyNewspaperModal } from './components/MonthlyNewspaperModal';
import { SettingsModal } from './components/SettingsModal';
import { TutorialModal } from './components/TutorialModal';
import { DelacaoPremiadaModal } from './components/DelacaoPremiadaModal';
import { ConversaPGRDelacaoModal } from './components/ConversaPGRDelacaoModal';
import { RecusaPGRModal } from './components/RecusaPGRModal';
import { InterferenciaPGRModal } from './components/InterferenciaPGRModal';
import { ExecutiveEventModal } from './components/ExecutiveEventModal';
import { iniciarConversaComPGR, executarOpcaoConversaPGR } from './utils/desvioCorrupcaoLogic';
import { DebugEntityEditorModal } from './components/DebugEntityEditorModal';
import { DebugTraitEditorModal } from './components/DebugTraitEditorModal';
import { normalizeTraitId } from './utils/traitEvaluator';
import { DebugPhotoLibraryModal } from './components/DebugPhotoLibraryModal';
import { DebugEventLauncherModal } from './components/DebugEventLauncherModal';
import { DebugLawEditorModal } from './components/DebugLawEditorModal';
import { UnifiedDebugHubModal } from './components/UnifiedDebugHubModal';
import { DebugPartyFlagEditorModal } from './components/DebugPartyFlagEditorModal';
import { DebugSymbolLibraryModal } from './components/DebugSymbolLibraryModal';
import { 
  updateEntityInGameState, 
  createEntityInGameState, 
  EditableEntityFields, 
  EntityDebugCategory 
} from './utils/entityDebugger';
import { Trait } from './types/character';
import { MapaBrasilPopularidade } from './components/MapaBrasilPopularidade';
import { motion, AnimatePresence } from 'motion/react';

import { 
  Building2, 
  Landmark, 
  DollarSign, 
  Briefcase, 
  Users, 
  MapPin, 
  Scale,
  Sparkles,
  Handshake,
  Heart,
  ShieldAlert,
  Newspaper,
  Globe,
  ChevronLeft,
  ChevronRight,
  X,
  Coins,
  TrendingUp,
  Vote
} from 'lucide-react';

const TAB_THEMES: Record<string, 'stf' | 'congresso' | 'economia' | 'social' | 'gabinete'> = {
  gabinete: 'gabinete',
  congresso: 'congresso',
  economia: 'economia',
  social: 'social', // PAC
  federacao: 'social', // Regiões maps to PAC / Blueprint theme
  ministerios: 'gabinete',
  opiniao: 'gabinete',
  stf: 'stf',
  pgr: 'stf',
  geopolitica: 'gabinete',
  macrorregiao: 'congresso',
  dossie: 'gabinete',
  secretarias: 'gabinete',
};

const THEMES = {
  stf: {
    bgClass: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#24150b] via-[#120904] to-[#060302]",
    themeClass: "theme-stf",
    glow: (
      <>
        <div className="absolute top-0 left-[-10%] w-[50%] h-[80%] bg-amber-600/10 blur-[130px] rounded-full pointer-events-none z-0" />
        <div className="absolute top-0 right-[-10%] w-[50%] h-[80%] bg-[#d4af37]/10 blur-[130px] rounded-full pointer-events-none z-0" />
      </>
    ),
    watermark: (
      <svg viewBox="0 0 800 600" fill="none" stroke="currentColor" strokeWidth="1.5" className="absolute right-10 bottom-10 w-[450px] h-[330px] text-[#d4af37] opacity-[0.045] pointer-events-none select-none z-0 transition-opacity duration-300">
        <path d="M100,200 L700,200 M120,200 L120,450 M180,200 L180,450 M240,200 L240,450 M300,200 L300,450 M360,200 L360,450 M420,200 L420,450 M480,200 L480,450 M540,200 L540,450 M600,200 L600,450 M660,200 L660,450" />
        <path d="M80,180 L720,180 L700,200 L100,200 Z" />
        <path d="M80,450 L720,450 L740,480 L60,480 Z" />
        <path d="M400,100 C390,100 380,110 380,120 C380,130 390,140 400,140 C410,140 420,130 420,120 C420,110 410,100 400,100 Z M385,140 L415,140 L430,220 L370,220 Z M350,170 L450,170 M350,165 L350,175 M450,165 L450,175" />
      </svg>
    )
  },
  congresso: {
    bgClass: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#28170c] via-[#140b05] to-[#060302]",
    themeClass: "theme-congresso",
    glow: (
      <>
        <div className="absolute top-0 left-[-10%] w-[50%] h-[80%] bg-amber-600/10 blur-[130px] rounded-full pointer-events-none z-0" />
        <div className="absolute top-0 right-[-10%] w-[50%] h-[80%] bg-[#d4af37]/10 blur-[130px] rounded-full pointer-events-none z-0" />
      </>
    ),
    watermark: (
      <svg viewBox="0 0 800 600" fill="none" stroke="currentColor" strokeWidth="1.5" className="absolute right-10 bottom-10 w-[450px] h-[330px] text-[#d4af37] opacity-[0.035] pointer-events-none select-none z-0 transition-opacity duration-300">
        <rect x="360" y="150" width="35" height="300" rx="2" />
        <rect x="405" y="150" width="35" height="280" rx="2" />
        <rect x="395" y="220" width="10" height="40" />
        <path d="M150,420 L650,420 L680,450 L120,450 Z" />
        <path d="M220,420 C220,360 300,360 300,420 Z" />
        <path d="M500,390 C500,430 580,430 580,390 Z M500,390 L580,390" />
      </svg>
    )
  },
  economia: {
    bgClass: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#25160c] via-[#140b05] to-[#060302]",
    themeClass: "theme-economia",
    glow: (
      <>
        <div className="absolute top-0 left-[-10%] w-[50%] h-[80%] bg-amber-700/10 blur-[130px] rounded-full pointer-events-none z-0" />
        <div className="absolute top-0 right-[-10%] w-[50%] h-[80%] bg-[#d4af37]/10 blur-[130px] rounded-full pointer-events-none z-0" />
      </>
    ),
    watermark: (
      <svg viewBox="0 0 800 600" fill="none" stroke="currentColor" strokeWidth="1" className="absolute inset-0 w-full h-full text-[#d4af37] opacity-[0.025] pointer-events-none select-none z-0 transition-opacity duration-300">
        <path d="M0,50 Q200,150 400,50 T800,50 M0,150 Q200,250 400,150 T800,150 M0,250 Q200,350 400,250 T800,250 M0,350 Q200,450 400,350 T800,350 M0,450 Q200,550 400,450 T800,450" />
        <path d="M50,0 Q150,200 50,400 T50,800 M150,0 Q250,200 150,400 T150,800 M250,0 Q350,200 250,400 T250,800 M350,0 Q450,200 350,400 T350,800 M450,0 Q550,200 450,400 T450,800" strokeDasharray="3,3" />
        <path d="M100,500 L100,400 M100,420 L150,380 M150,450 L150,320 M200,350 L200,280 M200,300 L250,240 M250,260 L250,180 M300,220 L300,120 M350,180 L350,100 M400,150 L400,220" strokeWidth="2" />
        <rect x="85" y="420" width="30" height="50" fill="currentColor" opacity="0.15" />
        <rect x="135" y="340" width="30" height="70" fill="currentColor" opacity="0.15" />
        <rect x="185" y="300" width="30" height="40" fill="currentColor" opacity="0.15" />
        <rect x="235" y="200" width="30" height="80" fill="currentColor" opacity="0.15" />
        <rect x="285" y="140" width="30" height="70" fill="currentColor" opacity="0.15" />
      </svg>
    )
  },
  social: {
    bgClass: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2a170d] via-[#160c06] to-[#070402]",
    themeClass: "theme-social",
    glow: (
      <>
        <div className="absolute top-0 left-[-10%] w-[50%] h-[80%] bg-amber-700/10 blur-[130px] rounded-full pointer-events-none z-0" />
        <div className="absolute top-0 right-[-10%] w-[50%] h-[80%] bg-[#d4af37]/10 blur-[130px] rounded-full pointer-events-none z-0" />
      </>
    ),
    watermark: (
      <svg viewBox="0 0 800 600" fill="none" stroke="currentColor" strokeWidth="1" className="absolute inset-0 w-full h-full text-[#d4af37] opacity-[0.035] pointer-events-none select-none z-0 transition-opacity duration-300">
        <g strokeWidth="0.5">
          <line x1="0" y1="50" x2="800" y2="50" />
          <line x1="0" y1="100" x2="800" y2="100" />
          <line x1="0" y1="150" x2="800" y2="150" />
          <line x1="0" y1="200" x2="800" y2="200" />
          <line x1="0" y1="250" x2="800" y2="250" />
          <line x1="0" y1="300" x2="800" y2="300" />
          <line x1="0" y1="350" x2="800" y2="350" />
          <line x1="0" y1="400" x2="800" y2="400" />
          <line x1="0" y1="450" x2="800" y2="450" />
          <line x1="0" y1="500" x2="800" y2="500" />
          <line x1="550" y1="0" x2="550" y2="600" />
          <line x1="50" y1="0" x2="50" y2="600" />
          <line x1="100" y1="0" x2="100" y2="600" />
          <line x1="150" y1="0" x2="150" y2="600" />
          <line x1="200" y1="0" x2="200" y2="600" />
          <line x1="250" y1="0" x2="250" y2="600" />
          <line x1="300" y1="0" x2="300" y2="600" />
          <line x1="350" y1="0" x2="350" y2="600" />
          <line x1="400" y1="0" x2="400" y2="600" />
          <line x1="450" y1="0" x2="450" y2="600" />
          <line x1="500" y1="0" x2="500" y2="600" />
          <line x1="550" y1="0" x2="550" y2="600" />
          <line x1="600" y1="0" x2="600" y2="600" />
          <line x1="650" y1="0" x2="650" y2="600" />
          <line x1="700" y1="0" x2="700" y2="600" />
          <line x1="750" y1="0" x2="750" y2="600" />
        </g>
        <path d="M600,500 L600,150 L750,100 M600,180 L750,180 M600,150 L500,150 L600,180" strokeWidth="2" />
        <path d="M590,500 L610,500" strokeWidth="3" />
        <circle cx="200" cy="450" r="40" strokeWidth="1.5" strokeDasharray="5,5" />
        <circle cx="200" cy="450" r="15" strokeWidth="1.2" />
        <path d="M150,490 L250,490 M160,500 L240,500" strokeWidth="2" />
      </svg>
    )
  },
  gabinete: {
    bgClass: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#24140a] via-[#140b05] to-[#070402]",
    themeClass: "theme-gabinete",
    glow: (
      <>
        <div className="absolute top-0 left-[-10%] w-[50%] h-[80%] bg-amber-700/10 blur-[130px] rounded-full pointer-events-none z-0" />
        <div className="absolute top-0 right-[-10%] w-[50%] h-[80%] bg-[#d4af37]/10 blur-[130px] rounded-full pointer-events-none z-0" />
      </>
    ),
    watermark: (
      <svg viewBox="0 0 800 600" fill="none" stroke="currentColor" strokeWidth="1.2" className="absolute right-10 bottom-10 w-[450px] h-[330px] text-[#d4af37] opacity-[0.035] pointer-events-none select-none z-0 transition-opacity duration-300">
        <circle cx="400" cy="300" r="220" strokeDasharray="5,10" />
        <circle cx="400" cy="300" r="160" strokeDasharray="2,4" />
        <circle cx="400" cy="300" r="70" />
        <path d="M150,300 L650,300 M400,50 L400,550" strokeDasharray="4,4" />
        <path d="M350,120 C380,110 420,130 450,150 C480,170 520,180 540,210 C560,240 550,280 520,310 C490,340 450,380 430,420 C410,460 390,480 370,490 C350,500 340,480 330,450 C320,420 300,390 280,380 C260,370 240,350 250,320 C260,290 280,270 270,240 C260,210 270,180 290,160 C310,140 330,130 350,120 Z" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    )
  }
};

export default function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isMinisterialManagementOpen, setIsMinisterialManagementOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('gabinete');
  const [targetEconomySegmentId, setTargetEconomySegmentId] = useState<string | undefined>(undefined);
  const [navTargetUf, setNavTargetUf] = useState<string | undefined>(undefined);
  const [navTargetMuniId, setNavTargetMuniId] = useState<string | undefined>(undefined);
  const [navTargetMuniNome, setNavTargetMuniNome] = useState<string | undefined>(undefined);
  const [navTargetKey, setNavTargetKey] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeVotingLaw, setActiveVotingLaw] = useState<LawProject | null>(null);
  const [activeSancaoLaw, setActiveSancaoLaw] = useState<LawProject | null>(null);
  const [activeVetoLaw, setActiveVetoLaw] = useState<LawProject | null>(null);
  const [activeBargainPartyId, setActiveBargainPartyId] = useState<string | null>(null);
  const [bargainPreselectedLawId, setBargainPreselectedLawId] = useState<string | undefined>(undefined);
  const [d20ModalData, setD20ModalData] = useState<{ d20Result: number; lawTitle: string } | null>(null);
  const [isAnnualBudgetModalOpen, setIsAnnualBudgetModalOpen] = useState<boolean>(false);
  const [isMonthlyNewspaperOpen, setIsMonthlyNewspaperOpen] = useState<boolean>(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [nominationBlock, setNominationBlock] = useState<'stf' | 'pgr' | null>(null);
  const [autoOpenSTF, setAutoOpenSTF] = useState(false);
  const [autoOpenPGR, setAutoOpenPGR] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [debugEditorEntityId, setDebugEditorEntityId] = useState<string | number | null>(null);
  const [isDebugTraitEditorOpen, setIsDebugTraitEditorOpen] = useState<boolean>(false);
  const [debugTraitId, setDebugTraitId] = useState<string | null>(null);
  const [isDebugPhotoLibraryOpen, setIsDebugPhotoLibraryOpen] = useState<boolean>(false);
  const [debugPhotoSelectCallback, setDebugPhotoSelectCallback] = useState<((url: string) => void) | null>(null);
  const [isDebugEventLauncherOpen, setIsDebugEventLauncherOpen] = useState<boolean>(false);
  const [isDebugLawEditorOpen, setIsDebugLawEditorOpen] = useState<boolean>(false);
  const [isDebugPartyFlagEditorOpen, setIsDebugPartyFlagEditorOpen] = useState<boolean>(false);
  const [isDebugSymbolLibraryOpen, setIsDebugSymbolLibraryOpen] = useState<boolean>(false);
  const [debugSymbolSelectCallback, setDebugSymbolSelectCallback] = useState<((symbol: string) => void) | null>(null);
  const [isUnifiedDebugHubOpen, setIsUnifiedDebugHubOpen] = useState<boolean>(false);

  // Sincronização e proteção de abas ativas com base na esfera do cargo do jogador
  useEffect(() => {
    if (!gameState) return;
    if (gameState.cargoJogavel === 'PREFEITO' || gameState.cargoJogavel === 'GOVERNADOR') {
      const validLocalTabs = ['dossie', 'secretarias'];
      if (!validLocalTabs.includes(activeTab)) {
        setActiveTab('dossie');
      }
    } else {
      const validPresTabs = ['gabinete', 'congresso', 'economia', 'social', 'loa', 'federacao', 'ministerios', 'opiniao', 'stf', 'pgr', 'geopolitica', 'campanha'];
      if (!validPresTabs.includes(activeTab)) {
        setActiveTab('gabinete');
      }
    }
  }, [gameState?.cargoJogavel]);

  // Debug Event Hook: Listen for clicks on entities, traits, and photo library when debug is active
  useEffect(() => {
    const handleOpenDebugEditor = (e: Event) => {
      const customEvent = e as CustomEvent<{ id: string | number; rawEntity?: any; category?: string }>;
      if (customEvent.detail?.id !== undefined && customEvent.detail?.id !== null) {
        setDebugEditorEntityId(customEvent.detail.id);
      } else {
        setDebugEditorEntityId('new');
      }
    };

    const handleOpenDebugTrait = (e: Event) => {
      const customEvent = e as CustomEvent<{ traitId?: string }>;
      setDebugTraitId(customEvent.detail?.traitId || null);
      setIsDebugTraitEditorOpen(true);
    };

    const handleOpenDebugPhoto = (e: Event) => {
      const customEvent = e as CustomEvent<{ onSelect?: (url: string) => void }>;
      setDebugPhotoSelectCallback(() => customEvent.detail?.onSelect || null);
      setIsDebugPhotoLibraryOpen(true);
    };

    const handleOpenDebugSymbol = (e: Event) => {
      const customEvent = e as CustomEvent<{ onSelect?: (symbol: string) => void }>;
      setDebugSymbolSelectCallback(() => customEvent.detail?.onSelect || null);
      setIsDebugSymbolLibraryOpen(true);
    };

    const handleOpenDebugPartyFlag = () => {
      setIsDebugPartyFlagEditorOpen(true);
    };

    window.addEventListener('open-debug-entity-editor', handleOpenDebugEditor);
    window.addEventListener('open-debug-trait-editor', handleOpenDebugTrait);
    window.addEventListener('open-debug-photo-library', handleOpenDebugPhoto);
    window.addEventListener('open-debug-symbol-library', handleOpenDebugSymbol);
    window.addEventListener('open-debug-party-flag-editor', handleOpenDebugPartyFlag);
    return () => {
      window.removeEventListener('open-debug-entity-editor', handleOpenDebugEditor);
      window.removeEventListener('open-debug-trait-editor', handleOpenDebugTrait);
      window.removeEventListener('open-debug-photo-library', handleOpenDebugPhoto);
      window.removeEventListener('open-debug-symbol-library', handleOpenDebugSymbol);
      window.removeEventListener('open-debug-party-flag-editor', handleOpenDebugPartyFlag);
    };
  }, []);

  const handleSaveDebugEntity = (category: EntityDebugCategory, entityId: string | number, updatedFields: EditableEntityFields) => {
    if (typeof window !== 'undefined') {
      fetch('/api/save-entity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: entityId, category, ...updatedFields })
      }).catch(() => {});
    }

    setGameState(prev => {
      if (!prev) return null;
      const next = updateEntityInGameState(prev, category, entityId, updatedFields);
      saveGame(next);
      saveBaseGameParameters(next);
      return next;
    });
  };

  const handleCreateDebugEntity = (newEntity: EditableEntityFields, targetRole: { type: any; detail?: string }) => {
    if (typeof window !== 'undefined') {
      fetch('/api/save-entity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newEntity, category: targetRole.type })
      }).catch(() => {});
    }

    setGameState(prev => {
      if (!prev) return null;
      const next = createEntityInGameState(prev, newEntity, targetRole);
      saveGame(next);
      saveBaseGameParameters(next);
      return next;
    });
  };

  const handleSaveDebugTrait = (trait: Trait) => {
    // Persiste imediatamente no arquivo físico src/data/customTraits.json
    if (typeof window !== 'undefined') {
      fetch('/api/save-trait', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trait)
      }).catch(() => {});
    }

    setGameState(prev => {
      if (!prev) return null;
      const next: GameState = {
        ...prev,
        customTraits: {
          ...(prev.customTraits || {}),
          [trait.id]: trait
        }
      };
      saveGame(next);
      saveBaseGameParameters(next);
      return next;
    });
  };

  const handleDeleteDebugTrait = (traitId: string) => {
    // Remove imediatamente do arquivo físico src/data/customTraits.json
    if (typeof window !== 'undefined') {
      fetch('/api/delete-trait', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: traitId })
      }).catch(() => {});
    }

    setGameState(prev => {
      if (!prev) return prev;
      const strId = String(traitId).trim();
      const normId = normalizeTraitId(strId);

      const nextCustom = { ...(prev.customTraits || {}) };
      delete nextCustom[strId];
      delete nextCustom[normId];

      const deletedList = Array.from(new Set([...(prev.deletedTraitIds || []), strId, normId]));

      const cleanTraits = (traitsArr?: string[]) => {
        if (!traitsArr || !Array.isArray(traitsArr)) return traitsArr;
        return traitsArr.filter(t => t !== strId && normalizeTraitId(t) !== normId);
      };

      // Clean prefeitos Record<string, Prefeito> safely
      let cleanPrefeitos = prev.prefeitos;
      if (prev.prefeitos && typeof prev.prefeitos === 'object') {
        const nextPrefeitos: Record<string, any> = {};
        for (const [key, p] of Object.entries(prev.prefeitos)) {
          if (p && typeof p === 'object') {
            nextPrefeitos[key] = {
              ...p,
              traits: cleanTraits((p as any).traits)
            };
          }
        }
        cleanPrefeitos = nextPrefeitos;
      }

      // Clean STF justices safely
      let cleanStf = prev.stf;
      if (prev.stf && typeof prev.stf === 'object') {
        cleanStf = {
          ...prev.stf,
          ministros: Array.isArray(prev.stf.ministros)
            ? prev.stf.ministros.map(m => ({ ...m, traits: cleanTraits(m.traits) }))
            : prev.stf.ministros
        };
      }

      const next: GameState = {
        ...prev,
        customTraits: nextCustom,
        deletedTraitIds: deletedList,
        presidente: prev.presidente ? { ...prev.presidente, traits: cleanTraits(prev.presidente.traits) } : prev.presidente,
        ministros: prev.ministros ? prev.ministros.map(m => ({ ...m, traits: cleanTraits(m.traits) })) : prev.ministros,
        governadores: prev.governadores ? prev.governadores.map(g => ({ ...g, traits: cleanTraits(g.traits) })) : prev.governadores,
        prefeitos: cleanPrefeitos,
        bancoSuplentes: prev.bancoSuplentes ? prev.bancoSuplentes.map(s => ({ ...s, traits: cleanTraits(s.traits) })) : prev.bancoSuplentes,
        bancoJuristas: prev.bancoJuristas ? prev.bancoJuristas.map(j => ({ ...j, traits: cleanTraits(j.traits) })) : prev.bancoJuristas,
        customEntities: prev.customEntities ? prev.customEntities.map(e => ({ ...e, traits: cleanTraits(e.traits) })) : prev.customEntities,
        deputados: prev.deputados ? prev.deputados.map(d => ({ ...d, traits: cleanTraits(d.traits) })) : prev.deputados,
        senadores: prev.senadores ? prev.senadores.map(s => ({ ...s, traits: cleanTraits(s.traits) })) : prev.senadores,
        stf: cleanStf,
        pgr: prev.pgr ? { ...prev.pgr, traits: cleanTraits(prev.pgr.traits) } : prev.pgr,
      };

      saveGame(next);
      saveBaseGameParameters(next);
      return next;
    });
  };

  const handleRestoreDebugTraits = () => {
    setGameState(prev => {
      if (!prev) return prev;
      const next: GameState = {
        ...prev,
        deletedTraitIds: []
      };
      saveGame(next);
      saveBaseGameParameters(next);
      return next;
    });
  };

  const handleDeleteDebugEntity = (entityId: string | number) => {
    if (typeof window !== 'undefined') {
      fetch('/api/delete-entity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: entityId })
      }).catch(() => {});
    }

    setGameState(prev => {
      if (!prev) return prev;
      const strId = String(entityId).trim();
      const deletedEntities = Array.from(new Set([...(prev.deletedEntityIds || []), strId]));

      const filterList = (list?: any[]) => {
        if (!list || !Array.isArray(list)) return list;
        return list.filter(item => String(item.id) !== strId && String(item.characterId) !== strId && String(item.nome) !== strId);
      };

      // Filter prefeitos Record<string, Prefeito> safely
      let nextPrefeitos = prev.prefeitos;
      if (prev.prefeitos && typeof prev.prefeitos === 'object') {
        const updatedPrefeitos: Record<string, any> = {};
        for (const [key, p] of Object.entries(prev.prefeitos)) {
          if (p && typeof p === 'object') {
            if (
              String((p as any).id) !== strId &&
              String((p as any).characterId) !== strId &&
              String((p as any).nome) !== strId &&
              key !== strId
            ) {
              updatedPrefeitos[key] = p;
            }
          }
        }
        nextPrefeitos = updatedPrefeitos;
      }

      // Filter STF justices safely
      let nextStf = prev.stf;
      if (prev.stf && typeof prev.stf === 'object') {
        nextStf = {
          ...prev.stf,
          ministros: filterList(prev.stf.ministros) || []
        };
      }

      const next: GameState = {
        ...prev,
        deletedEntityIds: deletedEntities,
        deputados: filterList(prev.deputados) || [],
        senadores: filterList(prev.senadores) || [],
        bancoSuplentes: filterList(prev.bancoSuplentes),
        bancoJuristas: filterList(prev.bancoJuristas),
        customEntities: filterList(prev.customEntities),
        ministros: filterList(prev.ministros) || [],
        governadores: filterList(prev.governadores) || [],
        prefeitos: nextPrefeitos,
        stf: nextStf,
      };

      saveGame(next);
      saveBaseGameParameters(next);
      return next;
    });
  };

  useEffect(() => {
    if (!gameState) {
      sound.startAnthemLoop();
    } else {
      sound.stopAnthemLoop();
    }
    return () => {
      sound.stopAnthemLoop();
    };
  }, [gameState]);

  useEffect(() => {
    if (gameState) {
      if (gameState.isNegotiatingMinisterios && gameState.cargoJogavel !== 'PREFEITO' && gameState.cargoJogavel !== 'GOVERNADOR') {
        setIsMinisterialManagementOpen(true);
      }
      
      if (gameState.processoImpeachment?.aberto) {
        const { state: updatedState, recovered, message } = checkImpeachmentAutoRecovery(gameState);
        if (recovered) {
          showToast(message || '🎉 Impeachment Arquivado! Você atingiu 60% no Congresso e na População!');
          sound.playVictory();
          setGameState(updatedState);
          return;
        }
      }
      saveGame(gameState);
    }
  }, [gameState]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    sound.enabled = nextVal;
  };

  const handleToggleDebugMode = useCallback(() => {
    sound.playClick();
    setGameState(prev => {
      if (!prev) return null;
      const nextDebug = !prev.debugMode;
      showToast(nextDebug ? '🐞 MODO DEBUG SECRETO ATIVADO: Painéis de teste e telemetria liberados!' : '🐞 MODO DEBUG DESATIVADO: Interface normal restaurada.');
      return { ...prev, debugMode: nextDebug };
    });
  }, []);

  useEffect(() => {
    const heldKeys = new Set<string>();
    let typedBuffer = '';
    let bufferTimer: any = null;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorar digitação quando o foco estiver em campos de texto (input, textarea)
      const target = e.target as HTMLElement | null;
      const isInputFocused = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      const keyLower = (e.key || '').toLowerCase();
      if (keyLower) heldKeys.add(keyLower);

      // 1. Verificação Simultânea: Todas as teclas D, E, B, U, G pressionadas juntas
      if (
        heldKeys.has('d') && 
        heldKeys.has('e') && 
        heldKeys.has('b') && 
        heldKeys.has('u') && 
        heldKeys.has('g')
      ) {
        e.preventDefault();
        heldKeys.clear();
        handleToggleDebugMode();
        return;
      }

      // 2. Atalhos padrão de desenvolvedor
      if (e.ctrlKey && e.shiftKey && (keyLower === 'd')) {
        e.preventDefault();
        handleToggleDebugMode();
        return;
      } else if (e.ctrlKey && e.shiftKey && (keyLower === 'e')) {
        e.preventDefault();
        if (gameState?.debugMode) {
          setIsDebugEventLauncherOpen(prev => !prev);
        }
        return;
      }

      // 3. Verificação Sequencial de Cheat Code ("DEBUG") quando fora de inputs
      if (!isInputFocused && keyLower.length === 1 && /[a-z]/i.test(keyLower)) {
        typedBuffer = (typedBuffer + keyLower).slice(-10); // mantém últimos 10 caracteres
        if (typedBuffer.endsWith('debug')) {
          e.preventDefault();
          typedBuffer = '';
          handleToggleDebugMode();
          return;
        }

        clearTimeout(bufferTimer);
        bufferTimer = setTimeout(() => {
          typedBuffer = '';
        }, 3000);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key) {
        heldKeys.delete(e.key.toLowerCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      clearTimeout(bufferTimer);
    };
  }, [handleToggleDebugMode, gameState?.debugMode]);

  // Advance 1 Month in Presidency
  const handleAdvanceMonth = () => {
    if (gameState && gameState.planoOrcamentarioAnual && gameState.planoOrcamentarioAnual.status !== 'promulgado') {
      showToast('⚠️ ATENÇÃO: Você não pode avançar o mês sem concluir o Planejamento Orçamentário Anual do exercício corrente!');
      setIsAnnualBudgetModalOpen(true);
      return;
    }

    if (gameState) {
      // 1. Check STF vacant seats
      const stfVacancies = gameState.stf.vagasAbertas ?? Math.max(0, 11 - gameState.stf.ministros.length);
      if (stfVacancies > 0) {
        sound.playClick();
        setNominationBlock('stf');
        return;
      }

      // 2. Check PGR Mandate Expiration
      if (gameState.pgr && gameState.mes >= gameState.pgr.mandatoTerminoMes) {
        sound.playClick();
        setNominationBlock('pgr');
        return;
      }
    }

    setGameState(prev => {
      if (!prev) return prev;
      const next = advanceMonthSimulation(prev);
      if (next.statusJogo !== 'jogando') {
        if (next.statusJogo === 'impeachment') {
          sound.playDefeat();
        } else {
          sound.playVictory();
        }
      } else {
        sound.playNotification();
        setIsMonthlyNewspaperOpen(true);
      }
      return next;
    });
  };

  // Apply an executive decree/decision on monthly dispatch or interactive modal
  const handleApplyDecision = (decisionId: string, optionId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Despacho Executivo');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      
      const { state: updatedState, optionText, title } = applyGameEventDecision(consumed.state, decisionId, optionId);
      
      // Remove o evento resolvido das decisões pendentes e fecha o modal para sumir
      if (updatedState.decisoesPendentes) {
        updatedState.decisoesPendentes = updatedState.decisoesPendentes.filter(d => d.id !== decisionId);
      }
      if (updatedState.eventoAtivoPopup?.id === decisionId) {
        updatedState.eventoAtivoPopup = null;
      }
      
      const cargoLabel = updatedState.cargoJogavel === 'PREFEITO' ? 'Diário Oficial do Município' :
                         updatedState.cargoJogavel === 'GOVERNADOR' ? 'Diário Oficial do Estado' :
                         'Diário Oficial da União';
      
      showToast(`Despacho publicado no ${cargoLabel}: ${(optionText || title).slice(0, 50)}...`);
      return updatedState;
    });
  };

  // Handlers para o Evento de Delação Premiada da PGR
  const handleDelacaoFalarComPGR = () => {
    setGameState(prev => {
      if (!prev) return prev;
      const { state: updatedState, mensagem } = iniciarConversaComPGR(prev);
      showToast(mensagem);
      return updatedState;
    });
  };

  const handleEscolherOpcaoConversaPGR = (
    opcaoId: 'pedir_arquivar' | 'denunciar_apenas_opositores' | 'adicionar_opositores'
  ) => {
    setGameState(prev => {
      if (!prev) return prev;
      const { state: updatedState, mensagem } = executarOpcaoConversaPGR(prev, opcaoId);
      showToast(mensagem);
      return updatedState;
    });
  };

  const handleFecharRecusaPGR = () => {
    setGameState(prev => {
      if (!prev) return prev;
      return { ...prev, eventoRecusaPGRAtivo: null };
    });
  };

  const handleFecharInterferenciaPGR = () => {
    setGameState(prev => {
      if (!prev) return prev;
      return { ...prev, eventoInterferenciaPGRAtivo: null };
    });
  };

  const handleDelacaoIgnorar = () => {
    setGameState(prev => {
      if (!prev) return prev;
      const next = { ...prev };
      const delacao = next.eventoDelacaoPremiadaAtivo;
      const delacaoId = delacao ? delacao.id : '';

      next.eventoDelacaoPremiadaAtivo = null;

      if (!next.eventosAtivosFlags) next.eventosAtivosFlags = [];
      if (!next.eventosAtivosFlags.includes('delacao_ignorada_curso_normal')) {
        next.eventosAtivosFlags.push('delacao_ignorada_curso_normal');
      }

      if (next.decisoesPendentes) {
        next.decisoesPendentes = next.decisoesPendentes.filter(d => 
          d.id !== `decisao_${delacaoId}` && d.id !== 'pres_delacao_premiada'
        );
      }

      if (!next.decisoesTomadas) next.decisoesTomadas = [];
      next.decisoesTomadas.push({
        mes: next.mes,
        ano: next.ano,
        titulo: 'Delação Premiada da PGR',
        opcaoEscolhida: 'Ignorar'
      });

      showToast('⚖️ O Planalto optou por não intervir. A delação premiada segue os trâmites do Ministério Público Federal.');
      return next;
    });
  };

  // Parliamentary amendments release
  const handleLiberarEmendas = (valorBi: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Liberação de Emendas');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      if (next.economia.orcamentoLivre < valorBi) return prev;

      next.economia.orcamentoLivre -= valorBi;
      next.emendasDisponibilizadasEsteMes += valorBi;
      next.congresso.emendasPagasAno += valorBi;

      const gainedVotes = Math.round(valorBi * 2.8);
      next.congresso.deputadosBase = Math.min(380, next.congresso.deputadosBase + gainedVotes);
      next.congresso.deputadosCentrao = Math.max(50, 513 - next.congresso.deputadosBase - next.congresso.deputadosOposicao);
      next.congresso.relacaoPresidenteCamara = Math.min(100, next.congresso.relacaoPresidenteCamara + Math.round(valorBi * 1.5));

      showToast(`Liberados R$ ${valorBi} Bi em emendas. A base aliada ganhou +${gainedVotes} deputados.`);
      return next;
    });
  };

  // Direct negotiation with specific party bench
  const handleNegociarComPartido = (partyId: string, valorBi: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Articulação Partidária');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      if (next.economia.orcamentoLivre < valorBi) return prev;

      next.economia.orcamentoLivre -= valorBi;
      next.emendasDisponibilizadasEsteMes += valorBi;
      next.congresso.emendasPagasAno += valorBi;

      if (!next.partidos) return prev;
      const targetParty = next.partidos.find(p => p.id === partyId);
      if (targetParty) {
        const loyaltyGain = Math.round(valorBi * 8);
        targetParty.lealdade = Math.min(100, targetParty.lealdade + loyaltyGain);
        if (targetParty.lealdade >= 60) targetParty.posicaoAtual = 'base';
        else if (targetParty.lealdade >= 35) targetParty.posicaoAtual = 'centrao';

        const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
        const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
        const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
        next.congresso.deputadosBase = baseCalc;
        next.congresso.deputadosCentrao = centraoCalc;
        next.congresso.deputadosOposicao = oposicaoCalc;
        next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);

        showToast(`Acordo firmado: R$ ${valorBi} Bi empenhados à bancada do ${targetParty.sigla} (+${loyaltyGain}% lealdade).`);
      }

      return next;
    });
  };

  // Definir pauta única do Plenário no mês
  const handlePautarLei = (lawId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Definir Pauta do Plenário');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = pautarLeiNoPlenario(consumed.state, lawId);
      const target = next.leis.find(l => l.id === lawId);
      if (target) {
        showToast(`🏛️ Matéria "${target.titulo}" definida como a pauta única do Plenário da Câmara neste mês!`);
      }
      return next;
    });
  };

  // Convocação de Votação em Plenário
  const handleOpenVotingModal = (lawId: string) => {
    if (!gameState) return;
    const consumed = consumePresidentialAction(gameState, 'Convocação de Votação em Plenário');
    if (!consumed.success) {
      showToast(consumed.message);
      return;
    }
    setGameState(consumed.state);
    const law = consumed.state.leis.find(l => l.id === lawId);
    if (law) setActiveVotingLaw(law);
  };

  // Bargain Agreement Execution
  const handleSealBargainAgreement = (agreement: BargainAgreement) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Pacto de Articulação');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;

      // 1. Deduct budget for emendas
      if (agreement.emendasBi > 0) {
        next.economia.orcamentoLivre = Math.max(0, next.economia.orcamentoLivre - agreement.emendasBi);
        next.emendasDisponibilizadasEsteMes += agreement.emendasBi;
        next.congresso.emendasPagasAno += agreement.emendasBi;
      }

      // 2. Update Party loyalty, humor and position
      if (next.partidos) {
        const party = next.partidos.find(p => p.id === agreement.partidoId);
        if (party) {
          party.lealdade = Math.min(100, party.lealdade + agreement.lealdadeBonus);
          if (party.humorPresidente !== undefined) {
            party.humorPresidente = Math.min(100, party.humorPresidente + Math.round(agreement.lealdadeBonus * 0.6));
          }
          if (party.lealdade >= 60) {
            party.posicaoAtual = 'base';
          } else if (party.lealdade >= 35) {
            party.posicaoAtual = 'centrao';
          }
        }

        // Recalculate Congress Seats
        const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
        const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
        const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
        next.congresso.deputadosBase = baseCalc;
        next.congresso.deputadosCentrao = centraoCalc;
        next.congresso.deputadosOposicao = oposicaoCalc;
        next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);
      }

      // 3. Appoint party minister if offered
      if (agreement.ministerioCedido) {
        const mNome = (agreement.ministerioCedido.ministerioNome || '').toLowerCase();
        const existingMin = next.ministros.find(m => (m.pasta || '').toLowerCase().includes(mNome.slice(0, 8)) || m.id === agreement.ministerioCedido.ministerioId);
        if (existingMin) {
          const availableDeps = next.deputados.filter(
            d => d.partidoId === agreement.partidoId && 
            !next.ministros.some(m => m.nome === d.nome) &&
            !d.cassadoPeloSTF
          );

          let chosenDepName = `Indicado do ${agreement.partidoSigla}`;
          let chosenDepFoto = "🏛️";
          let chosenDepCompetence = 50;

          if (availableDeps.length > 0) {
            const randDep = availableDeps[Math.floor(Math.random() * availableDeps.length)];
            chosenDepName = randDep.nome;
            chosenDepFoto = randDep.foto || "🏛️";
            chosenDepCompetence = randDep.competencia || 50;
          }

          existingMin.nome = chosenDepName;
          existingMin.foto = chosenDepFoto;
          existingMin.partidoId = agreement.partidoId;
          existingMin.partidoSigla = agreement.partidoSigla;
          existingMin.competencia = chosenDepCompetence;
          existingMin.perfil = 'politico_centrao';
          existingMin.forcaPolitica = Math.min(85, existingMin.forcaPolitica + 20);
          existingMin.lealdade = 25; // Baixa lealdade com o Presidente (indicado pelo partido)
          existingMin.integridade = 25; // Baixa integridade (prioriza desvios para o caixa paralelo do partido)
          existingMin.biografia = `${chosenDepName} foi indicado(a) pelo ${agreement.partidoSigla} em negociação política de coalizão para assumir esta pasta. Possui total fidelidade ao partido, mas baixa lealdade com o Planalto (25%), atuando para desviar fundos do ministério ao caixa da legenda.`;
        }
      }

      // 4. Text concession on target law
      if (agreement.concessaoTexto && agreement.leiId) {
        const targetLaw = next.leis.find(l => l.id === agreement.leiId);
        if (targetLaw) {
          targetLaw.dificuldadeAprovacao = Math.max(10, targetLaw.dificuldadeAprovacao - 20);
        }
      }

      // 5. Store agreement
      if (!next.acordosBarganha) next.acordosBarganha = [];
      next.acordosBarganha = next.acordosBarganha.filter(
        a => !(a.partidoId === agreement.partidoId && a.leiId === agreement.leiId)
      );
      next.acordosBarganha.push(agreement);

      showToast(`🤝 Pacto selado com o ${agreement.partidoSigla}! Bancada de ${agreement.votosGarantidos} deputados mobilizada.`);
      return next;
    });

    setActiveBargainPartyId(null);
    setBargainPreselectedLawId(undefined);
  };

  // Tax rate adjustments
  const handleUpdateTaxRate = (aliquota: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Ajuste Tributário');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }

      const nextState = { ...consumed.state };
      nextState.aliquotaImposto = aliquota;

      if (nextState.impostoUnicoAtivo) {
        nextState.impostoConsumo = Number((aliquota * 0.6).toFixed(1));
        nextState.impostoIndustria = 0.0;
        nextState.impostoRenda = Number((aliquota * 0.4).toFixed(1));
      } else {
        const prevConsumo = nextState.impostoConsumo ?? 15.0;
        const prevIndustria = nextState.impostoIndustria ?? 10.0;
        const prevRenda = nextState.impostoRenda ?? 8.0;
        const sum = prevConsumo + prevIndustria + prevRenda;
        const ratio = sum > 0 ? aliquota / sum : 1.0;

        nextState.impostoConsumo = Number((prevConsumo * ratio).toFixed(1));
        nextState.impostoIndustria = Number((prevIndustria * ratio).toFixed(1));
        nextState.impostoRenda = Number((prevRenda * ratio).toFixed(1));
      }

      return nextState;
    });
  };

  // Infrastructure investment
  const handleUpdateInfraInvestment = (valorBi: number) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Investimento em Infraestrutura');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      return {
        ...consumed.state,
        investimentoInfra: valorBi
      };
    });
  };

  // Segment Government Intervention Handler
  const handleGovernmentActionOnSegment = (
    segmentId: string, 
    actionType: 'incentivo_fiscal' | 'credito_bndes' | 'subvencao' | 'investimento_estruturante' | 'importar_insumos' | 'estocar_reserva_12m' | 'estocar_reserva_24m' | 'estocar_reserva_36m',
    valorSubvencaoBi?: number
  ) => {
    if (!gameState) return;
    const { state: updatedState, success, message } = applyGovernmentActionOnSegment(
      gameState, 
      segmentId, 
      actionType, 
      valorSubvencaoBi
    );
    if (success) {
      sound.playStamp();
      showToast(message);
      setGameState(updatedState);
    } else {
      sound.playCrisis();
      showToast(message);
    }
  };

  // Replace minister
  
  const getRealInfluence = (dep, partidoId, state) => {
    let power = dep.cadeirasControle;
    if (dep.traits.includes('lider')) {
      power += 8;
      const p = state.partidos.find(x => x.id === partidoId);
      if (p && p.posicaoAtual === 'centrao') power += 7;
    }
    if (dep.traits.includes('popular')) power += 5;
    if (dep.traits.includes('impopular')) power = Math.max(1, power - 3);
    return power;
  };

  const handleReplaceMinister = (pastaId: string, newMinisterCandidate: Minister | Deputado | any) => {
    setGameState(prev => {
      if (!prev) return prev;
      
      const candidateId = newMinisterCandidate.politicianId || newMinisterCandidate.id;
      const candidateName = newMinisterCandidate.nome;

      // Search strictly for the real candidate in global state arrays without fallback generation
      let realCandidate: any = 
        prev.deputados.find(d => d.id === candidateId || d.id === newMinisterCandidate.id) ||
        (prev.deputadosLicenciados && prev.deputadosLicenciados.find(d => d.id === candidateId || d.id === newMinisterCandidate.id)) ||
        (prev.bancoSuplentes && prev.bancoSuplentes.find(s => s.id === candidateId || s.id === newMinisterCandidate.id)) ||
        CANDIDATE_MINISTERS_POOL.find(m => m.id === candidateId || m.id === newMinisterCandidate.id);

      if (!realCandidate && candidateName && candidateName !== 'A Definir') {
        realCandidate = 
          prev.deputados.find(d => d.nome === candidateName) ||
          (prev.deputadosLicenciados && prev.deputadosLicenciados.find(d => d.nome === candidateName)) ||
          (prev.bancoSuplentes && prev.bancoSuplentes.find(s => s.nome === candidateName)) ||
          CANDIDATE_MINISTERS_POOL.find(m => m.nome === candidateName);
      }

      // 1. Proibição Absoluta de Fallback de Geração: early return if real candidate not found
      if (!realCandidate) {
        console.error("Erro na nomeação: Político candidato não foi encontrado no estado global:", candidateId || candidateName);
        return prev;
      }

      let next: GameState;
      if (!prev.isNegotiatingMinisterios) {
        const consumed = consumePresidentialAction(prev, 'Nomeação de Ministro');
        if (!consumed.success) {
          showToast(consumed.message);
          return prev;
        }
        next = consumed.state;
      } else {
        next = JSON.parse(JSON.stringify(prev));
      }

      const idx = next.ministros.findIndex(m => m.id === pastaId || m.pasta === pastaId);
      if (idx === -1) {
        console.error("Erro na nomeação: Pasta ministerial não foi encontrada:", pastaId);
        return prev;
      }

      const oldMinister = next.ministros[idx];
      const ministryName = oldMinister.pasta || pastaId;

      // Exonerate old minister (if they were a deputy returning to Chamber)
      if (!next.deputadosLicenciados) next.deputadosLicenciados = [];
      const oldDepIndex = next.deputadosLicenciados.findIndex(d => d.nome === oldMinister.nome || d.id === oldMinister.politicianId);
      if (oldDepIndex !== -1) {
        const oldDep = next.deputadosLicenciados[oldDepIndex];
        oldDep.currentRole = 'Deputado Federal';
        next.deputadosLicenciados.splice(oldDepIndex, 1);
        next.deputados.push(oldDep);
        
        const supIndex = next.deputados.findIndex(d => d.isSuplenteEmExercicio && d.substituiuDeputadoNome === oldDep.nome);
        if (supIndex !== -1) {
          next.deputados.splice(supIndex, 1);
        }
      }

      // 2. Preservação Total das Propriedades do Político:
      const partyObj = realCandidate.partidoId ? next.partidos.find(p => p.id === realCandidate.partidoId || p.sigla === realCandidate.partidoId) : undefined;
      const partySigla = partyObj ? partyObj.sigla : newMinisterCandidate.partidoSigla || realCandidate.partidoId;
      const isPartyDep = realCandidate.partidoId && realCandidate.partidoId !== 'SEM PARTIDO';

      next.ministros[idx] = { 
        ...realCandidate, // Preserves 100% of real candidate properties (id, nome, foto, dna, traits, gender, stats, etc.)
        id: oldMinister.id,
        pasta: ministryName,
        politicianId: realCandidate.id,
        currentRole: `Ministro(a) ${ministryName}`,
        nome: realCandidate.nome,
        partidoId: realCandidate.partidoId,
        partidoSigla: partySigla,
        perfil: newMinisterCandidate.perfil || (isPartyDep ? 'politico_centrao' : (realCandidate.traits?.includes('tecnico') ? 'tecnico' : 'politico_centrao')),
        competencia: newMinisterCandidate.competencia || realCandidate.competencia || 70,
        forcaPolitica: newMinisterCandidate.forcaPolitica || ((realCandidate.cadeirasControle || 1) * 5),
        lealdade: newMinisterCandidate.lealdade ?? (isPartyDep ? 25 : 75),
        integridade: newMinisterCandidate.integridade ?? (isPartyDep ? 25 : 80),
        biografia: newMinisterCandidate.biografia || realCandidate.biografia || `Nomeado(a) para o ${ministryName}.`,
        salario: 41650,
        orcamentoMinisterioMi: oldMinister.orcamentoMinisterioMi || newMinisterCandidate.orcamentoMinisterioMi || 5000,
        mesesSobEscandalo: 0,
        sobInvestigacaoMPF: false,
        tagAcusadoRoubo: false,
        traits: realCandidate.traits || []
      };

      // 4. Gestão de Suplência na Câmara (Art. 56 CF/88):
      const realDepIndex = next.deputados.findIndex(d => d.id === realCandidate.id || d.nome === realCandidate.nome);
      if (realDepIndex !== -1) {
        const realDep = next.deputados[realDepIndex];
        realDep.currentRole = `Ministro(a) ${ministryName}`;
        next.deputados.splice(realDepIndex, 1);
        next.deputadosLicenciados.push(realDep);
        
        // Promover o primeiro Suplente do mesmo partido/estado
        if (!next.bancoSuplentes) next.bancoSuplentes = [];
        let supIndex = next.bancoSuplentes.findIndex(s => s.partidoId === realDep.partidoId && s.estado === realDep.estado);
        if (supIndex === -1) {
          supIndex = next.bancoSuplentes.findIndex(s => s.partidoId === realDep.partidoId);
        }
        if (supIndex === -1) {
          supIndex = next.bancoSuplentes.findIndex(s => s.estado === realDep.estado);
        }
        if (supIndex === -1 && next.bancoSuplentes.length > 0) {
          supIndex = 0;
        }

        if (supIndex !== -1) {
          const s = next.bancoSuplentes[supIndex];
          next.bancoSuplentes.splice(supIndex, 1);
          const newSuplentePolitician: Deputado = {
            id: s.id,
            nome: s.nome,
            partidoId: s.partidoId || realDep.partidoId,
            partido: s.partidoId || realDep.partidoId,
            estado: s.estado || realDep.estado,
            idade: s.idade || 50,
            competencia: s.competencia || 65,
            cadeirasControle: 1,
            custoApoio: s.custoApoio || 15,
            experiencia: s.experiencia || 10,
            traits: s.traits || ['pragmatico'],
            foto: s.foto || '/photos/politician_default.jpg',
            isSuplenteEmExercicio: true,
            substituiuDeputadoNome: realDep.nome,
            currentRole: 'Deputado Federal (Suplente)'
          };
          next.deputados.push(newSuplentePolitician);
        }
      }

      // Party demands and bargaining impacts
      const ministryClean = (ministryName || '').toLowerCase();
      const demandingParty = next.partidos.find(p => (p.exigenciaMinisterio || '').toLowerCase() === ministryClean);
      if (demandingParty) {
        if (realCandidate.partidoId === demandingParty.id) {
          demandingParty.lealdade = Math.min(100, demandingParty.lealdade + 25);
          demandingParty.exigenciaMinisterio = undefined;
          if (!prev.isNegotiatingMinisterios) showToast(`🤝 O partido ${demandingParty.sigla} ficou satisfeito com a nomeação!`);
        } else {
          demandingParty.lealdade = Math.max(0, demandingParty.lealdade - 30);
          if (!prev.isNegotiatingMinisterios) showToast(`⚠️ O partido ${demandingParty.sigla} se sentiu traído pela perda do ministério!`);
        }
      } else if (isPartyDep && partyObj) {
        partyObj.lealdade = Math.min(100, partyObj.lealdade + 30);
        partyObj.posicaoAtual = 'base';

        if (!next.acordosBarganha) next.acordosBarganha = [];
        next.acordosBarganha = next.acordosBarganha.filter(a => a.partidoId !== partyObj.id);
        next.acordosBarganha.push({
          id: `pacto_min_${partyObj.id}_${Date.now()}`,
          partidoId: partyObj.id,
          partidoSigla: partyObj.sigla,
          tipoPauta: 'governabilidade_geral',
          mesFirmado: next.mes,
          duracaoMeses: 24,
          emendasBi: 0,
          ministerioCedido: {
            ministerioId: pastaId,
            ministerioNome: ministryName,
            ministroNome: realCandidate.nome
          }
        } as any);

        const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
        const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
        const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
        next.congresso.deputadosBase = baseCalc;
        next.congresso.deputadosCentrao = centraoCalc;
        next.congresso.deputadosOposicao = oposicaoCalc;
        next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);

        if (!prev.isNegotiatingMinisterios) {
          showToast(`🤝 ${realCandidate.nome} (${partyObj.sigla}) assumiu a pasta e integrou sua bancada de ${partyObj.deputados} deputados à base aliada (+30% lealdade)!`);
        }
      }

      if (!prev.isNegotiatingMinisterios) {
        showToast(`Nomeação confirmada: ${realCandidate.nome} assume o ${ministryName}.`);
      }

      return next;
    });
  };

  // Fire minister
  const handleFireMinister = (pastaId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Exoneração de Ministro');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      const minister = next.ministros.find(m => m.id === pastaId);
      if (minister) {
        let oldDepIndex = -1;
        if (next.deputadosLicenciados) {
          oldDepIndex = next.deputadosLicenciados.findIndex(d => d.nome === minister.nome);
        }
        const licensedDep = oldDepIndex !== -1 && next.deputadosLicenciados ? next.deputadosLicenciados[oldDepIndex] : undefined;
        const dep = licensedDep || next.deputados.find(d => d.nome === minister.nome);
        const partidoId = dep ? dep.partidoId : minister.partidoId;

        if (partidoId) {
          const partido = next.partidos.find(p => p.id === partidoId || p.sigla === minister.partidoSigla);
          if (partido) {
            // Perda de opinião massiva com o partido do ministro demitido (-40% lealdade)
            partido.lealdade = Math.max(0, partido.lealdade - 40);
            if (partido.lealdade < 30) {
              partido.posicaoAtual = 'oposicao';
            }

            // Atualiza governabilidade congresso
            const baseCalc = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
            const centraoCalc = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
            const oposicaoCalc = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
            next.congresso.deputadosBase = baseCalc;
            next.congresso.deputadosCentrao = centraoCalc;
            next.congresso.deputadosOposicao = oposicaoCalc;
            next.congresso.governabilidade = Math.round((baseCalc / 513) * 100);

            // Deputados do partido
            const partidoDeputados = next.deputados.filter(d => d.partidoId === partido.id);
            partidoDeputados.forEach(d => {
              if (d.lealdadeComprada || (d.traits && d.traits.includes('fiel_comprado' as any))) {
                // Perda expressiva com deputados que têm a tag Voto Fiel Comprado
                d.opiniaoPresidente = Math.max(0, (d.opiniaoPresidente ?? 50) - 30);
              } else {
                // Perda menor ao restante dos deputados do partido que não têm a tag
                d.opiniaoPresidente = Math.max(0, (d.opiniaoPresidente ?? 50) - 10);
              }
            });

            showToast(`⚠️ Demissão de ${minister.nome}: O partido ${partido.sigla} rompeu com o Planalto (-40% Lealdade) e bancada se revoltou!`);
          }
        }
        
        if (oldDepIndex !== -1 && next.deputadosLicenciados) {
          const oldDep = next.deputadosLicenciados[oldDepIndex];
          oldDep.currentRole = 'Deputado Federal';
          next.deputadosLicenciados.splice(oldDepIndex, 1);
          next.deputados.push(oldDep);
          
          const supIndex = next.deputados.findIndex(d => d.isSuplenteEmExercicio && d.substituiuDeputadoNome === oldDep.nome);
          if (supIndex !== -1) {
            next.deputados.splice(supIndex, 1);
          }
        }

        minister.nome = 'A Definir';
        minister.perfil = 'tecnico';
        minister.partidoId = undefined;
        minister.partidoSigla = undefined;
        minister.caixaPessoal = 0;
        minister.sobSuspeita = false;
        minister.sobInvestigacaoMPF = false;
        minister.tagAcusadoRoubo = false;
        minister.mesesSobEscandalo = 0;
        minister.cassadoPeloSTF = false;

        showToast(`Exoneração publicada: ${minister.pasta || pastaId} está sem titular.`);
      }
      return next;
    });
  };

  // Execute minister project
  const handleExecuteMinisterProject = (pastaId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const result = executeMinisterProject(prev, pastaId);
      if (result.success) {
        sound.playStamp();
        showToast(result.message);
      } else {
        sound.playCrisis();
        showToast(result.message);
      }
      return result.state;
    });
  };

  // Navigate to tab and optionally focus a specific segment
  const handleNavigateToTab = (
    tab: 'gabinete' | 'congresso' | 'economia' | 'social' | 'ministerios' | 'opiniao' | 'federacao' | 'stf' | 'pgr' | 'geopolitica' | 'macrorregiao',
    targetSegmentId?: string
  ) => {
    setActiveTab(tab);
    if (targetSegmentId) {
      setTargetEconomySegmentId(targetSegmentId);
    }
  };

  // Harmonize STF
  const handleHarmonizeSTF = () => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Jantar Institucional STF');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = consumed.state;
      next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 15);
      showToast(`Reunião de conciliação institucional com os ministros da Suprema Corte realizada.`);
      return next;
    });
  };

  // Finish voting in Congress
  const handleFinishVoting = (lawId: string, approved: boolean) => {
    setGameState(prev => {
      if (!prev) return prev;
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const law = (next.leis || []).find(l => l.id === lawId);
      if (!law) return prev;

      if (approved) {
        if (law.tipo === 'PEC') {
          law.status = 'aprovada';
          applyLawEffects(next, law, 1.0);
          showToast(`🏛️ PEC promulgada pelas Mesas Diretoras (Art. 60, §3º da CF/88)!`);

          // Verifica se partidos da oposição ou da base judicializam a Emenda Constitucional
          const judCheck = checkAndTriggerPartyJudicialization(next, law, 'promulgacao_pec');
          if (judCheck.judicialized) {
            showToast(`⚖️ ${judCheck.partySigla} judicializou a Emenda no STF para tentar revertê-la!`);
            return judCheck.state;
          }
        } else {
          law.status = 'aguardando_sancao';
          showToast(`📜 Autógrafo de Lei aprovado! Encaminhado ao Planalto para Sanção ou Veto.`);
        }
      } else {
        law.status = 'rejeitada';
        showToast(`❌ ${law.titulo} foi rejeitada e arquivada pelo Congresso.`);
      }

      return next;
    });
    setActiveVotingLaw(null);
  };

  // Presidential Sanction / Veto handlers
  const handleSancionar = (lawId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Sanção Presidencial');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = sancionarLei(consumed.state, lawId);
      const targetLaw = next.leis.find(l => l.id === lawId);
      if (targetLaw?.status === 'judicializada_stf' && targetLaw.autorJudicializacao) {
        showToast(`⚖️ Ação no STF: O partido ${targetLaw.autorJudicializacao.partidoSigla} judicializou a norma aprovada no Supremo!`);
      } else {
        showToast(`✒️ Lei sancionada e publicada no Diário Oficial da União!`);
      }
      return next;
    });
    setActiveSancaoLaw(null);
  };

  const handleVetarTotal = (lawId: string, motivo: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Veto Total');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = vetarTotalmenteLei(consumed.state, lawId, motivo);
      showToast(`🚫 Veto Total comunicado ao Congresso Nacional.`);
      return next;
    });
    setActiveSancaoLaw(null);
  };

  const handleVetarParcial = (lawId: string, motivo: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Veto Parcial');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      const next = vetarParcialmenteLei(consumed.state, lawId, motivo);
      const targetLaw = next.leis.find(l => l.id === lawId);
      if (targetLaw?.status === 'judicializada_stf' && targetLaw.autorJudicializacao) {
        showToast(`⚖️ Ação no STF: O partido ${targetLaw.autorJudicializacao.partidoSigla} judicializou os dispositivos sancionados!`);
      } else {
        showToast(`✂️ Lei sancionada com Veto Parcial publicada no DOU.`);
      }
      return next;
    });
    setActiveSancaoLaw(null);
  };

  const handleJudicializarSTF = (lawId: string, motivo?: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const consumed = consumePresidentialAction(prev, 'Judicialização no STF');
      if (!consumed.success) {
        showToast(consumed.message);
        return prev;
      }
      let baseState = consumed.state;
      const targetLaw = baseState.leis.find(l => l.id === lawId);
      const lawTitle = targetLaw?.titulo || 'Projeto de Lei';

      let nextState = baseState;
      if (targetLaw && targetLaw.status !== 'vetada') {
        nextState = vetarTotalmenteLei(baseState, lawId, motivo || 'Arguição de inconstitucionalidade material perante o STF.');
      }

      const res = judicializeLawInSTF(lawId, nextState, 'veto_presidencial');
      if (res.success) {
        setD20ModalData({ d20Result: res.d20, lawTitle });
        showToast(`🎲 Ação judicializada no STF! Dado D20: ${res.d20} mês(es) até o julgamento.`);
        return res.state;
      } else {
        showToast(res.message);
        return nextState;
      }
    });
    setActiveSancaoLaw(null);
  };

  const handleDeliberarVeto = (lawId: string) => {
    setGameState(prev => {
      if (!prev) return prev;
      const res = deliberarVetoPresidencialNoCongresso(prev, lawId);
      showToast(res.mensagem);
      return res.state;
    });
    setActiveVetoLaw(null);
  };

  const handleSetOrientacaoGoverno = (lawId: string, orientacao: 'favoravel' | 'liberada' | 'contraria') => {
    setGameState(prev => {
      if (!prev) return prev;
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const law = (next.leis || []).find(l => l.id === lawId);
      if (law) {
        law.orientacaoGoverno = orientacao;
      }
      return next;
    });
  };

  // Start new game
  const handleStartNewGame = (scenarioId: string, customData?: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: any;
    slogan: string;
    foto?: string;
    dna?: PoliticianDNA;
    idade?: number;
    profissao?: string;
    corPele?: string;
    genero?: 'masculino' | 'feminino';
    promessas?: string[];
    cargoJogavel?: 'PRESIDENTE' | 'GOVERNADOR' | 'PREFEITO';
    localidadeId?: string;
    uf?: string;
    estado?: string;
    municipioId?: string;
    municipioNome?: string;
    macrorregiaoId?: string;
    macrorregiaoNome?: string;
    pontosPoder?: number;
  }) => {
    let fresh = createInitialGameState(scenarioId);
    fresh.id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `save_${(customData?.cargoJogavel || 'pres').toLowerCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    fresh.lastSavedAt = Date.now();
    fresh.promessas = [];
    
    if (customData) {
      if (customData.cargoJogavel) fresh.cargoJogavel = customData.cargoJogavel;
      if (customData.municipioId) fresh.municipioId = customData.municipioId;
      if (customData.municipioNome) fresh.municipioNome = customData.municipioNome;
      if (customData.macrorregiaoId) fresh.macrorregiaoId = customData.macrorregiaoId;
      if (customData.macrorregiaoNome) fresh.macrorregiaoNome = customData.macrorregiaoNome;
      if (customData.pontosPoder !== undefined) fresh.pontosPoder = customData.pontosPoder;

      if (fresh.cargoJogavel === 'PREFEITO') {
        const mayorCanonicalId = getMayorCanonicalId(customData.uf, customData.municipioNome, customData.municipioId || (customData as any).id);
        fresh.localidadeId = mayorCanonicalId;
        fresh.municipioId = customData.municipioId || (customData as any).id || mayorCanonicalId;
        fresh.municipioNome = customData.municipioNome || 'São Paulo';
        fresh.macrorregiaoId = customData.macrorregiaoId || 'sudeste';
        fresh.macrorregiaoNome = customData.macrorregiaoNome || 'Sudeste';
        fresh.pontosPoder = customData.pontosPoder ?? 75;

        const mayorStaticDna = customData.dna || getMayorStaticDna({
          id: mayorCanonicalId,
          municipioId: fresh.municipioId,
          municipioNome: fresh.municipioNome,
          uf: customData.uf,
          nome: customData.nome,
          partido: customData.partido,
          dna: customData.dna
        });

        const canonicalMayor = resolveEntityForOffice({
          cargo: 'PREFEITO',
          id: (customData as any).id || mayorCanonicalId,
          municipioId: fresh.municipioId,
          municipioNome: fresh.municipioNome,
          uf: customData.uf,
          characterId: (customData as any).characterId,
          nome: customData.nome,
          partido: customData.partido,
          dna: mayorStaticDna
        }, fresh);

        const synchronizedMayor = syncEntityToOffice(fresh, canonicalMayor);

        fresh.jogadorPrefeito = {
          id: (customData as any).id || mayorCanonicalId || synchronizedMayor.id,
          characterId: (customData as any).characterId || synchronizedMayor.characterId,
          titleId: (customData as any).titleId || synchronizedMayor.titleId || TITLE_IDS.TITLE_MAYOR,
          cargo: (customData as any).cargo || canonicalMayor.cargo,
          traits: (customData as any).traits || synchronizedMayor.traits || ['municipalista', 'gestor', 'articulador'],
          nome: customData.nome || synchronizedMayor.nome || 'Prefeito Eleito',
          sobrenome: customData.sobrenome || '',
          partido: customData.partido || synchronizedMayor.partido || 'MDB',
          ideologia: customData.ideologia || synchronizedMayor.ideologia || 'centro',
          foto: customData.foto || synchronizedMayor.foto || '/photos/prefeito_generic.jpg',
          dna: customData.dna || synchronizedMayor.dna || mayorStaticDna,
          localidadeId: fresh.municipioId,
          municipioId: fresh.municipioId,
          municipioNome: fresh.municipioNome,
          uf: customData.uf || synchronizedMayor.uf || 'SP',
          macrorregiaoId: (fresh.macrorregiaoId as RegionId) || 'sudeste',
          macrorregiaoNome: fresh.macrorregiaoNome,
          pontosPoder: fresh.pontosPoder,
          aprovacaoLocal: (customData as any).aprovacaoLocal || synchronizedMayor.aprovacaoLocal || 62,
          reputacaoRegional: (customData as any).reputacaoRegional || synchronizedMayor.reputacaoRegional || 65
        };

        fresh.prefeitos = ensureMacrorregiaoState(fresh).prefeitos;
        fresh = bindEntityToOffice(fresh);
      } else if (fresh.cargoJogavel === 'GOVERNADOR') {
        fresh.localidadeId = customData.uf || customData.localidadeId || 'SP';
        const govPreset = BRAZIL_GOVERNORS.find(g => g.uf === fresh.localidadeId) || fresh.governadores?.find(g => g.uf === fresh.localidadeId) || BRAZIL_GOVERNORS[0];
        fresh.jogadorGovernador = {
          id: (customData as any).id || govPreset.id,
          characterId: (customData as any).characterId || govPreset.characterId || 6001,
          titleId: (customData as any).titleId || govPreset.titleId || TITLE_IDS.TITLE_GOVERNOR,
          nome: customData.nome || govPreset.nome || 'Governador Eleito',
          sobrenome: customData.sobrenome || '',
          partido: customData.partido || govPreset.partido || 'Republicanos',
          foto: customData.foto || govPreset.foto || '/photos/tarcisio_freitas.jpg',
          uf: govPreset.uf || fresh.localidadeId,
          estado: customData.estado || govPreset.estado || 'São Paulo',
          regiao: govPreset.regiao || 'sudeste',
          aprovacaoLocal: govPreset.aprovacaoLocal || 65,
          relacaoPresidente: govPreset.afinidadeGoverno || 50,
          caixaEstadualMi: 450,
          reputacaoEstadual: 65,
          emCrisePolitica: false,
          mesesRestantesCrise: undefined,
          historicoRepassesFederaisMi: 0,
          obrasFederaisAtivas: [],
          traits: (customData as any).traits || govPreset.traits || []
        };
        fresh.pontosPoder = fresh.pontosPoder ?? 80;
        fresh = ensureGovernadorState(fresh);
      }

      if (!fresh.cargoJogavel || fresh.cargoJogavel === 'PRESIDENTE') {
        if (customData.nome) fresh.presidente.nome = customData.nome;
        if (customData.sobrenome) fresh.presidente.sobrenome = customData.sobrenome;
        if (customData.partido) fresh.presidente.partido = customData.partido;
        if (customData.ideologia) fresh.presidente.ideologia = customData.ideologia;
        if (customData.slogan) fresh.presidente.slogan = customData.slogan;
        if (customData.foto) fresh.presidente.foto = customData.foto;
        if (customData.dna) fresh.presidente.dna = customData.dna;
        if (customData.idade) fresh.presidente.idade = customData.idade;
        if (customData.profissao) fresh.presidente.profissao = customData.profissao;
        if (customData.corPele) fresh.presidente.corPele = customData.corPele;
        if (customData.genero) fresh.presidente.genero = customData.genero;
      }

      if (customData.partido || customData.ideologia) {
        const pPartyStr = (customData.partido || '').toLowerCase();
        const ideol = customData.ideologia as Ideology;

        if (fresh.partidos) {
          fresh.partidos.forEach(p => {
            const pSiglaLower = (p.sigla || '').toLowerCase();
            const pIdLower = (p.id || '').toLowerCase();
            const isPlayerParty = (pSiglaLower && pPartyStr && pSiglaLower.includes(pPartyStr)) || 
                                  pIdLower === pPartyStr ||
                                  (pSiglaLower && pPartyStr && pPartyStr.includes(pSiglaLower));
            if (isPlayerParty) {
              p.posicaoAtual = 'base';
              p.lealdade = 95;
              return;
            }

            // Mapeamento dinâmico de espectro e lealdade partidária no Congresso
            if (ideol === 'extrema_esquerda') {
              if (['psol_rede', 'pt'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = p.id === 'psol_rede' ? 95 : 85;
              } else if (['psb', 'pdt'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 70;
              } else if (['psd', 'mdb', 'pode', 'psdb_cid'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 40;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 10;
              }
            } else if (ideol === 'esquerda' || ideol === 'social_democrata') {
              if (['pt', 'psol_rede', 'psb', 'pdt'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = p.id === 'pt' ? 95 : (p.id === 'psb' ? 85 : 80);
              } else if (['psd', 'mdb', 'uniao', 'pp', 'republicanos', 'pode', 'psdb_cid', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = ['psd', 'mdb'].includes(p.id) ? 65 : 50;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 15;
              }
            } else if (ideol === 'ecologista') {
              if (['psol_rede', 'psb', 'pdt', 'psdb_cid'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 85;
              } else if (['pt', 'psd', 'mdb', 'pode', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 15;
              }
            } else if (ideol === 'centro') {
              if (['psd', 'mdb', 'pode', 'psdb_cid', 'uniao'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 85;
              } else if (['pp', 'republicanos', 'psb', 'pdt', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 60;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 25;
              }
            } else if (ideol === 'liberal' || ideol === 'libertario') {
              if (['novo', 'uniao', 'psdb_cid', 'pp'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = ideol === 'libertario' ? (p.id === 'novo' ? 95 : 75) : 85;
              } else if (['pl', 'republicanos', 'psd', 'mdb', 'pode', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 15;
              }
            } else if (ideol === 'conservador' || ideol === 'direita') {
              if (['pl', 'republicanos', 'pp', 'uniao'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = p.id === 'pl' ? 95 : 85;
              } else if (['novo', 'psd', 'mdb', 'pode', 'psdb_cid', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 10;
              }
            } else if (ideol === 'extrema_direita') {
              if (['pl', 'republicanos'].includes(p.id)) {
                p.posicaoAtual = 'base';
                p.lealdade = 95;
              } else if (['pp', 'uniao', 'novo', 'pode', 'outros'].includes(p.id)) {
                p.posicaoAtual = 'centrao';
                p.lealdade = 55;
              } else {
                p.posicaoAtual = 'oposicao';
                p.lealdade = 5;
              }
            }
          });

          const baseCalc = fresh.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
          const centraoCalc = fresh.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
          const oposicaoCalc = fresh.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);
          fresh.congresso.deputadosBase = baseCalc;
          fresh.congresso.deputadosCentrao = centraoCalc;
          fresh.congresso.deputadosOposicao = oposicaoCalc;
          fresh.congresso.governabilidade = Math.round((baseCalc / 513) * 100);
        }
      }

      // Modifiers for age
      if (customData.idade && customData.idade < 45) {
        fresh.popularidade.classes.classe_ab = Math.max(0, fresh.popularidade.classes.classe_ab - 5);
        fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 5);
      } else if (customData.idade && customData.idade > 70) {
        fresh.popularidade.classes.classe_de = Math.max(0, fresh.popularidade.classes.classe_de - 5);
        fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 5);
      }

      // Dynamic Modifiers for Profession (Buffs & Debuffs)
      if (customData.profissao && PROFESSION_PROFILES[customData.profissao]) {
        const profImpact = PROFESSION_PROFILES[customData.profissao]?.impactoInicial;
        if (profImpact?.classes) {
          Object.entries(profImpact.classes).forEach(([cls, delta]) => {
            const key = cls as SocialClass;
            fresh.popularidade.classes[key] = Math.max(5, Math.min(95, fresh.popularidade.classes[key] + (delta || 0)));
          });
        }
        if (profImpact?.grupos) {
          Object.entries(profImpact.grupos).forEach(([grp, delta]) => {
            const key = grp as SpecialGroup;
            fresh.popularidade.grupos[key] = Math.max(5, Math.min(95, (fresh.popularidade.grupos[key] || 50) + (delta || 0)));
          });
        }
        if (profImpact?.governabilidade) {
          fresh.congresso.relacaoPresidenteCamara = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteCamara + profImpact.governabilidade));
          fresh.congresso.relacaoPresidenteSenado = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteSenado + profImpact.governabilidade));
        }
        if (profImpact?.stfHarmonia) {
          fresh.stf.climaHarmonia = Math.max(15, Math.min(95, fresh.stf.climaHarmonia + profImpact.stfHarmonia));
        }
        if (profImpact?.mercadoConfianca) {
          fresh.economia.confiancaEmpresarial = Math.max(15, Math.min(95, fresh.economia.confiancaEmpresarial + profImpact.mercadoConfianca));
        }
        if (profImpact?.orcamento) {
          fresh.economia.orcamentoLivre = Math.max(5, fresh.economia.orcamentoLivre + profImpact.orcamento);
        }
      }

      // Dynamic Modifiers for Ideology (Buffs & Debuffs)
      if (customData.ideologia && IDEOLOGY_PROFILES[customData.ideologia as Ideology]) {
        const ideoImpact = IDEOLOGY_PROFILES[customData.ideologia as Ideology]?.impactoInicial;
        if (ideoImpact?.classes) {
          Object.entries(ideoImpact.classes).forEach(([cls, delta]) => {
            const key = cls as SocialClass;
            fresh.popularidade.classes[key] = Math.max(5, Math.min(95, fresh.popularidade.classes[key] + (delta || 0)));
          });
        }
        if (ideoImpact?.grupos) {
          Object.entries(ideoImpact.grupos).forEach(([grp, delta]) => {
            const key = grp as SpecialGroup;
            fresh.popularidade.grupos[key] = Math.max(5, Math.min(95, (fresh.popularidade.grupos[key] || 50) + (delta || 0)));
          });
        }
        if (ideoImpact?.governabilidade) {
          fresh.congresso.relacaoPresidenteCamara = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteCamara + ideoImpact.governabilidade));
          fresh.congresso.relacaoPresidenteSenado = Math.max(10, Math.min(95, fresh.congresso.relacaoPresidenteSenado + ideoImpact.governabilidade));
        }
        if (ideoImpact?.stfHarmonia) {
          fresh.stf.climaHarmonia = Math.max(15, Math.min(95, fresh.stf.climaHarmonia + ideoImpact.stfHarmonia));
        }
        if (ideoImpact?.mercadoConfianca) {
          fresh.economia.confiancaEmpresarial = Math.max(15, Math.min(95, fresh.economia.confiancaEmpresarial + ideoImpact.mercadoConfianca));
        }
        if (ideoImpact?.orcamento) {
          fresh.economia.orcamentoLivre = Math.max(5, fresh.economia.orcamentoLivre + ideoImpact.orcamento);
        }
      }

      // Recalcular aprovação inicial demográfica baseada nas novas pontuações de classe
      const weightedInit = Math.round(
        (fresh.popularidade.classes.classe_ab * 0.10) +
        (fresh.popularidade.classes.classe_c * 0.40) +
        (fresh.popularidade.classes.classe_de * 0.50)
      );
      fresh.popularidade.geral = Math.max(5, Math.min(95, weightedInit));
      fresh.popularidade.rejeicao = Math.max(5, Math.min(95, 100 - fresh.popularidade.geral - 8));

      // Modifiers for skin color
      if (customData.corPele) {
        if (['614335', 'd08b5b', 'ae5d29'].includes(customData.corPele)) {
          fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
        }
      }

      if (customData.promessas) {
        fresh.promessas = customData.promessas
          .map(id => AVAILABLE_PROMISES.find(p => p.id === id))
          .filter(Boolean) as any;
          
        // Apply initial modifiers based on all 16 campaign promises
        customData.promessas.forEach(id => {
          if (id === 'pib') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 20);
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 20);
            fresh.popularidade.classes.classe_de = Math.max(5, fresh.popularidade.classes.classe_de - 10);
          } else if (id === 'desemprego') {
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 15);
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 15);
            fresh.popularidade.grupos.sindicatos = Math.min(100, fresh.popularidade.grupos.sindicatos + 10);
          } else if (id === 'inflacao') {
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 10);
          } else if (id === 'superavit') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 25);
            fresh.economia.confiancaEmpresarial = Math.min(100, fresh.economia.confiancaEmpresarial + 15);
            fresh.popularidade.classes.classe_de = Math.max(5, fresh.popularidade.classes.classe_de - 15);
            fresh.popularidade.grupos.servidores = Math.max(5, fresh.popularidade.grupos.servidores - 20);
          } else if (id === 'dolar') {
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 15);
            fresh.popularidade.classes.classe_ab = Math.min(100, fresh.popularidade.classes.classe_ab + 15);
            fresh.popularidade.grupos.agro = Math.max(5, fresh.popularidade.grupos.agro - 10);
          } else if (id === 'orcamento_livre') {
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 20);
            fresh.popularidade.grupos.sindicatos = Math.min(100, fresh.popularidade.grupos.sindicatos + 15);
            fresh.popularidade.grupos.mercado = Math.max(5, fresh.popularidade.grupos.mercado - 15);
          } else if (id === 'salario_minimo') {
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 25);
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 20);
            fresh.popularidade.grupos.empresarios = Math.max(5, fresh.popularidade.grupos.empresarios - 15);
          } else if (id === 'educacao') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 30);
            fresh.popularidade.grupos.servidores = Math.min(100, fresh.popularidade.grupos.servidores + 10);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 10);
          } else if (id === 'saude') {
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 15);
            fresh.popularidade.grupos.servidores = Math.min(100, fresh.popularidade.grupos.servidores + 15);
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
          } else if (id === 'popularidade') {
            fresh.popularidade.geral = Math.min(100, fresh.popularidade.geral + 15);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 10);
            fresh.congresso.relacaoPresidenteCamara = Math.max(10, fresh.congresso.relacaoPresidenteCamara - 10);
            fresh.congresso.relacaoPresidenteSenado = Math.max(10, fresh.congresso.relacaoPresidenteSenado - 10);
          } else if (id === 'governabilidade') {
            fresh.congresso.relacaoPresidenteCamara = Math.min(100, fresh.congresso.relacaoPresidenteCamara + 20);
            fresh.congresso.relacaoPresidenteSenado = Math.min(100, fresh.congresso.relacaoPresidenteSenado + 20);
            fresh.popularidade.geral = Math.max(5, fresh.popularidade.geral - 10);
          } else if (id === 'anticorrupcao') {
            fresh.popularidade.classes.classe_ab = Math.min(100, fresh.popularidade.classes.classe_ab + 20);
            fresh.popularidade.grupos.advogados = Math.min(100, fresh.popularidade.grupos.advogados + 20);
            if (fresh.pgr) fresh.pgr.alinhamentoGoverno = Math.min(100, (fresh.pgr.alinhamentoGoverno || 60) + 15);
            (fresh.partidos || []).forEach(p => {
              if (p.posicaoAtual === 'centrao') p.lealdade = Math.max(10, p.lealdade - 20);
            });
          } else if (id === 'stf_harmonia') {
            fresh.stf.climaHarmonia = Math.min(100, fresh.stf.climaHarmonia + 25);
            fresh.popularidade.grupos.advogados = Math.min(100, fresh.popularidade.grupos.advogados + 15);
            fresh.popularidade.grupos.evangelicos = Math.max(5, fresh.popularidade.grupos.evangelicos - 10);
          } else if (id === 'seguranca') {
            fresh.popularidade.grupos.militares_seguranca = Math.min(100, fresh.popularidade.grupos.militares_seguranca + 35);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 10);
            fresh.popularidade.grupos.sindicatos = Math.max(5, fresh.popularidade.grupos.sindicatos - 20);
            fresh.popularidade.grupos.professores = Math.max(5, fresh.popularidade.grupos.professores - 15);
          } else if (id === 'agro') {
            fresh.popularidade.grupos.agro = Math.min(100, fresh.popularidade.grupos.agro + 35);
            fresh.popularidade.grupos.professores = Math.max(5, fresh.popularidade.grupos.professores - 20);
            fresh.economia.reservaInternacional = Number(((fresh.economia.reservaInternacional || 350) + 1.0).toFixed(1));
          } else if (id === 'ecologia') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 30);
            fresh.popularidade.grupos.agro = Math.max(5, fresh.popularidade.grupos.agro - 25);
            fresh.economia.reservaInternacional = Number(((fresh.economia.reservaInternacional || 350) + 0.5).toFixed(1));
          } else if (id === 'infraestrutura') {
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 20);
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 20);
            fresh.economia.confiancaEmpresarial = Math.min(100, fresh.economia.confiancaEmpresarial + 15);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.infraestrutura = Math.min(100, fresh.indicadoresSociais.infraestrutura + 6);
          } else if (id === 'reforma_tributaria') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 25);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 15);
            fresh.popularidade.classes.classe_ab = Math.max(5, fresh.popularidade.classes.classe_ab - 15);
            fresh.congresso.relacaoPresidenteCamara = Math.max(10, fresh.congresso.relacaoPresidenteCamara - 10);
            fresh.congresso.relacaoPresidenteSenado = Math.max(10, fresh.congresso.relacaoPresidenteSenado - 10);
          } else if (id === 'habitacao_saneamento') {
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 25);
            fresh.popularidade.grupos.operarios = Math.min(100, fresh.popularidade.grupos.operarios + 20);
            fresh.popularidade.grupos.mercado = Math.max(5, fresh.popularidade.grupos.mercado - 10);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.pobrezaExtrema = Math.max(1.0, fresh.indicadoresSociais.pobrezaExtrema - 0.4);
            fresh.indicadoresSociais.saudePublica = Math.min(100, fresh.indicadoresSociais.saudePublica + 4);
          } else if (id === 'ciencia_tecnologia') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 35);
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 15);
            fresh.popularidade.grupos.militares_seguranca = Math.max(5, fresh.popularidade.grupos.militares_seguranca - 10);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.educacaoIdeb = Math.min(100, fresh.indicadoresSociais.educacaoIdeb + 4);
          } else if (id === 'reforma_politica') {
            fresh.popularidade.geral = Math.min(100, fresh.popularidade.geral + 25);
            fresh.popularidade.classes.classe_ab = Math.min(100, fresh.popularidade.classes.classe_ab + 20);
            (fresh.partidos || []).forEach(p => {
              if (p.posicaoAtual === 'centrao' || p.posicaoAtual === 'oposicao') {
                p.lealdade = Math.max(5, p.lealdade - 20);
              }
            });
          } else if (id === 'defesa_nacional') {
            fresh.popularidade.grupos.militares_seguranca = Math.min(100, fresh.popularidade.grupos.militares_seguranca + 40);
            fresh.popularidade.grupos.professores = Math.max(5, fresh.popularidade.grupos.professores - 20);
            fresh.popularidade.classes.classe_de = Math.max(5, fresh.popularidade.classes.classe_de - 15);
          } else if (id === 'politica_externa_multilateral') {
            fresh.economia.reservaInternacional = Number(((fresh.economia.reservaInternacional || 350) + 2.0).toFixed(1));
            fresh.popularidade.grupos.empresarios = Math.min(100, fresh.popularidade.grupos.empresarios + 10);
            fresh.popularidade.grupos.mercado = Math.max(5, fresh.popularidade.grupos.mercado - 10);
            fresh.popularidade.classes.classe_ab = Math.max(5, fresh.popularidade.classes.classe_ab - 10);
          } else if (id === 'povos_indigenas') {
            fresh.popularidade.grupos.professores = Math.min(100, fresh.popularidade.grupos.professores + 35);
            fresh.popularidade.grupos.agro = Math.max(5, fresh.popularidade.grupos.agro - 30);
            if (!fresh.indicadoresSociais) fresh.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
            fresh.indicadoresSociais.meioAmbiente = Math.min(100, fresh.indicadoresSociais.meioAmbiente + 6);
          }
        });
      }
    }
    if (fresh.cargoJogavel === 'PREFEITO' || fresh.cargoJogavel === 'GOVERNADOR') {
      fresh.isNegotiatingMinisterios = false;
    }
    fresh = bindEntityToOffice(fresh);
    setGameState(fresh);
    if (fresh.cargoJogavel === 'PREFEITO') {
      setActiveTab('dossie');
      showToast(`Mandato municipal iniciado em ${fresh.municipioNome || 'sua cidade'}! Dossiê do Prefeito carregado.`);
    } else if (fresh.cargoJogavel === 'GOVERNADOR') {
      setActiveTab('dossie');
      showToast(`Mandato estadual iniciado em ${fresh.jogadorGovernador?.estado || 'seu estado'}! Dossiê do Governador carregado.`);
    } else {
      setActiveTab('gabinete');
      showToast(`Novo mandato iniciado! Boa sorte na Presidência da República.`);
    }
  };

  const handleLoadGame = (savedState: GameState) => {
    if (savedState.cargoJogavel === 'PREFEITO' || savedState.cargoJogavel === 'GOVERNADOR') {
      setActiveTab('dossie');
    } else {
      setActiveTab('gabinete');
    }
    setGameState(savedState);
    sound.playClick();
  };

  if (!gameState) {
    return (
      <MainMenu
        onStartNewGame={handleStartNewGame}
        onLoadGame={handleLoadGame}
      />
    );
  }

  const currentThemeId = TAB_THEMES[activeTab] || 'gabinete';
  const currentTheme = THEMES[currentThemeId] || THEMES.gabinete;

  const pendingSanctionsCount = gameState.leis.filter(l => l.status === 'aguardando_sancao').length;
  const readyVotingCount = gameState.leis.filter(l => l.status === 'pronta_votacao' || l.status === 'disponivel').length;

  const isElectoralPeriod = (gameState.mes >= 37 && gameState.mes <= 48) || (gameState.mes >= 85 && gameState.mes <= 96);

  let navTabs: Array<{ id: string; label: string; icon: any; count: any }> = [];

  if (gameState.cargoJogavel === 'PREFEITO') {
    navTabs = [
      { 
        id: 'dossie', 
        label: 'Dossiê do Prefeito', 
        icon: Building2, 
        count: null 
      },
      {
        id: 'secretarias',
        label: 'Secretarias',
        icon: Briefcase,
        count: null
      }
    ];
  } else if (gameState.cargoJogavel === 'GOVERNADOR') {
    navTabs = [
      { 
        id: 'dossie', 
        label: 'Dossiê do Governador', 
        icon: Landmark, 
        count: null 
      },
      {
        id: 'secretarias',
        label: 'Secretarias',
        icon: Briefcase,
        count: null
      }
    ];
  } else {
    navTabs = [
      { 
        id: 'gabinete', 
        label: 'Gabinete', 
        icon: Building2, 
        count: gameState.decisoesPendentes.length + pendingSanctionsCount 
      },
      { 
        id: 'congresso', 
        label: 'Congresso', 
        icon: Landmark, 
        count: readyVotingCount + pendingSanctionsCount > 0 ? readyVotingCount + pendingSanctionsCount : null 
      },
      ...(isElectoralPeriod ? [{ id: 'campanha', label: 'Campanha', icon: Vote, count: 'TSE' }] : []),
      { id: 'economia', label: 'Economia', icon: DollarSign, count: null },
      { id: 'social', label: 'PAC', icon: TrendingUp, count: null },
      { id: 'federacao', label: 'Regiões', icon: MapPin, count: null },
      { id: 'ministerios', label: 'Ministérios', icon: Briefcase, count: null },
      { id: 'opiniao', label: 'Opinião', icon: Users, count: null },
      { id: 'stf', label: 'STF', icon: Scale, count: null },
      { id: 'pgr', label: 'PGR', icon: ShieldAlert, count: (gameState.inqueritosMPF || []).length > 0 ? (gameState.inqueritosMPF || []).length : null },
      { id: 'geopolitica', label: 'Geopolítica', icon: Globe, count: null }
    ];
  }

  const targetBargainParty = gameState.partidos.find(p => p.id === activeBargainPartyId);

  return (
    <div 
      style={{
        background: 'radial-gradient(ellipse at 50% 20%, #1a100a 0%, #0c0603 60%, #050201 100%)',
      }}
      className="h-screen text-slate-100 flex flex-col overflow-hidden selection:bg-[#d4af37]/30 selection:text-amber-200"
    >
      {/* Top Header */}
      <Header
        state={gameState}
        onAdvanceMonth={handleAdvanceMonth}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onExitToMenu={() => setGameState(null)}
        onOpenTutorial={() => setIsTutorialOpen(true)}
        onOpenMonthlyNewspaper={() => setIsMonthlyNewspaperOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleDebugMode={handleToggleDebugMode}
        onOpenDebugEventLauncher={() => setIsDebugEventLauncherOpen(true)}
        onOpenDebugLawEditor={() => setIsDebugLawEditorOpen(true)}
        onOpenDebugEntityEditor={() => setDebugEditorEntityId('new')}
        onOpenDebugTraitEditor={() => {
          setDebugTraitId(null);
          setIsDebugTraitEditorOpen(true);
        }}
        onOpenDebugPhotoLibrary={() => {
          setDebugPhotoSelectCallback(null);
          setIsDebugPhotoLibraryOpen(true);
        }}
        onOpenUnifiedDebugHub={() => setIsUnifiedDebugHubOpen(true)}
        onSaveBaseGame={() => {
          sound.playSuccess();
          saveBaseGameParameters(gameState);
          showToast('💾 Jogo Base Atualizado! Gravado em src/data/customBaseParameters.json (Pronto para exportar no Vercel)');
        }}
      />

      {/* Static Compact Square Vertical Navigation Rail on the Right (No Scrollbar) */}
      <nav 
        style={{
          background: 'linear-gradient(180deg, #2a170d 0%, #170c06 50%, #0c0502 100%)',
          borderLeft: '2px solid #d4af37',
          boxShadow: '-6px 0 25px rgba(0, 0, 0, 0.9), inset 1px 0 0 rgba(255, 235, 160, 0.15)'
        }}
        className="fixed top-14 right-0 bottom-0 w-12 sm:w-14 z-40 flex flex-col justify-center items-center gap-1.5 py-2 px-1 select-none overflow-visible"
      >
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isL = tab.id === 'loa';
          const isActive = !isL && activeTab === tab.id;
          return (
            <div key={tab.id} className="relative group shrink-0">
              <button
                type="button"
                title={tab.label}
                onClick={() => {
                  sound.playClick();
                  if (isL) {
                    setIsAnnualBudgetModalOpen(true);
                  } else {
                    setActiveTab(tab.id as any);
                  }
                }}
                style={{
                  background: isActive
                    ? 'linear-gradient(180deg, #66391d 0%, #401e0d 50%, #240e04 100%)'
                    : 'linear-gradient(180deg, #442614 0%, #271408 50%, #150903 100%)',
                  borderLeft: isActive
                    ? '2px solid #ffd700'
                    : '1.5px solid rgba(212, 175, 55, 0.45)',
                  borderRight: isActive
                    ? '3.5px solid #ffd700'
                    : '1.5px solid rgba(212, 175, 55, 0.45)',
                  borderTop: isActive
                    ? '2.5px solid rgba(255, 235, 160, 0.8)'
                    : '2px solid rgba(255, 235, 160, 0.35)',
                  borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)',
                  boxShadow: isActive
                    ? 'inset 0 1px 2px rgba(255, 255, 255, 0.35), 0 0 10px rgba(212, 175, 55, 0.4), 0 4px 8px rgba(0, 0, 0, 0.8)'
                    : 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 2px 5px rgba(0, 0, 0, 0.6)',
                }}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-md flex items-center justify-center transition-all cursor-pointer select-none ${
                  isActive
                    ? 'brightness-125 scale-105'
                    : 'hover:brightness-125 hover:scale-105 active:scale-95'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-amber-200' : 'text-amber-400/80'} />
              </button>

              {/* Badge Notification Indicator */}
              {tab.count !== null && tab.count !== undefined && tab.count !== '' && (
                <span 
                  style={{
                    background: isActive ? '#ffd700' : '#180d06',
                    color: isActive ? '#000' : '#ffd700',
                    border: isActive ? '1px solid #78350f' : '1px solid #f59e0b'
                  }}
                  className="absolute -top-1.5 -right-1.5 min-w-[15px] h-3.5 px-0.5 rounded-full font-sans font-black text-[8px] leading-none flex items-center justify-center shadow-md pointer-events-none"
                >
                  {tab.count}
                </span>
              )}

              {/* Tooltip on Hover (Pops out to the left) */}
              <div 
                style={{
                  background: 'linear-gradient(180deg, #3d2212 0%, #1a0c06 100%)',
                  border: '1.5px solid #d4af37',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 235, 160, 0.2)',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
                }}
                className="absolute right-full mr-2 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-serif font-black tracking-wider text-amber-100 uppercase whitespace-nowrap z-50 pointer-events-none shadow-2xl"
              >
                <span>{tab.label}</span>
                {tab.count !== null && tab.count !== undefined && tab.count !== '' && (
                  <span className="px-1 rounded bg-[#ffd700] text-slate-950 text-[9px] font-sans font-black">
                    {tab.count}
                  </span>
                )}
                {/* Arrow indicator pointing to button */}
                <div 
                  style={{
                    borderTop: '5px solid transparent',
                    borderBottom: '5px solid transparent',
                    borderLeft: '5px solid #d4af37'
                  }}
                  className="absolute left-full top-1/2 -translate-y-1/2 w-0 h-0"
                />
              </div>
            </div>
          );
        })}
      </nav>

      {/* Main Grand Strategy Body */}
      <div className="flex-1 flex flex-row pt-14 mr-12 sm:mr-14 overflow-hidden relative">
        
        {/* Central Operations Viewport (Full Screen Width except right sidebar) */}
        <main className={`flex-1 w-full h-full p-4 sm:p-6 overflow-y-auto scrollbar-thin flex flex-col space-y-4 relative ${currentTheme.bgClass} ${currentTheme.themeClass} theme-transition`}>
          {currentTheme.glow}
          {currentTheme.watermark}
          <div className="relative z-10 w-full flex flex-col space-y-4 flex-1">
            <ImpeachmentBanner state={gameState} />

            {/* Active Tab Screen */}
            <div className="flex-1 w-full">
            {activeTab === 'federacao' && (
              <FederacaoTab
                state={gameState}
                onUpdateGameState={setGameState}
                initialUf={navTargetUf}
                initialMunicipalityId={navTargetMuniId}
                initialMunicipalityNome={navTargetMuniNome}
                navTargetKey={navTargetKey}
              />
            )}

            {activeTab === 'economia' && (
              <EconomiaTab
                state={gameState}
                onUpdateTaxRate={handleUpdateTaxRate}
                onUpdateInfraInvestment={handleUpdateInfraInvestment}
                onGovernmentActionOnSegment={handleGovernmentActionOnSegment}
                initialTargetSegmentId={targetEconomySegmentId}
                onUpdateGameState={setGameState}
                onOpenLoa={() => setIsAnnualBudgetModalOpen(true)}
                onNavigateToMunicipality={(uf, muniId, muniNome) => {
                  setNavTargetUf(uf);
                  setNavTargetMuniId(muniId);
                  setNavTargetMuniNome(muniNome);
                  setNavTargetKey(Date.now());
                  setActiveTab('federacao');
                  showToast(`Abrindo Janela de ${muniNome || muniId} (${uf})...`);
                }}
              />
            )}

            {activeTab === 'macrorregiao' && (
              <MacrorregiaoTab
                state={gameState}
                onUpdateState={(newState) => setGameState(newState)}
              />
            )}

            {activeTab === 'geopolitica' && (
              <GeopoliticaTab
                state={gameState}
                onUpdateState={(newState) => setGameState(newState)}
              />
            )}

            {activeTab === 'gabinete' && (
              <GabineteTab
                state={gameState}
                onApplyDecision={handleApplyDecision}
                onOpenVotingModal={handleOpenVotingModal}
                onOpenSancaoModal={(lawId) => {
                  const law = gameState.leis.find(l => l.id === lawId);
                  if (law) setActiveSancaoLaw(law);
                }}
              />
            )}

            {activeTab === 'congresso' && (
              <CongressoTab
                state={gameState}
                onLiberarEmendas={handleLiberarEmendas}
                onNegociarComPartido={handleNegociarComPartido}
                onPautarLei={handlePautarLei}
                onOpenVotingModal={handleOpenVotingModal}
                onOpenSancaoModal={(lawId) => {
                  const law = gameState.leis.find(l => l.id === lawId);
                  if (law) setActiveSancaoLaw(law);
                }}
                onOpenVetoModal={(lawId) => {
                  const law = gameState.leis.find(l => l.id === lawId);
                  if (law) setActiveVetoLaw(law);
                }}
                onSetOrientacaoGoverno={handleSetOrientacaoGoverno}
                onOpenBargainModal={(partyId, lawId) => {
                  setActiveBargainPartyId(partyId);
                  setBargainPreselectedLawId(lawId);
                }}
                onUpdateState={(newState) => setGameState(newState)}
              />
            )}

            {activeTab === 'social' && (
              <SocialTab
                state={gameState}
                onUpdateState={(newState) => setGameState(newState)}
                onNavigateToTab={handleNavigateToTab}
                onGovernmentActionOnSegment={handleGovernmentActionOnSegment}
              />
            )}

            {activeTab === 'ministerios' && (
              <MinisteriosTab
                state={gameState}
                onReplaceMinister={handleReplaceMinister}
                onFireMinister={handleFireMinister}
                onExecuteMinisterProject={handleExecuteMinisterProject}
                onOpenMinisterialManagement={() => setIsMinisterialManagementOpen(true)}
              />
            )}

            {activeTab === 'opiniao' && (
              <OpiniaoTab state={gameState} />
            )}

            {activeTab === 'stf' && (
              <STFTab
                state={gameState}
                onHarmonizeSTF={handleHarmonizeSTF}
                onUpdateState={(newState) => setGameState(newState)}
                onJudicializeLaw={handleJudicializarSTF}
                autoOpenNomination={autoOpenSTF}
                onCloseAutoOpen={() => setAutoOpenSTF(false)}
              />
            )}

            {activeTab === 'pgr' && (
              <PGRTab
                state={gameState}
                onUpdateState={(newState) => setGameState(newState)}
                showToast={showToast}
                autoOpenNomination={autoOpenPGR}
                onCloseAutoOpen={() => setAutoOpenPGR(false)}
              />
            )}

            {activeTab === 'campanha' && (
              <CampanhaTab
                state={gameState}
                onUpdateState={setGameState}
              />
            )}

            {/* Tela Limpa: Dossiê Oficial da Autoridade Jogada (Prefeito ou Governador) */}
            {activeTab === 'dossie' && (
              <DossieEntidadeJogavelScreen
                state={gameState}
                onUpdateState={setGameState}
                onNavigateToSecretarias={() => setActiveTab('secretarias')}
              />
            )}

            {activeTab === 'secretarias' && gameState.cargoJogavel === 'GOVERNADOR' && (
              <GovernadorSecretariasTab
                state={gameState}
                onUpdateState={setGameState}
                onNavigateToPalacio={() => setActiveTab('palacio')}
              />
            )}

            {activeTab === 'secretarias' && gameState.cargoJogavel === 'PREFEITO' && (
              <PrefeituraSecretariasTab
                state={gameState}
                onUpdateState={setGameState}
                onNavigateToPrefeitura={() => setActiveTab('prefeitura')}
              />
            )}
          </div>
          </div>
        </main>
      </div>

      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/80 text-amber-300 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <Sparkles size={16} className="text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Ministerial Management Modal */}
      {isMinisterialManagementOpen && (
        <MinisterialManagementModal 
          state={gameState} 
          onAppoint={(pastaId, deputy) => {
            handleReplaceMinister(pastaId, deputy);
          }}
          onClose={() => {
            setIsMinisterialManagementOpen(false);
            if (gameState.isNegotiatingMinisterios) {
              setGameState(s => ({ ...s, isNegotiatingMinisterios: false }));
            }
          }}
        />
      )}

      {/* Voting Roll-Call Modal */}
      {activeVotingLaw && (
        <VotingModal
          law={activeVotingLaw}
          state={gameState}
          onClose={() => setActiveVotingLaw(null)}
          onFinishVoting={handleFinishVoting}
          onSetOrientacaoGoverno={handleSetOrientacaoGoverno}
          onOpenBargain={(partyId, lawId) => {
            setActiveVotingLaw(null);
            setActiveBargainPartyId(partyId);
            setBargainPreselectedLawId(lawId);
          }}
          onOpenSancao={(lawId) => {
            const law = gameState.leis.find(l => l.id === lawId);
            if (law) setActiveSancaoLaw(law);
          }}
        />
      )}

      {/* Presidential Sanction / Veto Modal (Art. 66 CF/88) */}
      {activeSancaoLaw && (
        <SancaoVetoModal
          law={activeSancaoLaw}
          state={gameState}
          onClose={() => setActiveSancaoLaw(null)}
          onSancionar={handleSancionar}
          onVetarTotal={handleVetarTotal}
          onVetarParcial={handleVetarParcial}
          onJudicializarSTF={handleJudicializarSTF}
        />
      )}

      {/* Joint Congress Session for Veto Deliberation Modal (Art. 66, §4º CF/88) */}
      {activeVetoLaw && (
        <VetoDeliberationModal
          law={activeVetoLaw}
          state={gameState}
          onClose={() => setActiveVetoLaw(null)}
          onFinishDeliberation={handleDeliberarVeto}
          onOpenBargain={(partyId, lawId) => {
            setActiveVetoLaw(null);
            setActiveBargainPartyId(partyId);
            setBargainPreselectedLawId(lawId);
          }}
          onJudicializarSTF={handleJudicializarSTF}
        />
      )}

      {/* D20 Roll Modal for STF Judicialization */}
      {d20ModalData && (
        <D20RollModal
          d20Result={d20ModalData.d20Result}
          lawTitle={d20ModalData.lawTitle}
          onClose={() => setD20ModalData(null)}
        />
      )}

      {/* Political Bargaining & Planalto Backroom Modal */}
      {targetBargainParty && (
        <BargainModal
          party={targetBargainParty}
          state={gameState}
          preselectedLawId={bargainPreselectedLawId}
          onClose={() => {
            setActiveBargainPartyId(null);
            setBargainPreselectedLawId(undefined);
          }}
          onSealAgreement={handleSealBargainAgreement}
        />
      )}

      {/* Annual Budget Plan (PLOA / LOA) Modal */}
      {isAnnualBudgetModalOpen && (
        <AnnualBudgetModal
          state={gameState}
          onClose={() => setIsAnnualBudgetModalOpen(false)}
          onUpdateState={(newState) => setGameState(newState)}
          onToast={showToast}
        />
      )}

      {/* Game Over / Victory / Mandate Completion Modal */}
      {gameState.statusJogo !== 'jogando' && gameState.statusJogo !== 'aguardando_reeleicao' && (
        <GameOverModal
          state={gameState}
          onRestart={() => setGameState(null)}
        />
      )}

      {/* Reelection Modal */}
      {gameState.statusJogo === 'aguardando_reeleicao' && (
        <ReelectionModal
          state={gameState}
          onComplete={(win, newState) => {
            if (win) {
              setGameState({
                ...newState,
                statusJogo: 'jogando',
                mandatoAtual: 2,
                noticiasRecentes: [
                  {
                    manchete: `🔥 VITÓRIA NAS URNAS! Presidente ${newState.presidente.sobrenome} é reeleito para mais 4 anos no Palácio do Planalto!`,
                    jornal: 'TSE Oficial',
                    tipo: 'boa'
                  },
                  ...(newState.noticiasRecentes || [])
                ]
              });
              sound.playVictory();
            } else {
              setGameState({
                ...newState,
                statusJogo: 'derrota_eleitoral',
                resultadoFinal: {
                  pontuacao: Math.round(newState.popularidade.geral * 5 + newState.economia.pibGrowth * 20),
                  tituloConquistado: 'Oposição Vence as Eleições',
                  motivoFim: 'Você foi derrotado nas urnas! A população preferiu a mudança, encerrando seu ciclo político.',
                  destaques: [
                    '4 anos de mandato (Não reeleito)',
                    `PIB final: ${newState.economia.pibGrowth}%`,
                    `Aprovação nas urnas insuficiente`
                  ]
                }
              });
              sound.playDefeat();
            }
          }}
        />
      )}

      {/* Monthly Newspaper Modal */}
      {isMonthlyNewspaperOpen && gameState && (
        <MonthlyNewspaperModal
          state={gameState}
          onClose={() => setIsMonthlyNewspaperOpen(false)}
        />
      )}

      {/* Block Nomination Popup (STF / PGR) */}
      {nominationBlock && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-500/60 rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-5 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <Scale size={32} />
              </div>
              <h3 className="text-lg font-bold font-cinzel text-slate-100 uppercase tracking-wide">
                Exigência Constitucional (CF/88)
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {nominationBlock === 'stf' ? (
                  "Há vaga(s) em aberto no Supremo Tribunal Federal (STF). Pela Carta de 1988, o Chefe de Estado não pode postergar a indicação de ministros para a suprema corte, devendo indicar juristas de notável saber jurídico e reputação ilibada."
                ) : (
                  "O mandato bienal constitucional do Procurador-Geral da República (PGR) expirou. É obrigação do Presidente reconduzir o atual PGR ou indicar um novo nome dentre a carreira para sabatina no Senado."
                )}
              </p>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono text-amber-300/90 text-left">
                <strong>Efeito de Bloqueio:</strong> Você não pode avançar para o próximo mês da presidência com cargos fundamentais da República vagos ou expirados.
              </div>
            </div>
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex gap-2">
              <button
                onClick={() => {
                  sound.playClick();
                  setNominationBlock(null);
                }}
                className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  if (nominationBlock === 'stf') {
                    setActiveTab('stf');
                    setAutoOpenSTF(true);
                  } else {
                    setActiveTab('pgr');
                    setAutoOpenPGR(true);
                  }
                  setNominationBlock(null);
                }}
                className="flex-1 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black text-xs cursor-pointer shadow-lg shadow-amber-950/20"
              >
                Realizar Nomeação
              </button>
            </div>
          </div>
        </div>
      )}

      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Modal de Delação Premiada da PGR */}
      {gameState?.eventoDelacaoPremiadaAtivo && (
        <DelacaoPremiadaModal
          delacao={gameState.eventoDelacaoPremiadaAtivo}
          onFalarComPGR={handleDelacaoFalarComPGR}
          onIgnorar={handleDelacaoIgnorar}
        />
      )}

      {/* Modal de Audiência Reservada com a PGR */}
      {gameState?.eventoConversaPGRAtivo && (
        <ConversaPGRDelacaoModal
          conversa={gameState.eventoConversaPGRAtivo}
          onEscolherOpcao={handleEscolherOpcaoConversaPGR}
          onDesistir={() => setGameState(p => p ? ({ ...p, eventoConversaPGRAtivo: null }) : p)}
        />
      )}

      {/* Modal de Recusa de Audiência pela PGR */}
      {gameState?.eventoRecusaPGRAtivo && (
        <RecusaPGRModal
          recusa={gameState.eventoRecusaPGRAtivo}
          onConfirm={handleFecharRecusaPGR}
        />
      )}

      {/* Modal de Escândalo: Presidente Tenta Interferir na Investigação (-25% popularidade) */}
      {gameState?.eventoInterferenciaPGRAtivo && (
        <InterferenciaPGRModal
          interferencia={gameState.eventoInterferenciaPGRAtivo}
          onConfirm={handleFecharInterferenciaPGR}
        />
      )}

      {/* Modal de Evento / Despacho Executivo Interativo */}
      {gameState?.eventoAtivoPopup && (
        <ExecutiveEventModal
          decision={gameState.eventoAtivoPopup}
          onApplyDecision={handleApplyDecision}
          onClose={() => setGameState(s => s ? ({ ...s, eventoAtivoPopup: null }) : s)}
          cargo={gameState.cargoJogavel}
        />
      )}

      {/* Settings Modal (Audio, Manual, Saves, Balanço) */}
      {gameState && isSettingsOpen && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          state={gameState}
          onUpdateState={(nextState) => setGameState(nextState)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onExitToMenu={() => {
            setIsSettingsOpen(false);
            setGameState(null);
          }}
          onStartNewGame={() => {
            setIsSettingsOpen(false);
            setGameState(null);
          }}
          onOpenTutorial={() => setIsTutorialOpen(true)}
        />
      )}

      {/* Debug Entity Editor Modal */}
      {gameState && debugEditorEntityId !== null && (
        <DebugEntityEditorModal
          state={gameState}
          entityId={debugEditorEntityId}
          isOpen={debugEditorEntityId !== null}
          onClose={() => setDebugEditorEntityId(null)}
          onSave={handleSaveDebugEntity}
          onCreateEntity={handleCreateDebugEntity}
          onDeleteEntity={handleDeleteDebugEntity}
          onToast={showToast}
        />
      )}

      {/* Debug Trait Editor Modal */}
      {gameState && isDebugTraitEditorOpen && (
        <DebugTraitEditorModal
          state={gameState}
          initialTraitId={debugTraitId}
          isOpen={isDebugTraitEditorOpen}
          onClose={() => setIsDebugTraitEditorOpen(false)}
          onSaveTrait={handleSaveDebugTrait}
          onDeleteTrait={handleDeleteDebugTrait}
          onRestoreTraits={handleRestoreDebugTraits}
          onOpenSymbolLibrary={(onSelect) => {
            setDebugSymbolSelectCallback(() => onSelect);
            setIsDebugSymbolLibraryOpen(true);
          }}
          onToast={showToast}
        />
      )}

      {/* Debug Photo Library Modal */}
      {gameState && isDebugPhotoLibraryOpen && (
        <DebugPhotoLibraryModal
          state={gameState}
          isOpen={isDebugPhotoLibraryOpen}
          onClose={() => setIsDebugPhotoLibraryOpen(false)}
          onSelectPhoto={debugPhotoSelectCallback || undefined}
          onUpdateState={(nextState) => {
            setGameState(nextState);
            saveGame(nextState);
            saveBaseGameParameters(nextState);
          }}
          onToast={showToast}
        />
      )}

      {/* Debug Event Launcher Modal */}
      {gameState && isDebugEventLauncherOpen && (
        <DebugEventLauncherModal
          isOpen={isDebugEventLauncherOpen}
          onClose={() => setIsDebugEventLauncherOpen(false)}
          state={gameState}
          onUpdateState={(updater) => setGameState(prev => {
            if (!prev) return prev;
            const next = updater(prev);
            saveGame(next);
            saveBaseGameParameters(next);
            return next;
          })}
          onShowToast={showToast}
        />
      )}

      {/* Debug Law Editor Modal */}
      {gameState && isDebugLawEditorOpen && (
        <DebugLawEditorModal
          isOpen={isDebugLawEditorOpen}
          onClose={() => setIsDebugLawEditorOpen(false)}
          state={gameState}
          onUpdateState={(updater) => setGameState(prev => {
            if (!prev) return prev;
            const next = updater(prev);
            saveGame(next);
            saveBaseGameParameters(next);
            return next;
          })}
          onShowToast={showToast}
        />
      )}

      {/* Unified Debug Hub & Base Parameters Modal */}
      {gameState && isUnifiedDebugHubOpen && (
        <UnifiedDebugHubModal
          isOpen={isUnifiedDebugHubOpen}
          onClose={() => setIsUnifiedDebugHubOpen(false)}
          state={gameState}
          onUpdateGameState={(nextState) => {
            setGameState(nextState);
            saveGame(nextState);
            saveBaseGameParameters(nextState);
          }}
          onOpenEntityEditor={(entityId) => {
            setDebugEditorEntityId(entityId || 'new');
          }}
          onOpenPhotoLibrary={() => {
            setDebugPhotoSelectCallback(null);
            setIsDebugPhotoLibraryOpen(true);
          }}
          onOpenTraitEditor={() => {
            setDebugTraitId(null);
            setIsDebugTraitEditorOpen(true);
          }}
          onOpenEventLauncher={() => setIsDebugEventLauncherOpen(true)}
          onOpenLawEditor={() => setIsDebugLawEditorOpen(true)}
          onOpenPartyFlagEditor={() => setIsDebugPartyFlagEditorOpen(true)}
          onOpenSymbolLibrary={() => {
            setDebugSymbolSelectCallback(null);
            setIsDebugSymbolLibraryOpen(true);
          }}
          onToggleDebugMode={handleToggleDebugMode}
          onShowToast={showToast}
        />
      )}

      {/* Debug Party & Flag Editor Modal */}
      {gameState && isDebugPartyFlagEditorOpen && (
        <DebugPartyFlagEditorModal
          isOpen={isDebugPartyFlagEditorOpen}
          onClose={() => setIsDebugPartyFlagEditorOpen(false)}
          state={gameState}
          onUpdateState={(nextState) => {
            setGameState(nextState);
            saveGame(nextState);
            saveBaseGameParameters(nextState);
          }}
          onOpenSymbolLibrary={(onSelect) => {
            setDebugSymbolSelectCallback(() => onSelect);
            setIsDebugSymbolLibraryOpen(true);
          }}
          onToast={showToast}
        />
      )}

      {/* Debug Symbol Library Modal */}
      {gameState && isDebugSymbolLibraryOpen && (
        <DebugSymbolLibraryModal
          isOpen={isDebugSymbolLibraryOpen}
          onClose={() => {
            setIsDebugSymbolLibraryOpen(false);
            setDebugSymbolSelectCallback(null);
          }}
          state={gameState}
          onSelectSymbol={debugSymbolSelectCallback || undefined}
          onUpdateState={(nextState) => {
            setGameState(nextState);
            saveGame(nextState);
            saveBaseGameParameters(nextState);
          }}
          onToast={showToast}
        />
      )}
    </div>
  );
}
