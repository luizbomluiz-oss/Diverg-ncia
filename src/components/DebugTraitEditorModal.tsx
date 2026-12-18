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
  Info,
  Compass,
  Crosshair,
  Shield,
  Feather,
  Flame,
  Award
} from 'lucide-react';
import { GameState } from '../types';
import { Trait, CharacterStats } from '../types/character';
import { 
  getAllAvailableTraits, 
  getCategoryLabel, 
  getCategoryBadgeColor, 
  generateUniqueTraitId,
  getTraitPoliticalScores,
  calculateEntityPoliticalCompass
} from '../utils/traitEvaluator';
import { sound } from '../utils/audio';

interface DebugTraitEditorModalProps {
  state: GameState;
  initialTraitId?: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveTrait: (trait: Trait) => void;
  onDeleteTrait?: (traitId: string) => void;
  onRestoreTraits?: () => void;
  onOpenSymbolLibrary?: (onSelect: (char: string) => void) => void;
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
  onRestoreTraits,
  onOpenSymbolLibrary,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'library' | 'json'>('editor');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [copied, setCopied] = useState(false);
  const [traitToDelete, setTraitToDelete] = useState<{ id: string; name: string } | null>(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);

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

  // Political Personality / Bússola Política 2D (Invisível no jogo normal, visível e editável apenas no Modo Debug)
  // Eixo Vertical: (+) Autoritário / (-) Liberal
  const [pontosAutoritarioLiberal, setPontosAutoritarioLiberal] = useState<number>(0);
  // Eixo Horizontal: (+) Esquerda / (-) Direita
  const [pontosEsquerdaDireita, setPontosEsquerdaDireita] = useState<number>(0);

  const allTraits = useMemo(() => {
    return getAllAvailableTraits(state);
  }, [state, state.customTraits, state.deletedTraitIds]);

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

