import React, { useState } from 'react';
import { GameState } from '../types';
import { getMonthYearLabel } from '../utils/simulation';
import { sound } from '../utils/audio';
import { ChangelogModal } from './ChangelogModal';
import { RoadmapModal } from './RoadmapModal';
import { getMunicipalityCashBi, formatMoedaBR } from '../utils/federativeFiscalLogic';
import { 
  Volume2, 
  VolumeX, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Calendar,
  Play,
  Dices,
  BookOpen,
  Sparkles,
  FlaskConical
} from 'lucide-react';

interface HeaderProps {
  state: GameState;
  onAdvanceMonth: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToMenu: () => void;
  onOpenTutorial: () => void;
  onToggleDebugMode?: () => void;
  onOpenDebugEventLauncher?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  state,
  onAdvanceMonth,
  soundEnabled,
  onToggleSound,
  onExitToMenu,
  onOpenTutorial,
  onToggleDebugMode,
  onOpenDebugEventLauncher
}) => {
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);
  const pendingCount = state.decisoesPendentes.length;
  const maxActions = state.acoesMaximasTurno || 6;
  const currentActions = state.acoesRestantes !== undefined ? state.acoesRestantes : maxActions;

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-[#0b0e17] border-b border-[#d4af37]/30 z-50 flex items-center justify-between px-4 sm:px-6 shadow-2xl backdrop-blur-md select-none">
      {/* Left: Brand & Date & Actions */}
      <div className="flex items-center gap-4">
        {/* Coat of arms / Flag */}
        <div 
          onClick={onExitToMenu}
          className="w-8 h-8 rounded-md bg-[#060911] border border-[#d4af37]/40 flex items-center justify-center text-base cursor-pointer hover:scale-105 transition-transform"
          title={
            state.cargoJogavel === 'PREFEITO' 
              ? `Prefeitura de ${state.jogadorPrefeito?.municipioNome || state.municipioNome || 'Município'}` 
              : state.cargoJogavel === 'GOVERNADOR'
              ? `Governo do Estado de ${state.jogadorGovernador?.estado || 'Estado'}`
              : "Menu Principal - Presidência da República"
          }
        >
          {state.cargoJogavel === 'PREFEITO' ? '🏛️' : state.cargoJogavel === 'GOVERNADOR' ? '🏢' : '🇧🇷'}
        </div>
        
        {/* Date / Month */}
        <div className="flex items-center gap-1.5 text-[#d4af37] font-bold font-serif tracking-wider uppercase text-xs sm:text-sm">
          <Calendar size={14} className="text-[#d4af37] shrink-0" />
          <span>{getMonthYearLabel(state.mes)}</span>
        </div>

        {/* Version Badge */}
        <button 
          onClick={() => {
            sound.playClick();
            setIsChangelogOpen(true);
          }}
          className="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-black cursor-pointer hidden md:flex items-center gap-1 transition-all"
          title="Ver Notas da Versão / Changelog"
        >
          v1.2.0-BETA
        </button>

        {/* Roadmap Button */}
        <button 
          onClick={() => {
            sound.playClick();
            setIsRoadmapOpen(true);
          }}
          className="border border-amber-500/40 bg-amber-950/20 text-amber-400 hover:bg-amber-900/30 font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-sm shadow-md transition-all cursor-pointer hidden sm:flex items-center gap-1 active:scale-95 hover:border-slate-600"
          title="Ver Futuras Atualizações"
          id="header-roadmap-btn"
        >
          <Sparkles size={11} className="text-amber-500/80 shrink-0" />
          <span>PRÓXIMAS ATUALIZAÇÕES</span>
        </button>

        {/* Debug Mode Toggle - Oculto por padrão, visível apenas quando Modo Debug estiver ativo via teclas D-E-B-U-G */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playClick();
              onToggleDebugMode?.();
            }}
            className="border border-yellow-500/50 bg-yellow-900/60 ring-1 ring-yellow-400 font-bold shadow-[0_0_10px_rgba(234,179,8,0.35)] text-yellow-200 text-xs font-mono px-2 py-1 rounded-sm transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none"
            title="Desativar Modo de Depuração / Debug Mode (Atalho: D+E+B+U+G ou Ctrl+Shift+D)"
            id="header-debug-toggle-btn"
          >
            <span>🐞 DEBUG</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-yellow-400 text-slate-950 font-black font-sans leading-none uppercase">
              ON
            </span>
          </button>
        )}

        {/* Debug Event Launcher Button */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playClick();
              onOpenDebugEventLauncher?.();
            }}
            className="border border-emerald-500/60 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-900/60 hover:border-emerald-400 text-xs font-mono font-bold px-2.5 py-1 rounded-sm shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 animate-pulse select-none"
            title="Abrir Testador de Eventos / Iniciar Evento ou Crise (Debug)"
            id="header-debug-event-launcher-btn"
          >
            <FlaskConical size={13} className="text-emerald-400" />
            <span className="hidden sm:inline">TESTAR EVENTO</span>
            <span className="sm:hidden">EVENTO</span>
          </button>
        )}

        {/* Action point badges - Thinner style */}
        <div 
          className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-mono tabular-nums font-bold ${
            currentActions > 0 
              ? 'bg-[#060911]/90 border-[#d4af37]/30 text-[#d4af37]' 
              : 'bg-rose-950/60 border-rose-500/40 text-rose-200 animate-pulse'
          }`}
          title={`Ações de Governo: ${currentActions} de ${maxActions}`}
        >
          <Dices size={12} className="text-[#d4af37] shrink-0" />
          <span className="hidden md:inline uppercase tracking-tight text-[10px] text-slate-400 font-sans">Ações:</span>
          <span>{currentActions}/{maxActions}</span>
        </div>

        {/* Pontos de Poder (Prefeito) */}
        {state.cargoJogavel === 'PREFEITO' && (
          <div 
            className="flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-mono tabular-nums font-bold bg-amber-950/50 border-amber-500/50 text-amber-300 shadow-sm"
            title="Pontos de Poder Acumulados para Articulação e Liderança da Macrorregião"
          >
            <span>⚡</span>
            <span className="hidden md:inline uppercase tracking-tight text-[10px] text-amber-400/80 font-sans">Poder:</span>
            <span>{state.pontosPoder ?? 75} Pts</span>
          </div>
        )}
      </div>

      {/* Center: Macro Telemetry Strip (Adaptable by role) */}
      <div className="hidden lg:flex items-center gap-4 text-xs font-mono">
        {state.cargoJogavel === 'PREFEITO' ? (
          <>
            {/* Aprovação Municipal */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Aprovação Popular na Cidade">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Aprovação Local:</span>
              <span className={`font-bold tabular-nums text-[11px] ${
                (state.jogadorPrefeito?.aprovacaoLocal ?? state.popularidade.geral) >= 50 
                  ? 'text-emerald-400' 
                  : 'text-amber-300'
              }`}>
                {state.jogadorPrefeito?.aprovacaoLocal ?? state.popularidade.geral}%
              </span>
            </div>

            {/* Caixa Municipal */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Caixa Livre da Prefeitura">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Caixa Cidade:</span>
              <span className="tabular-nums font-bold text-emerald-400 text-[11px]">
                {formatMoedaBR(getMunicipalityCashBi(state, state.jogadorPrefeito?.municipioId, state.jogadorPrefeito?.uf))}
              </span>
            </div>

            {/* Cidade / Região */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Município e Macrorregião">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Local:</span>
              <span className="tabular-nums font-bold text-cyan-300 text-[11px]">
                {state.jogadorPrefeito?.municipioNome || state.municipioNome || 'Cidade'} ({state.jogadorPrefeito?.uf || 'BR'})
              </span>
            </div>
          </>
        ) : state.cargoJogavel === 'GOVERNADOR' ? (
          <>
            {/* Aprovação Estadual */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Aprovação Popular no Estado">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Aprovação Estado:</span>
              <span className={`font-bold tabular-nums text-[11px] ${
                (state.jogadorGovernador?.aprovacaoLocal ?? state.popularidade.geral) >= 50 
                  ? 'text-emerald-400' 
                  : 'text-amber-300'
              }`}>
                {state.jogadorGovernador?.aprovacaoLocal ?? state.popularidade.geral}%
              </span>
            </div>

            {/* Caixa Estadual */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Caixa do Tesouro Estadual">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Caixa Estado:</span>
              <span className="tabular-nums font-bold text-[#d4af37] text-[11px]">
                {formatMoedaBR(state.caixaEstadual?.[state.jogadorGovernador?.uf || ''] ?? ((state.jogadorGovernador?.caixaEstadualMi ?? 350) / 1000))}
              </span>
            </div>

            {/* Alinhamento Planalto */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Alinhamento Político com o Planalto">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Planalto:</span>
              <span className="tabular-nums font-bold text-cyan-400 text-[11px]">
                {state.jogadorGovernador?.relacaoPresidente ?? 50}%
              </span>
            </div>

            {/* Alerta de Crise Municipal */}
            {state.jogadorGovernador?.emCrisePolitica && (
              <div className="flex items-center gap-1 px-2 py-1 rounded bg-rose-950/80 border border-rose-500/80 text-rose-300 text-[10px] font-bold animate-pulse">
                <span>🚨 RISCO DE CASSAÇÃO</span>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Popularity Approval */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Aprovação Popular Geral">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Aprovação:</span>
              <span className={`font-bold tabular-nums text-[11px] ${
                state.popularidade.geral >= 50 
                  ? 'text-emerald-400' 
                  : state.popularidade.geral >= 35 
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }`}>
                {state.popularidade.geral}%
              </span>
              <span className="text-[9px] text-emerald-400 font-bold ml-0.5">↑</span>
            </div>

            {/* PIB Growth */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Crescimento Anual do PIB">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">PIB:</span>
              <span className={`tabular-nums font-bold text-[11px] ${
                state.economia.pibGrowth >= 2.0 ? 'text-emerald-400' : state.economia.pibGrowth >= 0 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {state.economia.pibGrowth > 0 ? `+${state.economia.pibGrowth}%` : `${state.economia.pibGrowth}%`}
              </span>
              <span className="text-[9px] text-emerald-400 font-bold ml-0.5">↑</span>
            </div>

            {/* Inflation IPCA */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Inflação IPCA Acumulada (Meta: 3.0%)">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">IPCA:</span>
              <span className={`tabular-nums font-bold text-[11px] ${
                state.economia.inflation <= 4.5 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {state.economia.inflation}%
              </span>
              <span className="text-[9px] text-amber-400 font-bold ml-0.5">↓</span>
            </div>

            {/* Exchange rate Dólar */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#060911]/80 border border-slate-800" title="Cotação do Dólar PTAX">
              <span className="text-slate-400 uppercase tracking-widest text-[9px] font-semibold">Dólar:</span>
              <span className="tabular-nums font-bold text-[#d4af37] text-[11px]">
                R$ {state.economia.dolar.toFixed(2)}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Right: Quick Controls & Advance Month */}
      <div className="flex items-center gap-2">
        {/* Responsive mobile indicators */}
        <div className="flex lg:hidden items-center gap-2 mr-1 text-[11px] border-r border-slate-850 pr-2">
          <span className="text-blue-400 font-mono font-bold" title="Aprovação">{state.popularidade.geral}%</span>
          <span className="text-amber-300 font-mono font-bold" title="Dólar">R${state.economia.dolar.toFixed(1)}</span>
        </div>

        {/* Sound toggle */}
        <button
          onClick={() => {
            onToggleSound();
            sound.playClick();
          }}
          className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer"
          title={soundEnabled ? "Mudar Áudio" : "Ativar Áudio"}
        >
          {soundEnabled ? <Volume2 size={13} className="text-emerald-400" /> : <VolumeX size={13} className="text-slate-500" />}
        </button>

        {/* Manual */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenTutorial();
          }}
          className="px-2.5 py-1.5 rounded-sm bg-[#060911]/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 transition-all cursor-pointer hidden md:flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider"
          title={
            state.cargoJogavel === 'PREFEITO'
              ? "Manual do Prefeito & Guia Municipal"
              : state.cargoJogavel === 'GOVERNADOR'
              ? "Manual do Governador & Guia Estadual"
              : "Manual do Presidente da República"
          }
        >
          <BookOpen size={13} className="text-[#d4af37]" />
          <span>Manual</span>
        </button>

        {/* ADVANCE MONTH PRIMARY CTA - Metallic Matte Gold Style */}
        <button
          onClick={() => {
            sound.playClick();
            onAdvanceMonth();
          }}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-bold uppercase tracking-wider text-[11px] sm:text-xs shadow-lg border border-amber-400/40 transition-all cursor-pointer active:scale-95"
        >
          <Play size={12} className="fill-current" />
          <span>Avançar Mês</span>
          {pendingCount > 0 && (
            <span className="w-4 h-4 rounded-sm bg-[#060911] text-[#d4af37] border border-[#d4af37]/60 text-[9px] font-mono font-black flex items-center justify-center animate-pulse">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      <ChangelogModal isOpen={isChangelogOpen} onClose={() => setIsChangelogOpen(false)} />
      <RoadmapModal isOpen={isRoadmapOpen} onClose={() => setIsRoadmapOpen(false)} />
    </header>
  );
};
