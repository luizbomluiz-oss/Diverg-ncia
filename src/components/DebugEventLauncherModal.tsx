import React, { useState, useMemo, useRef } from 'react';
import { 
  GameState, 
  GameEvent, 
  PlayerCargo, 
  DelacaoPremiadaData,
  ConversaPGRData,
  RecusaPGRData,
  InterferenciaPGRData,
  InqueritoMPF,
  Minister
} from '../types';
import { 
  getAllEffectiveEvents, 
  getEffectiveEventsForCargo,
  deleteGameEvent,
  exportEventsModuleJSON,
  importEventsModuleJSON,
  resetAllEventsToDefaults
} from '../utils/customEventManager';
import { 
  convertGameEventToDecision,
  applyGameEventDecision
} from '../utils/eventEngine';
import { EventEditorModal } from './EventEditorModal';
import { sound } from '../utils/audio';
import { 
  X, 
  Search, 
  FlaskConical, 
  Play, 
  Send, 
  Zap, 
  Scale, 
  ShieldAlert, 
  Trash2, 
  RefreshCw, 
  CheckCircle,
  Building2,
  Landmark,
  MapPin,
  ChevronDown,
  ChevronUp,
  Flame,
  ShieldX,
  SlidersHorizontal,
  Plus,
  Edit,
  Download,
  Upload,
  AlertTriangle,
  Link,
  Save
} from 'lucide-react';

interface DebugEventLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onShowToast: (msg: string) => void;
}

type TabType = 'todos' | 'presidente' | 'governador' | 'prefeito' | 'crises_pgr';

