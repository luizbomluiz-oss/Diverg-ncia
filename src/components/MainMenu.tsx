import React, { useState, useEffect } from 'react';
import { GameState } from '../types';
import { getSavedGames, deleteGame } from '../utils/storage';
import { getMonthYearLabel } from '../utils/simulation';
import { NewGameModal } from './NewGameModal';
import { TutorialModal } from './TutorialModal';
import { ChangelogModal } from './ChangelogModal';
import { RoadmapModal } from './RoadmapModal';
import { sound } from '../utils/audio';
import { Play, Trash2, Calendar, Users, Briefcase, BookOpen, AlertTriangle, Sparkles, History } from 'lucide-react';

interface MainMenuProps {
  onStartNewGame: (scenarioId: string, customData?: any) => void;
  onLoadGame: (state: GameState) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onStartNewGame, onLoadGame }) => {
  const [saves, setSaves] = useState<GameState[]>([]);
  const [isNewGameOpen, setIsNewGameOpen] = useState(false);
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
            <span>Guia do Presidente</span>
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
          
          {/* "Iniciar Novo Mandato" Brushed Metal Card */}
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
              <h2 className="text-base font-bold text-slate-100 uppercase tracking-widest font-sans">Iniciar Novo Mandato</h2>
              <p className="text-[11px] text-slate-400 max-w-sm leading-relaxed">
                Enfrente os desafios econômicos e políticos e mantenha sua popularidade
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0 justify-end">
              {/* Guia de Governo button - in metal bronze */}
              <button
                onClick={() => {
                  sound.playClick();
                  setIsTutorialOpen(true);
                }}
                style={{
                  background: 'linear-gradient(180deg, #51402d 0%, #35291b 100%)',
                  borderTop: '1.5px solid rgba(251, 191, 36, 0.45)',
                  borderLeft: '1px solid rgba(251, 191, 36, 0.3)',
                  borderRight: '1px solid rgba(251, 191, 36, 0.2)',
                  borderBottom: '2.5px solid rgba(0, 0, 0, 0.75)',
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-amber-200 text-xs font-bold font-sans uppercase tracking-wider shadow-md hover:brightness-115 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <BookOpen size={13} className="text-amber-400" />
                <span>Guia de Governo</span>
              </button>

              {/* Iniciar Mandato button - Jade polished gem shape with gold border */}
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
                className="w-full sm:w-auto px-5 py-2.5 rounded-full text-white text-xs font-bold font-sans uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Play size={13} className="fill-current text-white shrink-0" />
                <span>Iniciar Mandato</span>
              </button>
            </div>
          </div>

          {/* "Continuar Mandato" Leather & Gold Slots Grid */}
          <div className="space-y-4">
            <h3 className="text-center font-bold text-slate-300 font-sans tracking-widest text-xs md:text-sm uppercase mb-4 mt-6">
              Continuar Mandato
            </h3>
            
            {saves.length === 0 ? (
              <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-8 text-center border-dashed">
                <p className="text-slate-500 text-sm font-mono">Nenhum mandato salvo encontrado. Inicie uma nova simulação acima.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5">
                {saves.map((save) => {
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
                        border: '1px solid rgba(212, 175, 55, 0.25)',
                        borderTop: '2px solid rgba(212, 175, 55, 0.45)',
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 25px rgba(0, 0, 0, 0.7)',
                      }}
                      className="relative rounded-xl p-5 cursor-pointer transition-all hover:border-amber-400 group overflow-hidden flex flex-col md:flex-row items-center md:items-stretch gap-5"
                    >
                      {/* Delete option integrated beautifully on hover */}
                      <button 
                        onClick={(e) => handleDelete(e, save.id)}
                        className="absolute top-3 right-3 text-slate-500 hover:text-rose-400 p-1.5 rounded-md hover:bg-rose-950/30 transition-colors opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
                        title="Deletar Save"
                      >
                        <Trash2 size={14} />
                      </button>

                      {/* President Gilded Portrait Frame */}
                      <div 
                        style={{
                          background: 'linear-gradient(135deg, #d4af37 0%, #aa8226 50%, #5a410c 100%)',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                        }}
                        className="p-1 rounded-lg w-28 h-28 sm:w-32 sm:h-32 overflow-hidden shrink-0 flex items-center justify-center bg-slate-900"
                      >
                        <div className="w-full h-full rounded-md overflow-hidden bg-slate-950 relative">
                          {save.presidente.foto.startsWith('http') || save.presidente.foto.startsWith('/') ? (
                            <img 
                              src={save.presidente.foto} 
                              alt={save.presidente.nome} 
                              className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 transition-all duration-300"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span className="flex items-center justify-center w-full h-full text-3xl font-bold bg-slate-900 text-slate-300 font-cinzel">
                              {save.presidente.foto}
                            </span>
                          )}
                          {/* Fine dark vignetting overlay on photo */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 pointer-events-none" />
                        </div>
                      </div>

                      {/* Save Information details */}
                      <div className="flex-1 flex flex-col justify-between gap-3.5 w-full">
                        <div className="space-y-1 text-center md:text-left">
                          <span className="text-[9px] font-mono tracking-widest text-amber-400 font-bold uppercase">
                            SEUS MANDATOS SALVOS ({saves.indexOf(save) + 1}/{saves.length})
                          </span>
                          <h4 className="font-bold text-slate-100 text-base font-sans leading-tight">
                            Presidente {save.presidente.nome} {save.presidente.sobrenome}
                          </h4>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {save.presidente.partido} &bull; {save.presidente.ideologia.replace('_', ' ')}
                          </p>
                        </div>

                        {/* Metallic Stats Rows */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-950/50 border border-slate-800/60 p-2 rounded-md">
                            <Calendar size={13} className="text-amber-500/90 shrink-0" />
                            <div className="leading-none">
                              <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Data do Governo</span>
                              <strong className="text-slate-200 mt-0.5 block">{getMonthYearLabel(save.mes)}</strong>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-950/50 border border-slate-800/60 p-2 rounded-md">
                            <Users size={13} className="text-emerald-500/90 shrink-0" />
                            <div className="leading-none">
                              <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Aprovação</span>
                              <strong className={`mt-0.5 block font-bold ${save.popularidade.geral >= 50 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {save.popularidade.geral}%
                              </strong>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-950/50 border border-slate-800/60 p-2 rounded-md">
                            <Briefcase size={13} className="text-blue-500/90 shrink-0" />
                            <div className="leading-none">
                              <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Tempo Salvo</span>
                              <strong className="text-slate-200 mt-0.5 block">
                                {new Date(save.lastSavedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                              </strong>
                            </div>
                          </div>
                        </div>

                        {/* Metallic Progress Bar Groove */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                            <span>Mandato Progress</span>
                            <span>{termPercent}%</span>
                          </div>
                          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/80 p-0.5">
                            <div 
                              style={{ width: `${termPercent}%` }}
                              className="bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-500 h-full rounded-full transition-all duration-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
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
        </div>
      </div>

      {isNewGameOpen && (
        <NewGameModal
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
