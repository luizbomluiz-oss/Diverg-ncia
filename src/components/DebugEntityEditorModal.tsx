import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Save, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  User, 
  Image as ImageIcon, 
  Plus, 
  Trash2,
  Code2,
  AlertCircle
} from 'lucide-react';
import { GameState } from '../types';
import { 
  EditableEntityFields, 
  EntityDebugCategory, 
  findEntityInGameState, 
  generateEntityJsonExport 
} from '../utils/entityDebugger';
import { INITIAL_TRAITS } from '../data/traitsData';
import { getTraitDefinition } from '../utils/traitEvaluator';
import { sound } from '../utils/audio';

interface DebugEntityEditorModalProps {
  state: GameState;
  entityId: string | number | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: EntityDebugCategory, entityId: string | number, updated: EditableEntityFields) => void;
  onToast?: (msg: string) => void;
}

const COMMON_PARTIES = [
  'PT', 'PL', 'PSD', 'MDB', 'UNIÃO', 'PP', 'REPUBLICANOS', 'PODE', 
  'PSB', 'PDT', 'PSOL', 'PSDB', 'NOVO', 'PCdoB', 'SOLIDARIEDADE', 'AVANTE', 'CIDADANIA'
];

const LOCAL_PHOTOS_PRESETS = [
  { label: 'Lula', url: '/photos/lula.jpg' },
  { label: 'Tarcísio', url: '/photos/tarcisio_freitas.jpg' },
  { label: 'Zema', url: '/photos/zema.jpg' },
  { label: 'Eduardo Leite', url: '/photos/eduardo_leite.jpg' },
  { label: 'Jerônimo', url: '/photos/jeronimo_rodrigues.jpg' },
  { label: 'Cláudio Castro', url: '/photos/claudio_castro.jpg' },
  { label: 'Flávio Bolsonaro', url: '/photos/flavio_bolsonaro.jpg' },
  { label: 'Arthur Lira', url: '/photos/arthur_lira.jpg' },
  { label: 'Rodrigo Pacheco', url: '/photos/rodrigo_pacheco.jpg' },
  { label: 'Alexandre de Moraes', url: '/photos/alexandre_moraes.jpg' },
  { label: 'Luís Roberto Barroso', url: '/photos/luis_roberto_barroso.jpg' },
  { label: 'Paulo Gonet', url: '/photos/paulo_gonet.jpg' }
];

