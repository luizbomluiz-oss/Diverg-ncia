import React, { useState, useMemo, useRef } from 'react';
import { 
  X, 
  Upload, 
  Search, 
  Sparkles, 
  Trash2, 
  Plus, 
  Check, 
  Copy, 
  Image as ImageIcon, 
  Filter, 
  User, 
  Globe, 
  Zap, 
  Tag 
} from 'lucide-react';
import { GameState, PhotoLibraryItem } from '../types';
import { 
  getAllPhotoLibrary, 
  addPhotoToLibrary, 
  removePhotoFromLibrary 
} from '../utils/photoLibrary';
import { sound } from '../utils/audio';

interface DebugPhotoLibraryModalProps {
  state: GameState;
  isOpen: boolean;
  onClose: () => void;
  onSelectPhoto?: (url: string) => void;
  onUpdateState: (newState: GameState) => void;
  onToast?: (msg: string) => void;
}

export const DebugPhotoLibraryModal: React.FC<DebugPhotoLibraryModalProps> = ({
  state,
  isOpen,
  onClose,
  onSelectPhoto,
  onUpdateState,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'import'>('gallery');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // New photo form
  const [newPhotoName, setNewPhotoName] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState<'politico' | 'jurista' | 'ministro' | 'militar' | 'outro'>('politico');
  const [newPhotoGender, setNewPhotoGender] = useState<'masculino' | 'feminino' | 'qualquer'>('masculino');
  const [newPhotoTags, setNewPhotoTags] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<{ id: string; name: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const allPhotos = useMemo(() => {
    return getAllPhotoLibrary(state);
  }, [state, state.photoLibrary, state.deletedPhotoIds]);

  const filteredPhotos = useMemo(() => {
    return allPhotos.filter(p => {
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchesGen = selectedGender === 'all' || p.gender === selectedGender || p.gender === 'qualquer';
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || 
        p.name.toLowerCase().includes(q) || 
        p.id.toLowerCase().includes(q) || 
        (p.tags && p.tags.some(t => t.toLowerCase().includes(q)));
      return matchesCat && matchesGen && matchesSearch;
    });
  }, [allPhotos, selectedCategory, selectedGender, searchQuery]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      sound.playError();
      if (onToast) onToast('⚠️ Por favor, selecione um arquivo de imagem válido (JPG, PNG, WEBP).');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setNewPhotoUrl(dataUrl);
      if (!newPhotoName) {
        const cleanedName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setNewPhotoName(cleanedName.charAt(0).toUpperCase() + cleanedName.slice(1));
      }
      setIsUploading(false);
      sound.playClick();
      if (onToast) onToast('📸 Foto carregada com sucesso! Preencha os dados e clique em Salvar.');
    };
    reader.onerror = () => {
      sound.playError();
      if (onToast) onToast('⚠️ Erro ao ler o arquivo de imagem.');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveNewPhoto = () => {
    if (!newPhotoUrl.trim()) {
      sound.playError();
      if (onToast) onToast('⚠️ Por favor, faça upload de uma foto ou insira a URL.');
      return;
    }

    const tagsList = newPhotoTags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    const nextState = addPhotoToLibrary(state, {
      name: newPhotoName.trim() || 'Foto Importada',
      url: newPhotoUrl.trim(),
      category: newPhotoCategory,
      gender: newPhotoGender,
      tags: tagsList.length > 0 ? tagsList : ['custom', newPhotoCategory]
    });

    onUpdateState(nextState);
    sound.playClick();
    if (onToast) onToast(`🖼️ Foto "${newPhotoName || 'Importada'}" adicionada à biblioteca do jogo!`);

    // Reset form
    setNewPhotoName('');
    setNewPhotoUrl('');
    setNewPhotoTags('');
    setActiveTab('gallery');
  };

  const handleRemovePhoto = (photoId: string) => {
    const nextState = removePhotoFromLibrary(state, photoId);
    onUpdateState(nextState);
    sound.playClick();
    if (onToast) onToast('🗑️ Foto removida da biblioteca customizada.');
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    sound.playClick();
    if (onToast) onToast('📋 URL / Caminho copiado!');
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleChoosePhoto = (url: string) => {
    sound.playClick();
    if (onSelectPhoto) {
      onSelectPhoto(url);
      onClose();
    } else {
      handleCopyUrl(url);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-[#120b06] border-2 border-[#d4af37] text-slate-100 w-full max-w-5xl max-h-[92vh] rounded-lg shadow-2xl flex flex-col overflow-hidden relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-[#1e1109] px-5 py-3.5 border-b border-[#d4af37]/40 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <ImageIcon size={18} className="text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-serif font-bold text-amber-200 tracking-wide flex items-center gap-2">
                <span>Biblioteca & Banco de Retratos Oficiais</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3d2512] text-amber-300 border border-amber-500/40 uppercase">
                  Modo Debug
                </span>
              </h2>
              <p className="text-[11px] text-amber-400/80 font-sans">
                Importe fotos do seu computador ou web para alimentar o pool de novos candidatos, sucessores e autoridades
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('import')}
              className="px-3 py-1.5 rounded text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition-colors flex items-center gap-1.5 shadow"
            >
              <Upload size={14} />
              <span>Importar Nova Foto</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded bg-[#2c1d11] hover:bg-[#3d2817] text-amber-400 border border-amber-500/40 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#3d2512] bg-[#170e08] px-4 gap-2">
          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-2 text-xs font-bold font-serif transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'gallery'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ImageIcon size={14} />
            <span>Galeria de Fotos ({allPhotos.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`px-4 py-2 text-xs font-bold font-serif transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'import'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload size={14} />
            <span>Importar do Computador / URL</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeTab === 'gallery' && (
            <div className="space-y-4">
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar fotos por nome, cargo, partido ou tag..."
                    className="w-full pl-9 pr-3 py-2 bg-[#1c1109] border border-[#3d2512] rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={selectedCategory}
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="bg-[#1c1109] border border-[#3d2512] rounded px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">Todas Categorias</option>
                    <option value="politico">Político / Executivo</option>
                    <option value="jurista">Jurista / STF / PGR</option>
                    <option value="ministro">Ministro</option>
                    <option value="militar">Militar / Segurança</option>
                    <option value="outro">Outro</option>
                  </select>

                  <select
                    value={selectedGender}
                    onChange={e => setSelectedGender(e.target.value)}
                    className="bg-[#1c1109] border border-[#3d2512] rounded px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">Todos Gêneros</option>
                    <option value="masculino">Masculino</option>
                    <option value="feminino">Feminino</option>
                  </select>
                </div>
              </div>

              {/* Photo Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {filteredPhotos.map(photo => (
                  <div
                    key={photo.id}
                    className="bg-[#180f08] border border-[#3d2512] hover:border-[#d4af37] rounded-lg overflow-hidden flex flex-col justify-between transition-all group shadow-md"
                  >
                    {/* Image Box */}
                    <div className="relative aspect-square w-full bg-black overflow-hidden">
                      <img
                        src={photo.url}
                        alt={photo.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.opacity = '0.3';
                        }}
                      />
                      {photo.isCustom && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-600 shadow">
                          Custom
                        </span>
                      )}
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono bg-black/70 text-amber-300 border border-amber-500/30">
                        {photo.gender === 'feminino' ? '♀️' : '♂️'}
                      </span>
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-serif font-bold text-xs text-amber-200 truncate" title={photo.name}>
                          {photo.name}
                        </h4>
                        <div className="text-[10px] font-mono text-slate-400 capitalize">
                          {photo.category || 'Geral'}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 pt-1.5 border-t border-[#3d2512]">
                        <button
                          type="button"
                          onClick={() => handleChoosePhoto(photo.url)}
                          className="flex-1 py-1 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 text-[11px] font-bold font-serif transition-colors flex items-center justify-center gap-1 shadow-sm"
                          title="Usar ou selecionar esta foto"
                        >
                          <Check size={12} />
                          <span>{onSelectPhoto ? 'Selecionar' : 'Usar'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyUrl(photo.url)}
                          className="p-1 rounded bg-[#24160d] hover:bg-[#3d2512] text-amber-300 border border-amber-900/40 text-[10px]"
                          title="Copiar URL / Caminho da foto"
                        >
                          {copiedUrl === photo.url ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPhotoToDelete({ id: photo.id, name: photo.name });
                          }}
                          className="p-1 rounded bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800 text-[10px] cursor-pointer transition-colors"
                          title="Remover foto da biblioteca"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredPhotos.length === 0 && (
                <div className="text-center py-12 text-slate-400 text-xs font-mono">
                  Nenhuma foto encontrada para os filtros selecionados.
                </div>
              )}
            </div>
          )}

          {activeTab === 'import' && (
            <div className="max-w-2xl mx-auto space-y-5 bg-[#180f08] border border-[#3d2512] p-5 rounded-lg">
              <div className="text-xs font-serif font-bold text-amber-200 border-b border-[#3d2512] pb-2 flex items-center gap-2">
                <Upload size={16} className="text-amber-400" />
                <span>Importar Nova Foto para o Banco do Jogo</span>
              </div>

              {/* Upload Box */}
              <div className="space-y-3">
                <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase">
                  1. Selecione a Imagem do Computador ou Cole a URL
                </label>
                
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full sm:w-auto px-4 py-2.5 rounded bg-[#2c1d11] hover:bg-[#3d2817] text-amber-300 border border-amber-500/40 text-xs font-mono font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow"
                  >
                    <Upload size={15} />
                    <span>{isUploading ? 'Carregando Imagem...' : '📁 Escolher Arquivo do PC'}</span>
                  </button>

                  <span className="text-xs text-slate-400">ou</span>

                  <input
                    type="text"
                    value={newPhotoUrl}
                    onChange={e => setNewPhotoUrl(e.target.value)}
                    placeholder="https://exemplo.com/foto.jpg ou /photos/autoridade.jpg"
                    className="flex-1 w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Live Preview */}
              {newPhotoUrl && (
                <div className="flex items-center gap-4 p-3 rounded bg-black/40 border border-amber-500/30">
                  <div className="w-16 h-16 rounded bg-black border border-amber-500/40 overflow-hidden shrink-0">
                    <img src={newPhotoUrl} alt="Prévia" className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 text-xs text-slate-300 font-mono">
                    <div className="text-emerald-400 font-bold">✅ Imagem carregada e pronta para cadastro</div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">Pré-visualização do recorte oficial</div>
                  </div>
                </div>
              )}

              {/* Form Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#3d2512]">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                    Nome / Rótulo da Autoridade
                  </label>
                  <input
                    type="text"
                    value={newPhotoName}
                    onChange={e => setNewPhotoName(e.target.value)}
                    placeholder="ex: João da Silva"
                    className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-serif font-bold text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                    Categoria Institucional
                  </label>
                  <select
                    value={newPhotoCategory}
                    onChange={e => setNewPhotoCategory(e.target.value as any)}
                    className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="politico">Político / Executivo / Legislativo</option>
                    <option value="jurista">Jurista / STF / Judiciário</option>
                    <option value="ministro">Ministro de Estado</option>
                    <option value="militar">Segurança / Forças Armadas</option>
                    <option value="outro">Outro Perfil</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                    Gênero do Retrato
                  </label>
                  <select
                    value={newPhotoGender}
                    onChange={e => setNewPhotoGender(e.target.value as any)}
                    className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="masculino">Masculino (♂️)</option>
                    <option value="feminino">Feminino (♀️)</option>
                    <option value="qualquer">Qualquer / Neutro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                    Tags de Busca (separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={newPhotoTags}
                    onChange={e => setNewPhotoTags(e.target.value)}
                    placeholder="ex: deputado, sp, esquerda, lider"
                    className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="p-3 bg-black/30 rounded border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                💡 <strong>Sorteio Automático:</strong> Fotos cadastradas nesta biblioteca entram automaticamente no sorteio de novos políticos e sucessores caso parlamentares, ministros ou governadores morram, se aposentem ou percam mandato durante a simulação.
              </div>

              <button
                type="button"
                onClick={handleSaveNewPhoto}
                disabled={!newPhotoUrl}
                className="w-full py-2.5 rounded bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 disabled:opacity-50 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer"
              >
                Salvar Foto na Biblioteca do Jogo
              </button>
            </div>
          )}
        </div>

        {/* Bottom Footer */}
        <div className="bg-[#1e1109] px-5 py-3 border-t border-[#d4af37]/40 flex items-center justify-between shadow-lg text-xs font-mono text-amber-400/80">
          <div>
            Total: <strong className="text-amber-200">{allPhotos.length} fotos</strong> &bull; Customizadas: <strong className="text-emerald-400">{state.photoLibrary?.length || 0}</strong>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 border border-slate-700 transition-colors"
          >
            Fechar
          </button>
        </div>
        {/* In-App Confirmation Modal: Delete Photo */}
        {photoToDelete && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={(e) => { e.stopPropagation(); setPhotoToDelete(null); }}
          >
            <div 
              className="bg-[#180e08] border-2 border-red-600/90 rounded-xl p-5 max-w-md w-full shadow-2xl space-y-4 text-slate-100 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-red-400">
                <div className="p-2.5 rounded-lg bg-red-950/90 border border-red-700/80 text-red-300">
                  <Trash2 size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-red-200">Remover Foto da Biblioteca?</h3>
                  <p className="text-xs text-red-400/90 font-mono">Esta foto deixará de aparecer na galeria do jogo</p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e0704] border border-red-900/50 text-xs font-mono space-y-1.5">
                <div>Foto: <strong className="text-amber-300">{photoToDelete.name}</strong></div>
                <div>ID: <strong className="text-slate-300">#{photoToDelete.id}</strong></div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPhotoToDelete(null)}
                  className="px-4 py-2 rounded-lg bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = photoToDelete.id;
                    const pName = photoToDelete.name;
                    setPhotoToDelete(null);
                    handleRemovePhoto(id);
                    sound.playClick();
                    if (onToast) onToast(`🗑️ Foto "${pName}" removida da biblioteca!`);
                  }}
                  className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold transition-all cursor-pointer shadow-lg flex items-center gap-1.5"
                >
                  <Trash2 size={14} />
                  <span>Confirmar Remoção</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