      // Carrega os pontos da bússola política
      const pScores = getTraitPoliticalScores(t, state);
      setPontosAutoritarioLiberal(
        typeof t.pontosAutoritarioLiberal === 'number' && !isNaN(t.pontosAutoritarioLiberal)
          ? t.pontosAutoritarioLiberal
          : pScores.autoritarioLiberal
      );
      setPontosEsquerdaDireita(
        typeof t.pontosEsquerdaDireita === 'number' && !isNaN(t.pontosEsquerdaDireita)
          ? t.pontosEsquerdaDireita
          : pScores.esquerdaDireita
      );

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
    setPontosAutoritarioLiberal(0);
    setPontosEsquerdaDireita(0);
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
    },
    // Bússola Política & Personalidade Ideológica da Entidade (Invisível no jogo normal, visível e editável no Modo Debug)
    pontosAutoritarioLiberal,
    pontosEsquerdaDireita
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
      sound.playError();
      if (onToast) onToast('⚠️ Por favor, informe um nome para o traço antes de salvar.');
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
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-mono font-bold text-amber-400 uppercase">
                        Símbolo / Ícone do Traço
                      </label>
                      {onOpenSymbolLibrary && (
                        <button
                          type="button"
                          onClick={() => onOpenSymbolLibrary((sym) => setIcon(sym))}
                          className="text-[10px] font-mono text-amber-400 hover:text-amber-300 underline cursor-pointer flex items-center gap-1"
                        >
                          <Sparkles size={11} />
                          <span>Abrir Biblioteca</span>
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-16 h-14 rounded-2xl bg-black/60 border-2 border-amber-500/50 flex items-center justify-center text-4xl shadow-inner shrink-0 select-none">
                        {icon}
                      </div>
                      <input
                        type="text"
                        value={icon}
                        onChange={e => setIcon(e.target.value)}
                        className="w-16 text-center bg-[#1c1109] border border-[#3d2512] rounded p-2 text-2xl focus:outline-none focus:border-amber-500 font-mono"
                        maxLength={4}
                      />
                      <div className="flex flex-wrap gap-1.5 flex-1">
                        {PRESET_ICONS.slice(0, 10).map(emo => (
                          <button
                            key={emo}
                            type="button"
                            onClick={() => setIcon(emo)}
                            className="p-1.5 rounded-lg bg-[#24160d] hover:bg-[#3d2512] text-xl border border-amber-900/40 hover:scale-115 transition-transform cursor-pointer select-none"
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

                {/* Bússola Política & Personalidade Ideológica da Entidade (Invisível no jogo normal, visível e editável apenas no Modo Debug) */}
                <div className="bg-[#180f08] border border-indigo-900/60 p-3.5 rounded-lg space-y-3 shadow-md">
                  <div className="flex items-center justify-between border-b border-indigo-900/60 pb-1.5">
                    <h3 className="text-xs font-mono font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Compass size={14} className="text-indigo-400" />
                      <span>Bússola Política & Personalidade da Entidade</span>
                    </h3>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-700/60 uppercase">
                      Exclusivo Modo Debug
                    </span>
                  </div>

                  <p className="text-[11px] text-indigo-200/80 font-sans leading-relaxed">
                    Estes parâmetros definem invisivelmente a personalidade e o comportamento político das autoridades que possuem este traço (votações, lealdade, relação com o governo e bancadas).
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {/* Eixo Vertical: Autoritário (+) vs Liberal (-) */}
                    <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-300 font-bold flex items-center gap-1">
                          {pontosAutoritarioLiberal > 0 ? <Shield size={13} className="text-indigo-400" /> : pontosAutoritarioLiberal < 0 ? <Feather size={13} className="text-cyan-400" /> : <Scale size={13} className="text-slate-400" />}
                          <span>Eixo Vertical (Autoridade):</span>
                        </span>
                        <span className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
                          pontosAutoritarioLiberal > 0 ? 'bg-indigo-950 text-indigo-300 border border-indigo-700' :
                          pontosAutoritarioLiberal < 0 ? 'bg-cyan-950 text-cyan-300 border border-cyan-700' :
                          'bg-slate-900 text-slate-400 border border-slate-700'
                        }`}>
                          {pontosAutoritarioLiberal > 0 ? `+${pontosAutoritarioLiberal} (Autoritário)` :
                           pontosAutoritarioLiberal < 0 ? `${pontosAutoritarioLiberal} (Liberal)` :
                           '0 (Neutro)'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="-20"
                          max="20"
                          value={pontosAutoritarioLiberal}
                          onChange={e => setPontosAutoritarioLiberal(parseInt(e.target.value, 10))}
                          className="w-full accent-indigo-500 cursor-pointer"
                        />
                        <input
                          type="number"
                          value={pontosAutoritarioLiberal}
                          onChange={e => setPontosAutoritarioLiberal(Number(e.target.value) || 0)}
                          className="w-14 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-center text-indigo-200"
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                        <span>🕊️ -20 (Liberal)</span>
                        <span>0 (Neutro)</span>
                        <span>🛡️ +20 (Autoritário)</span>
                      </div>
                    </div>

                    {/* Eixo Horizontal: Esquerda (+) vs Direita (-) */}
                    <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-300 font-bold flex items-center gap-1">
                          {pontosEsquerdaDireita > 0 ? <Flame size={13} className="text-rose-400" /> : pontosEsquerdaDireita < 0 ? <Award size={13} className="text-blue-400" /> : <Scale size={13} className="text-slate-400" />}
                          <span>Eixo Horizontal (Econômico):</span>
                        </span>
                        <span className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
                          pontosEsquerdaDireita > 0 ? 'bg-rose-950 text-rose-300 border border-rose-700' :
                          pontosEsquerdaDireita < 0 ? 'bg-blue-950 text-blue-300 border border-blue-700' :
                          'bg-slate-900 text-slate-400 border border-slate-700'
                        }`}>
                          {pontosEsquerdaDireita > 0 ? `+${pontosEsquerdaDireita} (Esquerda)` :
                           pontosEsquerdaDireita < 0 ? `${pontosEsquerdaDireita} (Direita)` :
                           '0 (Centro)'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="-20"
                          max="20"
                          value={pontosEsquerdaDireita}
                          onChange={e => setPontosEsquerdaDireita(parseInt(e.target.value, 10))}
                          className="w-full accent-rose-500 cursor-pointer"
                        />
                        <input
                          type="number"
                          value={pontosEsquerdaDireita}
                          onChange={e => setPontosEsquerdaDireita(Number(e.target.value) || 0)}
                          className="w-14 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-center text-rose-200"
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                        <span>🦅 -20 (Direita)</span>
                        <span>0 (Centro)</span>
                        <span>🌹 +20 (Esquerda)</span>
                      </div>
                    </div>
                  </div>

                  {/* Pré-visualização do Quadrante Político da Trait & Presets Rápidos */}
                  <div className="pt-2 border-t border-indigo-900/40 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-indigo-300">Quadrante Resultante:</span>
                      {(() => {
                        const compass = calculateEntityPoliticalCompass([currentTraitPayload], state);
                        return (
                          <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-950 border border-slate-800 ${compass.corDestaque} flex items-center gap-1 shadow-sm`}>
                            <span>{compass.iconeQuadrante}</span>
                            <span>{compass.classificacaoGeral}</span>
                          </span>
                        );
                      })()}
                    </div>

                    {/* Presets Ideológicos Rápidos */}
                    <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono">
                      <span className="text-slate-400 mr-1">Atalhos:</span>
                      <button
                        type="button"
                        onClick={() => { setPontosAutoritarioLiberal(-6); setPontosEsquerdaDireita(6); }}
                        className="px-2 py-0.5 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700 cursor-pointer transition-colors font-bold"
                        title="Esquerda Liberal / Democrática (-6 Lib, +6 Esq) - Padrão de direitos humanos, sindicatos de base, garantismo e movimentos sociais"
                      >
                        🟢 Esq Lib (Democrática)
                      </button>
                      <button
                        type="button"
                        onClick={() => { setPontosAutoritarioLiberal(-6); setPontosEsquerdaDireita(-6); }}
                        className="px-2 py-0.5 rounded bg-yellow-950/80 hover:bg-yellow-900 text-yellow-300 border border-yellow-700 cursor-pointer transition-colors font-bold"
                        title="Direita Liberal / Libertária (-6 Lib, -6 Dir) - Livre mercado e desregulamentação"
                      >
                        🟡 Dir Lib
                      </button>
                      <button
                        type="button"
                        onClick={() => { setPontosAutoritarioLiberal(6); setPontosEsquerdaDireita(-6); }}
                        className="px-2 py-0.5 rounded bg-blue-950/80 hover:bg-blue-900 text-blue-300 border border-blue-700 cursor-pointer transition-colors"
                        title="Direita Autoritária (+6 Aut, -6 Dir) - Conservadorismo moral rígido e ordem punitiva"
                      >
                        🔵 Dir Aut
                      </button>
                      <button
                        type="button"
                        onClick={() => { setPontosAutoritarioLiberal(6); setPontosEsquerdaDireita(6); }}
                        className="px-2 py-0.5 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700 cursor-pointer transition-colors"
                        title="Esquerda Autoritária (+6 Aut, +6 Esq) - Estatismo centralizador e controle rígido"
                      >
                        🔴 Esq Aut (Estatista)
                      </button>
                      <button
                        type="button"
                        onClick={() => { setPontosAutoritarioLiberal(0); setPontosEsquerdaDireita(0); }}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 cursor-pointer transition-colors font-bold"
                        title="Centro Pragmático (0, 0) - Negociação e equilíbrio institucional"
                      >
                        ⚖️ Centro
                      </button>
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
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-black/60 border-2 border-amber-500/50 flex items-center justify-center text-3xl sm:text-4xl shadow-md shrink-0">
                          {icon}
                        </div>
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
                      {/* Political Compass Scores Badge */}
                      <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-700 font-bold flex items-center gap-1 shadow-xs">
                        <Compass size={11} className="text-indigo-400" />
                        <span>Aut/Lib: {pontosAutoritarioLiberal > 0 ? `+${pontosAutoritarioLiberal}` : pontosAutoritarioLiberal}</span>
                        <span className="text-slate-500">|</span>
                        <span>Esq/Dir: {pontosEsquerdaDireita > 0 ? `+${pontosEsquerdaDireita}` : pontosEsquerdaDireita}</span>
                      </span>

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
                {onDeleteTrait && traitId && (
                  <button
                    type="button"
                    onClick={() => {
                      setTraitToDelete({ id: traitId, name: name || traitId });
                    }}
                    className="w-full py-2.5 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-200 hover:text-red-100 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <Trash2 size={14} />
                    <span>Excluir Traço do Jogo</span>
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

              {/* Deleted Traits Restore Banner */}
              {state.deletedTraitIds && state.deletedTraitIds.length > 0 && onRestoreTraits && (
                <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-600/50 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center gap-2 text-amber-300">
                    <span>⚠️</span>
                    <span>Há <strong>{state.deletedTraitIds.length}</strong> traço(s) excluído(s) do jogo.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRestoreConfirm(true);
                    }}
                    className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold uppercase text-[11px] transition-all cursor-pointer"
                  >
                    Restaurar Traços Excluídos
                  </button>
                </div>
              )}

              {/* Grid of Traits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredTraits.map((t, idx) => {
                  const isCustom = Boolean(state.customTraits && state.customTraits[t.id]);
                  return (
                    <div
                      key={`trait-card-${t.id || 'trait'}-${idx}`}
                      onClick={() => loadTraitIntoForm(t.id)}
                      className="bg-[#180f08] hover:bg-[#24160d] border border-[#3d2512] hover:border-[#d4af37] p-3 rounded-lg cursor-pointer transition-all flex flex-col justify-between group relative"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-12 h-12 rounded-xl bg-black/60 border border-amber-500/40 flex items-center justify-center text-3xl sm:text-4xl shrink-0 shadow-inner group-hover:scale-110 transition-transform select-none">
                              {t.icon || '🌟'}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-serif font-bold text-xs text-amber-200 group-hover:text-amber-300 truncate">
                                {t.name}
                              </h4>
                              <span className={`text-[9px] font-mono px-1 py-0.2 rounded border ${getCategoryBadgeColor(t.category)}`}>
                                {getCategoryLabel(t.category)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isCustom ? (
                              <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-600 font-bold">
                                Custom
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono text-slate-500">
                                #{t.id}
                              </span>
                            )}
                            {onDeleteTrait && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setTraitToDelete({ id: t.id, name: t.name });
                                }}
                                className="p-1 rounded bg-red-950/60 hover:bg-red-900 text-red-400 hover:text-red-200 border border-red-900/60 transition-colors ml-1 cursor-pointer"
                                title="Excluir este traço do jogo"
                              >
                                <Trash2 size={11} />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-400 font-sans line-clamp-2 leading-relaxed">
                          {t.description}
                        </p>

                        {/* Political Personality Chips */}
                        {(() => {
                          const pScores = getTraitPoliticalScores(t, state);
                          const autLabel = pScores.autoritarioLiberal > 0 ? `+${pScores.autoritarioLiberal} Aut` : pScores.autoritarioLiberal < 0 ? `${pScores.autoritarioLiberal} Lib` : '0 Neutro';
                          const esqLabel = pScores.esquerdaDireita > 0 ? `+${pScores.esquerdaDireita} Esq` : pScores.esquerdaDireita < 0 ? `${pScores.esquerdaDireita} Dir` : '0 Centro';
                          return (
                            <div className="flex items-center gap-1.5 text-[9px] font-mono pt-1 text-indigo-300">
                              <Compass size={10} className="text-indigo-400 shrink-0" />
                              <span className={pScores.autoritarioLiberal > 0 ? 'text-indigo-300 font-bold' : pScores.autoritarioLiberal < 0 ? 'text-cyan-300 font-bold' : 'text-slate-500'}>
                                {autLabel}
                              </span>
                              <span className="text-slate-600">&bull;</span>
                              <span className={pScores.esquerdaDireita > 0 ? 'text-rose-300 font-bold' : pScores.esquerdaDireita < 0 ? 'text-blue-300 font-bold' : 'text-slate-500'}>
                                {esqLabel}
                              </span>
                            </div>
                          );
                        })()}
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
        {/* In-App Confirmation Modal: Delete Trait */}
        {traitToDelete && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={(e) => { e.stopPropagation(); setTraitToDelete(null); }}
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
                  <h3 className="font-serif font-bold text-base text-red-200">Excluir Traço do Jogo?</h3>
                  <p className="text-xs text-red-400/90 font-mono">Remoção permanente da simulação</p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e0704] border border-red-900/50 text-xs font-mono space-y-1.5">
                <div>Traço: <strong className="text-amber-300">{traitToDelete.name}</strong></div>
                <div>ID: <strong className="text-slate-300">#{traitToDelete.id}</strong></div>
                <p className="text-[11px] text-slate-400 pt-1 border-t border-red-950/60 leading-relaxed">
                  O traço será retirado de todas as listas e seletores, e desvinculado de todas as autoridades e personagens que o possuem no jogo.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setTraitToDelete(null)}
                  className="px-4 py-2 rounded-lg bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = traitToDelete.id;
                    const tName = traitToDelete.name;
                    setTraitToDelete(null);
                    if (onDeleteTrait) {
                      onDeleteTrait(id);
                      sound.playClick();
                      if (onToast) onToast(`🗑️ Traço "${tName}" excluído do jogo com sucesso!`);
                      handleStartNewTrait();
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

        {/* In-App Confirmation Modal: Restore All Deleted Traits */}
        {showRestoreConfirm && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={(e) => { e.stopPropagation(); setShowRestoreConfirm(false); }}
          >
            <div 
              className="bg-[#180e08] border-2 border-amber-600/90 rounded-xl p-5 max-w-md w-full shadow-2xl space-y-4 text-slate-100 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-amber-400">
                <div className="p-2.5 rounded-lg bg-amber-950/90 border border-amber-700/80 text-amber-300">
                  <Zap size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-amber-200">Restaurar Traços Excluídos?</h3>
                  <p className="text-xs text-amber-400/90 font-mono">Recuperação de traços originais</p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e0704] border border-amber-900/50 text-xs font-mono space-y-1.5">
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Todos os <strong>{state.deletedTraitIds?.length || 0}</strong> traços excluídos retornarão à biblioteca do jogo e estarão novamente disponíveis para todos os políticos.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRestoreConfirm(false)}
                  className="px-4 py-2 rounded-lg bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRestoreConfirm(false);
                    if (onRestoreTraits) {
                      onRestoreTraits();
                      sound.playClick();
                      if (onToast) onToast('🔄 Todos os traços foram restaurados com sucesso!');
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-black transition-all cursor-pointer shadow-lg flex items-center gap-1.5 uppercase font-mono"
                >
                  <span>Confirmar Restauração</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