export const DebugEntityEditorModal: React.FC<DebugEntityEditorModalProps> = ({
  state,
  entityId,
  isOpen,
  onClose,
  onSave,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'json'>('form');
  const [copied, setCopied] = useState(false);
  const [traitSearch, setTraitSearch] = useState('');
  const [selectedTraitToAdd, setSelectedTraitToAdd] = useState('');

  // Local editable entity state
  const [category, setCategory] = useState<EntityDebugCategory>('desconhecido');
  const [formData, setFormData] = useState<EditableEntityFields | null>(null);

  useEffect(() => {
    if (isOpen && entityId !== null && entityId !== undefined) {
      const result = findEntityInGameState(state, entityId);
      if (result) {
        setCategory(result.category);
        setFormData(result.entity);
      } else {
        // Fallback placeholder
        setCategory('desconhecido');
        setFormData({
          id: entityId,
          nome: `Entidade #${entityId}`,
          partido: 'Sem Partido',
          traits: [],
          raw: {}
        });
      }
    }
  }, [isOpen, entityId, state]);

  const availableTraits = useMemo(() => {
    const list = Object.values(INITIAL_TRAITS || {});
    if (!traitSearch.trim()) return list.slice(0, 30);
    const q = traitSearch.toLowerCase();
    return list.filter(t => 
      t.id.toLowerCase().includes(q) || 
      t.name.toLowerCase().includes(q) || 
      (t.description && t.description.toLowerCase().includes(q))
    ).slice(0, 30);
  }, [traitSearch]);

  if (!isOpen || !formData) return null;

  const jsonString = generateEntityJsonExport(formData, category);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    sound.playClick();
    if (onToast) onToast('📋 JSON da entidade copiado para a área de transferência!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debug_entity_${formData.id || 'export'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (onToast) onToast('💾 Arquivo JSON exportado com sucesso!');
  };

  const handleAddTrait = (traitId: string) => {
    if (!traitId || formData.traits.includes(traitId)) return;
    setFormData(prev => prev ? { ...prev, traits: [...prev.traits, traitId] } : null);
    setSelectedTraitToAdd('');
  };

  const handleRemoveTrait = (traitId: string) => {
    setFormData(prev => prev ? { ...prev, traits: prev.traits.filter(t => t !== traitId) } : null);
  };

  const handleSave = () => {
    if (!formData || entityId === null) return;
    sound.playClick();
    onSave(category, entityId, formData);
    if (onToast) onToast(`✅ Entidade "${formData.nome}" (ID: ${formData.id}) salva com sucesso no GameState!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-slate-900 border border-yellow-500/50 rounded-2xl shadow-2xl shadow-yellow-950/40 overflow-hidden font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/90 border-b border-yellow-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/40">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100 tracking-wide">
                  Editor de Entidade (Modo Debug)
                </h2>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase tracking-wider bg-yellow-950 border border-yellow-500/60 text-yellow-300">
                  {category}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                ID Único: <strong className="text-yellow-300 select-all">{String(formData.id)}</strong>
                {formData.characterId && (
                  <span className="ml-2 text-slate-400 font-mono">
                    (CharacterID: <span className="text-yellow-300 font-bold">{formData.characterId}</span>)
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab switch */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('form')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition-colors ${
                  activeTab === 'form' 
                    ? 'bg-yellow-500 text-slate-950 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <User size={14} /> Formulário
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('json')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition-colors ${
                  activeTab === 'json' 
                    ? 'bg-yellow-500 text-slate-950 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code2 size={14} /> JSON Export
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              title="Fechar (Esc)"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {activeTab === 'form' ? (
            <div className="space-y-6">
              
              {/* Profile Overview Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                {/* Photo & Avatar Preview */}
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="relative w-24 h-28 rounded-xl overflow-hidden border-2 border-yellow-500/50 bg-slate-900 shadow-md">
                    {formData.foto ? (
                      <img
                        src={formData.foto}
                        alt={formData.nome}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/photos/lula.jpg';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500">
                        <User size={36} />
                      </div>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 text-center">
                    {formData.cargo || category.toUpperCase()}
                  </span>
                </div>

                {/* Identification Inputs */}
                <div className="md:col-span-2 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Nome da Entidade *
                    </label>
                    <input
                      type="text"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-yellow-500"
                      placeholder="Ex: Luiz Inácio Lula da Silva"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Partido / Sigla
                      </label>
                      <input
                        type="text"
                        value={formData.partido}
                        onChange={(e) => setFormData({ ...formData, partido: e.target.value.toUpperCase() })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm font-bold text-slate-100 focus:outline-none focus:border-yellow-500"
                        placeholder="Ex: PT, PL, PSD"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Idade (Anos)
                      </label>
                      <input
                        type="number"
                        min={18}
                        max={99}
                        value={formData.idade || 50}
                        onChange={(e) => setFormData({ ...formData, idade: parseInt(e.target.value, 10) || 50 })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-yellow-500"
                      />
                    </div>
                  </div>

                  {/* Party Quick Chips */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {COMMON_PARTIES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setFormData({ ...formData, partido: p })}
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded border transition-colors ${
                          formData.partido === p
                            ? 'bg-yellow-500 text-slate-950 border-yellow-400'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-yellow-500/50'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Photo / Portrait URL Customizer */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <ImageIcon size={16} className="text-yellow-400" />
                  <span>URL do Retrato Oficial (Local ou Remoto)</span>
                </div>

                <input
                  type="text"
                  value={formData.foto || ''}
                  onChange={(e) => setFormData({ ...formData, foto: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-yellow-500"
                  placeholder="/photos/nome_autoridade.jpg"
                />

                {/* Local Presets Helper */}
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1.5 font-semibold">
                    Atalhos de Fotos Canônicas Locais:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {LOCAL_PHOTOS_PRESETS.map((item) => (
                      <button
                        key={item.url}
                        type="button"
                        onClick={() => setFormData({ ...formData, foto: item.url })}
                        className={`px-2 py-1 text-[11px] rounded border transition-all ${
                          formData.foto === item.url
                            ? 'bg-yellow-500 text-slate-950 font-bold border-yellow-400'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Attributes & Sliders */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Atributos &amp; Estatísticas da Entidade
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Competência */}
                  {formData.competencia !== undefined && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>Competência / Saber</span>
                        <span className="font-mono text-yellow-400 font-bold">{formData.competencia}/100</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={formData.competencia}
                        onChange={(e) => setFormData({ ...formData, competencia: parseInt(e.target.value, 10) })}
                        className="w-full accent-yellow-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Lealdade / Alinhamento */}
                  {formData.lealdade !== undefined && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>Lealdade / Alinhamento</span>
                        <span className="font-mono text-yellow-400 font-bold">{formData.lealdade}/100</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={formData.lealdade}
                        onChange={(e) => setFormData({ ...formData, lealdade: parseInt(e.target.value, 10) })}
                        className="w-full accent-yellow-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Aprovação Local */}
                  {formData.aprovacaoLocal !== undefined && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>Aprovação Local</span>
                        <span className="font-mono text-yellow-400 font-bold">{formData.aprovacaoLocal}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={formData.aprovacaoLocal}
                        onChange={(e) => setFormData({ ...formData, aprovacaoLocal: parseInt(e.target.value, 10) })}
                        className="w-full accent-yellow-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Cadeiras de Controle */}
                  {formData.cadeirasControle !== undefined && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>Cadeiras sob Controle</span>
                        <span className="font-mono text-yellow-400 font-bold">{formData.cadeirasControle}</span>
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={150}
                        value={formData.cadeirasControle}
                        onChange={(e) => setFormData({ ...formData, cadeirasControle: parseInt(e.target.value, 10) || 0 })}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Traits Editor */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                    Traços de Personalidade &amp; DNA ({formData.traits.length})
                  </h3>
                </div>

                {/* Active Traits Badges */}
                <div className="flex flex-wrap gap-2 min-h-[42px] p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  {formData.traits.length === 0 ? (
                    <span className="text-xs text-slate-500 italic">Nenhum traço ativo configurado.</span>
                  ) : (
                    formData.traits.map((traitId, idx) => {
                      const tDef = INITIAL_TRAITS[traitId] || getTraitDefinition(traitId);
                      return (
                        <span
                          key={`debug-trait-${traitId}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-yellow-950 border border-yellow-500/50 text-yellow-300 shadow-sm"
                        >
                          <span>{tDef?.icon || '🏷️'}</span>
                          <span>{tDef?.name || traitId}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTrait(traitId)}
                            className="text-yellow-400/80 hover:text-red-400 transition-colors ml-0.5 cursor-pointer"
                            title="Remover traço"
                          >
                            <Trash2 size={12} />
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>

                {/* Add Trait Picker */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={traitSearch}
                      onChange={(e) => setTraitSearch(e.target.value)}
                      placeholder="Buscar traços no catálogo..."
                      className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-yellow-500"
                    />

                    <div className="flex gap-1.5">
                      <select
                        value={selectedTraitToAdd}
                        onChange={(e) => setSelectedTraitToAdd(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-yellow-500"
                      >
                        <option value="">Selecione um traço...</option>
                        {availableTraits.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.icon || '🏷️'} {t.name} ({t.id})
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleAddTrait(selectedTraitToAdd)}
                        disabled={!selectedTraitToAdd}
                        className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-40 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <Plus size={14} /> Adicionar
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            /* JSON Export / Copy Tab */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <AlertCircle size={16} className="text-yellow-400" />
                  <span>
                    Código JSON estruturado pronto para colagem em arquivos de dados (`data/*.ts`).
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-xs font-bold rounded-lg transition-colors"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copiado!' : 'Copiar JSON'}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 transition-colors"
                  >
                    <Download size={14} /> Exportar .json
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto max-h-[450px] custom-scrollbar selection:bg-emerald-950">
                {jsonString}
              </pre>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/90 border-t border-yellow-500/30">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-colors"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copied ? 'Copiado!' : 'Copiar Snippet JSON'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-slate-950 text-xs font-black tracking-wide shadow-lg shadow-yellow-950/30 transition-all cursor-pointer"
            >
              <Save size={16} />
              <span>Salvar Alterações no Jogo</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
