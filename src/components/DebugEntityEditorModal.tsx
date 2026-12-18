import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  AlertCircle,
  Briefcase,
  Landmark,
  Scale,
  ShieldAlert,
  Search,
  Zap,
  Tag,
  Upload,
  Compass
} from 'lucide-react';
import { GameState } from '../types';
import { Trait } from '../types/character';
import { 
  EditableEntityFields, 
  EntityDebugCategory, 
  findEntityInGameState, 
  generateEntityJsonExport,
  generateUniqueCharacterId,
  listAllEntitiesInGameState,
  createEntityInGameState
} from '../utils/entityDebugger';
import { 
  getAllAvailableTraits, 
  getTraitDefinition, 
  openDebugTraitEditor, 
  normalizeTraitId,
  getTraitPoliticalScores,
  calculateEntityPoliticalCompass
} from '../utils/traitEvaluator';
import { openDebugPhotoLibrary } from '../utils/photoLibrary';
import { sound } from '../utils/audio';

interface DebugEntityEditorModalProps {
  state: GameState;
  entityId: string | number | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: EntityDebugCategory, entityId: string | number, updated: EditableEntityFields) => void;
  onCreateEntity?: (newEntity: EditableEntityFields, targetRole: { type: any; detail?: string }) => void;
  onDeleteEntity?: (entityId: string | number) => void;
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

const UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 
  'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 
  'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'
];

