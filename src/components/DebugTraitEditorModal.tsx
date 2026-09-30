import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Save, 
  Copy, 
  Sparkles, 
  Plus, 
  Trash2, 
  Search, 
  Sliders, 
  Download, 
  Code2, 
  Layers, 
  ShieldAlert, 
  Scale, 
  Building2, 
  TrendingUp, 
  Check,
  Tag,
  Zap,
  Info
} from 'lucide-react';
import { GameState } from '../types';
import { Trait, CharacterStats } from '../types/character';
import { 
  getAllAvailableTraits, 
  getCategoryLabel, 
  getCategoryBadgeColor, 
  generateUniqueTraitId 
} from '../utils/traitEvaluator';
import { sound } from '../utils/audio';

interface DebugTraitEditorModalProps {
  state: GameState;
  initialTraitId?: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveTrait: (trait: Trait) => void;
  onDeleteTrait?: (traitId: string) => void;
  onToast?: (msg: string) => void;
}

const CATEGORIES = [
  { id: 'personalidade', label: 'Personalidade', icon: '🌟' },
  { id: 'gestao', label: 'Gestão & Economia', icon: '📊' },
  { id: 'etica', label: 'Ética & República', icon: '⚖️' },
  { id: 'ideologia', label: 'Ideologia & Pautas', icon: '🚩' },
  { id: 'profession', label: 'Profissão & Carreira', icon: '💼' },
  { id: 'background', label: 'Origem & Histórico', icon: '🏛️' },
  { id: 'dark', label: 'Obscuro & Negativo', icon: '☠️' }
];

const PRESET_ICONS = ['🌟', '🏛️', '💼', '⚖️', '📊', '🚩', '🛡️', '📢', '🐀', '👑', '🤝', '⚡', '🧠', '💰', '🔥', '🎯', '🤠', '🎓', '🏥', '🔨'];

