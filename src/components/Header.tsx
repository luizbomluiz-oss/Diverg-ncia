import React, { useState } from 'react';
import { GameState } from '../types';
import { MONTH_NAMES } from '../utils/simulation';
import { sound } from '../utils/audio';
import { ChangelogModal } from './ChangelogModal';
import { getMunicipalityCashBi, formatMoedaBR } from '../utils/federativeFiscalLogic';
import { 
  Calendar,
  Play,
  Dices,
  FlaskConical,
  Newspaper,
  Settings,
  Scale,
  Users,
  Zap,
  Sliders,
  Image as ImageIcon,
  Save,
  Bug
} from 'lucide-react';
import { saveBaseGameParameters } from '../utils/storage';

interface HeaderProps {
  state: GameState;
  onAdvanceMonth: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToMenu: () => void;
  onOpenTutorial: () => void;
  onOpenMonthlyNewspaper?: () => void;
  onOpenSettings?: () => void;
  onToggleDebugMode?: () => void;
  onOpenDebugEventLauncher?: () => void;
  onOpenDebugLawEditor?: () => void;
  onOpenDebugEntityEditor?: () => void;
  onOpenDebugTraitEditor?: () => void;
  onOpenDebugPhotoLibrary?: () => void;
  onOpenUnifiedDebugHub?: () => void;
  onSaveBaseGame?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  state,
  onAdvanceMonth,
  onExitToMenu,
  onOpenMonthlyNewspaper,
  onOpenSettings,
  onToggleDebugMode,
  onOpenDebugEventLauncher,
  onOpenDebugLawEditor,
  onOpenDebugEntityEditor,
  onOpenDebugTraitEditor,
  onOpenDebugPhotoLibrary,
  onOpenUnifiedDebugHub,
  onSaveBaseGame
}) => {
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  
  const pendingCount = state.decisoesPendentes?.length || 0;
  const maxActions = state.acoesMaximasTurno || 6;
  const currentActions = state.acoesRestantes !== undefined ? state.acoesRestantes : maxActions;

  // Cálculos de tempo formatado sem risco de overflow
  const ano = Math.floor((state.mes - 1) / 12) + 1;
  const mesIndex = (state.mes - 1) % 12;
  const mesNome = MONTH_NAMES[mesIndex] || 'Janeiro';
  const mesMandato = ((state.mes - 1) % 48) + 1;
  const mandatoNum = state.mes > 48 ? 2 : 1;

  const standardPillStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #3a2012 0%, #1f0f07 100%)',
    borderLeft: '1.5px solid rgba(212, 175, 55, 0.45)',
    borderRight: '1.5px solid rgba(212, 175, 55, 0.45)',
    borderTop: '2px solid rgba(255, 235, 160, 0.4)',
    borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 2px 6px rgba(0, 0, 0, 0.65)'
  };

  const interactiveBtnStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #522d17 0%, #30170a 50%, #1a0b04 100%)',
    borderLeft: '1.5px solid #d4af37',
    borderRight: '1.5px solid #d4af37',
    borderTop: '2px solid rgba(255, 235, 160, 0.55)',
    borderBottom: '2.5px solid rgba(0, 0, 0, 0.95)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 3px 8px rgba(0, 0, 0, 0.75)',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
  };

  return (
    <header 
      style={{
        background: 'radial-gradient(circle at 50% 0%, #2a180d 0%, #180d06 60%, #0a0503 100%)',
        borderBottom: '2px solid #d4af37',
        boxShadow: '0 6px 22px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 235, 160, 0.15)'
      }}
      className="fixed top-0 left-0 right-0 h-14 z-50 flex items-center justify-between px-2.5 sm:px-4 select-none gap-2"
    >
      {/* Left: Coat of Arms, Date Pill, Jornal & Ações */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        
        {/* Coat of arms / Exit to Menu */}
        <button 
          onClick={onExitToMenu}
          style={interactiveBtnStyle}
          className="h-9 w-9 rounded-lg flex items-center justify-center text-sm cursor-pointer hover:scale-105 active:scale-95 transition-transform shrink-0 overflow-hidden"
          title={
            state.cargoJogavel === 'PREFEITO' 
              ? `Prefeitura de ${state.jogadorPrefeito?.municipioNome || state.municipioNome || 'Município'}` 
              : state.cargoJogavel === 'GOVERNADOR'
              ? `Governo do Estado de ${state.jogadorGovernador?.estado || 'Estado'}`
              : `Menu Principal - ${state.countryName || 'Presidência da República'}`
          }
        >
          {state.cargoJogavel === 'PREFEITO' ? (
            '🏛️'
          ) : state.cargoJogavel === 'GOVERNADOR' ? (
            '🏢'
          ) : state.countryCoatOfArms ? (
            <img src={state.countryCoatOfArms} alt="Brasão" className="w-6 h-6 object-contain" />
          ) : (
            <span className="text-base">{state.countryFlag || '🇧🇷'}</span>
          )}
        </button>
        
        {/* Date / Mandate Display (Antique Wood & Gold Plaque) */}
        <div 
          style={standardPillStyle}
          className="h-9 flex items-center gap-2 px-2.5 rounded-lg shrink-0"
          title={`Mês ${mesMandato} de 48 (${mandatoNum}º Mandato) - ${mesNome} de Ano ${ano}`}
        >
          <Calendar size={13} className="text-amber-400 shrink-0" />
          <div className="flex flex-col justify-center leading-none">
            <div className="flex items-center gap-1.5">
              <span className="font-serif font-black tracking-wider uppercase text-xs text-amber-200">
                {mesNome}
              </span>
              <span className="text-[10px] font-mono text-amber-400 font-bold">
                ANO {ano}
              </span>
            </div>
            <div className="text-[8px] font-mono text-amber-300/80 font-bold tracking-tight mt-0.5">
              MÊS {mesMandato}/48 • {mandatoNum}º MANDATO
            </div>
          </div>
        </div>

        {/* Jornal do Mês Button */}
        {onOpenMonthlyNewspaper && (
          <button
            onClick={() => {
              sound.playClick();
              onOpenMonthlyNewspaper();
            }}
            style={interactiveBtnStyle}
            className="h-9 px-2.5 rounded-lg text-amber-100 font-serif text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:brightness-115 active:scale-95 transition-all cursor-pointer select-none shrink-0"
            title="Abrir e Ler Edição do Jornal do Mês"
          >
            <Newspaper size={13} className="text-amber-300 shrink-0" />
            <span className="hidden md:inline">Jornal do Mês</span>
            <span className="md:hidden">Jornal</span>
          </button>
        )}

        {/* Action point badge */}
        <div 
          style={{
            ...standardPillStyle,
            background: currentActions > 0 
              ? 'linear-gradient(180deg, #3a2012 0%, #1f0f07 100%)' 
              : 'linear-gradient(180deg, #401518 0%, #1f0709 100%)',
            borderLeft: currentActions > 0 ? '1.5px solid rgba(212, 175, 55, 0.45)' : '1.5px solid #ef4444',
            borderRight: currentActions > 0 ? '1.5px solid rgba(212, 175, 55, 0.45)' : '1.5px solid #ef4444',
          }}
          className={`h-9 flex items-center gap-1.5 px-2.5 rounded-lg text-[11px] font-mono tabular-nums font-bold shrink-0 ${
            currentActions > 0 ? 'text-amber-200' : 'text-rose-300 animate-pulse'
          }`}
          title={`Ações de Governo: ${currentActions} de ${maxActions}`}
        >
          <Dices size={13} className={currentActions > 0 ? 'text-amber-400' : 'text-rose-400'} />
          <span className="hidden lg:inline uppercase tracking-tight text-[10px] text-amber-300/80 font-serif">Ações:</span>
          <span>{currentActions}/{maxActions}</span>
        </div>

        {/* Pontos de Poder (Prefeito) */}
        {state.cargoJogavel === 'PREFEITO' && (
          <div 
            style={standardPillStyle}
            className="h-9 flex items-center gap-1 px-2.5 rounded-lg text-[11px] font-mono tabular-nums font-bold text-amber-200 shrink-0"
            title="Pontos de Poder Acumulados"
          >
            <span>⚡</span>
            <span className="hidden lg:inline uppercase tracking-tight text-[10px] text-amber-300/80 font-serif">Poder:</span>
            <span>{state.pontosPoder ?? 75} Pts</span>
          </div>
        )}

        {/* Secret Debug Button (Only shown if debugMode is activated via D-E-B-U-G) */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playClick();
              if (onOpenUnifiedDebugHub) {
                onOpenUnifiedDebugHub();
              } else {
                onToggleDebugMode?.();
              }
            }}
            style={{
              background: 'linear-gradient(180deg, #523112 0%, #2b1706 100%)',
              border: '1.5px solid #f59e0b'
            }}
            className="h-9 font-bold shadow-[0_0_10px_rgba(234,179,8,0.35)] text-amber-200 text-xs font-mono px-2.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none shrink-0"
            title="Abrir Painel Unificado de Depuração e Parâmetros Base"
            id="header-debug-hub-btn"
          >
            <Sliders size={14} className="text-amber-400 animate-pulse" />
            <span>PAINEL DEBUG</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-amber-400 text-slate-950 font-black font-sans leading-none uppercase">
              HUB
            </span>
          </button>
        )}

        {/* Direct Save Base Game Button (Debug) */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playSuccess();
              if (onSaveBaseGame) {
                onSaveBaseGame();
              } else {
                saveBaseGameParameters(state);
              }
            }}
            style={{
              background: 'linear-gradient(180deg, #065f46 0%, #064e3b 100%)',
              border: '1.5px solid #10b981'
            }}
            className="h-9 font-bold shadow-[0_0_12px_rgba(16,185,129,0.35)] text-emerald-200 hover:brightness-125 text-xs font-mono px-2.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none shrink-0"
            title="Grava todas as edições no arquivo do repositório (src/data/customBaseParameters.json) para exportação direta ao Vercel"
            id="header-save-base-game-btn"
          >
            <Save size={13} className="text-emerald-400" />
            <span>SALVAR BASE</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-400 text-slate-950 font-black font-sans leading-none uppercase">
              VERCEL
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
            style={interactiveBtnStyle}
            className="h-9 text-amber-300 hover:brightness-125 text-xs font-mono font-bold px-2.5 rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none shrink-0"
            title="Abrir Testador de Eventos (Debug)"
            id="header-debug-event-launcher-btn"
          >
            <FlaskConical size={13} className="text-amber-400" />
            <span className="hidden sm:inline">EVENTO</span>
          </button>
        )}

        {/* Debug Law Editor Button */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playClick();
              onOpenDebugLawEditor?.();
            }}
            style={interactiveBtnStyle}
            className="h-9 text-amber-300 hover:brightness-125 text-xs font-mono font-bold px-2.5 rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none shrink-0"
            title="Abrir Editor de Leis (Debug)"
            id="header-debug-law-editor-btn"
          >
            <Scale size={13} className="text-amber-400" />
            <span className="hidden sm:inline">LEIS</span>
          </button>
        )}

        {/* Debug Entity / Character Creator & Editor Button */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playClick();
              onOpenDebugEntityEditor?.();
            }}
            style={interactiveBtnStyle}
            className="h-9 text-amber-300 hover:brightness-125 text-xs font-mono font-bold px-2.5 rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none shrink-0"
            title="Criar ou Editar Personagens & Autoridades (Debug)"
            id="header-debug-character-btn"
          >
            <Users size={13} className="text-amber-400" />
            <span className="hidden sm:inline">POLÍTICOS</span>
          </button>
        )}

        {/* Debug Trait Creator & Editor Button */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playClick();
              onOpenDebugTraitEditor?.();
            }}
            style={interactiveBtnStyle}
            className="h-9 text-amber-300 hover:brightness-125 text-xs font-mono font-bold px-2.5 rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none shrink-0"
            title="Criar ou Editar Traços & Modificadores (Debug)"
            id="header-debug-trait-btn"
          >
            <Zap size={13} className="text-amber-400" />
            <span className="hidden sm:inline">TRAÇOS</span>
          </button>
        )}

        {/* Debug Photo Library Button */}
        {state.debugMode && (
          <button
            onClick={() => {
              sound.playClick();
              onOpenDebugPhotoLibrary?.();
            }}
            style={interactiveBtnStyle}
            className="h-9 text-amber-300 hover:brightness-125 text-xs font-mono font-bold px-2.5 rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none shrink-0"
            title="Abrir Biblioteca & Banco de Fotos (Debug)"
            id="header-debug-photo-btn"
          >
            <ImageIcon size={13} className="text-amber-400" />
            <span className="hidden sm:inline">FOTOS</span>
          </button>
        )}
      </div>

      {/* Center: Macro Telemetry Strip (Consistent Pill Geometry) */}
      <div className="hidden xl:flex items-center gap-2 text-xs font-mono shrink-0">
        {state.cargoJogavel === 'PREFEITO' ? (
          <>
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Aprovação Popular na Cidade">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Aprovação:</span>
              <span className="font-bold tabular-nums text-[11px] text-amber-200">
                {state.jogadorPrefeito?.aprovacaoLocal ?? state.popularidade.geral}%
              </span>
            </div>
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Caixa Livre da Prefeitura">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Caixa:</span>
              <span className="tabular-nums font-bold text-amber-200 text-[11px]">
                {formatMoedaBR(getMunicipalityCashBi(state, state.jogadorPrefeito?.municipioId, state.jogadorPrefeito?.uf))}
              </span>
            </div>
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Município e Macrorregião">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Local:</span>
              <span className="tabular-nums font-bold text-amber-200 text-[11px]">
                {state.jogadorPrefeito?.municipioNome || state.municipioNome || 'Cidade'} ({state.jogadorPrefeito?.uf || 'BR'})
              </span>
            </div>
          </>
        ) : state.cargoJogavel === 'GOVERNADOR' ? (
          <>
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Aprovação Popular no Estado">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Aprovação:</span>
              <span className="font-bold tabular-nums text-[11px] text-amber-200">
                {state.jogadorGovernador?.aprovacaoLocal ?? state.popularidade.geral}%
              </span>
            </div>
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Caixa do Tesouro Estadual">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Caixa:</span>
              <span className="tabular-nums font-bold text-amber-200 text-[11px]">
                {formatMoedaBR(state.caixaEstadual?.[state.jogadorGovernador?.uf || ''] ?? ((state.jogadorGovernador?.caixaEstadualMi ?? 350) / 1000))}
              </span>
            </div>
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Alinhamento com Planalto">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Planalto:</span>
              <span className="tabular-nums font-bold text-amber-200 text-[11px]">
                {state.jogadorGovernador?.relacaoPresidente ?? 50}%
              </span>
            </div>
          </>
        ) : (
          <>
            {/* Approval */}
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Aprovação Popular Geral">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Aprovação:</span>
              <span className="font-bold tabular-nums text-[11px] text-amber-200">
                {state.popularidade.geral}%
              </span>
            </div>

            {/* PIB */}
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Crescimento Anual do PIB">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">PIB:</span>
              <span className="tabular-nums font-bold text-[11px] text-amber-200">
                {state.economia.pibGrowth > 0 ? `+${state.economia.pibGrowth}%` : `${state.economia.pibGrowth}%`}
              </span>
            </div>

            {/* IPCA */}
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Inflação IPCA Acumulada">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">IPCA:</span>
              <span className="tabular-nums font-bold text-[11px] text-amber-200">
                {state.economia.inflation}%
              </span>
            </div>

            {/* Dólar */}
            <div style={standardPillStyle} className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg" title="Cotação do Dólar PTAX">
              <span className="text-amber-400/80 uppercase tracking-wider text-[9px] font-serif font-bold">Dólar:</span>
              <span className="tabular-nums font-bold text-amber-200 text-[11px]">
                R$ {state.economia.dolar.toFixed(2)}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Right: Settings Gear & Primary Advance Month Button */}
      <div className="flex items-center gap-2 shrink-0">
        
        {/* Debug Mode Toggle Button (Consolidates Debug Mode & allows 1-click toggle anytime) */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleDebugMode?.();
          }}
          style={state.debugMode ? {
            background: 'linear-gradient(180deg, #78350f 0%, #451a03 100%)',
            border: '1.5px solid #f59e0b',
            boxShadow: '0 0 10px rgba(245, 158, 11, 0.4)'
          } : interactiveBtnStyle}
          className="h-9 px-2.5 rounded-lg text-amber-300 hover:text-amber-100 transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0 flex items-center gap-1.5"
          title={state.debugMode ? "Modo Debug ATIVO: Clique para alternar ou use o atalho Ctrl+Shift+D" : "Ativar Modo Debug: Permite inspecionar e editar personagens, traços, partidos e leis"}
          id="header-debug-toggle-btn"
        >
          <Bug size={14} className={state.debugMode ? "text-amber-400 animate-pulse" : "text-amber-400/60"} />
          <span className="hidden md:inline font-mono text-[10px] font-bold uppercase tracking-wider text-amber-200">
            {state.debugMode ? 'DEBUG ON' : 'DEBUG'}
          </span>
        </button>

        {/* Settings Gear Button */}
        {onOpenSettings && (
          <button
            onClick={() => {
              sound.playClick();
              onOpenSettings();
            }}
            style={interactiveBtnStyle}
            className="h-9 px-3 rounded-lg text-amber-300 hover:text-amber-100 transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0 flex items-center gap-1.5"
            title="Configurações & Painel de Estado (Áudio, Manual, Saves, Balanço)"
          >
            <Settings size={15} className="text-amber-400" />
            <span className="hidden sm:inline font-serif text-[11px] font-bold uppercase tracking-wider text-amber-200">
              Ajustes
            </span>
          </button>
        )}

        {/* ADVANCE MONTH PRIMARY CTA (Prestigious Carved Antique Wood & Gold Medal) */}
        <button
          onClick={() => {
            sound.playClick();
            onAdvanceMonth();
          }}
          style={{
            background: 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)',
            borderLeft: '2px solid #d4af37',
            borderRight: '2px solid #d4af37',
            borderTop: '2.5px solid rgba(255, 235, 160, 0.7)',
            borderBottom: '3.5px solid rgba(0, 0, 0, 0.95)',
            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4), 0 4px 12px rgba(0, 0, 0, 0.85), 0 0 10px rgba(212, 175, 55, 0.25)',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
          }}
          className="h-9 flex items-center gap-2 px-3.5 sm:px-4 rounded-lg text-amber-100 font-serif font-black uppercase tracking-wider text-xs hover:brightness-110 active:scale-95 transition-all cursor-pointer select-none shrink-0 whitespace-nowrap"
        >
          <Play size={12} className="fill-current text-amber-300 shrink-0" />
          <span className="whitespace-nowrap">Avançar Mês</span>
          {pendingCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#1b1409] text-amber-300 border border-amber-400 text-[9px] font-mono font-black flex items-center justify-center animate-pulse shrink-0">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      <ChangelogModal isOpen={isChangelogOpen} onClose={() => setIsChangelogOpen(false)} />
    </header>
  );
};