export const DebugEntityEditorModal: React.FC<DebugEntityEditorModalProps> = ({
  state,
  entityId,
  isOpen,
  onClose,
  onSave,
  onCreateEntity,
  onDeleteEntity,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'list' | 'json'>('form');
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [copied, setCopied] = useState(false);
  const [traitSearch, setTraitSearch] = useState('');
  const [entitySearch, setEntitySearch] = useState('');
  const [entityToDelete, setEntityToDelete] = useState<{ id: string | number; name: string } | null>(null);

  // Target Role Binding for Creation
  const [targetRoleType, setTargetRoleType] = useState<
    'deputado' | 'senador' | 'ministro' | 'governador' | 'prefeito' | 'stf' | 'pgr' | 'suplente' | 'jurista' | 'reserva'
  >('deputado');
  const [targetRoleDetail, setTargetRoleDetail] = useState('');

  // Local editable entity state
  const [category, setCategory] = useState<EntityDebugCategory>('deputado');
  const [formData, setFormData] = useState<EditableEntityFields | null>(null);
  const photoFileRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      sound.playError();
      if (onToast) onToast('⚠️ Por favor, selecione uma imagem válida (JPG, PNG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setFormData(prev => prev ? { ...prev, foto: dataUrl } : null);
      sound.playClick();
      if (onToast) onToast('📸 Foto importada com sucesso para a entidade!');
    };
    reader.readAsDataURL(file);
  };

  const allEntitiesList = useMemo(() => {
    return listAllEntitiesInGameState(state);
  }, [state]);

  const allAvailableTraits = useMemo(() => {
    return getAllAvailableTraits(state);
  }, [state, state.customTraits]);

  const startCreateNewEntity = () => {
    setIsCreatingNew(true);
    const newCharId = generateUniqueCharacterId(state);
    setCategory('deputado');
    setTargetRoleType('deputado');
    setTargetRoleDetail('');
    setFormData({
      id: String(newCharId),
      characterId: newCharId,
      titleId: 200,
      nome: 'Nova Autoridade',
      sobrenome: '',
      partido: 'PSD',
      partidoId: 'PSD',
      idade: 48,
      foto: '/photos/lula.jpg',
      traits: ['pragmatic', 'charismatic'],
      competencia: 65,
      lealdade: 50,
      integridade: 60,
      aprovacaoLocal: 60,
      forcaPolitica: 50,
      cadeirasControle: 1,
      uf: 'SP',
      estado: 'São Paulo',
      cargo: 'Deputado Federal',
      biografia: 'Nova liderança política cadastrada no Modo Debug.',
      caixaPessoal: 10,
      raw: {}
    });
    setActiveTab('form');
  };

  const loadEntityIntoEditor = (targetId: string | number) => {
    setIsCreatingNew(false);
    const result = findEntityInGameState(state, targetId);
    if (result) {
      setCategory(result.category);
      setFormData(result.entity);
      setActiveTab('form');
    } else {
      setCategory('desconhecido');
      setFormData({
        id: targetId,
        nome: `Entidade #${targetId}`,
        partido: 'Sem Partido',
        traits: [],
        raw: {}
      });
      setActiveTab('form');
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (entityId === 'new') {
        startCreateNewEntity();
      } else if (entityId !== null && entityId !== undefined) {
        loadEntityIntoEditor(entityId);
      } else {
        startCreateNewEntity();
      }
    }
  }, [isOpen, entityId, state]);

  const availableFilteredTraits = useMemo(() => {
    const list = Object.values(allAvailableTraits || {}) as Trait[];
    if (!traitSearch.trim()) return list.slice(0, 30);
    const q = traitSearch.toLowerCase();
    return list.filter(t => 
      t.id.toLowerCase().includes(q) || 
      t.name.toLowerCase().includes(q) || 
      (t.description && t.description.toLowerCase().includes(q))
    ).slice(0, 30);
  }, [traitSearch, allAvailableTraits]);

  const filteredEntities = useMemo(() => {
    if (!entitySearch.trim()) return allEntitiesList;
    const q = entitySearch.toLowerCase();
    return allEntitiesList.filter(e => 
      String(e.id).toLowerCase().includes(q) ||
      (e.characterId && String(e.characterId).includes(q)) ||
      e.nome.toLowerCase().includes(q) ||
      e.cargo.toLowerCase().includes(q) ||
      e.partido.toLowerCase().includes(q)
    );
  }, [allEntitiesList, entitySearch]);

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
    a.download = `debug_entity_${formData.characterId || formData.id || 'export'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (onToast) onToast('💾 Arquivo JSON exportado com sucesso!');
  };

  const handleAddTrait = (tId: string) => {
    if (!tId || formData.traits.includes(tId)) return;
    setFormData(prev => prev ? { ...prev, traits: [...prev.traits, tId] } : null);
  };

  const handleRemoveTrait = (tId: string) => {
    setFormData(prev => prev ? { ...prev, traits: prev.traits.filter(t => t !== tId) } : null);
  };

  const handleSave = () => {
    if (!formData) return;
    sound.playClick();

    if (isCreatingNew) {
      if (onCreateEntity) {
        onCreateEntity(formData, { type: targetRoleType, detail: targetRoleDetail });
      }
      if (onToast) onToast(`👤 Personagem "${formData.nome}" criado com ID #${formData.characterId || formData.id}!`);
      setIsCreatingNew(false);
    } else {
      onSave(category, formData.id, formData);
      if (onToast) onToast(`💾 Dados da autoridade "${formData.nome}" atualizados!`);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-[#120b06] border-2 border-[#d4af37] text-slate-100 w-full max-w-4xl max-h-[92vh] rounded-lg shadow-2xl flex flex-col overflow-hidden relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-[#1e1109] px-5 py-3 border-b border-[#d4af37]/40 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <User size={18} className="text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-serif font-bold text-amber-200 tracking-wide flex items-center gap-2">
                <span>{isCreatingNew ? 'Criar Nova Autoridade Política' : 'Editor de Personagem & Entidade'}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3d2512] text-amber-300 border border-amber-500/40 uppercase">
                  Modo Debug
                </span>
              </h2>
              <p className="text-[11px] text-amber-400/80 font-sans">
                {isCreatingNew 
                  ? 'Gere um personagem inédito com ID próprio e vincule a um cargo institucional com 1 clique'
                  : `Editando: ${formData.nome} • ID #${formData.characterId || formData.id} (${category.toUpperCase()})`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={startCreateNewEntity}
              className="px-2.5 py-1.5 rounded text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition-colors flex items-center gap-1.5 shadow"
            >
              <Plus size={14} />
              <span>Criar Nova</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded bg-[#2c1d11] hover:bg-[#3d2817] text-amber-400 border border-amber-500/40 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#3d2512] bg-[#170e08] px-4 gap-2">
          <button
            onClick={() => setActiveTab('form')}
            className={`px-4 py-2 text-xs font-bold font-serif transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'form'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <User size={14} />
            <span>{isCreatingNew ? 'Formulário de Criação' : 'Formulário da Autoridade'}</span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 text-xs font-bold font-serif transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'list'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search size={14} />
            <span>Pesquisar Entidades no Jogo ({allEntitiesList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`px-4 py-2 text-xs font-bold font-serif transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'json'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 size={14} />
            <span>Exportar JSON</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {activeTab === 'form' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Form Fields */}
              <div className="lg:col-span-2 space-y-4">
                {/* ID & Vincular Cargo (Se Criação) */}
                {isCreatingNew && (
                  <div className="bg-[#180f08] border border-amber-500/40 p-3.5 rounded-lg space-y-3">
                    <h3 className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#3d2512] pb-1.5">
                      <Briefcase size={14} className="text-amber-400" />
                      <span>Vincular a Cargo Institucional no Jogo</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-amber-400 uppercase mb-1">
                          Cargo Ativo ou Banco de Reserva de Destino
                        </label>
                        <select
                          value={targetRoleType}
                          onChange={e => {
                            const val = e.target.value as any;
                            setTargetRoleType(val);
                            if (val === 'deputado') setFormData(f => f ? ({ ...f, cargo: 'Deputado Federal', titleId: 200 }) : null);
                            if (val === 'senador') setFormData(f => f ? ({ ...f, cargo: 'Senador da República', titleId: 210 }) : null);
                            if (val === 'ministro') setFormData(f => f ? ({ ...f, cargo: 'Ministro de Estado', titleId: 300 }) : null);
                            if (val === 'governador') setFormData(f => f ? ({ ...f, cargo: `Governador (${formData?.uf || 'SP'})`, titleId: 400 }) : null);
                            if (val === 'prefeito') setFormData(f => f ? ({ ...f, cargo: 'Prefeito Municipal', titleId: 500 }) : null);
                            if (val === 'stf') setFormData(f => f ? ({ ...f, cargo: 'Ministro do STF', titleId: 600 }) : null);
                            if (val === 'pgr') setFormData(f => f ? ({ ...f, cargo: 'Procurador-Geral da República', titleId: 700 }) : null);
                            if (val === 'banco_deputados') setFormData(f => f ? ({ ...f, cargo: 'Candidato a Deputado', titleId: 250 }) : null);
                            if (val === 'banco_senadores') setFormData(f => f ? ({ ...f, cargo: 'Candidato a Senador', titleId: 210 }) : null);
                            if (val === 'banco_governadores') setFormData(f => f ? ({ ...f, cargo: `Candidato a Governador (${formData?.uf || 'SP'})`, titleId: 400 }) : null);
                            if (val === 'banco_prefeitos') setFormData(f => f ? ({ ...f, cargo: 'Candidato a Prefeito', titleId: 500 }) : null);
                            if (val === 'banco_ministraveis') setFormData(f => f ? ({ ...f, cargo: 'Quadro Ministrável', titleId: 300 }) : null);
                            if (val === 'banco_juristas') setFormData(f => f ? ({ ...f, cargo: 'Candidato a Ministro STF', titleId: 650 }) : null);
                          }}
                          className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-sans text-slate-200 focus:outline-none focus:border-amber-500"
                        >
                          <optgroup label="🏛️ Cargos Titulares no Governo / Estado">
                            <option value="deputado">🏛️ Deputado Federal Ativo (Bancada da UF)</option>
                            <option value="senador">🏛️ Senador da República Ativo</option>
                            <option value="ministro">👔 Ministro de Estado Titular (Gabinete)</option>
                            <option value="governador">🏙️ Governador de Estado Titular</option>
                            <option value="prefeito">🏘️ Prefeito Municipal Titular</option>
                            <option value="stf">⚖️ Ministro do STF Titular</option>
                            <option value="pgr">🛡️ Procurador-Geral da República (PGR)</option>
                          </optgroup>
                          <optgroup label="📦 Bancos de Reserva & Sucessão (Pool de Candidatos)">
                            <option value="banco_deputados">🏛️ Banco de Deputados (Suplentes & Candidatos)</option>
                            <option value="banco_senadores">🏛️ Banco de Senadores (Candidatos ao Senado)</option>
                            <option value="banco_governadores">🏙️ Banco de Governadores (Candidatos Estaduais)</option>
                            <option value="banco_prefeitos">🏘️ Banco de Prefeitos (Candidatos Municipais)</option>
                            <option value="banco_ministraveis">👔 Banco de Ministráveis (Cotados para Pastas)</option>
                            <option value="banco_juristas">⚖️ Banco de Juristas (Indicações ao STF)</option>
                            <option value="reserva">👤 Banco Geral de Reserva / Figuras Públicas</option>
                          </optgroup>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-amber-400 uppercase mb-1">
                          {targetRoleType === 'ministro' ? 'Nome da Pasta / Ministério' : 'Detalhe / Município / Pasta'}
                        </label>
                        <input
                          type="text"
                          value={targetRoleDetail}
                          onChange={e => setTargetRoleDetail(e.target.value)}
                          placeholder={targetRoleType === 'ministro' ? 'ex: Ministério da Infraestrutura' : 'Opcional'}
                          className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Identificação Geral: Nome, Sobrenome, Partido, Idade, UF */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      ID Entidade (Numérico)
                    </label>
                    <input
                      type="number"
                      value={formData.characterId || formData.id}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) {
                          setFormData(prev => prev ? { ...prev, characterId: val, id: String(val) } : null);
                        }
                      }}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono text-amber-300 font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Nome
                    </label>
                    <input
                      type="text"
                      value={formData.nome}
                      onChange={e => setFormData(prev => prev ? { ...prev, nome: e.target.value } : null)}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-serif font-bold text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Sobrenome
                    </label>
                    <input
                      type="text"
                      value={formData.sobrenome || ''}
                      onChange={e => setFormData(prev => prev ? { ...prev, sobrenome: e.target.value } : null)}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-serif font-bold text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Partido, UF e Idade */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Partido Político
                    </label>
                    <input
                      type="text"
                      value={formData.partido}
                      onChange={e => setFormData(prev => prev ? { ...prev, partido: e.target.value, partidoId: e.target.value } : null)}
                      list="party-presets"
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono uppercase text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                    <datalist id="party-presets">
                      {COMMON_PARTIES.map(p => <option key={p} value={p} />)}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Estado / UF
                    </label>
                    <select
                      value={formData.uf || formData.estado || 'DF'}
                      onChange={e => setFormData(prev => prev ? { ...prev, uf: e.target.value, estado: e.target.value } : null)}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      {UFS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Idade (Anos)
                    </label>
                    <input
                      type="number"
                      value={formData.idade || 50}
                      onChange={e => setFormData(prev => prev ? { ...prev, idade: parseInt(e.target.value, 10) } : null)}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Foto / Retrato */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase">
                      Foto Oficial da Autoridade
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="file"
                        ref={photoFileRef}
                        onChange={handlePhotoUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => photoFileRef.current?.click()}
                        className="px-2 py-0.5 rounded bg-[#2c1d11] hover:bg-[#3d2817] text-[10px] font-mono font-bold text-amber-300 border border-amber-500/40 flex items-center gap-1 cursor-pointer"
                      >
                        <Upload size={11} />
                        <span>Upload do PC</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openDebugPhotoLibrary((url) => {
                          setFormData(prev => prev ? { ...prev, foto: url } : null);
                          if (onToast) onToast('🖼️ Foto da biblioteca aplicada à entidade!');
                        })}
                        className="px-2 py-0.5 rounded bg-amber-600/20 hover:bg-amber-600/30 text-[10px] font-mono font-bold text-amber-300 border border-amber-500/40 flex items-center gap-1 cursor-pointer"
                      >
                        <ImageIcon size={11} />
                        <span>Biblioteca de Fotos</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={formData.foto || ''}
                      onChange={e => setFormData(prev => prev ? { ...prev, foto: e.target.value } : null)}
                      placeholder="/photos/lula.jpg ou https://..."
                      className="flex-1 bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Presets Rápidos de Fotos Oficiais */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {LOCAL_PHOTOS_PRESETS.map(p => (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() => setFormData(prev => prev ? { ...prev, foto: p.url } : null)}
                        className="px-2 py-0.5 rounded bg-[#24160d] hover:bg-[#3d2512] text-[10px] font-mono text-amber-300/80 border border-amber-900/30"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Atributos & Competências Políticas */}
                <div className="bg-[#180f08] border border-[#3d2512] p-3.5 rounded-lg space-y-3">
                  <h3 className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#3d2512] pb-1.5">
                    <Sparkles size={13} className="text-amber-400" />
                    <span>Competências e Atributos Numéricos</span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>Competência / Habilidade:</span>
                        <span className="text-amber-300 font-bold">{formData.competencia ?? 60}</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={formData.competencia ?? 60}
                        onChange={e => setFormData(prev => prev ? { ...prev, competencia: parseInt(e.target.value, 10) } : null)}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>Lealdade / Alinhamento:</span>
                        <span className="text-amber-300 font-bold">{formData.lealdade ?? 50}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={formData.lealdade ?? 50}
                        onChange={e => setFormData(prev => prev ? { ...prev, lealdade: parseInt(e.target.value, 10) } : null)}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>Aprovação Local (%):</span>
                        <span className="text-emerald-400 font-bold">{formData.aprovacaoLocal ?? 60}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={formData.aprovacaoLocal ?? 60}
                        onChange={e => setFormData(prev => prev ? { ...prev, aprovacaoLocal: parseInt(e.target.value, 10) } : null)}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>Caixa Pessoal (R$ Mi):</span>
                        <span className="text-amber-400 font-bold">R$ {formData.caixaPessoal ?? 15} Mi</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="200"
                        value={formData.caixaPessoal ?? 15}
                        onChange={e => setFormData(prev => prev ? { ...prev, caixaPessoal: parseInt(e.target.value, 10) } : null)}
                      />
                    </div>
                  </div>
                </div>

                {/* Traços Vinculados & Adicionar Traços */}
                <div className="bg-[#180f08] border border-[#3d2512] p-3.5 rounded-lg space-y-3">
                  <div className="flex items-center justify-between border-b border-[#3d2512] pb-1.5">
                    <h3 className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Zap size={13} className="text-amber-400" />
                      <span>Traços & Perfil da Autoridade ({formData.traits.length})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => openDebugTraitEditor()}
                      className="text-[10px] font-mono text-amber-400 hover:text-amber-300 underline cursor-pointer"
                    >
                      ⚡ Criar Novo Traço
                    </button>
                  </div>

                  {/* Bússola Política & Personalidade da Entidade (Calculada a partir dos seus Traços) */}
                  {(() => {
                    const entityCompass = calculateEntityPoliticalCompass(formData.traits, state);
                    return (
                      <div className="bg-slate-950/90 p-2.5 rounded-lg border border-indigo-900/60 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                        <div className="flex items-center gap-2.5">
                          <Compass size={18} className="text-indigo-400 shrink-0" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-indigo-300 font-mono font-bold uppercase">Personalidade dos Traços:</span>
                              <span className={`text-xs font-mono font-bold flex items-center gap-1 ${entityCompass.corDestaque}`}>
                                <span>{entityCompass.iconeQuadrante}</span>
                                <span>{entityCompass.classificacaoGeral}</span>
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mt-0.5">
                              <span>Vertical: <strong className="text-indigo-300">{entityCompass.rotuloEixoVertical}</strong></span>
                              <span>&bull;</span>
                              <span>Horizontal: <strong className="text-rose-300">{entityCompass.rotuloEixoHorizontal}</strong></span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-700/60">
                          Invisível no Jogo Base
                        </span>
                      </div>
                    );
                  })()}

                  {/* Active Traits Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from(new Set((formData.traits || []).map(normalizeTraitId))).map((tIdStr: string, idx: number) => {
                      const tDef = getTraitDefinition(tIdStr, state);
                      const pScores = getTraitPoliticalScores(tDef, state);
                      const autTxt = pScores.autoritarioLiberal > 0 ? `+${pScores.autoritarioLiberal} Aut` : pScores.autoritarioLiberal < 0 ? `${pScores.autoritarioLiberal} Lib` : '0';
                      const esqTxt = pScores.esquerdaDireita > 0 ? `+${pScores.esquerdaDireita} Esq` : pScores.esquerdaDireita < 0 ? `${pScores.esquerdaDireita} Dir` : '0';

                      return (
                        <span 
                          key={`debug-trait-${tIdStr}_${idx}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#2c1d11] text-amber-300 border border-amber-500/40 text-xs font-mono flex items-center gap-2 shadow-sm"
                        >
                          <span className="text-lg leading-none">{tDef.icon || '🌟'}</span>
                          <span className="font-bold">{tDef.name}</span>

                          {/* Political scores badge */}
                          <span className="text-[9px] px-1 py-0.5 rounded bg-black/60 border border-indigo-900/60 text-indigo-300" title={`Eixo Autoritário: ${pScores.autoritarioLiberal} | Eixo Esquerda/Direita: ${pScores.esquerdaDireita}`}>
                            {autTxt} | {esqTxt}
                          </span>

                          <button
                            type="button"
                            onClick={() => openDebugTraitEditor(tDef.id)}
                            title="Editar este traço e seus pontos políticos"
                            className="text-amber-400 hover:text-amber-200 text-[10px] px-1 py-0.5 rounded bg-black/40 border border-amber-500/20 cursor-pointer"
                          >
                            ✏️
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveTrait(tIdStr)}
                            className="hover:text-red-400 text-slate-400 cursor-pointer text-sm font-bold"
                            title="Remover este traço da autoridade"
                          >
                            &times;
                          </button>
                        </span>
                      );
                    })}
                    {formData.traits.length === 0 && (
                      <span className="text-xs text-slate-500 italic">Nenhum traço vinculado.</span>
                    )}
                  </div>

                  {/* Trait Search & Picker */}
                  <div className="pt-2 border-t border-[#3d2512]/60 space-y-2">
                    <div className="relative">
                      <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={traitSearch}
                        onChange={e => setTraitSearch(e.target.value)}
                        placeholder="Buscar e adicionar traços pelo nome ou ID..."
                        className="w-full pl-8 pr-3 py-1.5 bg-[#1c1109] border border-[#3d2512] rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto scrollbar-thin">
                      {availableFilteredTraits.map(t => {
                        const isAdded = formData.traits.includes(t.id);
                        const pScores = getTraitPoliticalScores(t, state);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => handleAddTrait(t.id)}
                            disabled={isAdded}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors flex items-center gap-1 ${
                              isAdded 
                                ? 'bg-amber-500/20 text-amber-400/50 border border-amber-500/20 cursor-not-allowed'
                                : 'bg-[#24160d] hover:bg-[#3d2512] text-amber-300 border border-amber-900/40 cursor-pointer'
                            }`}
                          >
                            <span>{t.icon || '🌟'}</span>
                            <span>{t.name}</span>
                            <span className="text-[9px] text-indigo-300/80">({pScores.autoritarioLiberal > 0 ? `+${pScores.autoritarioLiberal}` : pScores.autoritarioLiberal}/{pScores.esquerdaDireita > 0 ? `+${pScores.esquerdaDireita}` : pScores.esquerdaDireita})</span>
                            {!isAdded && <Plus size={10} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Col: Live Card Preview */}
              <div className="space-y-4">
                <div className="bg-[#180f08] border border-[#d4af37]/40 rounded-lg p-4 space-y-3">
                  <div className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#3d2512] pb-1.5">
                    <Sparkles size={13} className="text-amber-400" />
                    <span>Dossiê da Autoridade (Prévia)</span>
                  </div>

                  <div className="bg-[#24160d] border border-[#c5a059]/40 rounded-lg p-3.5 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-lg bg-black border border-amber-500/40 overflow-hidden shrink-0">
                        <img
                          src={formData.foto || '/photos/lula.jpg'}
                          alt={formData.nome}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase">
                          {formData.partido || 'Sem Partido'} &bull; {formData.uf || 'DF'}
                        </span>
                        <h4 className="font-serif font-bold text-sm text-amber-200 truncate mt-0.5">
                          {formData.nome} {formData.sobrenome || ''}
                        </h4>
                        <div className="text-[11px] text-amber-400/90 font-sans">
                          {formData.cargo || 'Autoridade de Estado'}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-amber-900/40 grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-300">
                      <div>ID Entidade: <strong className="text-amber-300">#{formData.characterId || formData.id}</strong></div>
                      <div>Idade: <strong>{formData.idade || 50} anos</strong></div>
                      <div>Competência: <strong className="text-amber-300">{formData.competencia ?? 60}</strong></div>
                      <div>Aprovação: <strong className="text-emerald-400">{formData.aprovacaoLocal ?? 60}%</strong></div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 bg-black/30 p-2 rounded border border-slate-800">
                    ℹ️ Os IDs e marcadores técnicos só aparecem quando o Modo Debug estiver ativado.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'list' && (
            <div className="space-y-4">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={entitySearch}
                  onChange={e => setEntitySearch(e.target.value)}
                  placeholder="Pesquisar entidade por nome, ID, cargo ou partido..."
                  className="w-full pl-9 pr-3 py-2 bg-[#1c1109] border border-[#3d2512] rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredEntities.map(ent => (
                  <div
                    key={`${ent.category}-${ent.id}`}
                    onClick={() => loadEntityIntoEditor(ent.id)}
                    className="bg-[#180f08] hover:bg-[#24160d] border border-[#3d2512] hover:border-[#d4af37] p-3 rounded-lg cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded bg-black/60 border border-amber-900/40 overflow-hidden shrink-0">
                        {ent.foto && (
                          <img src={ent.foto} alt={ent.nome} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-xs text-amber-200 group-hover:text-amber-300 truncate">
                          {ent.nome}
                        </h4>
                        <div className="text-[10px] text-slate-400 font-sans truncate">
                          {ent.cargo}
                        </div>
                        <span className="text-[9px] font-mono text-amber-400/80">
                          {ent.partido} &bull; ID #{ent.characterId || ent.id}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs text-amber-400 font-bold group-hover:translate-x-0.5 transition-transform">
                        ✏️
                      </span>
                      {onDeleteEntity && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const targetId = ent.characterId || ent.id;
                            setEntityToDelete({ id: targetId, name: ent.nome });
                          }}
                          className="p-1 rounded bg-red-950/60 hover:bg-red-900 text-red-400 hover:text-red-200 border border-red-900/60 transition-colors ml-1 cursor-pointer"
                          title="Excluir esta entidade do jogo"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">
                  Exportação JSON formatada da entidade:
                </span>
                <button
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 rounded bg-[#24160d] hover:bg-[#3d2512] text-xs text-amber-300 border border-amber-500/40 flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  <span>{copied ? 'Copiado!' : 'Copiar JSON'}</span>
                </button>
              </div>

              <pre className="bg-[#0c0804] border border-[#3d2512] p-4 rounded-lg text-xs font-mono text-amber-300/90 overflow-x-auto max-h-[50vh] scrollbar-thin">
                {jsonString}
              </pre>
            </div>
          )}
        </div>

        {/* Bottom Footer Actions */}
        <div className="bg-[#1e1109] px-5 py-3 border-t border-[#d4af37]/40 flex items-center justify-between shadow-lg">
          <div className="text-[11px] font-mono text-amber-400/80">
            ID: <strong className="text-amber-200">#{formData.characterId || formData.id}</strong> &bull; Total de Traços: {formData.traits.length}
          </div>

          <div className="flex items-center gap-2">
            {!isCreatingNew && onDeleteEntity && (formData.characterId || formData.id) && (
              <button
                type="button"
                onClick={() => {
                  const targetId = formData.characterId || formData.id;
                  setEntityToDelete({ id: targetId, name: formData.nome });
                }}
                className="px-3.5 py-2 rounded text-xs font-bold bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-700 transition-colors cursor-pointer flex items-center gap-1.5 shadow"
              >
                <Trash2 size={14} />
                <span>Excluir Entidade</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded text-xs font-bold bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 rounded text-xs font-serif font-bold uppercase tracking-wider bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-slate-950 border border-amber-300 shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Save size={15} />
              <span>{isCreatingNew ? 'Salvar & Adicionar ao Jogo' : 'Salvar Alterações'}</span>
            </button>
          </div>
        </div>

        {/* In-App Confirmation Modal: Delete Entity */}
        {entityToDelete && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={(e) => { e.stopPropagation(); setEntityToDelete(null); }}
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
                  <h3 className="font-serif font-bold text-base text-red-200">Excluir Personagem / Entidade?</h3>
                  <p className="text-xs text-red-400/90 font-mono">Remoção permanente da simulação</p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e0704] border border-red-900/50 text-xs font-mono space-y-1.5">
                <div>Personagem: <strong className="text-amber-300">{entityToDelete.name}</strong></div>
                <div>ID: <strong className="text-slate-300">#{entityToDelete.id}</strong></div>
                <p className="text-[11px] text-slate-400 pt-1 border-t border-red-950/60 leading-relaxed">
                  Esta autoridade será removida das listas de cargos, bancos de suplentes/juristas e não participará mais dos eventos do jogo.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEntityToDelete(null)}
                  className="px-4 py-2 rounded-lg bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const targetId = entityToDelete.id;
                    const entName = entityToDelete.name;
                    setEntityToDelete(null);
                    if (onDeleteEntity) {
                      onDeleteEntity(targetId);
                      sound.playClick();
                      if (onToast) onToast(`🗑️ Entidade "${entName}" excluída do jogo!`);
                      onClose();
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold transition-all cursor-pointer shadow-lg flex items-center gap-1.5"
                >
                  <Trash2 size={14} />
                  <span>Confirmar Exclusão</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
