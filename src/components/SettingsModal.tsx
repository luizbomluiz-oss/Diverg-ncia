import React, { useState } from 'react';
import { GameState } from '../types';
import { sound, MUSIC_TRACKS } from '../utils/audio';
import { saveGame, getSavedGames, deleteGame } from '../utils/storage';
import { 
  X, 
  Settings, 
  Volume2, 
  VolumeX, 
  Save, 
  RotateCcw, 
  Play, 
  Pause,
  SkipForward,
  SkipBack,
  Music,
  FolderOpen,
  Home, 
  BarChart2, 
  Trash2, 
  Check, 
  Clock, 
  AlertTriangle,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { MandateStatisticsModal } from './MandateStatisticsModal';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToMenu: () => void;
  onStartNewGame: () => void;
  onOpenTutorial: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState,
  soundEnabled,
  onToggleSound,
  onExitToMenu,
  onStartNewGame,
  onOpenTutorial
}) => {
  const [volume, setVolume] = useState<number>(() => sound.volume);
  const [musicVolume, setMusicVolume] = useState<number>(() => sound.musicVolume);
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(() => sound.isMusicPlaying);
  const [currentTrackIdx, setCurrentTrackIdx] = useState<number>(() => sound.currentTrackIndex);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [savesList, setSavesList] = useState<GameState[]>(() => getSavedGames());
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [confirmNewGame, setConfirmNewGame] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    sound.setVolume(newVol);
    sound.playClick();
  };

  const handleMusicVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setMusicVolume(newVol);
    sound.setMusicVolume(newVol);
  };

  const handleTogglePlayMusic = () => {
    sound.playClick();
    const playing = sound.toggleMusic();
    setIsPlayingMusic(playing);
    setCurrentTrackIdx(sound.currentTrackIndex);
  };

  const handleNextTrack = () => {
    sound.playClick();
    sound.nextTrack();
    setIsPlayingMusic(sound.isMusicPlaying);
    setCurrentTrackIdx(sound.currentTrackIndex);
  };

  const handlePrevTrack = () => {
    sound.playClick();
    sound.prevTrack();
    setIsPlayingMusic(sound.isMusicPlaying);
    setCurrentTrackIdx(sound.currentTrackIndex);
  };

  const handleSelectTrack = (idx: number) => {
    sound.playClick();
    sound.playMusic(idx);
    setIsPlayingMusic(sound.isMusicPlaying);
    setCurrentTrackIdx(sound.currentTrackIndex);
  };

  const handleSaveCurrentGame = () => {
    saveGame(state);
    sound.playStamp();
    setSavesList(getSavedGames());
    setSaveSuccessMsg('Partida salva com sucesso no cofre de estado!');
    setTimeout(() => setSaveSuccessMsg(null), 3500);
  };

  const handleLoadSavedGame = (savedState: GameState) => {
    sound.playClick();
    onUpdateState(savedState);
    onClose();
  };

  const handleDeleteSavedGame = (saveId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteGame(saveId);
    sound.playClick();
    setSavesList(getSavedGames());
  };

  const cargoTitle = state.cargoJogavel === 'PREFEITO' 
    ? 'Manual do Prefeito & Guia Municipal' 
    : state.cargoJogavel === 'GOVERNADOR' 
    ? 'Manual do Governador & Guia Estadual' 
    : 'Manual do Presidente & Guia da República';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div 
        style={{
          background: 'linear-gradient(180deg, #24140a 0%, #150a04 50%, #0a0402 100%)',
          border: '2px solid #d4af37',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 235, 160, 0.2)'
        }}
        className="w-full max-w-2xl max-h-[90vh] rounded-2xl flex flex-col overflow-hidden text-amber-100"
      >
        {/* Modal Header */}
        <div 
          style={{
            background: 'linear-gradient(180deg, #3d2212 0%, #201006 100%)',
            borderBottom: '1.5px solid rgba(212, 175, 55, 0.4)'
          }}
          className="p-4 sm:px-6 flex items-center justify-between shrink-0"
        >
          <div className="flex items-center gap-2.5">
            <div 
              style={{
                background: 'linear-gradient(180deg, #5c351b 0%, #301708 100%)',
                border: '1px solid #d4af37'
              }}
              className="p-2 rounded-lg text-amber-300"
            >
              <Settings size={18} />
            </div>
            <div>
              <h2 className="font-serif font-black text-base sm:text-lg uppercase tracking-wider text-amber-100">
                Configurações & Painel de Estado
              </h2>
              <p className="text-[11px] font-serif text-amber-300/70">
                Áudio, Manual & Guias, Balanço Estatístico e Salvamento de Partidas
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-amber-300/80 hover:text-white hover:bg-amber-900/40 transition-all cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 scrollbar-thin">
          
          {/* 1. Balanço Estatístico & Exportar Card */}
          <div 
            style={{
              background: 'linear-gradient(180deg, #2d180d 0%, #1a0d06 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)'
            }}
            className="p-4 rounded-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-amber-400" />
                <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-amber-200">
                  Balanço do Mandato & Estatísticas
                </h3>
              </div>
              <span className="text-[10px] font-mono text-amber-400/70 uppercase">Relatório Oficial</span>
            </div>
            <p className="text-xs text-amber-200/80 font-serif leading-relaxed">
              Consulte os índices históricos de aprovação popular, metas fiscais, inflação, PIB e exporte o Card Oficial do Mandato para redes sociais.
            </p>
            <button
              onClick={() => {
                sound.playClick();
                setShowStatsModal(true);
              }}
              style={{
                background: 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)',
                borderLeft: '1.5px solid #d4af37',
                borderRight: '1.5px solid #d4af37',
                borderTop: '2px solid rgba(255, 235, 160, 0.5)',
                borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 4px 10px rgba(0, 0, 0, 0.7)',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
              }}
              className="w-full py-2.5 rounded-lg text-amber-100 font-serif font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-115 active:scale-95 transition-all cursor-pointer select-none"
            >
              <BarChart2 size={15} className="text-amber-300" />
              <span>Abrir Balanço & Exportar Card Oficial</span>
            </button>
          </div>

          {/* 2. Manual & Guia do Governo */}
          <div 
            style={{
              background: 'linear-gradient(180deg, #2d180d 0%, #1a0d06 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)'
            }}
            className="p-4 rounded-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-amber-400" />
                <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-amber-200">
                  Manual de Governo & Mecânicas
                </h3>
              </div>
              <span className="text-[10px] font-mono text-amber-400/70 uppercase">Instruções</span>
            </div>
            <p className="text-xs text-amber-200/80 font-serif leading-relaxed">
              Consulte as regras de governabilidade, mecânicas do Congresso, nomeações no STF/PGR, responsabilidade fiscal e dicas estratégicas.
            </p>
            <button
              onClick={() => {
                sound.playClick();
                onOpenTutorial();
              }}
              style={{
                background: 'linear-gradient(180deg, #4d2d17 0%, #2c160a 50%, #170a04 100%)',
                borderLeft: '1.5px solid #d4af37',
                borderRight: '1.5px solid #d4af37',
                borderTop: '2px solid rgba(251, 191, 36, 0.5)',
                borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 4px 8px rgba(0, 0, 0, 0.6)',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
              }}
              className="w-full py-2.5 rounded-lg text-amber-100 font-serif font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-115 active:scale-95 transition-all cursor-pointer select-none"
            >
              <BookOpen size={15} className="text-amber-400" />
              <span>{cargoTitle}</span>
            </button>
          </div>

          {/* 3. Áudio e Volume */}
          <div 
            style={{
              background: 'linear-gradient(180deg, #2d180d 0%, #1a0d06 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)'
            }}
            className="p-4 rounded-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 size={16} className="text-amber-400" />
                <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-amber-200">
                  Efeitos Sonoros & Volume
                </h3>
              </div>
              <button
                onClick={() => {
                  onToggleSound();
                  sound.playClick();
                }}
                style={{
                  background: soundEnabled ? 'linear-gradient(180deg, #5c351b 0%, #2b170a 100%)' : '#180d06',
                  border: soundEnabled ? '1.5px solid #d4af37' : '1px solid #78350f'
                }}
                className="px-3 py-1 rounded-md text-xs font-serif font-bold text-amber-200 flex items-center gap-1.5 cursor-pointer transition-all hover:brightness-115"
              >
                {soundEnabled ? <Volume2 size={13} className="text-amber-300" /> : <VolumeX size={13} className="text-amber-700" />}
                <span>{soundEnabled ? 'Som Ativado' : 'Silenciado'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-serif text-amber-300/90">
                <span>Volume Geral</span>
                <span className="font-mono font-bold">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={handleVolumeChange}
                className="w-full accent-amber-400 bg-amber-950/60 rounded-lg cursor-pointer h-2"
              />
            </div>
          </div>

          {/* Trilha Sonora & Músicas Ambientes */}
          <div 
            style={{
              background: 'linear-gradient(180deg, #2d180d 0%, #1a0d06 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)'
            }}
            className="p-4 rounded-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music size={16} className="text-amber-400" />
                <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-amber-200">
                  Trilha Sonora & Músicas Ambientes
                </h3>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-400/80 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-600/30">
                <FolderOpen size={11} className="text-amber-400" />
                <span>public/audio/music/ (.mp3)</span>
              </div>
            </div>

            <p className="text-xs text-amber-200/80 font-serif leading-relaxed">
              Ouça trilhas ambientes imersivas para o seu mandato. Para adicionar suas próprias músicas, exporte ou salve arquivos em formato <strong className="text-amber-300 font-mono">.mp3</strong> na pasta <code className="text-amber-300 font-mono">public/audio/music/</code>.
            </p>

            {/* Current Playing Track Banner */}
            <div className="bg-amber-950/70 p-3 rounded-lg border border-amber-500/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isPlayingMusic ? 'bg-amber-500/20 text-amber-300 animate-pulse' : 'bg-slate-900 text-slate-500'}`}>
                  <Music size={15} />
                </div>
                <div className="truncate">
                  <span className="text-[10px] font-mono text-amber-400/70 uppercase block">Faixa Atual ({currentTrackIdx + 1}/{MUSIC_TRACKS.length})</span>
                  <p className="text-xs font-serif font-bold text-amber-100 truncate">{MUSIC_TRACKS[currentTrackIdx]?.name || 'Nenhuma faixa'}</p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={handlePrevTrack}
                  className="p-1.5 rounded-lg bg-amber-900/40 text-amber-300 hover:bg-amber-800/60 transition-all cursor-pointer"
                  title="Faixa Anterior"
                >
                  <SkipBack size={15} />
                </button>
                <button
                  onClick={handleTogglePlayMusic}
                  style={{
                    background: isPlayingMusic ? 'linear-gradient(180deg, #d4af37 0%, #906f1a 100%)' : 'linear-gradient(180deg, #5c351b 0%, #2b170a 100%)',
                    color: isPlayingMusic ? '#1a0d06' : '#fceebd'
                  }}
                  className="p-2 rounded-lg font-bold shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  title={isPlayingMusic ? 'Pausar' : 'Reproduzir'}
                >
                  {isPlayingMusic ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button
                  onClick={handleNextTrack}
                  className="p-1.5 rounded-lg bg-amber-900/40 text-amber-300 hover:bg-amber-800/60 transition-all cursor-pointer"
                  title="Próxima Faixa"
                >
                  <SkipForward size={15} />
                </button>
              </div>
            </div>

            {/* Track selector list */}
            <div className="space-y-1 max-h-36 overflow-y-auto pr-1 scrollbar-thin">
              {MUSIC_TRACKS.map((t, idx) => (
                <button
                  key={t.id}
                  onClick={() => handleSelectTrack(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-serif flex items-center justify-between transition-all cursor-pointer ${
                    currentTrackIdx === idx
                      ? 'bg-amber-600/30 border border-amber-500/50 text-amber-200 font-bold'
                      : 'bg-amber-950/30 border border-amber-950 text-amber-300/80 hover:bg-amber-900/30 hover:text-amber-100'
                  }`}
                >
                  <span className="truncate">{idx + 1}. {t.name}</span>
                  {currentTrackIdx === idx && isPlayingMusic && (
                    <span className="text-[10px] font-mono text-emerald-400 animate-pulse shrink-0">Reproduzindo...</span>
                  )}
                </button>
              ))}
            </div>

            {/* Music Volume slider */}
            <div className="space-y-2 pt-1 border-t border-amber-900/40">
              <div className="flex justify-between text-xs font-serif text-amber-300/90">
                <span>Volume da Música</span>
                <span className="font-mono font-bold">{Math.round(musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={musicVolume}
                onChange={handleMusicVolumeChange}
                className="w-full accent-amber-400 bg-amber-950/60 rounded-lg cursor-pointer h-2"
              />
            </div>
          </div>

          {/* 4. Salvar e Gerenciamento de Saves */}
          <div 
            style={{
              background: 'linear-gradient(180deg, #2d180d 0%, #1a0d06 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.35)'
            }}
            className="p-4 rounded-xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Save size={16} className="text-amber-400" />
                <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-amber-200">
                  Salvar ou Carregar Partidas
                </h3>
              </div>
              <span className="text-[10px] font-mono text-amber-400/70 uppercase">Até 5 Saves</span>
            </div>

            <button
              onClick={handleSaveCurrentGame}
              style={{
                background: 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)',
                borderLeft: '1.5px solid #d4af37',
                borderRight: '1.5px solid #d4af37',
                borderTop: '2px solid rgba(255, 235, 160, 0.5)',
                borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 4px 10px rgba(0, 0, 0, 0.7)',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
              }}
              className="w-full py-2.5 rounded-lg text-amber-100 font-serif font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-115 active:scale-95 transition-all cursor-pointer select-none"
            >
              <Save size={14} className="text-amber-300" />
              <span>Salvar Partida Atual</span>
            </button>

            {saveSuccessMsg && (
              <div 
                style={{
                  background: '#241308',
                  border: '1px solid #ffd700'
                }}
                className="p-2.5 rounded-lg flex items-center gap-2 text-xs font-serif font-bold text-amber-200 animate-fadeIn"
              >
                <Check size={14} className="text-amber-400" />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            {/* Saves List */}
            <div className="space-y-2 pt-2 border-t border-amber-900/40">
              <span className="text-[11px] font-serif font-bold text-amber-300/80 uppercase block">
                Partidas Gravadas:
              </span>

              {savesList.length === 0 ? (
                <p className="text-xs text-amber-200/50 italic font-serif py-1">
                  Nenhum jogo salvo no momento.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-44 overflow-y-auto scrollbar-thin">
                  {savesList.map((s) => {
                    const saveDate = s.lastSavedAt ? new Date(s.lastSavedAt).toLocaleString('pt-BR') : 'Data Indisponível';
                    const pres = s.presidente ? `${s.presidente.nome} ${s.presidente.sobrenome}` : 'Presidente';
                    const party = s.presidente?.partido || 'Independente';
                    const mes = s.mes || 1;

                    return (
                      <div
                        key={s.id}
                        onClick={() => handleLoadSavedGame(s)}
                        style={{
                          background: 'linear-gradient(180deg, #381f10 0%, #1f0e05 100%)',
                          border: '1px solid rgba(212, 175, 55, 0.35)'
                        }}
                        className="p-2.5 rounded-lg flex items-center justify-between gap-2 hover:border-amber-400 transition-all cursor-pointer group"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <strong className="text-xs font-serif font-bold text-amber-100 group-hover:text-amber-300 transition-colors">
                              {pres} ({party})
                            </strong>
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#180d06] text-amber-300 border border-amber-900/50">
                              Mês {mes}/48
                            </span>
                          </div>
                          <span className="text-[10px] font-serif text-amber-300/60 flex items-center gap-1 mt-0.5">
                            <Clock size={10} />
                            <span>{saveDate}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSavedGame(s.id, e)}
                            className="p-1.5 rounded text-amber-400/60 hover:text-rose-400 hover:bg-rose-950/40 transition-all cursor-pointer"
                            title="Excluir este save"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 4. Ações Globais: Novo Jogo / Menu Principal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                sound.playClick();
                setConfirmNewGame(true);
              }}
              style={{
                background: 'linear-gradient(180deg, #442614 0%, #241208 100%)',
                borderLeft: '1.5px solid rgba(212, 175, 55, 0.5)',
                borderRight: '1.5px solid rgba(212, 175, 55, 0.5)',
                borderTop: '2px solid rgba(255, 235, 160, 0.4)',
                borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)'
              }}
              className="py-2.5 px-3 rounded-lg text-amber-200 font-serif font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-125 active:scale-95 transition-all cursor-pointer select-none"
            >
              <RotateCcw size={14} className="text-amber-400" />
              <span>Iniciar Novo Jogo</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onClose();
                onExitToMenu();
              }}
              style={{
                background: 'linear-gradient(180deg, #381f10 0%, #1c0d05 100%)',
                borderLeft: '1.5px solid rgba(212, 175, 55, 0.4)',
                borderRight: '1.5px solid rgba(212, 175, 55, 0.4)',
                borderTop: '2px solid rgba(255, 235, 160, 0.3)',
                borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)'
              }}
              className="py-2.5 px-3 rounded-lg text-amber-300 font-serif font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-125 active:scale-95 transition-all cursor-pointer select-none"
            >
              <Home size={14} className="text-amber-400" />
              <span>Voltar ao Menu Principal</span>
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div 
          style={{
            background: 'linear-gradient(180deg, #201006 0%, #100602 100%)',
            borderTop: '1.5px solid rgba(212, 175, 55, 0.3)'
          }}
          className="p-3 sm:px-6 flex justify-end shrink-0"
        >
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            style={{
              background: 'linear-gradient(180deg, #5c351b 0%, #301708 100%)',
              border: '1.5px solid #d4af37'
            }}
            className="px-5 py-1.5 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider hover:brightness-115 active:scale-95 cursor-pointer transition-all"
          >
            Fechar
          </button>
        </div>
      </div>

      {/* Confirmação de Novo Jogo */}
      {confirmNewGame && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div 
            style={{
              background: 'linear-gradient(180deg, #2a160c 0%, #170c06 100%)',
              border: '2px solid #ffd700',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)'
            }}
            className="w-full max-w-md rounded-xl p-5 space-y-4 text-amber-100"
          >
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle size={20} />
              <h3 className="font-serif font-bold text-base uppercase">
                Iniciar Nova Partida?
              </h3>
            </div>
            <p className="text-xs text-amber-200/90 font-serif leading-relaxed">
              O progresso não salvo da partida atual será perdido. Deseja abrir a seleção de novo presidente e iniciar do Mês 1?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmNewGame(false)}
                className="px-4 py-2 rounded-lg bg-[#241308] border border-amber-800 text-amber-300 font-serif text-xs font-bold hover:brightness-110 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setConfirmNewGame(false);
                  onClose();
                  onStartNewGame();
                }}
                style={{
                  background: 'linear-gradient(180deg, #5c351b 0%, #301708 100%)',
                  border: '1.5px solid #d4af37'
                }}
                className="px-4 py-2 rounded-lg text-amber-100 font-serif text-xs font-black uppercase hover:brightness-115 cursor-pointer"
              >
                Confirmar Novo Jogo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nested Mandate Statistics Modal */}
      {showStatsModal && (
        <MandateStatisticsModal
          state={state}
          onClose={() => setShowStatsModal(false)}
        />
      )}
    </div>
  );
};
