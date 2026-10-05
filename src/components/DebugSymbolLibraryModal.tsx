import React, { useState, useMemo } from 'react';
import { GameState, CustomSymbolItem } from '../types';
import { getAllSymbols, addCustomSymbol, removeCustomSymbol } from '../utils/symbolLibrary';
import { sound } from '../utils/audio';
import { 
  X, 
  Search, 
  Plus, 
  Trash2, 
  Check, 
  Copy, 
  Sparkles, 
  Tag, 
  Layers, 
  Smile, 
  Flag, 
  Building2, 
  Scale, 
  Zap, 
  Briefcase 
} from 'lucide-react';

interface DebugSymbolLibraryModalProps {
  state: GameState;
  isOpen: boolean;
  onClose: () => void;
  onSelectSymbol?: (symbol: string) => void;
  onUpdateState: (newState: GameState) => void;
  onToast?: (msg: string) => void;
}

const CATEGORIES: { id: string; label: string; icon: string }[] = [
  { id: 'all', label: 'Todos', icon: '🌟' },
  { id: 'virtude', label: 'Virtudes & Honra', icon: '👑' },
  { id: 'ideologia', label: 'Ideologia & Pautas', icon: '🚩' },
  { id: 'gestao', label: 'Gestão & Economia', icon: '💼' },
  { id: 'instituicao', label: 'Instituições & Estado', icon: '🏛️' },
  { id: 'obscuro', label: 'Obscuro & Crise', icon: '☠️' },
  { id: 'partido', label: 'Partidos & Formas', icon: '🎨' },
  { id: 'bandeira', label: 'Bandeiras & Nações', icon: '🇧🇷' }
];

