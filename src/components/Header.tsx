import React from 'react';
import { GameState } from '../types';
import { getMonthYearLabel } from '../utils/simulation';
import { sound } from '../utils/audio';
import { 
  Volume2, 
  VolumeX, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Landmark, 
  Calendar,
  AlertTriangle,
  Play,
  Dices,
  BookOpen
} from 'lucide-react';

interface HeaderProps {
  state: GameState;
  onAdvanceMonth: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToMenu: () => void;
  onOpenTutorial: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  state,
  onAdvanceMonth,
  soundEnabled,
  onToggleSound,
  onExitToMenu,
  onOpenTutorial
}) => {
  const mandatoAtual = state.mandatoAtual || 1;
  const mesAtualMandato = ((state.mes - 1) % 48) + 1;
  const termPercent = Math.round((mesAtualMandato / 48) * 100);
  const pendingCount = state.decisoesPendentes.length;
  const maxActions = state.acoesMaximasTurno || 6;
  const currentActions = state.acoesRestantes !== undefined ? state.acoesRestantes : maxActions;

  return (
    <header className="bg-slate-900 border-b border-slate-800 shadow-xl sticky top-0 z-40">
      {/* Top Banner with Presidential Coat of Arms & Quick Identity */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-950/80 border border-amber-500/40 flex items-center justify-center text-xl shadow-inner cursor-pointer hover:scale-105 transition-transform shrink-0"
               title="Presidência da República Federativa do Brasil"
               onClick={onExitToMenu}>
            🇧🇷
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-cinzel font-bold text-amber-400 tracking-wider text-sm sm:text-base">
                REPÚBLICA FEDERATIVA DO BRASIL
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                {state.dificuldade === 'hardcore' ? 'Ingovernável' : state.dificuldade === 'realista' ? 'Brasília Raiz' : 'Normal'}
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold" title="Jogo em desenvolvimento - Versão BETA">
                BETA
              </span>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <p className="text-xs text-slate-400">
                {state.presidente.genero === 'feminino' ? 'Presidenta:' : 'Presidente:'} <strong className="text-slate-100 font-medium">{state.presidente.nome} {state.presidente.sobrenome}</strong> ({state.presidente.partido})
              </p>

              {/* PRESIDENTIAL ACTIONS COUNTER (FIXED AT HEADER NEXT TO PRESIDENT NAME) */}
              <div 
                className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-mono font-bold shadow-sm transition-all ${
                  currentActions > 0 
                    ? 'bg-amber-950/80 border-amber-500/50 text-amber-300' 
                    : 'bg-rose-950/90 border-rose-500/60 text-rose-200 animate-pulse'
                }`}
                title={
                  state.detalhesRolagemAcoes
                    ? `Rolagem de Ações: ${state.detalhesRolagemAcoes.tipo} -> [${
                        state.detalhesRolagemAcoes.tipo === '1d6+1d12'
                          ? `${state.detalhesRolagemAcoes.d6_1} e ${state.detalhesRolagemAcoes.d12}`
                          : `${state.detalhesRolagemAcoes.d6_1} e ${state.detalhesRolagemAcoes.d6_2}`
                      }] = ${state.detalhesRolagemAcoes.total}`
                    : `Limite de Ações Governamentais: ${currentActions} de ${maxActions} disponíveis este mês`
                }
              >
                <Dices size={14} className={currentActions > 0 ? 'text-amber-400' : 'text-rose-400'} />
                <span className="text-[11px] text-slate-300 uppercase tracking-tight">Ações do Mês:</span>
                <span className={`px-2 py-0.5 rounded font-black text-xs font-mono ${
                  currentActions > 0 
                    ? 'bg-amber-500 text-slate-950' 
                    : 'bg-rose-600 text-white'
                }`}>
                  {currentActions} / {maxActions}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Controls & Sound */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              onToggleSound();
              sound.playClick();
            }}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title={soundEnabled ? "Desativar Sons" : "Ativar Sons"}
          >
            {soundEnabled ? <Volume2 size={16} className="text-emerald-400" /> : <VolumeX size={16} className="text-slate-500" />}
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenTutorial();
            }}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5 px-3"
            title="Manual do Presidente (Como Jogar)"
          >
            <BookOpen size={15} className="text-amber-400" />
            <span className="text-xs font-semibold hidden sm:inline">Manual</span>
          </button>

          <button
            onClick={onExitToMenu}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700 transition-colors"
          >
            Menu Principal
          </button>

          {/* ADVANCE MONTH PRIMARY CTA */}
          <button
            onClick={() => {
              sound.playClick();
              onAdvanceMonth();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-950/50 hover:shadow-emerald-900/60 border border-emerald-400/30 transition-all cursor-pointer active:scale-95"
          >
            <Play size={16} className="fill-current" />
            <span>Avançar Mês</span>
            {pendingCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 text-[11px] font-black flex items-center justify-center animate-pulse">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Primary KPI Ribbon */}
      <div className="bg-slate-950/80 border-t border-slate-800/80 px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-y-2 gap-x-6 text-xs">
          {/* Date & Mandate Progress */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <Calendar size={14} className="text-amber-400" />
              <span>{getMonthYearLabel(state.mes)}</span>
            </div>
            <div className="w-24 sm:w-32 bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div 
                className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-500"
                style={{ width: `${termPercent}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-400 font-mono">{termPercent}% do Mandato</span>
          </div>

          {/* Popularity Badge */}
          <div className="flex items-center gap-2">
            <Users size={14} className="text-blue-400" />
            <span className="text-slate-400">Aprovação:</span>
            <span className={`font-bold font-mono px-2 py-0.5 rounded text-xs ${
              state.popularidade.geral >= 50 
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50' 
                : state.popularidade.geral >= 35 
                ? 'bg-amber-950 text-amber-300 border border-amber-700/50'
                : 'bg-rose-950 text-rose-300 border border-rose-700/50'
            }`}>
              {state.popularidade.geral}%
            </span>
            <span className="text-slate-500 text-[11px] font-mono">
              (Rejeição: {state.popularidade.rejeicao}%)
            </span>
          </div>

          {/* Congress Governability */}
          <div className="flex items-center gap-2">
            <Landmark size={14} className="text-indigo-400" />
            <span className="text-slate-400">Base na Câmara:</span>
            <span className="font-bold font-mono text-indigo-300">
              {state.congresso.deputadosBase} / 513
            </span>
            {state.congresso.deputadosBase >= 308 ? (
              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-800">Maioria PEC</span>
            ) : state.congresso.deputadosBase >= 257 ? (
              <span className="text-[10px] text-blue-400 bg-blue-950/60 px-1.5 py-0.2 rounded border border-blue-800">Maioria Simples</span>
            ) : (
              <span className="text-[10px] text-rose-400 bg-rose-950/60 px-1.5 py-0.2 rounded border border-rose-800">Minoria</span>
            )}
          </div>

          {/* Economy Snapshot */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <span className="text-slate-400">PIB:</span>
              <span className={`font-mono font-bold flex items-center ${
                state.economia.pibGrowth >= 2.0 ? 'text-emerald-400' : state.economia.pibGrowth >= 0 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {state.economia.pibGrowth > 0 ? `+${state.economia.pibGrowth}%` : `${state.economia.pibGrowth}%`}
                {state.economia.pibGrowth >= 2.0 ? <TrendingUp size={12} className="ml-0.5" /> : <TrendingDown size={12} className="ml-0.5" />}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-slate-400">IPCA:</span>
              <span className={`font-mono font-bold ${
                state.economia.inflation <= 4.5 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {state.economia.inflation}%
              </span>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-slate-400">Dólar:</span>
              <span className="font-mono font-bold text-amber-300">
                R$ {state.economia.dolar.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Impeachment Warning Alert */}
          {state.congresso.riscoImpeachment >= 50 && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-950/90 text-rose-300 border border-rose-600 animate-pulse font-semibold">
              <AlertTriangle size={13} />
              <span>Risco de Impeachment: {state.congresso.riscoImpeachment}%</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