export const DebugEventLauncherModal: React.FC<DebugEventLauncherModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState,
  onShowToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('todos');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  // Estado para Criar / Editar Evento
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<GameEvent | null>(null);

  // Estado para Dupla Confirmação de Exclusão
  const [eventToDelete, setEventToDelete] = useState<GameEvent | null>(null);

  // Gatilho de re-renderização ao alterar dados de eventos
  const [refreshKey, setRefreshKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Lista dinâmica de eventos efetivos (originais + customizados - deletados)
  const allEvents = useMemo(() => {
    return getAllEffectiveEvents();
  }, [refreshKey, isEditorOpen, eventToDelete]);

  const presidentEvents = useMemo(() => allEvents.filter(e => e.cargo === 'PRESIDENTE' || e.cargo === 'GERAL'), [allEvents]);
  const governorEvents = useMemo(() => allEvents.filter(e => e.cargo === 'GOVERNADOR' || e.cargo === 'GERAL'), [allEvents]);
  const mayorEvents = useMemo(() => allEvents.filter(e => e.cargo === 'PREFEITO' || e.cargo === 'GERAL'), [allEvents]);

  if (!isOpen) return null;

  // Filtragem dos eventos de catálogo
  const filteredEvents = useMemo(() => {
    let list: GameEvent[] = [];
    if (activeTab === 'presidente') list = presidentEvents;
    else if (activeTab === 'governador') list = governorEvents;
    else if (activeTab === 'prefeito') list = mayorEvents;
    else if (activeTab === 'todos') list = allEvents;
    else return [];

    return list.filter(ev => {
      // Categoria
      if (selectedCategory !== 'todas' && ev.categoria !== selectedCategory) {
        return false;
      }
      // Busca
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesId = ev.id.toLowerCase().includes(query);
        const matchesTitle = (ev.nome || ev.titulo || '').toLowerCase().includes(query);
        const matchesDesc = (ev.descricao || '').toLowerCase().includes(query);
        const matchesCargo = (ev.cargo || '').toLowerCase().includes(query);
        return matchesId || matchesTitle || matchesDesc || matchesCargo;
      }
      return true;
    });
  }, [activeTab, selectedCategory, searchTerm, allEvents, presidentEvents, governorEvents, mayorEvents]);

  // Lista única de categorias para o filtro
  const categories = useMemo(() => {
    const cats = new Set<string>();
    allEvents.forEach(ev => {
      if (ev.categoria) cats.add(ev.categoria);
    });
    return ['todas', ...Array.from(cats)];
  }, [allEvents]);

  // Injetar evento como Despacho Pendente no Gabinete
  const handleInjectIntoCabinet = (event: GameEvent) => {
    sound.playClick();
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      if (!next.decisoesPendentes) next.decisoesPendentes = [];
      if (!next.eventosConcluidos) next.eventosConcluidos = [];

      // Remove de concluídos para permitir teste sem bloqueio
      next.eventosConcluidos = next.eventosConcluidos.filter(c => c.eventoId !== event.id);

      // Remove se já estiver pendente para reposicionar no topo
      next.decisoesPendentes = next.decisoesPendentes.filter(d => d.id !== event.id);

      // Injeta no topo da fila
      const decision = convertGameEventToDecision(event);
      next.decisoesPendentes.unshift(decision);

      return next;
    });

    onShowToast(`📥 Evento "${event.nome || event.titulo || event.id}" injetado nos despachos pendentes!`);
  };

  // Executar imediatamente uma opção do evento
  const handleExecuteOptionDirectly = (event: GameEvent, optionId: string, optionTitle: string) => {
    sound.playClick();
    onUpdateState(prev => {
      const { state: updatedState } = applyGameEventDecision(prev, event.id, optionId);
      return updatedState;
    });

    onShowToast(`⚡ Opção executada: "${optionTitle}" do evento [${event.id}]`);
  };

  // Exclusão com confirmação definitiva
  const handleConfirmDelete = () => {
    if (!eventToDelete) return;
    sound.playClick();
    deleteGameEvent(eventToDelete.id);
    setEventToDelete(null);
    setRefreshKey(k => k + 1);
    onShowToast(`🗑️ Evento [${eventToDelete.id}] excluído com sucesso do módulo do jogo!`);
  };

  // Exportar Módulo JSON
  const handleExportJSON = () => {
    sound.playClick();
    const jsonStr = exportEventsModuleJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `modulo_eventos_brasim_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('📥 Módulo de eventos exportado para download JSON!');
  };

  // Importar Módulo JSON
  const handleImportJSONFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const result = importEventsModuleJSON(content);
        if (result.success) {
          setRefreshKey(k => k + 1);
          sound.playClick();
          onShowToast(`✅ ${result.message}`);
        } else {
          onShowToast(`❌ ${result.message}`);
        }
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // -------------------------------------------------------------
  // DISPARADORES DE CRISES ESPECIAIS & FLUXO PGR
  // -------------------------------------------------------------

  const handleTriggerDelacaoPremiada = () => {
    sound.playClick();
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;

      // Localiza um ministro ativo para ser alvo principal
      const ministroAlvo: Partial<Minister> = (next.ministros || []).find(m => !!m.nome) || {
        nome: 'Fernando Haddad',
        pasta: 'Ministério da Fazenda',
        partidoSigla: 'PT'
      };

      const delatadoNome = ministroAlvo.nome || 'Ministro de Estado';
      const ministerioNome = ministroAlvo.pasta || 'Ministério da Fazenda';
      const partidoSigla = ministroAlvo.partidoSigla || 'GOV';

      const delacaoData: DelacaoPremiadaData = {
        id: `delacao_debug_${Date.now()}`,
        inqueritoId: `inq_mpf_${Date.now()}`,
        inqueritoTitulo: `Operação Conluio: Desvios na Pasta de ${ministerioNome}`,
        delatorId: 'delator_dep_jefferson',
        delatorNome: 'Dep. Roberto Jefferson (Suplente)',
        delatorCargo: 'Deputado Federal',
        delatorPartido: 'PTB',
        delatadoPrincipalNome: delatadoNome,
        delatadoPrincipalCargo: `Ministro de Estado (${ministerioNome})`,
        delatadosNomes: [delatadoNome, 'Líder do Bloco Governista', 'Secretário Executivo'],
        ministerioNome: ministerioNome,
        partidoSigla: partidoSigla,
        fraseContexto: `O delator homologou depoimento à PGR revelando repasses milionários e esquemas de favorecimento no ${ministerioNome}.`,
        status: 'pendente'
      };

      next.eventoDelacaoPremiadaAtivo = delacaoData;
      next.eventoConversaPGRAtivo = null;
      next.eventoRecusaPGRAtivo = null;
      next.eventoInterferenciaPGRAtivo = null;

      // Injeta também a decisão no Gabinete
      if (!next.decisoesPendentes) next.decisoesPendentes = [];
      next.decisoesPendentes = next.decisoesPendentes.filter(d => d.id !== 'pres_delacao_premiada');
      next.decisoesPendentes.unshift({
        id: 'pres_delacao_premiada',
        titulo: 'Delação Premiada da PGR: Escândalo Ministerial',
        subtitulo: `Delator: ${delacaoData.delatorNome} | Alvo: ${delacaoData.delatadoPrincipalNome}`,
        categoria: 'crise',
        urgencia: 'alta',
        origem: 'Ministério Público Federal / PGR',
        descricao: `O delator homologou depoimento bombardeando o Palácio do Planalto e entregando planilhas de propina no ${delacaoData.ministerioNome}.`,
        opcoes: [
          {
            id: 'falar_com_pgr',
            nome: 'Falar com a PGR',
            texto: 'Pedir audiência reservada de emergência com o Procurador-Geral da República.',
            efeitoDescricao: 'Tenta negociar a condução da investigação nos bastidores.',
            efeitos: {}
          },
          {
            id: 'ignorar_delacao',
            nome: 'Ignorar a Delação',
            texto: 'Não intervir politicamente e deixar o processo seguir o rito da Justiça.',
            efeitoDescricao: 'Processo segue trâmite judicial padrão no MPF.',
            efeitos: {}
          }
        ]
      });

      return next;
    });

    onClose();
    onShowToast('🐀 Modal de Delação Premiada da PGR disparado com sucesso!');
  };

  const handleTriggerAudienciaPGR = () => {
    sound.playClick();
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const pgr = next.pgr;

      const conversaData: ConversaPGRData = {
        id: `conversa_pgr_debug_${Date.now()}`,
        inqueritoId: `inq_mpf_${Date.now()}`,
        inqueritoTitulo: 'Inquérito da Delação Premiada Ministerial',
        delatorNome: 'Dep. Delator de Propinas',
        delatadoPrincipalNome: 'Ministro Aliado Estratégico',
        ministerioNome: 'Ministério dos Transportes',
        partidoSigla: 'UNIÃO',
        pgrNome: pgr ? pgr.nome : 'Paulo Gonet',
        pgrFoto: pgr ? pgr.foto : '/photos/paulo_gonet.jpg',
        pgrPerfil: pgr ? pgr.perfil : 'institucionalista',
        alinhamentoGoverno: pgr?.alinhamentoGoverno ?? 50,
        autonomia: pgr?.autonomia ?? 60
      };

      next.eventoConversaPGRAtivo = conversaData;
      next.eventoDelacaoPremiadaAtivo = null;
      next.eventoRecusaPGRAtivo = null;
      next.eventoInterferenciaPGRAtivo = null;

      return next;
    });

    onClose();
    onShowToast('📞 Audiência Reservada com a PGR disparada!');
  };

  const handleTriggerRecusaPGR = () => {
    sound.playClick();
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const pgr = next.pgr;
      const pgrNome = pgr ? pgr.nome : 'Paulo Gonet';
      const pgrFoto = pgr ? pgr.foto : '/photos/paulo_gonet.jpg';

      if (next.pgr) {
        next.pgr.penalidadeOpiniaoRecusa = {
          valor: -10,
          mesesRestantes: 12,
          motivo: 'Recusa de audiência sobre delação premiada com o Planalto (Debug Test)'
        };
      }

      const recusaData: RecusaPGRData = {
        pgrNome: pgrNome,
        pgrFoto: pgrFoto,
        motivo: `O Procurador-Geral ${pgrNome} entende que o Ministério Público não deve submeter investigações da delação a acordos políticos no Palácio do Planalto.`,
        penalidadeOpiniao: -10,
        duracaoMeses: 12
      };

      next.eventoRecusaPGRAtivo = recusaData;
      next.eventoConversaPGRAtivo = null;
      next.eventoDelacaoPremiadaAtivo = null;
      next.eventoInterferenciaPGRAtivo = null;

      return next;
    });

    onClose();
    onShowToast('🚫 Modal de Recusa de Audiência pela PGR disparado (-10 de Opinião por 12 meses)!');
  };

  const handleTriggerInterferenciaEscandalo = () => {
    sound.playClick();
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const pgr = next.pgr;
      const pgrNome = pgr ? pgr.nome : 'Paulo Gonet';
      const pgrFoto = pgr ? pgr.foto : '/photos/paulo_gonet.jpg';

      if (next.popularidade) {
        next.popularidade.geral = Math.max(5, Number((next.popularidade.geral - 25).toFixed(1)));
        next.popularidade.rejeicao = Math.min(95, Number((next.popularidade.rejeicao + 20).toFixed(1)));
      }

      if (next.congresso) {
        next.congresso.climaCPI = Math.min(100, (next.congresso.climaCPI || 15) + 25);
      }

      const interferenciaData: InterferenciaPGRData = {
        pgrNome: pgrNome,
        pgrFoto: pgrFoto,
        opcaoTentada: 'Pedir para arquivar a denúncia',
        descricaoTentativa: 'O Presidente pressionou a PGR para engavetar as apurações da delação premiada.',
        perdaPopularidade: -25
      };

      next.eventoInterferenciaPGRAtivo = interferenciaData;
      next.eventoConversaPGRAtivo = null;
      next.eventoDelacaoPremiadaAtivo = null;
      next.eventoRecusaPGRAtivo = null;

      return next;
    });

    onClose();
    onShowToast('🚨 Escândalo de Interferência Presidencial disparado (-25% de popularidade aplicada)!');
  };

  const handleCreateInqueritoMPF = () => {
    sound.playClick();
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      if (!next.inqueritosMPF) next.inqueritosMPF = [];

      const ministro: Partial<Minister> = (next.ministros || []).find(m => !!m.nome) || {
        nome: 'Ministro da Saúde',
        pasta: 'Ministério da Saúde'
      };

      const novoInq: InqueritoMPF = {
        id: `inq_mpf_${Date.now()}`,
        titulo: `Inquérito sobre Fraude em Licitações no ${ministro.pasta || 'Ministério'}`,
        ministerioId: ministro.id || 'min_saude',
        ministerioNome: ministro.pasta || 'Ministério da Saúde',
        ministroId: ministro.id,
        ministroNome: ministro.nome || 'Ministro de Estado',
        partidoId: ministro.partidoId || 'part_gov',
        partidoSigla: ministro.partidoSigla || 'GOV',
        valorTotalDesviadoMi: 85,
        status: 'em_investigacao',
        mesInicio: next.mes || 1,
        duracaoTotalMeses: 12,
        mesesRestantes: 6,
        faseDescricao: 'Ouvindo testemunhas e cruzando relatórios de quebra de sigilo fiscal do COAF.',
        deputadosBeneficiadosIds: ['dep-1', 'dep-2'],
        nomesDeputadosBeneficiados: ['Dep. Líder Partidário A', 'Dep. Aliado B'],
        relatorioEvidencias: ['Quebra de sigilo bancário aprovada', 'Gravações telefônicas interceptadas com autorização judicial']
      };

      next.inqueritosMPF.unshift(novoInq);
      return next;
    });

    onShowToast('🔍 Novo Inquérito MPF criado e adicionado à lista de investigações ativas!');
  };

  // Limpezas de Debug
  const handleClearPendingDecisions = () => {
    sound.playClick();
    onUpdateState(prev => ({
      ...prev,
      decisoesPendentes: []
    }));
    onShowToast('🧹 Todas as decisões pendentes foram limpas!');
  };

  const handleClearCompletedEvents = () => {
    sound.playClick();
    onUpdateState(prev => ({
      ...prev,
      eventosConcluidos: [],
      eventosAtivosFlags: []
    }));
    onShowToast('🔄 Histórico de eventos concluídos e flags resetados!');
  };

  const handleResetToGameDefaults = () => {
    sound.playClick();
    resetAllEventsToDefaults();
    setRefreshKey(k => k + 1);
    onShowToast('🔄 Todos os eventos foram restaurados para a versão padrão de fábrica!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      
      {/* Hidden File Input for Import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportJSONFile}
        accept=".json"
        className="hidden"
      />

      <div className="relative w-full max-w-4xl bg-[#0b0e17] border-2 border-emerald-500/70 rounded-2xl shadow-[0_0_60px_rgba(16,185,129,0.25)] overflow-hidden flex flex-col my-auto max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-emerald-950/90 via-slate-900 to-[#0b0e17] border-b border-emerald-600/40 px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500 flex items-center justify-center text-emerald-300 shadow-inner shrink-0">
              <FlaskConical size={22} className="animate-pulse text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono tracking-widest font-black px-2 py-0.5 rounded bg-emerald-600/30 text-emerald-300 border border-emerald-500/60 flex items-center gap-1">
                  <Zap size={11} />
                  MODO DEBUG
                </span>
                <span className="text-[10px] font-mono text-slate-400 font-semibold">
                  Testador, Editor & Gerenciador de Eventos
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-serif text-slate-100 tracking-wide mt-0.5">
                Central de Eventos & Crises
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Botão Adicionar Evento */}
            <button
              onClick={() => {
                sound.playClick();
                setEditingEvent(null);
                setIsEditorOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-mono text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
              title="Criar e Adicionar Novo Evento ao Jogo"
            >
              <Plus size={14} />
              <span>Adicionar Evento</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer border border-slate-700"
              title="Fechar Modal (Esc)"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Toolbar & Filters */}
        <div className="p-4 bg-slate-900/60 border-b border-slate-800/80 space-y-3 shrink-0">
          
          {/* Main Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('todos');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'todos'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-750'
              }`}
            >
              <span>🌐 Todos ({allEvents.length})</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('presidente');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'presidente'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-750'
              }`}
            >
              <Building2 size={13} />
              <span>Presidente ({presidentEvents.length})</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('governador');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'governador'
                  ? 'bg-sky-600 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-750'
              }`}
            >
              <Landmark size={13} />
              <span>Governador ({governorEvents.length})</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('prefeito');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'prefeito'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-750'
              }`}
            >
              <MapPin size={13} />
              <span>Prefeito ({mayorEvents.length})</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('crises_pgr');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-black uppercase transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'crises_pgr'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40 ring-1 ring-rose-400 animate-pulse'
                  : 'bg-rose-950/40 border border-rose-800/60 text-rose-300 hover:bg-rose-900/40'
              }`}
            >
              <ShieldAlert size={14} className="text-rose-300" />
              <span>🚨 Crises & Delação PGR</span>
            </button>
          </div>

          {/* Search & Sub-filters (Only if not on crises tab) */}
          {activeTab !== 'crises_pgr' && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Buscar por título, ID ou descrição..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-black/50 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Category Filter & Module Actions */}
              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                <div className="flex items-center gap-1">
                  <SlidersHorizontal size={13} className="text-slate-400" />
                  <select
                    value={selectedCategory}
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat === 'todas' ? 'Todas Categorias' : cat.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Exportar JSON */}
                <button
                  onClick={handleExportJSON}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs font-mono flex items-center gap-1 cursor-pointer transition-colors"
                  title="Baixar módulo de eventos em formato JSON para os logs do jogo"
                >
                  <Download size={13} />
                  <span className="hidden sm:inline">Exportar JSON</span>
                </button>

                {/* Importar JSON */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs font-mono flex items-center gap-1 cursor-pointer transition-colors"
                  title="Importar eventos de um arquivo JSON"
                >
                  <Upload size={13} />
                  <span className="hidden sm:inline">Importar JSON</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Scrollable Content Area */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          
          {/* TAB 1: CRISES ESPECIAIS & DELAÇÃO DA PGR */}
          {activeTab === 'crises_pgr' ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-700/50 flex items-start gap-3">
                <ShieldAlert size={20} className="text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs text-slate-300">
                  <strong className="text-rose-200 font-bold block">
                    Painel de Gatilhos Rápidos da Delação Premiada & PGR
                  </strong>
                  <p className="leading-relaxed text-[11px]">
                    Dispare diretamente os modais de crise profunda, delação ministerial, audiência secreta no Planalto, recusa institucional da PGR ou o escândalo de tentativa de interferência.
                  </p>
                </div>
              </div>

              {/* Grid de Gatilhos de Crise */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                
                {/* 1. Delação Premiada (Modal Inicial) */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-600/50 hover:border-amber-400 transition-all flex flex-col justify-between gap-3 shadow-lg group">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                        Início de Crise
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Modal Interativo</span>
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm font-serif flex items-center gap-1.5">
                      <span>🐀 Delação Premiada (PGR)</span>
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Abre o modal de delação homologada com delator sorteado, ministro sob investigação, opções de falar com a PGR ou ignorar.
                    </p>
                  </div>
                  <button
                    onClick={handleTriggerDelacaoPremiada}
                    className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Play size={13} />
                    <span>Disparar Delação Premiada</span>
                  </button>
                </div>

                {/* 2. Audiência Reservada com a PGR */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-sky-600/50 hover:border-sky-400 transition-all flex flex-col justify-between gap-3 shadow-lg group">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                        Gabinete Presidencial
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">3 Opções</span>
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm font-serif flex items-center gap-1.5">
                      <span>📞 Conversa com a PGR</span>
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Abre a reunião a portas fechadas com a PGR: arquivar denúncia, focar só na oposição ou adicionar opositores.
                    </p>
                  </div>
                  <button
                    onClick={handleTriggerAudienciaPGR}
                    className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Scale size={13} />
                    <span>Abrir Audiência com a PGR</span>
                  </button>
                </div>

                {/* 3. Recusa de Audiência pela PGR */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-rose-600/50 hover:border-rose-400 transition-all flex flex-col justify-between gap-3 shadow-lg group">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                        MPF Desalinhado
                      </span>
                      <span className="text-[10px] font-mono text-rose-400 font-bold">-10 Opinião (12m)</span>
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm font-serif flex items-center gap-1.5">
                      <ShieldX size={16} className="text-rose-400" />
                      <span>Recusa da PGR ao Planalto</span>
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Simula o desdém institucional da PGR, aplicando a penalidade de -10 de opinião bilateral e abrindo o modal de recusa.
                    </p>
                  </div>
                  <button
                    onClick={handleTriggerRecusaPGR}
                    className="w-full py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Play size={13} />
                    <span>Disparar Recusa da PGR</span>
                  </button>
                </div>

                {/* 4. Escândalo de Interferência Presidencial */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-red-600/60 hover:border-red-400 transition-all flex flex-col justify-between gap-3 shadow-lg group">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-700 font-black">
                        Crise Catastrófica
                      </span>
                      <span className="text-[10px] font-mono text-red-400 font-bold">-25% Popularidade</span>
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm font-serif flex items-center gap-1.5">
                      <Flame size={16} className="text-red-400" />
                      <span>Interferência na Investigação</span>
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Vazamento da conversa da PGR à imprensa: despenca 25% de aprovação global, eleva clima de CPI e abre o modal de crise.
                    </p>
                  </div>
                  <button
                    onClick={handleTriggerInterferenciaEscandalo}
                    className="w-full py-2 rounded-lg bg-gradient-to-r from-red-700 to-rose-700 hover:from-red-600 hover:to-rose-600 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Flame size={13} />
                    <span>Disparar Escândalo de Interferência</span>
                  </button>
                </div>

                {/* 5. Inquérito MPF de Desvio de Recursos */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-purple-600/50 hover:border-purple-400 transition-all flex flex-col justify-between gap-3 shadow-lg group sm:col-span-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                        Inquérito MPF
                      </span>
                      <span className="text-[10px] font-mono text-purple-300">Investigação Ativa</span>
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm font-serif flex items-center gap-1.5">
                      <Scale size={16} className="text-purple-400" />
                      <span>Gerar Inquérito MPF Ministerial</span>
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Cria uma investigação oficial em andamento na PGR contra um ministério ativo para testes da aba PGR/STF e evolução dos inquéritos.
                    </p>
                  </div>
                  <button
                    onClick={handleCreateInqueritoMPF}
                    className="w-full py-2 rounded-lg bg-purple-700 hover:bg-purple-600 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Play size={13} />
                    <span>Criar Inquérito MPF Ativo</span>
                  </button>
                </div>

              </div>

            </div>
          ) : (
            /* TAB 2: CATÁLOGO DE EVENTOS (PRESIDENTE, GOVERNADOR, PREFEITO, TODOS) */
            <div className="space-y-3">
              
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
                <span>Exibindo {filteredEvents.length} eventos ativos</span>
                <span>Clique para expandir opções, editar ou testar</span>
              </div>

              {filteredEvents.length === 0 ? (
                <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-slate-800 text-slate-400 text-xs font-mono space-y-2">
                  <p>Nenhum evento encontrado para os filtros selecionados.</p>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setEditingEvent(null);
                      setIsEditorOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-slate-950 font-bold uppercase text-[11px] cursor-pointer"
                  >
                    + Criar Novo Evento Agora
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredEvents.map(event => {
                    const isExpanded = expandedEventId === event.id;
                    const isPending = (state.decisoesPendentes || []).some(d => d.id === event.id);
                    const isCompleted = (state.eventosConcluidos || []).some(c => c.eventoId === event.id);
                    const hasChain = (event.opcoes || []).some(o => !!o.disparaGatilhos);

                    return (
                      <div
                        key={event.id}
                        className={`rounded-xl border transition-all ${
                          isPending 
                            ? 'bg-amber-950/20 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.15)]' 
                            : isCompleted
                            ? 'bg-slate-900/60 border-slate-800 opacity-85'
                            : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {/* Event Header Card */}
                        <div className="p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/60 border border-slate-700 text-emerald-400 font-bold">
                                {event.id}
                              </span>

                              <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded uppercase font-bold ${
                                event.cargo === 'PRESIDENTE' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                                event.cargo === 'GOVERNADOR' ? 'bg-sky-950 text-sky-300 border border-sky-800' :
                                event.cargo === 'PREFEITO' ? 'bg-indigo-950 text-indigo-300 border border-indigo-800' :
                                'bg-slate-800 text-slate-300'
                              }`}>
                                {event.cargo || 'GERAL'}
                              </span>

                              {event.categoria && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 uppercase">
                                  {event.categoria}
                                </span>
                              )}

                              {event.urgencia && (
                                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded uppercase font-bold ${
                                  event.urgencia === 'critica' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                                  event.urgencia === 'alta' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                                  'bg-slate-800 text-slate-400'
                                }`}>
                                  {event.urgencia}
                                </span>
                              )}

                              {hasChain && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 flex items-center gap-1 font-bold">
                                  <Link size={10} />
                                  Cadeia de Eventos
                                </span>
                              )}

                              {isPending && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black uppercase">
                                  Na Mesa de Despachos
                                </span>
                              )}

                              {isCompleted && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-0.5">
                                  <CheckCircle size={10} />
                                  Concluído no Save
                                </span>
                              )}
                            </div>

                            <h4 className="font-bold text-slate-100 text-xs sm:text-sm font-serif">
                              {event.nome || event.titulo || event.id}
                            </h4>

                            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                              {event.descricao}
                            </p>
                          </div>

                          {/* Action Buttons on Right */}
                          <div className="flex items-center gap-1.5 shrink-0 pt-1 sm:pt-0 flex-wrap">
                            
                            {/* Testar / Injetar */}
                            <button
                              onClick={() => handleInjectIntoCabinet(event)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-mono font-bold text-[11px] uppercase flex items-center gap-1 cursor-pointer shadow-md active:scale-95 transition-all"
                              title="Testar Evento: Injetar como despacho pendente no Gabinete"
                            >
                              <Send size={12} />
                              <span>Testar / Injetar</span>
                            </button>

                            {/* Editar */}
                            <button
                              onClick={() => {
                                sound.playClick();
                                setEditingEvent(event);
                                setIsEditorOpen(true);
                              }}
                              className="p-1.5 rounded-lg bg-amber-600/80 hover:bg-amber-600 text-white transition-colors cursor-pointer border border-amber-500/50"
                              title="Editar este evento e seus encadeamentos"
                            >
                              <Edit size={14} />
                            </button>

                            {/* Excluir (Abre confirmação dupla) */}
                            <button
                              onClick={() => {
                                sound.playClick();
                                setEventToDelete(event);
                              }}
                              className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 hover:text-rose-100 transition-colors cursor-pointer border border-rose-800/80"
                              title="Excluir este evento (com dupla verificação)"
                            >
                              <Trash2 size={14} />
                            </button>

                            {/* Expandir */}
                            <button
                              onClick={() => {
                                sound.playClick();
                                setExpandedEventId(isExpanded ? null : event.id);
                              }}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer border border-slate-700"
                              title={isExpanded ? "Ocultar opções" : "Ver opções e executar direto"}
                            >
                              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </button>
                          </div>

                        </div>

                        {/* Expanded Option List */}
                        {isExpanded && (
                          <div className="p-3.5 bg-black/40 border-t border-slate-800/80 space-y-2.5 animate-fade-in">
                            <div className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                              Opções de Escolha / Execução Direta:
                            </div>

                            <div className="space-y-2">
                              {event.opcoes.map((opt, idx) => (
                                <div
                                  key={opt.id || idx}
                                  className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                >
                                  <div className="space-y-0.5 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="w-5 h-5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono font-bold flex items-center justify-center text-slate-300">
                                        {String.fromCharCode(65 + idx)}
                                      </span>
                                      <strong className="text-slate-200 text-xs font-serif">
                                        {opt.nome || opt.texto}
                                      </strong>
                                      {opt.disparaGatilhos && (
                                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                                          🔗 Dispara [{opt.disparaGatilhos.eventoId || 'Cadeia'}] ({opt.disparaGatilhos.delayMeses || 2}m)
                                        </span>
                                      )}
                                    </div>
                                    {opt.texto && opt.texto !== opt.nome && (
                                      <p className="text-[10px] text-slate-400 pl-7">
                                        {opt.texto}
                                      </p>
                                    )}
                                    {opt.efeitos && (
                                      <div className="text-[9px] font-mono text-emerald-400/90 pl-7 flex flex-wrap gap-x-2">
                                        {opt.efeitos.popularidade && <span>Pop: {opt.efeitos.popularidade > 0 ? `+${opt.efeitos.popularidade}` : opt.efeitos.popularidade}%</span>}
                                        {opt.efeitos.rejeicao && <span>Rej: {opt.efeitos.rejeicao > 0 ? `+${opt.efeitos.rejeicao}` : opt.efeitos.rejeicao}%</span>}
                                        {opt.efeitos.orcamento && <span>Orç: {opt.efeitos.orcamento > 0 ? `+R$ ${opt.efeitos.orcamento} bi` : `R$ ${opt.efeitos.orcamento} bi`}</span>}
                                        {opt.efeitos.inflacao && <span>Inf: {opt.efeitos.inflacao > 0 ? `+${opt.efeitos.inflacao}` : opt.efeitos.inflacao}%</span>}
                                        {opt.efeitos.pib && <span>PIB: {opt.efeitos.pib > 0 ? `+${opt.efeitos.pib}` : opt.efeitos.pib}%</span>}
                                      </div>
                                    )}
                                  </div>

                                  <button
                                    onClick={() => handleExecuteOptionDirectly(event, opt.id, opt.nome || opt.texto || opt.id)}
                                    className="px-2.5 py-1 rounded bg-amber-600/80 hover:bg-amber-600 text-white font-mono text-[10px] font-bold uppercase shrink-0 flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                                    title="Executar escolha diretamente no estado"
                                  >
                                    <Zap size={11} />
                                    <span>Executar Opção</span>
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer Bar: Quick Global Actions */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleClearPendingDecisions}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-rose-400 hover:text-rose-300 border border-slate-800 text-[10px] font-mono uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Limpa a lista de decisões pendentes no gabinete"
            >
              <Trash2 size={12} />
              <span>Limpar Despachos</span>
            </button>

            <button
              onClick={handleClearCompletedEvents}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 hover:text-amber-300 border border-slate-800 text-[10px] font-mono uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Reseta os eventos concluídos e flags ativas permitindo disparar tudo novamente"
            >
              <RefreshCw size={12} />
              <span>Resetar Concluídos</span>
            </button>

            <button
              onClick={handleResetToGameDefaults}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-[10px] font-mono uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Restaura os eventos para os arquivos padrões do jogo"
            >
              <span>Restaurar Padrões</span>
            </button>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs uppercase font-bold cursor-pointer transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>

      {/* MODAL DE DUPLA CONFIRMAÇÃO DE EXCLUSÃO */}
      {eventToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md bg-[#0b0e17] border-2 border-rose-600 rounded-2xl p-5 shadow-[0_0_50px_rgba(225,29,72,0.4)] space-y-4">
            
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-600 flex items-center justify-center text-rose-300 shrink-0">
                <AlertTriangle size={22} className="animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-black px-1.5 py-0.2 rounded bg-rose-950 text-rose-300 border border-rose-800">
                  DUPLA CONFIRMAÇÃO
                </span>
                <h3 className="text-base font-bold font-serif text-slate-100 mt-0.5">
                  Confirmar Exclusão de Evento?
                </h3>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-800/40 text-xs text-slate-300 space-y-2">
              <p>
                Você está prestes a excluir permanentemente o evento:
              </p>
              <div className="p-2 rounded bg-black/50 border border-rose-900/60 font-mono text-xs text-rose-300">
                <strong>ID:</strong> {eventToDelete.id}<br />
                <strong>Título:</strong> {eventToDelete.nome || eventToDelete.titulo}
              </div>
              <p className="text-[11px] text-slate-400">
                Esta ação removerá o evento do catálogo e das futuras viradas de mês do jogo.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setEventToDelete(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs uppercase font-bold cursor-pointer"
              >
                Cancelar
              </button>

              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs uppercase font-black flex items-center gap-1.5 cursor-pointer shadow-lg shadow-rose-900/50"
              >
                <Trash2 size={14} />
                <span>Confirmar Exclusão Definitiva</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL DE CRIAÇÃO / EDIÇÃO DE EVENTO */}
      {isEditorOpen && (
        <EventEditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          initialEvent={editingEvent}
          onSaveSuccess={(saved) => {
            setRefreshKey(k => k + 1);
          }}
          onShowToast={onShowToast}
        />
      )}

    </div>
  );
};