export const DebugSymbolLibraryModal: React.FC<DebugSymbolLibraryModalProps> = ({
  state,
  isOpen,
  onClose,
  onSelectSymbol,
  onUpdateState,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'add'>('gallery');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedChar, setCopiedChar] = useState<string | null>(null);

  // New symbol form
  const [newChar, setNewChar] = useState<string>('');
  const [newName, setNewName] = useState<string>('');
  const [newCategory, setNewCategory] = useState<CustomSymbolItem['category']>('virtude');

  // Confirmation state for deleting custom symbols
  const [symbolToDelete, setSymbolToDelete] = useState<CustomSymbolItem | null>(null);

  const allSymbols = useMemo(() => {
    return getAllSymbols(state);
  }, [state, state.customSymbols]);

  const filteredSymbols = useMemo(() => {
    return allSymbols.filter(s => {
      const matchCat = selectedCategory === 'all' || s.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery = !q || s.name.toLowerCase().includes(q) || s.char.includes(q);
      return matchCat && matchQuery;
    });
  }, [allSymbols, selectedCategory, searchQuery]);

  if (!isOpen) return null;

  const handleSelect = (char: string) => {
    sound.playClick();
    if (onSelectSymbol) {
      onSelectSymbol(char);
      if (onToast) onToast(`✨ Símbolo "${char}" selecionado!`);
      onClose();
    } else {
      navigator.clipboard.writeText(char);
      setCopiedChar(char);
      if (onToast) onToast(`📋 Símbolo "${char}" copiado para a área de transferência!`);
      setTimeout(() => setCopiedChar(null), 2000);
    }
  };

  const handleAddNewSymbol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChar.trim()) {
      sound.playError();
      if (onToast) onToast('⚠️ Por favor, informe um caractere, emoji ou símbolo.');
      return;
    }

    const nextState = addCustomSymbol(state, {
      char: newChar.trim(),
      name: newName.trim() || 'Novo Símbolo',
      category: newCategory
    });

    const addedSymbol = nextState.customSymbols?.[nextState.customSymbols.length - 1];
    if (addedSymbol && typeof window !== 'undefined') {
      fetch('/api/save-symbol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addedSymbol)
      }).catch(() => {});
    }

    onUpdateState(nextState);
    sound.playClick();
    if (onToast) onToast(`✨ Símbolo "${newChar}" adicionado à biblioteca com sucesso!`);

    // Reset and switch back
    setNewChar('');
    setNewName('');
    setActiveTab('gallery');
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-[#120b06] border-2 border-[#d4af37] text-slate-100 w-full max-w-4xl max-h-[92vh] rounded-xl shadow-2xl flex flex-col overflow-hidden relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1e1109] px-5 py-3.5 border-b border-[#d4af37]/40 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xl">
              ✨
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-serif font-bold text-amber-200 tracking-wide flex items-center gap-2">
                <span>Biblioteca de Símbolos & Ícones</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3d2512] text-amber-300 border border-amber-500/40 uppercase">
                  {allSymbols.length} disponíveis
                </span>
              </h2>
              <p className="text-[11px] text-amber-400/80 font-mono">
                {onSelectSymbol ? 'Clique em um símbolo para vinculá-lo imediatamente' : 'Escolha, copie ou cadastre novos símbolos e emojis para traços, partidos e bandeiras'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#2c1d11] hover:bg-[#3d2512] text-amber-300 border border-amber-900/60 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[#180f08] border-b border-[#3d2512] px-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('gallery')}
              className={`py-2.5 text-xs font-serif font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
                activeTab === 'gallery'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Catálogo de Símbolos</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-950 text-amber-400 border border-amber-800">
                {allSymbols.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('add')}
              className={`py-2.5 text-xs font-serif font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'add'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plus size={14} />
              <span>Cadastrar Novo Símbolo</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 scrollbar-thin space-y-4">
          {activeTab === 'gallery' && (
            <div className="space-y-4">
              {/* Search & Categories Bar */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar símbolo por nome ou caractere..."
                    className="w-full pl-9 pr-3 py-2 bg-[#1c1109] border border-[#3d2512] rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-2.5 py-1.5 rounded text-[11px] font-mono transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                        selectedCategory === cat.id
                          ? 'bg-amber-500 text-slate-950 font-bold shadow'
                          : 'bg-[#24160d] text-slate-400 hover:text-slate-200 border border-[#3d2512]'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid of Large Symbols */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
                {filteredSymbols.map(sym => (
                  <div
                    key={sym.id}
                    onClick={() => handleSelect(sym.char)}
                    className="bg-[#180f08] hover:bg-[#28180c] border border-[#3d2512] hover:border-[#d4af37] p-2 rounded-xl cursor-pointer transition-all flex flex-col items-center justify-between text-center group hover:scale-105 active:scale-95 relative shadow"
                    title={`${sym.name} (Clique para ${onSelectSymbol ? 'selecionar' : 'copiar'})`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSymbolToDelete(sym);
                      }}
                      className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-red-950/90 hover:bg-red-800 text-red-300 border border-red-700 text-[9px] opacity-0 group-hover:opacity-100 hover:!opacity-100 transition-opacity cursor-pointer z-10 shadow"
                      title={`Remover "${sym.name}" da biblioteca`}
                    >
                      <Trash2 size={10} />
                    </button>

                    <div className="text-3xl sm:text-4xl my-1 group-hover:scale-110 transition-transform">
                      {sym.char}
                    </div>

                    <div className="w-full text-[10px] font-mono text-slate-400 group-hover:text-amber-200 truncate mt-1">
                      {sym.name}
                    </div>

                    {copiedChar === sym.char && (
                      <span className="absolute inset-0 bg-emerald-950/90 rounded-xl flex items-center justify-center text-xs font-mono text-emerald-300 font-bold">
                        Copiado!
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {filteredSymbols.length === 0 && (
                <div className="text-center py-12 text-slate-500 font-mono text-xs">
                  Nenhum símbolo encontrado para esta busca ou filtro.
                </div>
              )}
            </div>
          )}

          {activeTab === 'add' && (
            <form onSubmit={handleAddNewSymbol} className="max-w-xl mx-auto space-y-4 bg-[#180f08] border border-[#3d2512] p-6 rounded-xl">
              <div className="flex items-center gap-3 pb-3 border-b border-[#3d2512]">
                <div className="w-16 h-16 rounded-xl bg-black/60 border-2 border-amber-500/50 flex items-center justify-center text-4xl shadow-inner shrink-0">
                  {newChar || '✨'}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-sm text-amber-200">Prévia do Novo Símbolo</h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Insira qualquer emoji ou caractere unicode abaixo.
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-amber-300">Caractere / Emoji do Símbolo:</label>
                <input
                  type="text"
                  value={newChar}
                  onChange={e => setNewChar(e.target.value)}
                  placeholder="Ex: 🦅, ⚖️, 🚩, 🛡️..."
                  className="w-full px-3 py-2 bg-[#120703] border border-amber-900/60 rounded text-xl text-center text-amber-100 focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-amber-300">Nome do Símbolo:</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Ex: Águia da Soberania, Balança Ministerial..."
                  className="w-full px-3 py-2 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-amber-300">Categoria:</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                >
                  <option value="virtude">👑 Virtudes & Honra</option>
                  <option value="ideologia">🚩 Ideologia & Pautas</option>
                  <option value="gestao">💼 Gestão & Economia</option>
                  <option value="instituicao">🏛️ Instituições & Estado</option>
                  <option value="obscuro">☠️ Obscuro & Crise</option>
                  <option value="partido">🎨 Partidos & Formas</option>
                  <option value="bandeira">🇧🇷 Bandeiras & Nações</option>
                  <option value="outro">🌟 Outro</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer mt-4"
              >
                Salvar Símbolo na Biblioteca
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#1e1109] px-5 py-3 border-t border-[#d4af37]/40 flex items-center justify-between shadow-lg text-xs font-mono text-amber-400/80">
          <div>
            Total: <strong className="text-amber-200">{allSymbols.length} símbolos</strong> &bull; Customizados: <strong className="text-emerald-400">{state.customSymbols?.length || 0}</strong>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 border border-slate-700 transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>

        {/* In-App Confirmation Modal: Delete Custom Symbol */}
        {symbolToDelete && (
          <div 
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setSymbolToDelete(null)}
          >
            <div 
              className="bg-[#180e08] border-2 border-red-600/90 rounded-xl p-5 max-w-sm w-full shadow-2xl space-y-4 text-slate-100 relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-red-400">
                <div className="p-2.5 rounded-lg bg-red-950/90 border border-red-700/80 text-red-300 text-2xl">
                  {symbolToDelete.char}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-red-200">Excluir Símbolo?</h3>
                  <p className="text-xs text-red-400/90 font-mono">Remover da biblioteca customizada</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#0e0704] border border-red-900/50 text-xs font-mono">
                <div>Símbolo: <strong className="text-amber-300">{symbolToDelete.name} ({symbolToDelete.char})</strong></div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSymbolToDelete(null)}
                  className="px-4 py-2 rounded-lg bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = symbolToDelete.id;
                    const char = symbolToDelete.char;
                    setSymbolToDelete(null);

                    if (typeof window !== 'undefined') {
                      fetch('/api/delete-symbol', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id })
                      }).catch(() => {});
                    }

                    const nextState = removeCustomSymbol(state, id);
                    onUpdateState(nextState);
                    sound.playClick();
                    if (onToast) onToast(`🗑️ Símbolo "${char}" removido com sucesso!`);
                  }}
                  className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold transition-all cursor-pointer shadow-lg flex items-center gap-1.5"
                >
                  <Trash2 size={14} />
                  <span>Confirmar</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
