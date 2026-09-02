import React, { useState, useEffect } from 'react';
import { GameState } from '../types';
import { getSavedGames, deleteGame } from '../utils/storage';
import { getMonthYearLabel } from '../utils/simulation';
import { NewGameModal } from './NewGameModal';
import { sound } from '../utils/audio';
import { Play, Trash2, Calendar, Users, Briefcase } from 'lucide-react';

interface MainMenuProps {
  onStartNewGame: (scenarioId: string, customData?: any) => void;
  onLoadGame: (state: GameState) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onStartNewGame, onLoadGame }) => {
  const [saves, setSaves] = useState<GameState[]>([]);
  const [isNewGameOpen, setIsNewGameOpen] = useState(false);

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
    <div className="min-h-screen bg-waving-flag relative flex flex-col items-center py-12 px-4 selection:bg-amber-500/30 selection:text-amber-200 overflow-y-auto">
      {/* Dark overlay for perfect contrast */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[2px] pointer-events-none" />

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-3xl">
        {/* Branding Header */}
        <div className="text-center space-y-4 mb-10 mt-8">
          <div className="w-24 h-24 rounded-3xl bg-emerald-950/90 border-2 border-amber-500/60 text-5xl flex items-center justify-center mx-auto shadow-2xl shadow-emerald-900/50 animate-pulse">
            🇧🇷
          </div>
          <div>
            <h1 className="text-5xl md:text-6xl font-black font-cinzel text-white tracking-widest drop-shadow-lg">
              DIVERGÊNCIA
            </h1>
            <p className="text-sm md:text-base text-amber-300 font-mono tracking-[0.25em] uppercase mt-3 font-bold drop-shadow">
              Simulador da Presidência do Brasil
            </p>
          </div>
        </div>

        <div className="w-full space-y-8">
        {/* Main Action Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="text-center md:text-left">
            <h2 className="text-xl font-bold text-slate-100">Iniciar Novo Mandato</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-md">
              Assuma a Presidência da República. Enfrente os desafios da economia, negocie com o Congresso e mantenha sua popularidade.
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              setIsNewGameOpen(true);
            }}
            className="w-full md:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            <Play size={18} className="fill-current" />
            <span>Novo Jogo</span>
          </button>
        </div>

        {/* Saved Games List */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Briefcase size={16} />
            Continuar Mandato ({saves.length}/5)
          </h3>
          
          {saves.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-8 text-center border-dashed">
              <p className="text-slate-500 text-sm">Nenhum save encontrado. Inicie um novo mandato acima.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {saves.map((save) => {
                const termPercent = Math.round((save.mes / 48) * 100);
                return (
                  <div 
                    key={save.id}
                    onClick={() => {
                      sound.playClick();
                      onLoadGame(save);
                    }}
                    className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-xl p-5 cursor-pointer transition-all hover:shadow-lg group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-100 flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 bg-slate-800 border border-slate-700">
                            {save.presidente.foto.startsWith('http') ? (
                              <img src={save.presidente.foto} alt={save.presidente.nome} className="w-full h-full object-cover" />
                            ) : (
                              <span className="flex items-center justify-center w-full h-full text-xs">{save.presidente.foto}</span>
                            )}
                          </div>
                          Presidente {save.presidente.nome} {save.presidente.sobrenome}
                        </h4>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {save.presidente.partido} &bull; {save.presidente.ideologia.replace('_', ' ')}
                        </p>
                      </div>
                      <button 
                        onClick={(e) => handleDelete(e, save.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-rose-950/30 transition-colors opacity-0 group-hover:opacity-100"
                        title="Deletar Save"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-800/60 grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <Calendar size={14} className="text-amber-400" />
                        <span>{getMonthYearLabel(save.mes)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-300 justify-end">
                        <Users size={14} className="text-blue-400" />
                        <span>Aprovação: <strong className={save.popularidade.geral >= 50 ? 'text-emerald-400' : 'text-rose-400'}>{save.popularidade.geral}%</strong></span>
                      </div>
                    </div>

                    <div className="mt-4 w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full opacity-80" 
                        style={{ width: `${termPercent}%` }}
                      />
                    </div>
                    <div className="mt-1.5 text-[10px] text-slate-500 text-right">
                      Salvo em: {new Date(save.lastSavedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {isNewGameOpen && (
        <NewGameModal
          onStartGame={onStartNewGame}
          onClose={() => setIsNewGameOpen(false)}
        />
      )}
      </div>
    </div>
  );
};
