import React, { useState, useEffect } from 'react';
import { 
  GameEvent, 
  GameEventOption, 
  PlayerCargo, 
  GameEventTrigger, 
  GameEventNextTrigger 
} from '../types';
import { 
  getAllEffectiveEvents, 
  saveOrUpdateGameEvent, 
  getGameEventById 
} from '../utils/customEventManager';
import { sound } from '../utils/audio';
import { 
  X, 
  Save, 
  Plus, 
  Trash2, 
  Link, 
  Sparkles, 
  Layers, 
  CheckCircle, 
  AlertCircle, 
  Sliders, 
  HelpCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Building2,
  Users,
  Clock,
  Zap,
  ArrowRight
} from 'lucide-react';

interface EventEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEvent?: GameEvent | null;
  onSaveSuccess: (savedEvent: GameEvent) => void;
  onShowToast: (msg: string) => void;
}

export const EventEditorModal: React.FC<EventEditorModalProps> = ({
  isOpen,
  onClose,
  initialEvent,
  onSaveSuccess,
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<'dados' | 'gatilhos' | 'opcoes' | 'personagens' | 'cadeia'>('dados');
  
  // Event State
  const [id, setId] = useState('');
  const [cargo, setCargo] = useState<PlayerCargo | 'GERAL'>('PRESIDENTE');
  const [nome, setNome] = useState('');
  const [subtitulo, setSubtitulo] = useState('');
  const [categoria, setCategoria] = useState<GameEvent['categoria']>('politica');
  const [urgencia, setUrgencia] = useState<'alta' | 'media' | 'baixa'>('media');
  const [origem, setOrigem] = useState('');
  const [descricao, setDescricao] = useState('');

  // Gatilhos
  const [probabilidade, setProbabilidade] = useState<number>(30);
  const [mesMin, setMesMin] = useState<number | undefined>(undefined);
  const [mesMax, setMesMax] = useState<number | undefined>(undefined);
  const [anoMin, setAnoMin] = useState<number | undefined>(undefined);
  const [anoMax, setAnoMax] = useState<number | undefined>(undefined);
  const [popularidadeMin, setPopularidadeMin] = useState<number | undefined>(undefined);
  const [popularidadeMax, setPopularidadeMax] = useState<number | undefined>(undefined);
  const [governabilidadeMin, setGovernabilidadeMin] = useState<number | undefined>(undefined);
  const [tagsExigidasStr, setTagsExigidasStr] = useState('');
  const [tagsBloqueadasStr, setTagsBloqueadasStr] = useState('');
  const [eventosPreviosStr, setEventosPreviosStr] = useState('');

  // Vínculo entre Personagens
  const [vinculoAtivo, setVinculoAtivo] = useState(false);
  const [personagemAId, setPersonagemAId] = useState<string>('presidente');
  const [personagemBId, setPersonagemBId] = useState<string>('oposicao');
  const [condicaoAfinidadeMin, setCondicaoAfinidadeMin] = useState<number | undefined>(undefined);
  const [condicaoAfinidadeMax, setCondicaoAfinidadeMax] = useState<number | undefined>(undefined);
  const [condicaoLealdadeMin, setCondicaoLealdadeMin] = useState<number | undefined>(undefined);

  // Opções
  const [opcoes, setOpcoes] = useState<GameEventOption[]>([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number>(0);

  // Lista de todos os eventos existentes para selecionar na cadeia
  const existingEvents = getAllEffectiveEvents();

  // Inicializar estado ao abrir ou receber initialEvent
  useEffect(() => {
    if (initialEvent) {
      setId(initialEvent.id);
      setCargo(initialEvent.cargo || 'PRESIDENTE');
      setNome(initialEvent.nome || initialEvent.titulo || '');
      setSubtitulo(initialEvent.subtitulo || '');
      setCategoria(initialEvent.categoria || 'politica');
      setUrgencia(initialEvent.urgencia || 'media');
      setOrigem(initialEvent.origem || 'Gabinete Executivo');
      setDescricao(initialEvent.descricao || '');

      const g = initialEvent.gatilhos || {};
      setProbabilidade(g.probabilidade !== undefined ? g.probabilidade : 30);
      setMesMin(g.mesMin);
      setMesMax(g.mesMax);
      setAnoMin(g.anoMin);
      setAnoMax(g.anoMax);
      setPopularidadeMin(g.popularidadeMin);
      setPopularidadeMax(g.popularidadeMax);
      setGovernabilidadeMin(g.governabilidadeMin);
      setTagsExigidasStr((g.tagsExigidas || []).join(', '));
      setTagsBloqueadasStr((g.tagsBloqueadas || []).join(', '));
      setEventosPreviosStr((g.eventosPrevios || []).join(', '));

      if (initialEvent.vinculoPersonagens) {
        setVinculoAtivo(true);
        setPersonagemAId(String(initialEvent.vinculoPersonagens.personagemAId || 'presidente'));
        setPersonagemBId(String(initialEvent.vinculoPersonagens.personagemBId || 'oposicao'));
        setCondicaoAfinidadeMin(initialEvent.vinculoPersonagens.condicaoAfinidadeMin);
        setCondicaoAfinidadeMax(initialEvent.vinculoPersonagens.condicaoAfinidadeMax);
        setCondicaoLealdadeMin(initialEvent.vinculoPersonagens.condicaoLealdadeMin);
      } else {
        setVinculoAtivo(false);
      }

      setOpcoes(JSON.parse(JSON.stringify(initialEvent.opcoes || [])));
    } else {
      // Novo Evento Padrão
      const autoId = `evento_custom_${Date.now()}`;
      setId(autoId);
      setCargo('PRESIDENTE');
      setNome('Novo Despacho / Crise de Governo');
      setSubtitulo('Origem: Gabinete Civil');
      setCategoria('politica');
      setUrgencia('media');
      setOrigem('Gabinete da Presidência');
      setDescricao('Descrição detalhada do despacho ou crise que requer a decisão do chefe do executivo.');

      setProbabilidade(30);
      setMesMin(undefined);
      setMesMax(undefined);
      setAnoMin(undefined);
      setAnoMax(undefined);
      setPopularidadeMin(undefined);
      setPopularidadeMax(undefined);
      setGovernabilidadeMin(undefined);
      setTagsExigidasStr('');
      setTagsBloqueadasStr('');
      setEventosPreviosStr('');

      setVinculoAtivo(false);
      setPersonagemAId('presidente');
      setPersonagemBId('oposicao');
      setCondicaoAfinidadeMin(undefined);
      setCondicaoAfinidadeMax(undefined);
      setCondicaoLealdadeMin(undefined);

      setOpcoes([
        {
          id: 'opcao_1',
          nome: 'Opção A: Aprovar Medida',
          texto: 'Aprovar o despacho conforme minuta encaminhada.',
          efeitoDescricao: 'Aumenta a aprovação com grupos governistas.',
          efeitos: {
            popularidade: 2,
            orcamento: -1.5,
            governabilidade: 2
          }
        },
        {
          id: 'opcao_2',
          nome: 'Opção B: Vetar / Recusar Medida',
          texto: 'Rejeitar a proposta e manter a política fiscal austera.',
          efeitoDescricao: 'Preserva as contas públicas mas pode desagradar a base.',
          efeitos: {
            orcamento: 0,
            popularidade: -1,
            rejeicao: 1
          }
        }
      ]);
    }
  }, [initialEvent, isOpen]);

  if (!isOpen) return null;

  // Funções de manipulação de opções
  const handleAddOption = () => {
    sound.playClick();
    const newIdx = opcoes.length + 1;
    const newOpt: GameEventOption = {
      id: `opcao_${newIdx}_${Date.now()}`,
      nome: `Opção ${String.fromCharCode(64 + newIdx)}: Nova Escolha`,
      texto: 'Descrição da ação tomada pelo jogador.',
      efeitoDescricao: 'Resumo do impacto esperado.',
      efeitos: {
        popularidade: 0,
        orcamento: 0
      }
    };
    setOpcoes([...opcoes, newOpt]);
    setSelectedOptionIndex(opcoes.length);
  };

  const handleRemoveOption = (index: number) => {
    sound.playClick();
    if (opcoes.length <= 1) {
      onShowToast('⚠️ O evento precisa ter pelo menos 1 opção de escolha.');
      return;
    }
    const updated = opcoes.filter((_, i) => i !== index);
    setOpcoes(updated);
    setSelectedOptionIndex(Math.max(0, index - 1));
  };

  const handleUpdateCurrentOption = (field: keyof GameEventOption, value: any) => {
    const updated = [...opcoes];
    updated[selectedOptionIndex] = {
      ...updated[selectedOptionIndex],
      [field]: value
    };
    setOpcoes(updated);
  };

  const handleUpdateOptionEffect = (effectKey: string, val: number | undefined) => {
    const updated = [...opcoes];
    const currentEffects = { ...updated[selectedOptionIndex].efeitos };
    if (val === undefined || isNaN(val) || val === 0) {
      delete (currentEffects as any)[effectKey];
    } else {
      (currentEffects as any)[effectKey] = val;
    }
    updated[selectedOptionIndex].efeitos = currentEffects;
    setOpcoes(updated);
  };

  const handleUpdateChainTrigger = (triggerField: keyof GameEventNextTrigger, val: any) => {
    const updated = [...opcoes];
    const current = updated[selectedOptionIndex].disparaGatilhos || {};
    updated[selectedOptionIndex].disparaGatilhos = {
      ...current,
      [triggerField]: val
    };
    setOpcoes(updated);
  };

  const handleToggleChainTrigger = (enabled: boolean) => {
    const updated = [...opcoes];
    if (enabled) {
      updated[selectedOptionIndex].disparaGatilhos = {
        eventoId: '',
        delayMeses: 2,
        chance: 100,
        adicionarFlags: [],
        removerFlags: []
      };
    } else {
      delete updated[selectedOptionIndex].disparaGatilhos;
    }
    setOpcoes(updated);
  };

  const handleUpdateOptionInterpersonalEffect = (field: string, val: any) => {
    const updated = [...opcoes];
    const current = updated[selectedOptionIndex].efeitos || {};
    const rel = { ...(current.efeitoRelacaoPersonagens || {}), [field]: val };
    current.efeitoRelacaoPersonagens = rel;
    updated[selectedOptionIndex].efeitos = current;
    setOpcoes(updated);
  };

  const handleUpdateOptionFatalEffect = (field: string, val: any) => {
    const updated = [...opcoes];
    const current = updated[selectedOptionIndex].efeitos || {};
    const fatal = { ...(current.efeitoAcaoFatalPersonagem || { tipoAcao: 'nenhuma' }), [field]: val };
    if (val === 'nenhuma' && field === 'tipoAcao') {
      delete current.efeitoAcaoFatalPersonagem;
    } else {
      current.efeitoAcaoFatalPersonagem = fatal;
    }
    updated[selectedOptionIndex].efeitos = current;
    setOpcoes(updated);
  };

  const handleUpdateOptionSpawnEffect = (field: string, val: any) => {
    const updated = [...opcoes];
    const current = updated[selectedOptionIndex].efeitos || {};
    if (val === null) {
      delete current.surgirPersonagemEmCargo;
    } else {
      const spawn = { ...(current.surgirPersonagemEmCargo || { cargoAlvo: 'MINISTRO', modoOrigem: 'gerar_aleatorio' }), [field]: val };
      current.surgirPersonagemEmCargo = spawn;
    }
    updated[selectedOptionIndex].efeitos = current;
    setOpcoes(updated);
  };

  const handleUpdateOptionNotorietyCoupEffect = (field: string, val: any) => {
    const updated = [...opcoes];
    const current = updated[selectedOptionIndex].efeitos || {};
    if (val === null) {
      delete current.efeitoNotoriedadeGolpe;
    } else {
      const coup = { ...(current.efeitoNotoriedadeGolpe || { notoriedadeDelta: 25 }), [field]: val };
      current.efeitoNotoriedadeGolpe = coup;
    }
    updated[selectedOptionIndex].efeitos = current;
    setOpcoes(updated);
  };

  const handleUpdateOptionSwitchPlayable = (enabled: boolean, targetId?: string) => {
    const updated = [...opcoes];
    const current = updated[selectedOptionIndex].efeitos || {};
    if (enabled) {
      current.mudarPersonagemJogavel = true;
      current.personagemJogavelAlvoId = targetId || 'oposicao';
    } else {
      delete current.mudarPersonagemJogavel;
      delete current.personagemJogavelAlvoId;
    }
    updated[selectedOptionIndex].efeitos = current;
    setOpcoes(updated);
  };

  // Salvar Evento
  const handleSave = () => {
    if (!id.trim()) {
      onShowToast('❌ Por favor, defina um ID para o evento.');
      return;
    }
    if (!nome.trim()) {
      onShowToast('❌ Por favor, informe o título/nome do evento.');
      return;
    }
    if (!descricao.trim()) {
      onShowToast('❌ Por favor, informe a descrição do evento.');
      return;
    }
    if (opcoes.length === 0) {
      onShowToast('❌ O evento precisa de pelo menos uma opção.');
      return;
    }

    const trigger: GameEventTrigger = {
      probabilidade: probabilidade || 30
    };
    if (mesMin !== undefined) trigger.mesMin = Number(mesMin);
    if (mesMax !== undefined) trigger.mesMax = Number(mesMax);
    if (anoMin !== undefined) trigger.anoMin = Number(anoMin);
    if (anoMax !== undefined) trigger.anoMax = Number(anoMax);
    if (popularidadeMin !== undefined) trigger.popularidadeMin = Number(popularidadeMin);
    if (popularidadeMax !== undefined) trigger.popularidadeMax = Number(popularidadeMax);
    if (governabilidadeMin !== undefined) trigger.governabilidadeMin = Number(governabilidadeMin);

    if (tagsExigidasStr.trim()) {
      trigger.tagsExigidas = tagsExigidasStr.split(',').map(s => s.trim()).filter(Boolean);
    }
    if (tagsBloqueadasStr.trim()) {
      trigger.tagsBloqueadas = tagsBloqueadasStr.split(',').map(s => s.trim()).filter(Boolean);
    }
    if (eventosPreviosStr.trim()) {
      trigger.eventosPrevios = eventosPreviosStr.split(',').map(s => s.trim()).filter(Boolean);
    }

    const eventToSave: GameEvent = {
      id: id.trim(),
      cargo,
      nome: nome.trim(),
      titulo: nome.trim(),
      subtitulo: subtitulo.trim() || undefined,
      categoria,
      urgencia,
      origem: origem.trim() || undefined,
      descricao: descricao.trim(),
      gatilhos: trigger,
      vinculoPersonagens: vinculoAtivo ? {
        personagemAId,
        personagemBId,
        condicaoAfinidadeMin,
        condicaoAfinidadeMax,
        condicaoLealdadeMin
      } : undefined,
      opcoes
    };

    saveOrUpdateGameEvent(eventToSave);
    sound.playClick();
    onShowToast(`💾 Evento "${eventToSave.nome}" salvo no módulo permanente do jogo!`);
    onSaveSuccess(eventToSave);
    onClose();
  };

  const currentOption = opcoes[selectedOptionIndex] || opcoes[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0b0e17] border-2 border-amber-500/70 rounded-2xl shadow-[0_0_60px_rgba(245,158,11,0.25)] overflow-hidden flex flex-col my-auto max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-amber-950/90 via-slate-900 to-[#0b0e17] border-b border-amber-600/40 px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500 flex items-center justify-center text-amber-300 shadow-inner shrink-0">
              <Sparkles size={20} className="text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono tracking-widest font-black px-2 py-0.5 rounded bg-amber-600/30 text-amber-300 border border-amber-500/60">
                  {initialEvent ? 'EDITAR EVENTO' : 'NOVO EVENTO'}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  Módulo de Eventos Customizados
                </span>
              </div>
              <h2 className="text-lg font-bold font-serif text-slate-100 tracking-wide mt-0.5">
                {initialEvent ? `Editar: ${nome || id}` : 'Criar Novo Evento / Crise'}
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer border border-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2.5 bg-slate-900/80 border-b border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-thin shrink-0">
          <button
            onClick={() => { sound.playClick(); setActiveTab('dados'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'dados'
                ? 'bg-amber-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers size={13} />
            <span>1. Dados Principais</span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('gatilhos'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'gatilhos'
                ? 'bg-amber-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock size={13} />
            <span>2. Gatilhos & Ativação</span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('opcoes'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'opcoes'
                ? 'bg-amber-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders size={13} />
            <span>3. Opções de Escolha ({opcoes.length})</span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('personagens'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'personagens'
                ? 'bg-amber-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users size={13} />
            <span>4. Vínculo & Personagens</span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('cadeia'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'cadeia'
                ? 'bg-amber-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Link size={13} />
            <span>5. Eventos em Cadeia</span>
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          
          {/* TAB 1: DADOS PRINCIPAIS */}
          {activeTab === 'dados' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                
                {/* ID */}
                <div>
                  <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                    ID Único do Evento: *
                  </label>
                  <input
                    type="text"
                    value={id}
                    onChange={e => setId(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                    placeholder="ex: pres_reforma_tributaria"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-amber-300 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Cargo */}
                <div>
                  <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                    Cargo Alvo:
                  </label>
                  <select
                    value={cargo}
                    onChange={e => setCargo(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="PRESIDENTE">PRESIDENTE (União)</option>
                    <option value="GOVERNADOR">GOVERNADOR (Estado)</option>
                    <option value="PREFEITO">PREFEITO (Município)</option>
                    <option value="GERAL">GERAL (Todos os Cargos)</option>
                  </select>
                </div>

                {/* Categoria */}
                <div>
                  <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                    Categoria:
                  </label>
                  <select
                    value={categoria}
                    onChange={e => setCategoria(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="politica">POLÍTICA</option>
                    <option value="economia">ECONOMIA</option>
                    <option value="crise">CRISE / ESCÂNDALO</option>
                    <option value="social">SOCIAL</option>
                    <option value="seguranca">SEGURANÇA PÚBLICA</option>
                    <option value="saude">SAÚDE</option>
                    <option value="educacao">EDUCAÇÃO</option>
                    <option value="infraestrutura">INFRAESTRUTURA</option>
                    <option value="internacional">INTERNACIONAL</option>
                  </select>
                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Título */}
                <div>
                  <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                    Título do Evento / Despacho: *
                  </label>
                  <input
                    type="text"
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    placeholder="ex: Greve Geral dos Caminhoneiros"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-100 font-serif font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Subtítulo / Origem */}
                <div>
                  <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                    Origem / Órgão Responsável:
                  </label>
                  <input
                    type="text"
                    value={origem}
                    onChange={e => setOrigem(e.target.value)}
                    placeholder="ex: Ministério dos Transportes / ANTT"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Urgência */}
              <div>
                <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                  Nível de Urgência:
                </label>
                <div className="flex items-center gap-3">
                  {(['baixa', 'media', 'alta'] as const).map(u => (
                    <label key={u} className="flex items-center gap-1.5 text-xs font-mono text-slate-300 cursor-pointer">
                      <input
                        type="radio"
                        name="urgencia"
                        value={u}
                        checked={urgencia === u}
                        onChange={() => setUrgencia(u)}
                        className="accent-amber-500"
                      />
                      <span className="uppercase">{u}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Descrição Detalhada */}
              <div>
                <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                  Descrição Completa do Evento: *
                </label>
                <textarea
                  value={descricao}
                  onChange={e => setDescricao(e.target.value)}
                  rows={4}
                  placeholder="Relate o acontecimento político, os riscos envolvidos e a pressão que o governo está sofrendo..."
                  className="w-full px-3 py-2 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-amber-500 font-sans"
                />
              </div>

            </div>
          )}

          {/* TAB 2: GATILHOS & ATIVAÇÃO */}
          {activeTab === 'gatilhos' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                Configure sob quais circunstâncias este evento pode disparar automaticamente na virada de turno do jogo.
              </div>

              {/* Probabilidade */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-300 font-bold">Probabilidade Mensal de Sorteio:</span>
                  <span className="text-amber-400 font-black">{probabilidade}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={probabilidade}
                  onChange={e => setProbabilidade(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Faixas de Tempo & Popularidade */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">Mês Mínimo:</label>
                  <input
                    type="number"
                    min="1"
                    max="48"
                    value={mesMin ?? ''}
                    onChange={e => setMesMin(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="ex: 6"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">Mês Máximo:</label>
                  <input
                    type="number"
                    min="1"
                    max="48"
                    value={mesMax ?? ''}
                    onChange={e => setMesMax(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="ex: 24"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">Popularidade Mín (%):</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={popularidadeMin ?? ''}
                    onChange={e => setPopularidadeMin(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="ex: 40"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">Popularidade Máx (%):</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={popularidadeMax ?? ''}
                    onChange={e => setPopularidadeMax(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="ex: 60"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>

              {/* Tags e Pré-requisitos */}
              <div className="space-y-2.5">
                <div>
                  <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                    Flags / Tags Exigidas (separadas por vírgula):
                  </label>
                  <input
                    type="text"
                    value={tagsExigidasStr}
                    onChange={e => setTagsExigidasStr(e.target.value)}
                    placeholder="ex: reforma_tributaria_aprovada, crise_politica_ativa"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-300 font-bold block mb-1">
                    Eventos Prévios Concluídos Obrigatórios (IDs separados por vírgula):
                  </label>
                  <input
                    type="text"
                    value={eventosPreviosStr}
                    onChange={e => setEventosPreviosStr(e.target.value)}
                    placeholder="ex: pres_crise_cambial, pres_inquerito_mpf"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: OPÇÕES DE ESCOLHA & IMPACTOS */}
          {activeTab === 'opcoes' && (
            <div className="space-y-4 animate-fade-in">
              
              {/* Header com Lista de Opções */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin flex-1">
                  {opcoes.map((opt, idx) => (
                    <button
                      key={opt.id || idx}
                      onClick={() => { sound.playClick(); setSelectedOptionIndex(idx); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        selectedOptionIndex === idx
                          ? 'bg-amber-600 text-white shadow-md'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>Opção {String.fromCharCode(65 + idx)}</span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleAddOption}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-xs font-bold uppercase flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                  title="Adicionar nova opção de escolha"
                >
                  <Plus size={13} />
                  <span>Adicionar Opção</span>
                </button>
              </div>

              {/* Detalhes da Opção Selecionada */}
              {currentOption && (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3.5">
                  
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-mono text-amber-400 font-bold">
                      Editando Opção {String.fromCharCode(65 + selectedOptionIndex)} ({currentOption.id})
                    </span>

                    {opcoes.length > 1 && (
                      <button
                        onClick={() => handleRemoveOption(selectedOptionIndex)}
                        className="text-xs text-rose-400 hover:text-rose-300 font-mono flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Trash2 size={13} />
                        <span>Excluir Opção</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-mono text-slate-400 block mb-1">Título da Opção:</label>
                      <input
                        type="text"
                        value={currentOption.nome || ''}
                        onChange={e => handleUpdateCurrentOption('nome', e.target.value)}
                        placeholder="ex: Negociar com o Setor"
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-serif font-bold text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 block mb-1">Resumo do Efeito (Dica Visual):</label>
                      <input
                        type="text"
                        value={currentOption.efeitoDescricao || ''}
                        onChange={e => handleUpdateCurrentOption('efeitoDescricao', e.target.value)}
                        placeholder="ex: Custa R$ 2 bi mas acalma o Congresso"
                        className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-300 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 block mb-1">Texto Descritivo da Ação:</label>
                    <input
                      type="text"
                      value={currentOption.texto || ''}
                      onChange={e => handleUpdateCurrentOption('texto', e.target.value)}
                      placeholder="ex: Autorizar repasse de emergência e assinar acordo tripartite com governadores."
                      className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-200 font-sans"
                    />
                  </div>

                  {/* Efeitos Numéricos */}
                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                      Impactos e Efeitos Diretos no Jogo:
                    </span>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Popularidade (%):</label>
                        <input
                          type="number"
                          step="0.5"
                          value={currentOption.efeitos?.popularidade ?? ''}
                          onChange={e => handleUpdateOptionEffect('popularidade', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+2 ou -3"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-emerald-400"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Rejeição (%):</label>
                        <input
                          type="number"
                          step="0.5"
                          value={currentOption.efeitos?.rejeicao ?? ''}
                          onChange={e => handleUpdateOptionEffect('rejeicao', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+2 ou -3"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-rose-400"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Orçamento (R$ Bi):</label>
                        <input
                          type="number"
                          step="0.5"
                          value={currentOption.efeitos?.orcamento ?? ''}
                          onChange={e => handleUpdateOptionEffect('orcamento', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="-2.5 ou +1.0"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-amber-300"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Governabilidade:</label>
                        <input
                          type="number"
                          step="1"
                          value={currentOption.efeitos?.governabilidade ?? ''}
                          onChange={e => handleUpdateOptionEffect('governabilidade', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+5 ou -10"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-sky-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">PIB Growth (%):</label>
                        <input
                          type="number"
                          step="0.1"
                          value={currentOption.efeitos?.pib ?? ''}
                          onChange={e => handleUpdateOptionEffect('pib', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+0.3"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Inflação (%):</label>
                        <input
                          type="number"
                          step="0.1"
                          value={currentOption.efeitos?.inflacao ?? ''}
                          onChange={e => handleUpdateOptionEffect('inflacao', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+0.2"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Base Congresso (+dep):</label>
                        <input
                          type="number"
                          step="1"
                          value={currentOption.efeitos?.baseCongresso ?? ''}
                          onChange={e => handleUpdateOptionEffect('baseCongresso', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+15 ou -10"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Relação STF:</label>
                        <input
                          type="number"
                          step="1"
                          value={currentOption.efeitos?.relacaoSTF ?? ''}
                          onChange={e => handleUpdateOptionEffect('relacaoSTF', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+5 ou -5"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        />
                      </div>
                    </div>

                  </div>

                </div>
              )}

            </div>
          )}

          {/* TAB 4: VÍNCULO & PERSONAGENS */}
          {activeTab === 'personagens' && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
                <Users size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-300 font-bold block mb-0.5">
                    Sistema Interpessoal, Ações Fatais & Posse de Cargos
                  </strong>
                  Vincule eventos a personagens específicos ou aleatórios, crie rivalidades, atritos, assassinatos/prisões ou emposse novas figuras públicas nos ministérios e governos.
                </div>
              </div>

              {/* CARD 1: VÍNCULO DE GATILHO ENTRE PERSONAGENS */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <strong className="text-xs font-mono text-amber-400 font-bold block">
                      1. Vincular Gatilho do Evento a 2 Personagens?
                    </strong>
                    <span className="text-[10px] text-slate-400 font-sans">
                      Se ativado, o evento só dispara se os 2 personagens especificados atingirem a condição interpessoal exigida.
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    checked={vinculoAtivo}
                    onChange={e => setVinculoAtivo(e.target.checked)}
                    className="w-5 h-5 accent-amber-500 cursor-pointer"
                  />
                </div>

                {vinculoAtivo && (
                  <div className="space-y-3 pt-1 animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">
                          Personagem A (Agente / Origem):
                        </label>
                        <select
                          value={personagemAId}
                          onChange={e => setPersonagemAId(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        >
                          <optgroup label="Cargos do Governo">
                            <option value="presidente">Presidente da República</option>
                            <option value="vice_presidente">Vice-Presidente</option>
                            <option value="pgr">Procurador-Geral (PGR)</option>
                            <option value="stf_presidente">Presidente do STF</option>
                            <option value="stf_aleatorio">Ministro do STF (Aleatório)</option>
                            <option value="ministro_fazenda">Ministro da Fazenda</option>
                            <option value="ministro_justica">Ministro da Justiça</option>
                            <option value="ministro_aleatorio">Ministro de Estado (Aleatório)</option>
                            <option value="deputado_lider_gov">Líder do Governo na Câmara</option>
                            <option value="deputado_oposicao">Líder da Oposição</option>
                            <option value="deputado_aleatorio">Deputado Federal (Aleatório)</option>
                            <option value="senador_aleatorio">Senador da República (Aleatório)</option>
                            <option value="governador_sp">Governador de São Paulo</option>
                            <option value="governador_aleatorio">Governador Estadual (Aleatório)</option>
                            <option value="prefeito_aleatorio">Prefeito Municipal (Aleatório)</option>
                          </optgroup>
                          <optgroup label="Banco de Personagens Conhecidos (Preset)">
                            <option value="1001">Luiz Inácio Lula da Silva</option>
                            <option value="1002">Flávio Bolsonaro</option>
                            <option value="1003">Romeu Zema</option>
                            <option value="1004">Pablo Marçal</option>
                            <option value="1005">Ronaldo Caiado</option>
                            <option value="1006">Tarcísio de Freitas</option>
                            <option value="1007">Ciro Gomes</option>
                            <option value="1008">Fernando Haddad</option>
                            <option value="1009">Guilherme Boulos</option>
                            <option value="1010">Marina Silva</option>
                            <option value="1011">Geraldo Alckmin</option>
                            <option value="1012">Simone Tebet</option>
                            <option value="1013">Ratinho Júnior</option>
                            <option value="1014">Eduardo Leite</option>
                            <option value="1015">Flávio Dino</option>
                            <option value="1016">Sergio Moro</option>
                            <option value="1017">Tabata Amaral</option>
                            <option value="1018">Arthur Lira</option>
                            <option value="1019">Paulo Gonet</option>
                            <option value="1020">Luiz Fux</option>
                          </optgroup>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">
                          Personagem B (Alvo / Interação):
                        </label>
                        <select
                          value={personagemBId}
                          onChange={e => setPersonagemBId(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        >
                          <optgroup label="Cargos do Governo">
                            <option value="oposicao">Líder da Oposição</option>
                            <option value="presidente">Presidente da República</option>
                            <option value="pgr">Procurador-Geral (PGR)</option>
                            <option value="stf_aleatorio">Ministro do STF (Aleatório)</option>
                            <option value="ministro_fazenda">Ministro da Fazenda</option>
                            <option value="ministro_justica">Ministro da Justiça</option>
                            <option value="ministro_aleatorio">Ministro de Estado (Aleatório)</option>
                            <option value="deputado_lider_gov">Líder do Governo na Câmara</option>
                            <option value="deputado_aleatorio">Deputado Federal (Aleatório)</option>
                            <option value="senador_aleatorio">Senador da República (Aleatório)</option>
                            <option value="governador_aleatorio">Governador Estadual (Aleatório)</option>
                          </optgroup>
                          <optgroup label="Banco de Personagens Conhecidos (Preset)">
                            <option value="1001">Luiz Inácio Lula da Silva</option>
                            <option value="1002">Flávio Bolsonaro</option>
                            <option value="1003">Romeu Zema</option>
                            <option value="1004">Pablo Marçal</option>
                            <option value="1005">Ronaldo Caiado</option>
                            <option value="1006">Tarcísio de Freitas</option>
                            <option value="1007">Ciro Gomes</option>
                            <option value="1008">Fernando Haddad</option>
                            <option value="1009">Guilherme Boulos</option>
                            <option value="1010">Marina Silva</option>
                            <option value="1011">Geraldo Alckmin</option>
                            <option value="1012">Simone Tebet</option>
                            <option value="1013">Ratinho Júnior</option>
                            <option value="1014">Eduardo Leite</option>
                            <option value="1015">Flávio Dino</option>
                            <option value="1016">Sergio Moro</option>
                            <option value="1017">Tabata Amaral</option>
                            <option value="1018">Arthur Lira</option>
                            <option value="1019">Paulo Gonet</option>
                            <option value="1020">Luiz Fux</option>
                          </optgroup>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Afinidade Mínima entre A e B:</label>
                        <input
                          type="number"
                          min="-100"
                          max="100"
                          value={condicaoAfinidadeMin ?? ''}
                          onChange={e => setCondicaoAfinidadeMin(e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="ex: -50 (Inimizade)"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Afinidade Máxima entre A e B:</label>
                        <input
                          type="number"
                          min="-100"
                          max="100"
                          value={condicaoAfinidadeMax ?? ''}
                          onChange={e => setCondicaoAfinidadeMax(e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="ex: 20 (Relação Fria)"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Lealdade Mínima do Agente A:</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={condicaoLealdadeMin ?? ''}
                          onChange={e => setCondicaoLealdadeMin(e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="ex: 30"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SELETOR DE OPÇÃO PARA AÇÕES ABAIXO */}
              <div className="space-y-2 pt-1">
                <label className="text-[11px] font-mono text-slate-300 font-bold block">
                  Selecione a Opção de Escolha que Aplicará os Efeitos Interpessoais/Fatais:
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                  {opcoes.map((opt, idx) => (
                    <button
                      key={opt.id || idx}
                      onClick={() => { sound.playClick(); setSelectedOptionIndex(idx); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        selectedOptionIndex === idx
                          ? 'bg-amber-600 text-white shadow-md'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>Opção {String.fromCharCode(65 + idx)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {currentOption && (
                <div className="space-y-4">
                  {/* CARD 2: MUDANÇA DE RELAÇÃO INTERPESSOAL */}
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                    <strong className="text-xs font-mono text-sky-400 font-bold block border-b border-slate-800 pb-2">
                      2. Efeitos na Relação Interpessoal (Opção {String.fromCharCode(65 + selectedOptionIndex)})
                    </strong>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">
                          Alterar Afeto/Afinidade (A ↔ B):
                        </label>
                        <input
                          type="number"
                          step="5"
                          value={currentOption.efeitos?.efeitoRelacaoPersonagens?.alterarAfeto ?? ''}
                          onChange={e => handleUpdateOptionInterpersonalEffect('alterarAfeto', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+20 ou -30"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-sky-300"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">
                          Alterar Lealdade do Personagem A:
                        </label>
                        <input
                          type="number"
                          step="5"
                          value={currentOption.efeitos?.efeitoRelacaoPersonagens?.alterarLealdadeA ?? ''}
                          onChange={e => handleUpdateOptionInterpersonalEffect('alterarLealdadeA', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+15 ou -15"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-emerald-400"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">
                          Alterar Lealdade do Personagem B:
                        </label>
                        <input
                          type="number"
                          step="5"
                          value={currentOption.efeitos?.efeitoRelacaoPersonagens?.alterarLealdadeB ?? ''}
                          onChange={e => handleUpdateOptionInterpersonalEffect('alterarLealdadeB', e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="+15 ou -15"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-emerald-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* CARD 3: AÇÕES CRÍTICAS E FATAIS */}
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-rose-900/50 space-y-3">
                    <strong className="text-xs font-mono text-rose-400 font-bold block border-b border-slate-800 pb-2 flex items-center gap-1.5">
                      <span>💀 3. Ação Fatal ou Afastamento Crítico de Personagem</span>
                    </strong>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">
                          Tipo de Ação Fatal / Crítica:
                        </label>
                        <select
                          value={currentOption.efeitos?.efeitoAcaoFatalPersonagem?.tipoAcao || 'nenhuma'}
                          onChange={e => handleUpdateOptionFatalEffect('tipoAcao', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-rose-300 font-bold"
                        >
                          <option value="nenhuma">-- Nenhuma Ação Fatal --</option>
                          <option value="assassinato">🗡️ Assassinato / Atentado (Morte do Alvo)</option>
                          <option value="morte_misteriosa">💀 Morte em Circunstâncias Misteriosas</option>
                          <option value="prisao">🚔 Prisão Decretada / Encarceramento</option>
                          <option value="cassacao">🏛️ Cassação do Mandato Político</option>
                          <option value="demissao">📜 Exoneração / Demissão do Cargo</option>
                          <option value="renuncia">🚪 Renúncia Forçada</option>
                          <option value="afastamento">🛑 Afastamento Cautelar do Cargo</option>
                        </select>
                      </div>

                      {currentOption.efeitos?.efeitoAcaoFatalPersonagem?.tipoAcao && currentOption.efeitos?.efeitoAcaoFatalPersonagem?.tipoAcao !== 'nenhuma' && (
                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">
                            Motivo / Justificativa do Ocorrido:
                          </label>
                          <input
                            type="text"
                            value={currentOption.efeitos?.efeitoAcaoFatalPersonagem?.descricaoMotivo || ''}
                            onChange={e => handleUpdateOptionFatalEffect('descricaoMotivo', e.target.value)}
                            placeholder="ex: Emboscada em rodovia após denúncias da PGR"
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-200 font-mono"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CARD 4: POSSE / SURGIMENTO DE NOVO PERSONAGEM EM CARGO */}
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-purple-900/50 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <strong className="text-xs font-mono text-purple-300 font-bold flex items-center gap-1.5">
                        <span>🎖️ 4. Posse / Surgimento de Novo Personagem em Cargo</span>
                      </strong>

                      <button
                        onClick={() => {
                          if (currentOption.efeitos?.surgirPersonagemEmCargo) {
                            handleUpdateOptionSpawnEffect('', null);
                          } else {
                            handleUpdateOptionSpawnEffect('cargoAlvo', 'MINISTRO');
                          }
                        }}
                        className="text-xs font-mono text-purple-400 hover:text-purple-300 underline cursor-pointer"
                      >
                        {currentOption.efeitos?.surgirPersonagemEmCargo ? 'Remover Surgimento' : '+ Ativar Posse de Cargo'}
                      </button>
                    </div>

                    {currentOption.efeitos?.surgirPersonagemEmCargo && (
                      <div className="space-y-3 animate-fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Cargo Alvo a Ocupar:</label>
                            <select
                              value={currentOption.efeitos.surgirPersonagemEmCargo.cargoAlvo || 'MINISTRO'}
                              onChange={e => handleUpdateOptionSpawnEffect('cargoAlvo', e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                            >
                              <option value="MINISTRO">MINISTRO DE ESTADO</option>
                              <option value="PGR">PROCURADOR-GERAL (PGR)</option>
                              <option value="STF">MINISTRO DO STF</option>
                              <option value="GOVERNADOR">GOVERNADOR ESTADUAL</option>
                              <option value="DEPUTADO">DEPUTADO FEDERAL</option>
                              <option value="SENADOR">SENADOR DA REPÚBLICA</option>
                              <option value="PREFEITO">PREFEITO MUNICIPAL</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Pasta / UF / Localidade:</label>
                            <input
                              type="text"
                              value={currentOption.efeitos.surgirPersonagemEmCargo.pastaOuLocalidadeId || ''}
                              onChange={e => handleUpdateOptionSpawnEffect('pastaOuLocalidadeId', e.target.value)}
                              placeholder="ex: fazenda, justica, SP, rj"
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Nome da Nova Autoridade:</label>
                            <input
                              type="text"
                              value={currentOption.efeitos.surgirPersonagemEmCargo.nomeCustom || ''}
                              onChange={e => handleUpdateOptionSpawnEffect('nomeCustom', e.target.value)}
                              placeholder="ex: Ciro Gomes, Geraldo Alckmin"
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-100 font-serif font-bold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Sigla do Partido:</label>
                            <input
                              type="text"
                              value={currentOption.efeitos.surgirPersonagemEmCargo.partidoSigla || ''}
                              onChange={e => handleUpdateOptionSpawnEffect('partidoSigla', e.target.value.toUpperCase())}
                              placeholder="ex: MDB, PT, PL, PSD"
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Ideologia:</label>
                            <select
                              value={currentOption.efeitos.surgirPersonagemEmCargo.ideologia || 'centro'}
                              onChange={e => handleUpdateOptionSpawnEffect('ideologia', e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                            >
                              <option value="esquerda">Esquerda</option>
                              <option value="centro_esquerda">Centro-Esquerda</option>
                              <option value="centro">Centro</option>
                              <option value="centro_direita">Centro-Direita</option>
                              <option value="direita">Direita</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Preset de Foto Local:</label>
                            <select
                              value={currentOption.efeitos.surgirPersonagemEmCargo.fotoCustom || ''}
                              onChange={e => handleUpdateOptionSpawnEffect('fotoCustom', e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                            >
                              <option value="/photos/prefeito_generic.jpg">Foto Genérica Político</option>
                              <option value="/photos/arthur_lira.jpg">Arthur Lira</option>
                              <option value="/photos/tarcisio_freitas.jpg">Tarcísio de Freitas</option>
                              <option value="/photos/paulo_gonet.jpg">Paulo Gonet</option>
                              <option value="/photos/luiz_fux.jpg">Luiz Fux</option>
                              <option value="/photos/rodrigo_pacheco.jpg">Rodrigo Pacheco</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CARD 5: NOTORIEDADE POLÍTICA, TENTATIVA DE GOLPE & BUFFS/DEBUFFS */}
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-900/50 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <strong className="text-xs font-mono text-amber-300 font-bold flex items-center gap-1.5">
                        <span>🔥 5. Notoriedade Política, Golpe de Estado & Buffs/Debuffs</span>
                      </strong>

                      <button
                        onClick={() => {
                          if (currentOption.efeitos?.efeitoNotoriedadeGolpe) {
                            handleUpdateOptionNotorietyCoupEffect('', null);
                          } else {
                            handleUpdateOptionNotorietyCoupEffect('notoriedadeDelta', 25);
                          }
                        }}
                        className="text-xs font-mono text-amber-400 hover:text-amber-300 underline cursor-pointer"
                      >
                        {currentOption.efeitos?.efeitoNotoriedadeGolpe ? 'Remover Notoriedade/Golpe' : '+ Ativar Notoriedade/Golpe'}
                      </button>
                    </div>

                    {currentOption.efeitos?.efeitoNotoriedadeGolpe && (
                      <div className="space-y-3 animate-fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Personagem Alvo:</label>
                            <select
                              value={currentOption.efeitos.efeitoNotoriedadeGolpe.personagemId || 'oposicao'}
                              onChange={e => handleUpdateOptionNotorietyCoupEffect('personagemId', e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                            >
                              <option value="oposicao">Líder da Oposição</option>
                              <option value="presidente">Presidente da República</option>
                              <option value="pgr">Procurador-Geral (PGR)</option>
                              <option value="1001">Lula da Silva</option>
                              <option value="1002">Flávio Bolsonaro</option>
                              <option value="1003">Romeu Zema</option>
                              <option value="1004">Pablo Marçal</option>
                              <option value="1006">Tarcísio de Freitas</option>
                              <option value="1007">Ciro Gomes</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Delta de Notoriedade (+/-):</label>
                            <input
                              type="number"
                              value={currentOption.efeitos.efeitoNotoriedadeGolpe.notoriedadeDelta ?? 25}
                              onChange={e => handleUpdateOptionNotorietyCoupEffect('notoriedadeDelta', Number(e.target.value))}
                              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-amber-300 font-bold"
                            />
                          </div>

                          <div className="flex items-center pt-4">
                            <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-rose-300 font-bold">
                              <input
                                type="checkbox"
                                checked={!!currentOption.efeitos.efeitoNotoriedadeGolpe.tentativaGolpeState}
                                onChange={e => handleUpdateOptionNotorietyCoupEffect('tentativaGolpeState', e.target.checked)}
                                className="w-4 h-4 accent-rose-500 cursor-pointer"
                              />
                              <span>🚨 Marcar como Tentativa de Golpe</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">Descrição do Legado Criado:</label>
                          <input
                            type="text"
                            value={currentOption.efeitos.efeitoNotoriedadeGolpe.descricaoLegado || ''}
                            onChange={e => handleUpdateOptionNotorietyCoupEffect('descricaoLegado', e.target.value)}
                            placeholder="ex: Início do movimento patriótico das ruas ou intentona golpista"
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-slate-200 font-mono"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CARD 6: MUDAR PERSONAGEM JOGÁVEL (LEGADO) */}
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-sky-900/50 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <strong className="text-xs font-mono text-sky-300 font-bold flex items-center gap-1.5">
                        <span>🎮 6. Mudar Personagem Jogável (Transição / Legado)</span>
                      </strong>

                      <input
                        type="checkbox"
                        checked={!!currentOption.efeitos?.mudarPersonagemJogavel}
                        onChange={e => handleUpdateOptionSwitchPlayable(e.target.checked, currentOption.efeitos?.personagemJogavelAlvoId as string)}
                        className="w-4 h-4 accent-sky-500 cursor-pointer"
                      />
                    </div>

                    {currentOption.efeitos?.mudarPersonagemJogavel && (
                      <div className="space-y-2 animate-fade-in">
                        <p className="text-[11px] text-slate-400">
                          Ao escolher esta opção, o jogador assumirá o controle direto do personagem selecionado abaixo, permitindo jogar com ele no comando do país!
                        </p>
                        <select
                          value={currentOption.efeitos?.personagemJogavelAlvoId || 'oposicao'}
                          onChange={e => handleUpdateOptionSwitchPlayable(true, e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-sky-300 font-bold"
                        >
                          <option value="oposicao">Líder da Oposição</option>
                          <option value="1001">Luiz Inácio Lula da Silva</option>
                          <option value="1002">Flávio Bolsonaro</option>
                          <option value="1003">Romeu Zema</option>
                          <option value="1004">Pablo Marçal</option>
                          <option value="1005">Ronaldo Caiado</option>
                          <option value="1006">Tarcísio de Freitas</option>
                          <option value="1007">Ciro Gomes</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: EVENTOS EM CADEIA (EVENT CHAINS) */}
          {activeTab === 'cadeia' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-600/40 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
                <Link size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-300 font-bold block mb-0.5">
                    Sistema de Eventos Encadeados (Chain Events)
                  </strong>
                  Ao escolher esta opção, o jogador pode deflagrar um desdobramento futuro que acontecerá após X meses (ex: uma decisão sobre subsídios pode deflagrar uma crise inflacionária ou um novo acordo político 3 meses depois).
                </div>
              </div>

              {/* Seletor de Opção para Vincular Cadeia */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono text-slate-300 font-bold block">
                  Selecione a Opção de Escolha que Disparará a Cadeia:
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                  {opcoes.map((opt, idx) => (
                    <button
                      key={opt.id || idx}
                      onClick={() => { sound.playClick(); setSelectedOptionIndex(idx); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        selectedOptionIndex === idx
                          ? 'bg-amber-600 text-white shadow-md'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>Opção {String.fromCharCode(65 + idx)} {opt.disparaGatilhos ? '🔗 (Cadeia Ativa)' : ''}</span>
                    </button>
                  ))}
                </div>
              </div>

              {currentOption && (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
                  
                  {/* Toggle Ativar Cadeia */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <strong className="text-xs font-mono text-slate-200 block">
                        Disparar Próximo Evento em Cadeia nesta Escolha?
                      </strong>
                      <span className="text-[10px] text-slate-400 font-sans">
                        Se ativado, agenda um evento futuro ou adiciona flags no save.
                      </span>
                    </div>

                    <input
                      type="checkbox"
                      checked={!!currentOption.disparaGatilhos}
                      onChange={e => handleToggleChainTrigger(e.target.checked)}
                      className="w-5 h-5 accent-amber-500 cursor-pointer"
                    />
                  </div>

                  {/* Campos de Configuração da Cadeia */}
                  {currentOption.disparaGatilhos && (
                    <div className="space-y-3 pt-1 animate-fade-in">
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* ID do Próximo Evento */}
                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">
                            ID do Evento Futuro a Agendar:
                          </label>
                          <input
                            type="text"
                            value={currentOption.disparaGatilhos.eventoId || ''}
                            onChange={e => handleUpdateChainTrigger('eventoId', e.target.value)}
                            placeholder="ex: pres_desdobramento_greve_2"
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-amber-300 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        {/* Selecionar de Eventos Existentes */}
                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">
                            Ou Selecionar Evento Existente:
                          </label>
                          <select
                            onChange={e => {
                              if (e.target.value) handleUpdateChainTrigger('eventoId', e.target.value);
                            }}
                            defaultValue=""
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-300"
                          >
                            <option value="">-- Escolher evento do catálogo --</option>
                            {existingEvents.map(ev => (
                              <option key={ev.id} value={ev.id}>
                                [{ev.id}] {ev.nome || ev.titulo}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Delay em Meses */}
                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">
                            Tempo até o Evento (Meses de Espera):
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="24"
                            value={currentOption.disparaGatilhos.delayMeses ?? 2}
                            onChange={e => handleUpdateChainTrigger('delayMeses', Number(e.target.value))}
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                          />
                        </div>

                        {/* Chance */}
                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">
                            Probabilidade do Desdobramento Ocorrer (%):
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={currentOption.disparaGatilhos.chance ?? 100}
                            onChange={e => handleUpdateChainTrigger('chance', Number(e.target.value))}
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-200"
                          />
                        </div>
                      </div>

                      {/* Flags a Adicionar / Remover */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">
                            Adicionar Flags ao Estado (separadas por vírgula):
                          </label>
                          <input
                            type="text"
                            value={(currentOption.disparaGatilhos.adicionarFlags || []).join(', ')}
                            onChange={e => handleUpdateChainTrigger('adicionarFlags', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                            placeholder="ex: acordo_greve_assinado, tensao_empresarial"
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-300"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-slate-400 block mb-1">
                            Remover Flags do Estado (separadas por vírgula):
                          </label>
                          <input
                            type="text"
                            value={(currentOption.disparaGatilhos.removerFlags || []).join(', ')}
                            onChange={e => handleUpdateChainTrigger('removerFlags', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                            placeholder="ex: crise_ativa_paralisacao"
                            className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-slate-300"
                          />
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer Bar */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs uppercase font-bold transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-mono text-xs uppercase font-black flex items-center gap-1.5 shadow-lg shadow-amber-900/40 transition-all active:scale-95 cursor-pointer"
          >
            <Save size={14} />
            <span>Salvar no Módulo do Jogo</span>
          </button>
        </div>

      </div>
    </div>
  );
};
