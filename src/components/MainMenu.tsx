import React, { useState, useEffect } from 'react';
import { GameState, PlayerCargo } from '../types';
import { getSavedGames, deleteGame } from '../utils/storage';
import { getMonthYearLabel } from '../utils/simulation';
import { NewGameModal } from './NewGameModal';
import { TutorialModal } from './TutorialModal';
import { ChangelogModal } from './ChangelogModal';
import { RoadmapModal } from './RoadmapModal';
import { PoliticianPortrait } from './PoliticianPortrait';
import { sound } from '../utils/audio';
import { Play, Trash2, Calendar, Users, Briefcase, BookOpen, AlertTriangle, Sparkles, History, Landmark, Building2, ChevronDown, ChevronUp, FolderArchive, FolderOpen } from 'lucide-react';

interface MainMenuProps {
  onStartNewGame: (scenarioId: string, customData?: any) => void;
  onLoadGame: (state: GameState) => void;
}

const getMandateDisplayData = (save: GameState) => {
  const isPrefeito = save.cargoJogavel === 'PREFEITO';
  const isGovernador = save.cargoJogavel === 'GOVERNADOR';

  if (isPrefeito) {
    const pref = save.jogadorPrefeito;
    const muniNome = pref?.municipioNome || save.municipioNome || 'Município';
    const uf = pref?.uf || (save.localidadeId && save.localidadeId.includes('-') ? save.localidadeId.split('-')[1]?.toUpperCase() : 'SP') || 'SP';
    const nome = pref ? `${pref.nome} ${pref.sobrenome || ''}`.trim() : 'Prefeito Municipal';
    const foto = pref?.foto;
    const partido = pref?.partido || 'MDB';
    const aprovacao = pref?.aprovacaoLocal ?? 60;
    const poderLocal = `${save.pontosPoder ?? 75} PP`;
    const identifier = pref?.id || pref?.characterId || save.localidadeId || pref?.nome || 'prefeito';

    return {
      cargo: 'PREFEITO' as const,
      badgeLabel: 'Prefeitura Municipal',
      badgeIcon: Building2,
      badgeTheme: {
        border: 'border-emerald-500/40',
        bg: 'bg-emerald-950/70',
        text: 'text-emerald-400',
        hoverBorder: 'hover:border-emerald-400',
        topBorder: 'border-t-emerald-500/60',
        gradient: 'linear-gradient(135deg, #10b981 0%, #047857 50%, #064e3b 100%)',
        progressGradient: 'bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-300',
      },
      title: `Prefeito ${nome}`,
      subtitle: `${partido} • Gestão Municipal`,
      location: `${muniNome} (${uf})`,
      foto,
      nome,
      partido,
      dna: pref?.dna,
      identifier,
      aprovacao,
      recursoLabel: 'Poder Local',
      recursoValor: poderLocal,
    };
  }

  if (isGovernador) {
    const gov = save.jogadorGovernador;
    const estado = gov?.estado || 'Estado';
    const uf = gov?.uf || (save.localidadeId?.length === 2 ? save.localidadeId : 'SP');
    const nome = gov ? `${gov.nome} ${gov.sobrenome || ''}`.trim() : 'Governador Estadual';
    const foto = gov?.foto || '/photos/governador_generic.jpg';
    const partido = gov?.partido || 'Republicanos';
    const aprovacao = gov?.aprovacaoLocal ?? 65;
    const caixa = `R$ ${gov?.caixaEstadualMi ?? 450} Mi`;
    const identifier = gov?.id || gov?.characterId || gov?.uf || 'governador';

    return {
      cargo: 'GOVERNADOR' as const,
      badgeLabel: 'Governo do Estado',
      badgeIcon: Landmark,
      badgeTheme: {
        border: 'border-sky-500/40',
        bg: 'bg-sky-950/70',
        text: 'text-sky-400',
        hoverBorder: 'hover:border-sky-400',
        topBorder: 'border-t-sky-500/60',
        gradient: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 50%, #075985 100%)',
        progressGradient: 'bg-gradient-to-r from-sky-600 via-sky-400 to-blue-300',
      },
      title: `Governador ${nome}`,
      subtitle: `${partido} • Executivo Estadual`,
      location: `${estado} (${uf})`,
      foto,
      nome,
      partido,
      dna: gov?.dna,
      identifier,
      aprovacao,
      recursoLabel: 'Caixa Estadual',
      recursoValor: caixa,
    };
  }

  // Presidente da República (default)
  const pres = save.presidente;
  const nome = pres ? `${pres.nome} ${pres.sobrenome || ''}`.trim() : 'Luiz Inácio Lula da Silva';
  const foto = pres?.foto || '/photos/lula.jpg';
  const partido = pres?.partido || 'PT';
  const ideologia = pres?.ideologia ? pres.ideologia.replace('_', ' ') : 'social democrata';
  const aprovacao = save.popularidade?.geral ?? 50;
  const orcamentoLivre = `R$ ${save.economia?.orcamentoLivre ?? 45} Bi`;
  const identifier = pres?.id || pres?.nome || 'presidente';

  return {
    cargo: 'PRESIDENTE' as const,
    badgeLabel: 'Presidência da República',
    badgeIcon: Sparkles,
    badgeTheme: {
      border: 'border-amber-500/40',
      bg: 'bg-amber-950/70',
      text: 'text-amber-400',
      hoverBorder: 'hover:border-amber-400',
      topBorder: 'border-t-amber-500/60',
      gradient: 'linear-gradient(135deg, #d4af37 0%, #aa8226 50%, #5a410c 100%)',
      progressGradient: 'bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-500',
    },
    title: `Presidente ${nome}`,
    subtitle: `${partido} • ${ideologia}`,
    location: `Brasília - DF • Palácio do Planalto`,
    foto,
    nome,
    partido,
    dna: pres?.dna,
    identifier,
    aprovacao,
    recursoLabel: 'Orçamento Livre',
    recursoValor: orcamentoLivre,
  };
};