export const DebugTraitEditorModal: React.FC<DebugTraitEditorModalProps> = ({
  state,
  initialTraitId,
  isOpen,
  onClose,
  onSaveTrait,
  onDeleteTrait,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'library' | 'json'>('editor');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [copied, setCopied] = useState(false);

  // Form State
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [traitId, setTraitId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('personalidade');
  const [icon, setIcon] = useState('🌟');
  const [description, setDescription] = useState('');
  
  // Competency Modifiers
  const [stats, setStats] = useState<CharacterStats>({
    articulation: 0,
    management: 0,
    charisma: 0,
    integrity: 0,
    strategy: 0,
    pragmatism: 0
  });

  // Political Effects
  const [popularSupport, setPopularSupport] = useState<number>(0);
  const [congressOpinion, setCongressOpinion] = useState<number>(0);
  const [stfOpinion, setStfOpinion] = useState<number>(0);
  const [marketConfidence, setMarketConfidence] = useState<number>(0);
  const [scandalResistance, setScandalResistance] = useState<number>(0);

  const allTraits = useMemo(() => {
    return getAllAvailableTraits(state);
  }, [state, state.customTraits]);

  // Load selected trait into form
  const loadTraitIntoForm = (idToLoad: string) => {
    const t = allTraits[idToLoad];
    if (t) {
      setIsEditingExisting(true);
      setTraitId(t.id);
      setName(t.name);
      setCategory(t.category || 'personalidade');
      setIcon(t.icon || '🌟');
      setDescription(t.description || '');
      setStats({
        articulation: t.statModifiers?.articulation ?? 0,
        management: t.statModifiers?.management ?? 0,
        charisma: t.statModifiers?.charisma ?? 0,
        integrity: t.statModifiers?.integrity ?? 0,
        strategy: t.statModifiers?.strategy ?? 0,
        pragmatism: t.statModifiers?.pragmatism ?? 0
      });
      setPopularSupport(t.effects?.popularSupport ?? 0);
      setCongressOpinion(t.effects?.congressOpinion ?? 0);
      setStfOpinion(t.effects?.stfOpinion ?? 0);
      setMarketConfidence(t.effects?.marketConfidence ?? 0);
      setScandalResistance(t.extraEffects?.scandalResistance ?? 0);
      setActiveTab('editor');
    }
  };

  const handleStartNewTrait = () => {
    setIsEditingExisting(false);
    const newId = generateUniqueTraitId('Novo Traço', state);
    setTraitId(newId);
    setName('Novo Traço');
    setCategory('personalidade');
    setIcon('🌟');
    setDescription('Descrição dos efeitos comportamentais e institucionais deste traço.');
    setStats({
      articulation: 0,
      management: 0,
      charisma: 0,
      integrity: 0,
      strategy: 0,
      pragmatism: 0
    });
    setPopularSupport(0);
    setCongressOpinion(0);
    setStfOpinion(0);
    setMarketConfidence(0);
    setScandalResistance(0);
    setActiveTab('editor');
  };

  useEffect(() => {
    if (isOpen) {
      if (initialTraitId && allTraits[initialTraitId]) {
        loadTraitIntoForm(initialTraitId);
      } else {
        handleStartNewTrait();
      }
    }
  }, [isOpen, initialTraitId]);

  const filteredTraits = useMemo(() => {
    return (Object.values(allTraits) as Trait[]).filter(t => {
      const matchesCat = selectedCategoryFilter === 'all' || t.category === selectedCategoryFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || 
        t.id.toLowerCase().includes(q) || 
        t.name.toLowerCase().includes(q) || 
        (t.description && t.description.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [allTraits, selectedCategoryFilter, searchQuery]);

  if (!isOpen) return null;

  const currentTraitPayload: Trait = {
    id: traitId.trim() || generateUniqueTraitId(name || 'traco_custom', state),
    name: name.trim() || 'Traço Sem Nome',
    category,
    icon: icon.trim() || '🌟',
    description: description.trim(),
    statModifiers: {
      ...(stats.articulation ? { articulation: stats.articulation } : {}),
      ...(stats.management ? { management: stats.management } : {}),
      ...(stats.charisma ? { charisma: stats.charisma } : {}),
      ...(stats.integrity ? { integrity: stats.integrity } : {}),
      ...(stats.strategy ? { strategy: stats.strategy } : {}),
      ...(stats.pragmatism ? { pragmatism: stats.pragmatism } : {})
    },
    effects: {
      ...(popularSupport ? { popularSupport } : {}),
      ...(congressOpinion ? { congressOpinion } : {}),
      ...(stfOpinion ? { stfOpinion } : {}),
      ...(marketConfidence ? { marketConfidence } : {})
    },
    extraEffects: {
      ...(scandalResistance ? { scandalResistance } : {})
    }
  };

  const jsonExport = JSON.stringify(currentTraitPayload, null, 2);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonExport);
    setCopied(true);
    sound.playClick();
    if (onToast) onToast('📋 JSON do traço copiado com sucesso!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert('Por favor, informe um nome para o traço.');
      return;
    }
    sound.playClick();
    onSaveTrait(currentTraitPayload);
    if (onToast) onToast(`⚡ Traço "${currentTraitPayload.name}" salvo com sucesso! (ID: #${currentTraitPayload.id})`);
  };

  const isCustomTrait = Boolean(state.customTraits && state.customTraits[traitId]);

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
        <div className="bg-[#1e1109] px-5 py-3.5 border-b border-[#d4af37]/40 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <Zap size={18} className="text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-serif font-bold text-amber-200 tracking-wide flex items-center gap-2">
                <span>Criador & Editor de Traços</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3d2512] text-amber-300 border border-amber-500/40 uppercase">
                  Modo Debug
                </span>
              </h2>
              <p className="text-[11px] text-amber-400/80 font-sans">
                Crie novos traços com IDs exclusivos ou modifique características e multiplicadores institucionais
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleStartNewTrait}
              className="px-2.5 py-1.5 rounded text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition-colors flex items-center gap-1.5 shadow"
            >
              <Plus size={14} />
              <span>Novo Traço</span>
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
            onClick={() => setActiveTab('editor')}
            className={`px-4 py-2 text-xs font-bold font-serif transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'editor'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders size={14} />
            <span>Formulário de Edição</span>
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`px-4 py-2 text-xs font-bold font-serif transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'library'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers size={14} />
            <span>Biblioteca de Traços ({Object.keys(allTraits).length})</span>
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

        {/* Main Content Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {activeTab === 'editor' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left & Middle Column: Form Inputs */}
              <div className="lg:col-span-2 space-y-4">
                {/* ID & Nome */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      ID Único do Traço
                    </label>
                    <input
                      type="text"
                      value={traitId}
                      onChange={e => setTraitId(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-mono text-amber-200 focus:outline-none focus:border-amber-500"
                      placeholder="ex: orador_nato"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Identificador exclusivo em minúsculas com underscores</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Nome / Título Oficial
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => {
                        setName(e.target.value);
                        if (!isEditingExisting) {
                          setTraitId(generateUniqueTraitId(e.target.value, state));
                        }
                      }}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-serif font-bold text-slate-100 focus:outline-none focus:border-amber-500"
                      placeholder="ex: Articulador Nato"
                    />
                  </div>
                </div>

                {/* Categoria & Ícone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Categoria do Traço
                    </label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-sans text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.icon} {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                      Ícone / Emoji
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={icon}
                        onChange={e => setIcon(e.target.value)}
                        className="w-14 text-center bg-[#1c1109] border border-[#3d2512] rounded p-2 text-sm focus:outline-none focus:border-amber-500"
                        maxLength={4}
                      />
                      <div className="flex flex-wrap gap-1 flex-1">
                        {PRESET_ICONS.slice(0, 8).map(emo => (
                          <button
                            key={emo}
                            type="button"
                            onClick={() => setIcon(emo)}
                            className="p-1 rounded bg-[#24160d] hover:bg-[#3d2512] text-xs border border-amber-900/40"
                          >
                            {emo}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Descrição */}
                <div>
                  <label className="block text-[11px] font-mono font-bold text-amber-400 uppercase mb-1">
                    Descrição Detalhada & Narrativa
                  </label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-[#1c1109] border border-[#3d2512] rounded p-2 text-xs font-sans text-slate-200 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                    placeholder="Descreva o impacto político e institucional deste traço..."
                  />
                </div>

                {/* Modificadores de Competências Base */}
                <div className="bg-[#180f08] border border-[#3d2512] p-3.5 rounded-lg space-y-3">
                  <h3 className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#3d2512] pb-1.5">
                    <Sliders size={13} className="text-amber-400" />
                    <span>Modificadores de Competências (Atributos do Político)</span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>🤝 Articulação:</span>
                        <span className={stats.articulation > 0 ? 'text-emerald-400 font-bold' : stats.articulation < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {stats.articulation > 0 ? `+${stats.articulation}` : stats.articulation}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        value={stats.articulation}
                        onChange={e => setStats(s => ({ ...s, articulation: parseInt(e.target.value, 10) }))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>📊 Gestão:</span>
                        <span className={stats.management > 0 ? 'text-emerald-400 font-bold' : stats.management < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {stats.management > 0 ? `+${stats.management}` : stats.management}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        value={stats.management}
                        onChange={e => setStats(s => ({ ...s, management: parseInt(e.target.value, 10) }))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>📢 Carisma:</span>
                        <span className={stats.charisma > 0 ? 'text-emerald-400 font-bold' : stats.charisma < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {stats.charisma > 0 ? `+${stats.charisma}` : stats.charisma}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        value={stats.charisma}
                        onChange={e => setStats(s => ({ ...s, charisma: parseInt(e.target.value, 10) }))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>⚖️ Integridade:</span>
                        <span className={stats.integrity > 0 ? 'text-emerald-400 font-bold' : stats.integrity < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {stats.integrity > 0 ? `+${stats.integrity}` : stats.integrity}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        value={stats.integrity}
                        onChange={e => setStats(s => ({ ...s, integrity: parseInt(e.target.value, 10) }))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>🧠 Visão Estratégica:</span>
                        <span className={stats.strategy > 0 ? 'text-emerald-400 font-bold' : stats.strategy < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {stats.strategy > 0 ? `+${stats.strategy}` : stats.strategy}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        value={stats.strategy}
                        onChange={e => setStats(s => ({ ...s, strategy: parseInt(e.target.value, 10) }))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>🎯 Pragmatismo:</span>
                        <span className={stats.pragmatism > 0 ? 'text-emerald-400 font-bold' : stats.pragmatism < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {stats.pragmatism > 0 ? `+${stats.pragmatism}` : stats.pragmatism}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        value={stats.pragmatism}
                        onChange={e => setStats(s => ({ ...s, pragmatism: parseInt(e.target.value, 10) }))}
                      />
                    </div>
                  </div>
                </div>

                {/* Efeitos Políticos Globais */}
                <div className="bg-[#180f08] border border-[#3d2512] p-3.5 rounded-lg space-y-3">
                  <h3 className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#3d2512] pb-1.5">
                    <TrendingUp size={13} className="text-amber-400" />
                    <span>Efeitos Políticos e Relações de Poder</span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>👥 Apoio Popular (%):</span>
                        <span className={popularSupport > 0 ? 'text-emerald-400 font-bold' : popularSupport < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {popularSupport > 0 ? `+${popularSupport}` : popularSupport}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-30"
                        max="30"
                        value={popularSupport}
                        onChange={e => setPopularSupport(parseInt(e.target.value, 10))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>🏛️ Opinião Congresso:</span>
                        <span className={congressOpinion > 0 ? 'text-emerald-400 font-bold' : congressOpinion < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {congressOpinion > 0 ? `+${congressOpinion}` : congressOpinion}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-40"
                        max="40"
                        value={congressOpinion}
                        onChange={e => setCongressOpinion(parseInt(e.target.value, 10))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>⚖️ Opinião STF:</span>
                        <span className={stfOpinion > 0 ? 'text-emerald-400 font-bold' : stfOpinion < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {stfOpinion > 0 ? `+${stfOpinion}` : stfOpinion}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-40"
                        max="40"
                        value={stfOpinion}
                        onChange={e => setStfOpinion(parseInt(e.target.value, 10))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>💼 Mercado Financeiro:</span>
                        <span className={marketConfidence > 0 ? 'text-emerald-400 font-bold' : marketConfidence < 0 ? 'text-red-400 font-bold' : 'text-slate-400'}>
                          {marketConfidence > 0 ? `+${marketConfidence}` : marketConfidence}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-30"
                        max="30"
                        value={marketConfidence}
                        onChange={e => setMarketConfidence(parseInt(e.target.value, 10))}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-0.5">
                        <span>🛡️ Resistência a Crises:</span>
                        <span className={scandalResistance > 0 ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                          {scandalResistance > 0 ? `+${scandalResistance}` : scandalResistance}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="50"
                        value={scandalResistance}
                        onChange={e => setScandalResistance(parseInt(e.target.value, 10))}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Card Preview & Info */}
              <div className="space-y-4">
                <div className="bg-[#180f08] border border-[#d4af37]/40 rounded-lg p-4 space-y-3">
                  <div className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#3d2512] pb-1.5">
                    <Sparkles size={13} className="text-amber-400" />
                    <span>Pré-Visualização do Traço</span>
                  </div>

                  {/* Rendered Badge & Card */}
                  <div className="bg-[#24160d] border border-[#c5a059]/40 rounded-lg p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{icon}</span>
                        <div>
                          <h4 className="font-serif font-bold text-sm text-amber-200">
                            {name || 'Nome do Traço'}
                          </h4>
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${getCategoryBadgeColor(category)}`}>
                            {getCategoryLabel(category)}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-amber-400 border border-amber-500/20">
                        #{traitId}
                      </span>
                    </div>

                    <p className="text-xs text-amber-200/80 font-sans leading-relaxed pt-1 border-t border-amber-900/30">
                      {description || 'Sem descrição cadastrada.'}
                    </p>

                    {/* Modifiers List */}
                    <div className="pt-2 border-t border-amber-900/30 flex flex-wrap gap-1.5 text-[10px] font-mono">
                      {stats.articulation !== 0 && (
                        <span className={`px-1.5 py-0.5 rounded ${stats.articulation > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-red-950 text-red-300 border border-red-700'}`}>
                          Articulação {stats.articulation > 0 ? `+${stats.articulation}` : stats.articulation}
                        </span>
                      )}
                      {stats.management !== 0 && (
                        <span className={`px-1.5 py-0.5 rounded ${stats.management > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-red-950 text-red-300 border border-red-700'}`}>
                          Gestão {stats.management > 0 ? `+${stats.management}` : stats.management}
                        </span>
                      )}
                      {stats.charisma !== 0 && (
                        <span className={`px-1.5 py-0.5 rounded ${stats.charisma > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-red-950 text-red-300 border border-red-700'}`}>
                          Carisma {stats.charisma > 0 ? `+${stats.charisma}` : stats.charisma}
                        </span>
                      )}
                      {stats.integrity !== 0 && (
                        <span className={`px-1.5 py-0.5 rounded ${stats.integrity > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-red-950 text-red-300 border border-red-700'}`}>
                          Integridade {stats.integrity > 0 ? `+${stats.integrity}` : stats.integrity}
                        </span>
                      )}
                      {popularSupport !== 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700">
                          Popularidade {popularSupport > 0 ? `+${popularSupport}` : popularSupport}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 bg-black/30 p-2 rounded border border-slate-800">
                    💡 Este traço pode ser vinculado diretamente a qualquer político ou autoridade no editor de personagens.
                  </div>
                </div>

                {/* Delete / Actions */}
                {isCustomTrait && onDeleteTrait && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Deseja excluir o traço customizado "${name}"?`)) {
                        onDeleteTrait(traitId);
                        handleStartNewTrait();
                      }
                    }}
                    className="w-full py-2 rounded bg-red-950/60 hover:bg-red-900 border border-red-700 text-red-300 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Trash2 size={14} />
                    <span>Excluir Traço Customizado</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'library' && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar traços por nome, ID ou descrição..."
                    className="w-full pl-9 pr-3 py-2 bg-[#1c1109] border border-[#3d2512] rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1">
                  <button
                    onClick={() => setSelectedCategoryFilter('all')}
                    className={`px-2.5 py-1.5 rounded text-[11px] font-mono transition-colors ${
                      selectedCategoryFilter === 'all'
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-[#24160d] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Todos
                  </button>
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategoryFilter(cat.id)}
                      className={`px-2 py-1.5 rounded text-[11px] font-mono transition-colors whitespace-nowrap ${
                        selectedCategoryFilter === cat.id
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-[#24160d] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid of Traits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredTraits.map(t => {
                  const isCustom = Boolean(state.customTraits && state.customTraits[t.id]);
                  return (
                    <div
                      key={t.id}
                      onClick={() => loadTraitIntoForm(t.id)}
                      className="bg-[#180f08] hover:bg-[#24160d] border border-[#3d2512] hover:border-[#d4af37] p-3 rounded-lg cursor-pointer transition-all flex flex-col justify-between group"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{t.icon || '🌟'}</span>
                            <div>
                              <h4 className="font-serif font-bold text-xs text-amber-200 group-hover:text-amber-300">
                                {t.name}
                              </h4>
                              <span className={`text-[9px] font-mono px-1 py-0.2 rounded border ${getCategoryBadgeColor(t.category)}`}>
                                {getCategoryLabel(t.category)}
                              </span>
                            </div>
                          </div>
                          {isCustom ? (
                            <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-600 font-bold">
                              Custom
                            </span>
                          ) : (
                            <span className="text-[9px] font-mono text-slate-500">
                              #{t.id}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-400 font-sans line-clamp-2 leading-relaxed">
                          {t.description}
                        </p>
                      </div>

                      <div className="mt-2 pt-2 border-t border-[#3d2512] flex items-center justify-between text-[10px] font-mono text-amber-400/80">
                        <span>Clique para editar</span>
                        <span>✏️</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">
                  Definição JSON do traço atual para inclusão nos arquivos de cenário ou código:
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
                {jsonExport}
              </pre>
            </div>
          )}
        </div>

        {/* Bottom Footer Actions */}
        <div className="bg-[#1e1109] px-5 py-3 border-t border-[#d4af37]/40 flex items-center justify-between shadow-lg">
          <div className="text-[11px] font-mono text-amber-400/80">
            ID Ativo: <strong className="text-amber-200">#{traitId}</strong> &bull; Total: {Object.keys(allTraits).length} traços
          </div>

          <div className="flex items-center gap-2">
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
              <span>Salvar Traço no Jogo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