export const MainMenu: React.FC<MainMenuProps> = ({ onStartNewGame, onLoadGame }) => {
  const [saves, setSaves] = useState<GameState[]>([]);
  const [isSavesOpen, setIsSavesOpen] = useState(false);
  const [isNewGameOpen, setIsNewGameOpen] = useState(false);
  const [selectedCargoToStart, setSelectedCargoToStart] = useState<PlayerCargo>('PRESIDENTE');
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);

  useEffect(() => {
    setSaves(getSavedGames());
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    sound.playClick();
    deleteGame(id);
    setSaves(getSavedGames());
  };

  return (
    <div 
      style={{
        background: 'radial-gradient(circle at 50% 30%, #112818 0%, #030805 100%)',
      }}
      className="min-h-screen relative flex flex-col items-center py-12 px-4 selection:bg-amber-500/30 selection:text-amber-200 overflow-y-auto"
    >
      {/* Immersive Green Concrete Spotlights */}
      <div className="absolute top-0 left-[-10%] w-[50%] h-[80%] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-0 right-[-10%] w-[50%] h-[80%] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />
      
      {/* Decorative Watermarked Wax Seals to sell the state cabinet vibe */}
      <div className="absolute left-10 top-1/3 -translate-y-1/2 opacity-[0.08] w-24 h-24 pointer-events-none transform -rotate-12 border border-slate-400/30 rounded-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-600 shadow-2xl">
        <span className="text-[8px] font-mono tracking-widest font-bold text-white uppercase text-center px-2">República Federativa</span>
      </div>
      <div className="absolute right-12 bottom-20 opacity-[0.06] w-32 h-32 pointer-events-none transform rotate-15 border border-amber-600/20 rounded-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-950 shadow-2xl">
        <span className="text-[10px] font-mono tracking-widest font-bold text-amber-200 uppercase text-center px-4">Gabinete de Estado</span>
      </div>

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-3xl">
        
        {/* Top Metallic Menu Tabs */}
        <div className="flex flex-wrap sm:flex-nowrap gap-3 mb-12 w-full max-w-2xl justify-center">
          <button
            onClick={() => {
              sound.playClick();
              setIsChangelogOpen(true);
            }}
            style={{
              background: 'linear-gradient(180deg, #5c4d39 0%, #3e3120 100%)',
              borderTop: '1.5px solid rgba(251, 191, 36, 0.45)',
              borderLeft: '1px solid rgba(251, 191, 36, 0.3)',
              borderRight: '1px solid rgba(251, 191, 36, 0.2)',
              borderBottom: '3px solid rgba(0, 0, 0, 0.8)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 6px 12px rgba(0, 0, 0, 0.5)',
            }}
            className="flex-1 min-w-[150px] py-2 px-4 rounded-lg text-amber-100/90 text-[11px] font-bold font-sans uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <History size={13} className="text-amber-400 shrink-0" />
            <span>Registro de Alterações</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setIsTutorialOpen(true);
            }}
            style={{
              background: 'linear-gradient(180deg, #5c4d39 0%, #3e3120 100%)',
              borderTop: '1.5px solid rgba(251, 191, 36, 0.45)',
              borderLeft: '1px solid rgba(251, 191, 36, 0.3)',
              borderRight: '1px solid rgba(251, 191, 36, 0.2)',
              borderBottom: '3px solid rgba(0, 0, 0, 0.8)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 6px 12px rgba(0, 0, 0, 0.5)',
            }}
            className="flex-1 min-w-[150px] py-2 px-4 rounded-lg text-amber-100/90 text-[11px] font-bold font-sans uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <BookOpen size={13} className="text-amber-400 shrink-0" />
            <span>Tutorial</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setIsRoadmapOpen(true);
            }}
            style={{
              background: 'linear-gradient(180deg, #5c4d39 0%, #3e3120 100%)',
              borderTop: '1.5px solid rgba(251, 191, 36, 0.45)',
              borderLeft: '1px solid rgba(251, 191, 36, 0.3)',
              borderRight: '1px solid rgba(251, 191, 36, 0.2)',
              borderBottom: '3px solid rgba(0, 0, 0, 0.8)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 6px 12px rgba(0, 0, 0, 0.5)',
            }}
            className="flex-1 min-w-[150px] py-2 px-4 rounded-lg text-amber-100/90 text-[11px] font-bold font-sans uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles size={13} className="text-amber-400 shrink-0" />
            <span>Roadmap Futuro</span>
          </button>
        </div>

        {/* BR DIVERGÊNCIA Gold Bevel Header Logo */}
        <div className="flex flex-col items-center justify-center mb-12 text-center relative max-w-2xl w-full">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <h1 
              style={{
                textShadow: '0 4px 12px rgba(0,0,0,0.9), 0 1px 1px rgba(255,255,255,0.2)',
                background: 'linear-gradient(180deg, #fceebd 0%, #d4af37 50%, #906f1a 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
              className="text-4xl sm:text-5xl md:text-6xl font-black font-cinzel tracking-widest select-none font-extrabold uppercase"
            >
              BR DIVERGÊNCIA
            </h1>

            {/* Realistic Golden Wax Seal */}
            <div 
              style={{
                background: 'radial-gradient(circle, #fae49d 0%, #d4af37 60%, #a07d21 100%)',
                boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.4), 0 6px 12px rgba(0,0,0,0.6)',
              }}
              className="relative w-14 h-14 rounded-full flex items-center justify-center shrink-0 rotate-12 border border-amber-600/30 font-cinzel font-bold text-[#443615] text-[10px] tracking-widest uppercase select-none cursor-default"
            >
              {/* Outer circle line decoration */}
              <div className="absolute inset-1.5 rounded-full border border-[#9b791e]/50 flex items-center justify-center">
                <span className="text-[9px] font-bold mt-0.5">BETA</span>
              </div>
            </div>
          </div>
          <p className="text-[11px] sm:text-xs text-amber-300/80 font-mono tracking-[0.3em] uppercase mt-3 font-bold drop-shadow-md">
            Simulador da Presidência do Brasil
          </p>
        </div>

        <div className="w-full space-y-10">
          
          {/* "Novo Jogo" Brushed Metal Card */}
          <div 
            style={{
              background: 'linear-gradient(180deg, #32373e 0%, #1e2126 50%, #0e1013 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.25)',
              borderTop: '2px solid rgba(255, 255, 255, 0.15)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 8px 24px rgba(0,0,0,0.65)',
            }}
            className="rounded-xl p-5 md:p-6 w-full flex flex-col md:flex-row items-center justify-between gap-5 transition-all duration-300"
          >
            <div className="text-center md:text-left space-y-1">
              <h2 className="text-base font-bold text-slate-100 uppercase tracking-widest font-sans">Novo Jogo</h2>
              <p className="text-[11px] text-slate-400 max-w-md leading-relaxed">
                Escolha sua esfera de poder e enfrente os desafios da administração pública no Brasil
              </p>
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
              {/* Novo Jogo button */}
              <button
                onClick={() => {
                  sound.playClick();
                  setIsNewGameOpen(true);
                }}
                style={{
                  background: 'radial-gradient(circle at 50% 0%, #1a744b 0%, #063c23 100%)',
                  border: '2.5px solid #d4af37',
                  boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.4), 0 6px 14px rgba(12, 110, 71, 0.5), 0 4px 6px rgba(0,0,0,0.4)',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.9)'
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-full text-white text-xs font-bold font-sans uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Play size={13} className="fill-current text-white shrink-0" />
                <span>Novo Jogo</span>
              </button>
            </div>
          </div>

          {/* "Continuar Mandato" Brushed Metal Card with Gold Theme Button */}
          <div className="space-y-4">
            <div 
              style={{
                background: 'linear-gradient(180deg, #32373e 0%, #1e2126 50%, #0e1013 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.25)',
                borderTop: '2px solid rgba(255, 255, 255, 0.15)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 8px 24px rgba(0,0,0,0.65)',
              }}
              className="rounded-xl p-5 md:p-6 w-full flex flex-col md:flex-row items-center justify-between gap-5 transition-all duration-300"
            >
              <div className="text-center md:text-left space-y-1">
                <div className="flex items-center justify-center md:justify-start gap-2.5 flex-wrap">
                  <h2 className="text-base font-bold text-slate-100 uppercase tracking-widest font-sans">
                    Continuar Mandato
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {saves.length} {saves.length === 1 ? 'mandato salvo' : 'mandatos salvos'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 max-w-md leading-relaxed">
                  {saves.length === 0 
                    ? 'Nenhum mandato gravado na memória institucional do jogo' 
                    : 'Acesse seus mandatos gravados e retome a condução política do seu governo'}
                </p>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsSavesOpen(!isSavesOpen);
                  }}
                  style={{
                    background: isSavesOpen 
                      ? 'radial-gradient(circle at 50% 0%, #9b7724 0%, #4a3810 100%)' 
                      : 'radial-gradient(circle at 50% 0%, #7d5e1c 0%, #3a2b0c 100%)',
                    border: '2.5px solid #d4af37',
                    boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.4), 0 6px 14px rgba(180, 130, 30, 0.4), 0 4px 6px rgba(0,0,0,0.4)',
                    textShadow: '0 1px 2px rgba(0, 0, 0, 0.9)'
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full text-amber-100 text-xs font-bold font-sans uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 select-none"
                  aria-expanded={isSavesOpen}
                >
                  <History size={13} className="text-amber-300 shrink-0" />
                  <span>{isSavesOpen ? 'Ocultar Mandatos' : 'Continuar Mandato'}</span>
                  <ChevronDown 
                    size={14} 
                    className={`text-amber-300 transition-transform duration-200 ${isSavesOpen ? 'rotate-180' : ''}`} 
                  />
                </button>
              </div>
            </div>
            
            {isSavesOpen && (
              <div className="pt-1">
                {saves.length === 0 ? (
                  <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-8 text-center border-dashed">
                    <p className="text-slate-500 text-sm font-mono">Nenhum mandato salvo encontrado. Inicie uma nova simulação acima.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5">
                    {saves.map((save) => {
                      const info = getMandateDisplayData(save);
                      const BadgeIcon = info.badgeIcon;
                      const termPercent = Math.round((save.mes / 48) * 100);

                      return (
                        <div 
                          key={save.id}
                          onClick={() => {
                            sound.playClick();
                            onLoadGame(save);
                          }}
                          style={{
                            background: 'linear-gradient(180deg, #1d2128 0%, #0e1014 100%)',
                            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 25px rgba(0, 0, 0, 0.7)',
                          }}
                          className={`relative rounded-xl p-5 cursor-pointer transition-all border border-slate-800/80 ${info.badgeTheme.topBorder} ${info.badgeTheme.hoverBorder} group overflow-hidden flex flex-col md:flex-row items-center md:items-stretch gap-5`}
                        >
                          {/* Delete option integrated beautifully on hover */}
                          <button 
                            onClick={(e) => handleDelete(e, save.id)}
                            className="absolute top-3 right-3 text-slate-500 hover:text-rose-400 p-1.5 rounded-md hover:bg-rose-950/30 transition-colors opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
                            title="Deletar Save"
                          >
                            <Trash2 size={14} />
                          </button>

                          {/* Mandate Portrait Frame */}
                          <div 
                            style={{
                              background: info.badgeTheme.gradient,
                              boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                            }}
                            className="p-1 rounded-lg w-28 h-28 sm:w-32 sm:h-32 overflow-hidden shrink-0 flex items-center justify-center bg-slate-900 relative group-hover:scale-[1.02] transition-transform duration-300"
                          >
                            <div className="w-full h-full rounded-md overflow-hidden bg-slate-950 relative">
                              <PoliticianPortrait
                                identifier={info.identifier}
                                photoUrl={info.foto}
                                dna={info.dna}
                                name={info.nome}
                                partyId={info.partido}
                                size="full"
                                className="w-full h-full object-cover border-0 rounded-none shadow-none"
                              />
                              {/* Dark overlay & badge in picture */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10 pointer-events-none" />
                              <div className="absolute bottom-1 left-1 right-1 px-1 py-0.5 rounded bg-black/80 backdrop-blur-sm text-[8px] font-mono text-center font-bold tracking-wider uppercase text-slate-200 truncate border border-white/10 pointer-events-none z-10">
                                {info.badgeLabel}
                              </div>
                            </div>
                          </div>

                          {/* Save Information details */}
                          <div className="flex-1 flex flex-col justify-between gap-3.5 w-full">
                            <div className="space-y-1 text-center md:text-left">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[9px] font-mono tracking-widest text-slate-400 font-bold uppercase">
                                  SEUS MANDATOS SALVOS ({saves.indexOf(save) + 1}/{saves.length})
                                </span>
                                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${info.badgeTheme.border} ${info.badgeTheme.bg} ${info.badgeTheme.text}`}>
                                  <BadgeIcon size={12} className="shrink-0" />
                                  {info.badgeLabel}
                                </span>
                              </div>
                              <h4 className="font-bold text-slate-100 text-base font-sans leading-tight">
                                {info.title}
                              </h4>
                              <p className="text-[11px] text-slate-400 font-mono">
                                {info.subtitle} &bull; <span className="text-slate-300 font-medium">{info.location}</span>
                              </p>
                            </div>

                            {/* Metallic Stats Rows */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-950/50 border border-slate-800/60 p-2 rounded-md">
                                <Calendar size={13} className="text-amber-500/90 shrink-0" />
                                <div className="leading-none min-w-0">
                                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider truncate">Data do Governo</span>
                                  <strong className="text-slate-200 mt-0.5 block truncate">{getMonthYearLabel(save.mes)}</strong>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-950/50 border border-slate-800/60 p-2 rounded-md">
                                <Users size={13} className="text-emerald-500/90 shrink-0" />
                                <div className="leading-none min-w-0">
                                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider truncate">Aprovação</span>
                                  <strong className={`mt-0.5 block font-bold ${info.aprovacao >= 50 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {info.aprovacao}%
                                  </strong>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-950/50 border border-slate-800/60 p-2 rounded-md">
                                <Briefcase size={13} className="text-blue-500/90 shrink-0" />
                                <div className="leading-none min-w-0">
                                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider truncate">{info.recursoLabel}</span>
                                  <strong className="text-slate-200 mt-0.5 block truncate font-bold">
                                    {info.recursoValor}
                                  </strong>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-950/50 border border-slate-800/60 p-2 rounded-md">
                                <History size={13} className="text-slate-400 shrink-0" />
                                <div className="leading-none min-w-0">
                                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider truncate">Tempo Salvo</span>
                                  <strong className="text-slate-200 mt-0.5 block truncate">
                                    {new Date(save.lastSavedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                                  </strong>
                                </div>
                              </div>
                            </div>

                            {/* Metallic Progress Bar Groove */}
                            <div className="space-y-1">
                              <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                                <span>Progresso do Mandato</span>
                                <span>{termPercent}%</span>
                              </div>
                              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/80 p-0.5">
                                <div 
                                  style={{ width: `${termPercent}%` }}
                                  className={`${info.badgeTheme.progressGradient} h-full rounded-full transition-all duration-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]`}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {isNewGameOpen && (
        <NewGameModal
          initialCargo={selectedCargoToStart}
          onStartGame={onStartNewGame}
          onClose={() => setIsNewGameOpen(false)}
        />
      )}

      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      <ChangelogModal
        isOpen={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
      />

      <RoadmapModal
        isOpen={isRoadmapOpen}
        onClose={() => setIsRoadmapOpen(false)}
      />
    </div>
  );
};
