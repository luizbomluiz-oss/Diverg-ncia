import React, { useState, useMemo } from 'react';
import { GameState, PoliticalParty, SpecialGroup, BargainAgreement, LawProject, Deputado, Suplente } from '../types';
import { BANCO_SUPLENTES_DATABASE } from '../data/bancoSuplentes';
import { SuplentesDatabaseModal } from './SuplentesDatabaseModal';
import { PlenarioHemiciclo, getDeputyPhotoUrl } from './PlenarioHemiciclo';
import { sound } from '../utils/audio';
import { calculateLawVoteEstimate } from '../utils/legislative';
import { distribuirFundoParaDeputado } from '../utils/desvioCorrupcaoLogic';
import { allocateIndividualAmendment } from '../utils/simulationEngine';
import { COMISSOES_PERMANENTES, getComissaoBySigla } from '../data/commissions';
import { AgendaCongressoBanner } from './AgendaCongressoBanner';
import { MesaDiretoraModal } from './MesaDiretoraModal';
import { Avatar } from './Avatar';
import { DebugBadge } from './DebugBadge';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { PartyDossierModal } from './PartyDossierModal';
import { calculatePartyFinances } from '../utils/partyWealthLogic';
import { TITLE_IDS } from '../types/office';
import { getCharacterActiveTraits } from '../utils/traitEvaluator';
import { resolveNumericCharacterId } from '../utils/politicianGenerator';
import { 
  Landmark, 
  Users, 
  Coins, 
  Sparkles, 
  Vote, 
  Scale, 
  Briefcase, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  SlidersHorizontal,
  Flame,
  Search,
  Handshake,
  TrendingUp,
  Building2,
  FileText,
  Clock,
  PenTool,
  Scissors,
  XCircle,
  BarChart3,
  HelpCircle,
  Layers,
  ArrowRight,
  Shield,
  BookOpen,
  Filter,
  Eye,
  Archive,
  Wallet,
  Lock,
  Gavel,
  History,
  X
} from 'lucide-react';

interface CongressoTabProps {
  state: GameState;
  onLiberarEmendas: (valorBi: number) => void;
  onNegociarComPartido: (partyId: string, valorBi: number) => void;
  onPautarLei?: (lawId: string) => void;
  onOpenVotingModal: (lawId: string) => void;
  onOpenBargainModal: (partyId: string, lawId?: string) => void;
  onOpenSancaoModal: (lawId: string) => void;
  onOpenVetoModal?: (lawId: string) => void;
  onSetOrientacaoGoverno?: (lawId: string, orientacao: 'favoravel' | 'liberada' | 'contraria') => void;
  onUpdateState?: (newState: GameState) => void;
}

const SECTOR_LABELS: Record<SpecialGroup, { label: string; icon: string }> = {
  operarios: { label: 'Operários & Chão de Fábrica', icon: '👷' },
  advogados: { label: 'Advogados & Juristas (OAB)', icon: '⚖️' },
  professores: { label: 'Professores & Educadores', icon: '📚' },
  empresarios: { label: 'Empresários & Indústria', icon: '🏭' },
  mercado: { label: 'Mercado Financeiro (Faria Lima)', icon: '📈' },
  agro: { label: 'Agronegócio & Ruralistas', icon: '🚜' },
  servidores: { label: 'Servidores Públicos', icon: '🏛️' },
  militares_seguranca: { label: 'Militares & Segurança', icon: '🎖️' },
  evangelicos: { label: 'Lideranças Evangélicas', icon: '⛪' },
  sindicatos: { label: 'Sindicatos & Centrais', icon: '📢' }
};

export const CongressoTab: React.FC<CongressoTabProps> = ({
  state,
  onLiberarEmendas,
  onNegociarComPartido,
  onPautarLei,
  onOpenVotingModal,
  onOpenBargainModal,
  onOpenSancaoModal,
  onOpenVetoModal,
  onSetOrientacaoGoverno,
  onUpdateState
}) => {
  const [emendaInput, setEmendaInput] = useState<number>(5);
  const [viewMode, setViewMode] = useState<'bloco' | 'partido'>('partido');
  const [selectedFilter, setSelectedFilter] = useState<'todos' | 'base' | 'centrao' | 'oposicao'>('todos');
  const [activePartyId, setActivePartyId] = useState<string | null>(null);
  const [partyEmendaMap, setPartyEmendaMap] = useState<Record<string, number>>({});
  const [comissaoFilter, setComissaoFilter] = useState<string>('todas');
  const [selectedComissaoSigla, setSelectedComissaoSigla] = useState<string | null>(null);
  const [isMesaModalOpen, setIsMesaModalOpen] = useState<boolean>(false);
  const [isDeputadosGalleryOpen, setIsDeputadosGalleryOpen] = useState<boolean>(false);
  const [isSuplentesModalOpen, setIsSuplentesModalOpen] = useState<boolean>(false);
  const [galleryTab, setGalleryTab] = useState<'ativos' | 'suplentes' | 'cassados'>('ativos');
  const [depSearchTerm, setDepSearchTerm] = useState<string>('');
  const [depPartyFilter, setDepPartyFilter] = useState<string>('todos');
  const [depStateFilter, setDepStateFilter] = useState<string>('todos');
  const [depTraitFilter, setDepTraitFilter] = useState<string>('todos');
  const [depStatusFilter, setDepStatusFilter] = useState<'todos' | 'suplentes' | 'acusados' | 'comprados' | 'investigados'>('todos');
  const [depSortBy, setDepSortBy] = useState<'competencia' | 'cadeiras' | 'nome' | 'idade'>('competencia');
  const [showCongressHelp, setShowCongressHelp] = useState(false);

  // Suplentes Database search states
  const [suplenteSearchTerm, setSuplenteSearchTerm] = useState<string>('');
  const [suplentePartyFilter, setSuplentePartyFilter] = useState<string>('todos');
  const [suplenteStateFilter, setSuplenteStateFilter] = useState<string>('todos');
  const [suplenteStatusFilter, setSuplenteStatusFilter] = useState<'todos' | 'disponivel' | 'empossado' | 'ex_titulares'>('todos');
  const [suplenteOrdemFilter, setSuplenteOrdemFilter] = useState<string>('todos');
  const [suplenteSortBy, setSuplenteSortBy] = useState<'ordem' | 'competencia' | 'votos' | 'experiencia' | 'nome'>('ordem');
  const [selectedSuplenteDetail, setSelectedSuplenteDetail] = useState<Suplente | null>(null);
  const [selectedDossierPolitician, setSelectedDossierPolitician] = useState<any | null>(null);
  const [selectedPartyForDossier, setSelectedPartyForDossier] = useState<PoliticalParty | null>(null);

  const parties = state.partidos || [];
  const agreements = state.acordosBarganha || [];
  const laws = state.leis || [];

  // Categorization of laws
  const pautaDoMes = laws.find(l => l.status === 'pronta_votacao');
  const materiasAguardandoPauta = laws.filter(l => l.status === 'aguardando_pauta');
  const materiasEmComissao = laws.filter(l => l.status === 'em_comissao');
  const autografosSancao = laws.filter(l => l.status === 'aguardando_sancao');
  const vetosEmApreciacao = laws.filter(l => l.status === 'apreciacao_veto');
  const historicoLeis = laws.filter(l => l.status === 'aprovada' || l.status === 'vetada' || l.status === 'rejeitada' || l.status === 'arquivada');

  // Hemicycle dot calculation (513 dots)
  const dots: Array<{ color: string; tooltip: string; partySigla: string }> = [];
  if (viewMode === 'bloco') {
    for (let i = 0; i < 513; i++) {
      let color = 'bg-rose-500';
      let tooltip = 'Oposição';
      if (i < state.congresso.deputadosBase) {
        color = 'bg-emerald-500';
        tooltip = 'Base Aliada';
      } else if (i < state.congresso.deputadosBase + state.congresso.deputadosCentrao) {
        color = 'bg-amber-400';
        tooltip = 'Centrão';
      }
      dots.push({ color, tooltip, partySigla: tooltip });
    }
  } else {
    parties.forEach(p => {
      for (let i = 0; i < p.deputados; i++) {
        dots.push({
          color: p.cor,
          tooltip: `${p.sigla} (${p.posicaoAtual.toUpperCase()})`,
          partySigla: p.sigla
        });
      }
    });
    while (dots.length < 513) {
      dots.push({ color: '#64748b', tooltip: 'Outros', partySigla: 'Outros' });
    }
  }

  const filteredParties = parties.filter(p => {
    if (selectedFilter === 'todos') return true;
    return p.posicaoAtual === selectedFilter;
  });

  const activeParty = parties.find(p => p.id === activePartyId) || parties[0];

  // Políticos cassados e suplentes ativos
  const suplentesAtivosCount = (state.deputados || []).filter(d => d.isSuplenteEmExercicio).length;
  
  const cassadosTotais = useMemo(() => {
    const list = [...(state.politicosCassados || [])];
    
    // Se a lista estiver vazia mas tiver inquéritos condenados ou suplentes com nome de titular, preenche retroativamente
    const inqueritosCondenados = [
      ...(state.inqueritosMPF || []),
      ...(state.historicoInqueritosMPF || [])
    ].filter(i => i.status === 'julgado_condenado');

    inqueritosCondenados.forEach(inq => {
      // Ministro cassado
      if (!list.some(c => c.nome === inq.ministroNome)) {
        list.push({
          id: `rec_min_${inq.id}`,
          nome: inq.ministroNome || 'Ex-Ministro',
          cargo: 'Ministro de Estado',
          partidoSigla: inq.partidoSigla || 'GOV',
          foto: '👔',
          mesCassacao: inq.mesInicio || state.mes,
          anoCassacao: state.ano,
          motivo: `Condenado pelo Plenário do STF por esquema de desvio de verbas e corrupção na pasta ${inq.ministerioNome}.`,
          suplenteOuSubstitutoNome: 'Pasta Vaga (Aguardando Nomeação)',
          valorDesvioMi: inq.valorTotalDesviadoMi
        });
      }

      // Deputados associados
      if (inq.nomesDeputadosBeneficiados && inq.nomesDeputadosBeneficiados.length > 0) {
        inq.nomesDeputadosBeneficiados.forEach((nomeDep, idx) => {
          if (!list.some(c => c.nome === nomeDep)) {
            list.push({
              id: `rec_dep_${inq.id}_${idx}`,
              nome: nomeDep,
              cargo: 'Deputado Federal',
              partidoSigla: inq.partidoSigla,
              foto: '🏛️',
              mesCassacao: inq.mesInicio || state.mes,
              anoCassacao: state.ano,
              motivo: `Cassado pelo STF por recebimento de propinas e caixa paralelo do ${inq.ministerioNome}.`,
              suplenteOuSubstitutoNome: 'Suplente Diplomado do Partido',
              valorDesvioMi: inq.valorTotalDesviadoMi
            });
          }
        });
      }
    });

    // Também verifica suplentes na câmara que possuem substituiuDeputadoNome
    (state.deputados || []).filter(d => d.isSuplenteEmExercicio && d.substituiuDeputadoNome).forEach(sup => {
      const isLicenciado = (state.deputadosLicenciados || []).some(l => l.nome === sup.substituiuDeputadoNome) ||
        (state.ministros || []).some(m => m.nome === sup.substituiuDeputadoNome);
      if (!isLicenciado && !list.some(c => c.nome === sup.substituiuDeputadoNome)) {
        list.push({
          id: `rec_sup_${sup.id}`,
          nome: sup.substituiuDeputadoNome!,
          cargo: 'Deputado Federal',
          partidoSigla: sup.partidoId.toUpperCase(),
          foto: '🏛️',
          mesCassacao: state.mes,
          anoCassacao: state.ano,
          motivo: `Cassado pelo Plenário do STF por envolvimento em inquérito de corrupção.`,
          suplenteOuSubstitutoNome: `${sup.nome}`,
          valorDesvioMi: 15
        });
      }
    });

    return list;
  }, [state.politicosCassados, state.inqueritosMPF, state.historicoInqueritosMPF, state.deputados, state.mes, state.ano]);

  // Banco oficial de suplentes do TSE / Câmara
  const bancoSuplentesList = useMemo(() => {
    if (state.bancoSuplentes && state.bancoSuplentes.length > 0) return state.bancoSuplentes;
    return BANCO_SUPLENTES_DATABASE;
  }, [state.bancoSuplentes]);

  // Suplentes filtrados e ordenados para busca
  const filteredSuplentesList = useMemo(() => {
    return bancoSuplentesList
      .filter(s => {
        const matchesSearch = 
          s.nome.toLowerCase().includes(suplenteSearchTerm.toLowerCase()) ||
          s.estado.toLowerCase().includes(suplenteSearchTerm.toLowerCase()) ||
          (s.biografia && s.biografia.toLowerCase().includes(suplenteSearchTerm.toLowerCase())) ||
          (s.historicoPosse && s.historicoPosse.deputadoCassadoNome.toLowerCase().includes(suplenteSearchTerm.toLowerCase()));

        const matchesParty = suplentePartyFilter === 'todos' || s.partidoId === suplentePartyFilter;
        const matchesEstado = suplenteStateFilter === 'todos' || s.estado === suplenteStateFilter;
        const isExTitular = s.id.startsWith('sup_exdep') || (s.biografia && s.biografia.includes('Ex-deputado'));
        const matchesStatus = 
          suplenteStatusFilter === 'todos' || 
          (suplenteStatusFilter === 'ex_titulares' ? isExTitular : s.status === suplenteStatusFilter);
        const matchesOrdem = suplenteOrdemFilter === 'todos' || 
          (suplenteOrdemFilter === '1' && s.ordem === 1) ||
          (suplenteOrdemFilter === '2' && s.ordem === 2) ||
          (suplenteOrdemFilter === '3plus' && s.ordem >= 3);

        return matchesSearch && matchesParty && matchesEstado && matchesStatus && matchesOrdem;
      })
      .sort((a, b) => {
        if (suplenteSortBy === 'ordem') {
          if (a.partidoId !== b.partidoId) return a.partidoId.localeCompare(b.partidoId);
          return a.ordem - b.ordem;
        }
        if (suplenteSortBy === 'competencia') return b.competencia - a.competencia;
        if (suplenteSortBy === 'votos') return (b.votosEleicao || 0) - (a.votosEleicao || 0);
        if (suplenteSortBy === 'experiencia') return b.experiencia - a.experiencia;
        return a.nome.localeCompare(b.nome);
      });
  }, [bancoSuplentesList, suplenteSearchTerm, suplentePartyFilter, suplenteStateFilter, suplenteStatusFilter, suplenteOrdemFilter, suplenteSortBy]);

  // Lista única de estados dos suplentes
  const suplentesEstados = useMemo(() => {
    return Array.from(new Set(bancoSuplentesList.map(s => s.estado).filter(Boolean))).sort();
  }, [bancoSuplentesList]);

  // Commissions filter
  const activeComissoesList = (state.comissoesPermanentes && state.comissoesPermanentes.length > 0)
    ? state.comissoesPermanentes
    : COMISSOES_PERMANENTES;

  const filteredComissoes = activeComissoesList.filter(c => {
    if (comissaoFilter === 'todas') return true;
    if (comissaoFilter === 'juridico_financas') return c.sigla === 'CCJC' || c.sigla === 'CFT' || c.sigla === 'CFFC';
    if (comissaoFilter === 'economia') return c.sigla === 'CDE' || c.sigla === 'CICS' || c.sigla === 'CME' || c.sigla === 'CAPADR' || c.sigla === 'CVT' || c.sigla === 'CTUR';
    if (comissaoFilter === 'social') return c.sigla === 'CE' || c.sigla === 'CSAUDE' || c.sigla === 'CTRAB' || c.sigla === 'CPREV' || c.sigla === 'CMULHER' || c.sigla === 'CDHM' || c.sigla === 'CPD' || c.sigla === 'CIDOSO' || c.sigla === 'CCULT';
    if (comissaoFilter === 'seguranca_defesa') return c.sigla === 'CSPCCO' || c.sigla === 'CREDN';
    if (comissaoFilter === 'ambiental') return c.sigla === 'CMADS' || c.sigla === 'CINDIG';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Landmark className="text-indigo-400" size={24} />
            <h1 className="text-xl font-bold font-cinzel text-slate-100 flex items-center gap-2">
              <span>Congresso Nacional &bull; Composição Partidária e Processo Legislativo</span>
              <button
                onClick={() => {
                  sound.playClick();
                  setShowCongressHelp(!showCongressHelp);
                }}
                className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded-full hover:bg-slate-800 cursor-pointer"
                title="Ajuda do Congresso"
              >
                <HelpCircle size={15} />
              </button>
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Gestão das 513 cadeiras da Câmara, 30 Comissões Permanentes (Art. 58 da CRFB/88) e Deliberação em Plenário (1 pauta por mês).
          </p>
          {showCongressHelp && (
            <div className="mt-2.5 p-3 rounded-lg bg-slate-950/90 border border-slate-800 text-xs text-slate-300 leading-relaxed max-w-2xl animate-in fade-in duration-150">
              <span className="font-bold text-amber-400 block mb-1">Mecânica do Congresso Nacional:</span>
              O parlamento federal decide a aprovação das matérias legislativas com base no alinhamento das bancadas partidárias e estaduais. Use as negociações de emendas, emendas de comissão e cargos na Esplanada para obter os 257 votos necessários (ou 308 para PECs).
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Governabilidade</span>
            <strong className={`font-mono text-base ${
              state.congresso.governabilidade >= 60 ? 'text-emerald-400' :
              state.congresso.governabilidade >= 45 ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {state.congresso.governabilidade}%
            </strong>
          </div>

          <div className="bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Base na Câmara</span>
            <strong className="font-mono text-base text-emerald-400">
              {state.congresso.deputadosBase} <span className="text-xs text-slate-500 font-normal">/ 513</span>
            </strong>
          </div>

          <div className="bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Risco de CPI</span>
            <strong className={`font-mono text-base ${
              state.congresso.climaCPI >= 60 ? 'text-rose-400' : 'text-slate-300'
            }`}>
              {state.congresso.climaCPI}%
            </strong>
          </div>
        </div>
      </div>

      {/* Notice of Monthly Agenda of Congress */}
      <AgendaCongressoBanner 
        state={state} 
        onOpenVotingModal={(law) => onOpenVotingModal(law.id)} 
      />

      {/* Bargaining Room & Mesa Diretora Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bargaining Room Feature Card */}
        <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 rounded-xl p-4 sm:p-5 border border-indigo-500/40 shadow-lg flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Handshake className="text-amber-400" size={20} />
              <h3 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
                Sala de Articulação Política
              </h3>
              {agreements.length > 0 && (
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/40 font-mono font-bold">
                  {agreements.length} Pacto(s) Ativo(s)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Negocie apoio legislativo com líderes de bancada oferecendo ministérios, cargos, liberação de emendas e concessões na lei.
            </p>
          </div>

          <button
            onClick={() => {
              const targetParty = parties.find(p => p.posicaoAtual !== 'base') || parties[0];
              onOpenBargainModal(targetParty.id, pautaDoMes?.id);
            }}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 self-start"
          >
            <Handshake size={16} />
            <span>Gabinete de Negociação de Bancada</span>
          </button>
        </div>

        {/* Mesa Diretora Feature Card */}
        <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-slate-900 rounded-xl p-4 sm:p-5 border border-amber-600/40 shadow-lg flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="text-amber-400" size={20} />
              <h3 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
                Presidência da Mesa (Engavetamento)
              </h3>
              {state.leis.some(l => l.status === 'engavetada') && (
                <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded-full border border-rose-500/40 font-mono font-bold flex items-center gap-1">
                  <Lock size={10} />
                  {state.leis.filter(l => l.status === 'engavetada').length} Engavetada(s)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Negocie diretamente com o Presidente da Câmara para engavetar propostas indesejadas ou priorizar pautas do Governo.
            </p>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsMesaModalOpen(true);
            }}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 self-start"
          >
            <Building2 size={16} />
            <span>Negociar com Presidente da Casa</span>
          </button>
        </div>
      </div>

      {/* HEMICICLE & PARTIES SECTION */}
      <div className="space-y-6">
        {/* Full Interactive Semi-Oval Plenário Hemicycle */}
        <PlenarioHemiciclo 
          state={state} 
          onOpenDossier={(dep) => {
            sound.playClick();
            const idStr = String(dep.id || '');
            const isSenador = idStr.startsWith('sen_') || dep.cargo?.includes('Senad') || dep.characterId === 1015;
            const isPresCamara = dep.characterId === 1016 || dep.nome === 'Arthur Lira' || dep.cargo?.includes('Presidente da Câmara');
            const isPresSenado = dep.characterId === 1015 || dep.nome === 'Rodrigo Pacheco' || dep.cargo?.includes('Presidente do Senado');

            const cargo = isPresCamara
              ? 'Presidente da Câmara dos Deputados'
              : isPresSenado
              ? 'Presidente do Senado Federal'
              : isSenador
              ? 'Senador da República'
              : 'Deputado Federal';

            const titleId = isPresCamara
              ? TITLE_IDS.TITLE_CHAMBER_PRESIDENT
              : isPresSenado
              ? TITLE_IDS.TITLE_SENATE_PRESIDENT
              : isSenador
              ? TITLE_IDS.TITLE_SENATOR
              : TITLE_IDS.TITLE_DEPUTY;

            setSelectedDossierPolitician({
              ...dep,
              id: dep.id,
              characterId: resolveNumericCharacterId(dep, dep.nome),
              nome: dep.nome,
              partido: dep.partido || dep.partidoId?.toUpperCase(),
              estado: dep.estado || dep.uf,
              cargo,
              foto: getDeputyPhotoUrl(dep),
              traits: dep.traits,
              idade: dep.idade,
              competencia: dep.competencia,
              lealdade: dep.fidelidadeGoverno ?? dep.lealdade,
              titleId
            });
          }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Quick Emendas Release */}
          <div className="lg:col-span-12 bg-slate-900 rounded-xl p-5 border border-slate-800">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Coins size={14} className="text-amber-400" />
                  Liberação de Emendas Parlamentares
                </span>
                <span className="text-slate-400">
                  Orçamento Livre: <strong className="text-emerald-400 font-mono">R$ {state.economia.orcamentoLivre} Bi</strong>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max={Math.max(1, Math.min(30, state.economia.orcamentoLivre))}
                  value={emendaInput}
                  onChange={(e) => setEmendaInput(Number(e.target.value))}
                  className="flex-1 accent-amber-500 cursor-pointer"
                />
                <span className="font-mono text-amber-400 font-bold text-xs w-16 text-right">
                  R$ {emendaInput} Bi
                </span>
                <button
                  onClick={() => {
                    sound.playCoin();
                    onLiberarEmendas(emendaInput);
                  }}
                  disabled={state.economia.orcamentoLivre < emendaInput}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-bold text-xs cursor-pointer shadow transition-all"
                >
                  Empenhar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Parties List and Details */}
        <div className="lg:col-span-5 bg-[#070a12] rounded-md p-5 border border-slate-800/80 flex flex-col justify-between shadow-xl">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-slate-100 text-sm font-cinzel">Bancadas Partidárias</h3>
                <button
                  onClick={() => {
                    setGalleryTab('ativos');
                    setDepPartyFilter('todos');
                    setIsDeputadosGalleryOpen(true);
                  }}
                  className="px-2 py-0.5 rounded bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-700 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                >
                  <Users size={11} />
                  <span>Galeria (513)</span>
                </button>
                <button
                  onClick={() => {
                    setGalleryTab('suplentes');
                    setIsDeputadosGalleryOpen(true);
                  }}
                  className="px-2 py-0.5 rounded bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-700 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                  title="Abrir Banco de Dados Oficial de Suplentes Diplomados (TSE/Câmara)"
                >
                  <Vote size={11} />
                  <span>Suplentes ({bancoSuplentesList.length})</span>
                </button>
                {((state.politicosCassados && state.politicosCassados.length > 0) || (state.deputados || []).some(d => d.isSuplenteEmExercicio)) && (
                  <button
                    onClick={() => {
                      setGalleryTab('cassados');
                      setIsDeputadosGalleryOpen(true);
                    }}
                    className="px-2 py-0.5 rounded bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-700 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer animate-pulse"
                    title="Ver políticos cassados pelo STF e suplentes"
                  >
                    <Gavel size={11} />
                    <span>Cassados ({state.politicosCassados?.length || (state.deputados || []).filter(d => d.isSuplenteEmExercicio).length})</span>
                  </button>
                )}
              </div>
              <div className="flex gap-1 text-[11px]">
                {(['todos', 'base', 'centrao', 'oposicao'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setSelectedFilter(f)}
                    className={`px-2 py-0.5 rounded cursor-pointer uppercase font-semibold ${
                      selectedFilter === f ? 'bg-slate-800 text-amber-400' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Parties Scroll Area */}
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {filteredParties.map(p => {
                const isActive = p.id === activeParty.id;
                const hasPact = agreements.some(a => a.partidoId === p.id);
                const partyMins = (state.ministros || []).filter(m => 
                  m.nome !== 'A Definir' && (m.partidoId === p.id || m.partidoSigla?.toLowerCase() === p.sigla.toLowerCase())
                );
                const hasFachada = partyMins.length > 0 && partyMins.reduce((s, m) => s + (m.orcamentoMinisterioMi || 0), 0) < 3000;

                return (
                  <div
                    key={p.id}
                    onClick={() => setActivePartyId(p.id)}
                    className={`p-3 rounded-none border transition-all cursor-pointer flex items-center justify-between font-mono tabular-nums ${
                      isActive 
                        ? 'bg-[#121829] border-[#d4af37] text-amber-400 shadow-[inset_0_1px_3px_rgba(255,255,255,0.05)]' 
                        : 'bg-[#070a12]/80 border-slate-800/60 text-slate-400 hover:border-[#d4af37]/30 hover:bg-[#0c101d]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-1.5 h-7 shrink-0" 
                        style={{ backgroundColor: p.cor }} 
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-slate-100 text-xs font-sans font-bold">{p.sigla}</strong>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-sm font-sans font-bold uppercase border ${
                            p.posicaoAtual === 'base' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60' :
                            p.posicaoAtual === 'centrao' ? 'bg-amber-950/40 text-amber-400 border-amber-800/60' :
                            'bg-rose-950/40 text-rose-400 border-rose-800/60'
                          }`}>
                            {p.posicaoAtual}
                          </span>
                          {hasPact && (
                            <span className="text-[9px] bg-indigo-950/40 text-indigo-300 px-1 py-0.2 rounded-sm border border-indigo-800/60 font-sans font-bold uppercase">
                              Pacto
                            </span>
                          )}
                          {hasFachada && (
                            <span className="text-[9px] bg-rose-950/40 text-rose-300 px-1.5 py-0.2 rounded-sm border border-rose-800/60 font-sans font-bold animate-pulse uppercase">
                              Fachada
                            </span>
                          )}
                        </div>
                        {(() => {
                          const pFin = calculatePartyFinances(p, state);
                          return (
                            <div className="flex items-center gap-2 mt-0.5 font-mono text-[10px] text-slate-400">
                              <span>DEP: {p.deputados}</span>
                              <span>&bull;</span>
                              <span>CAIXA: <strong className="text-emerald-400 font-bold">R$ {pFin.caixaTotal.toFixed(1)}M</strong></span>
                              <span>&bull;</span>
                              <span>FUNDÃO: <strong className="text-indigo-300 font-mono">R$ {pFin.fundoEleitoral.toFixed(0)}M</strong></span>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          setSelectedPartyForDossier(p);
                        }}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[10px] font-bold flex items-center gap-1 transition-colors"
                        title="Ver Dossiê Completo do Partido"
                      >
                        <FileText size={11} className="text-blue-400" />
                        <span className="hidden sm:inline">Dossiê</span>
                      </button>

                      <div className="text-right">
                        <span className="text-[9px] text-slate-500 block font-mono uppercase">Lealdade</span>
                        <strong className={`font-mono text-xs ${
                          p.lealdade >= 70 ? 'text-emerald-400' :
                          p.lealdade >= 40 ? 'text-amber-400' : 'text-rose-400'
                        }`}>
                          {p.lealdade}%
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Party Profile Details */}
          {activeParty && (() => {
            const activeFin = calculatePartyFinances(activeParty, state);
            return (
              <div className="mt-4 pt-3 border-t border-slate-800 bg-slate-950 p-3.5 rounded-xl space-y-3 text-xs border border-slate-800/80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={activeParty.liderBancada} identifier={activeParty.liderBancada} partyId={activeParty.id} fallbackIcon="🏛️" className="w-9 h-9 rounded-lg shrink-0 border border-slate-700" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-200 block text-xs">
                          Líder: {activeParty.liderBancada}
                        </span>
                        <span className="text-[10px] font-mono px-1 rounded bg-slate-800 text-slate-400">
                          Nº {activeParty.numeroEleitoral || '--'}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Pres. Nacional: <strong className="text-slate-300">{activeParty.presidentePartido || activeParty.liderBancada}</strong> (Caixa: R$ {(activeParty.liderPatrimonio || 25.0).toFixed(1)} Mi)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        sound.playClick();
                        setSelectedPartyForDossier(activeParty);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] cursor-pointer flex items-center gap-1.5 shadow-md shadow-blue-900/30 transition-colors shrink-0"
                    >
                      <FileText size={13} className="text-blue-200" />
                      <span>📂 Abrir Dossiê do {activeParty.sigla}</span>
                    </button>

                    <button
                      onClick={() => onOpenBargainModal(activeParty.id, pautaDoMes?.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-[11px] cursor-pointer flex items-center gap-1 shadow-md shadow-amber-900/30 transition-colors shrink-0"
                    >
                      <Handshake size={13} />
                      <span>Negociar</span>
                    </button>
                  </div>
                </div>

                {/* Caixa do Partido & Estrutura Financeira */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Caixa Geral do Partido:</span>
                    <strong className="text-emerald-400 font-mono text-sm">
                      R$ {activeFin.caixaTotal.toFixed(1)} Mi
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Fundo Partidário (Anual):</span>
                    <strong className="text-blue-300 font-mono text-sm">
                      R$ {activeFin.fundoPartidarioAnual.toFixed(1)} Mi
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Fundo Eleitoral (Fundão):</span>
                    <strong className="text-indigo-300 font-mono text-sm">
                      R$ {activeFin.fundoEleitoral.toFixed(1)} Mi
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Caixa 2 / Paralelo:</span>
                    <strong className="text-rose-400 font-mono text-sm">
                      R$ {activeFin.caixaParalelo.toFixed(1)} Mi
                    </strong>
                  </div>
                </div>

                <p className="text-[11px] text-slate-300 leading-relaxed bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                  {activeParty.descricao}
                </p>

              {/* Party Deputies Showcase */}
              <div className="pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                    <Users size={12} className="text-amber-400" />
                    Deputados em Destaque ({((state.deputados || []).filter(d => d.partidoId === activeParty.id)).length}):
                  </span>
                  <button
                    onClick={() => {
                      setDepPartyFilter(activeParty.id);
                      setIsDeputadosGalleryOpen(true);
                    }}
                    className="text-[10px] text-amber-400 hover:text-amber-300 font-bold underline"
                  >
                    Ver Bancada Completa &rarr;
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {(state.deputados || [])
                    .filter(d => d.partidoId === activeParty.id)
                    .slice(0, 9)
                    .map(dep => (
                      <div
                        key={dep.id}
                        onClick={() => {
                          setDepPartyFilter(activeParty.id);
                          setDepSearchTerm(dep.nome);
                          setIsDeputadosGalleryOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-850 p-1.5 rounded-lg border border-slate-800 hover:border-amber-500/40 flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <Avatar src={dep.foto} name={dep.nome} identifier={dep.id} partyId={dep.partidoId || dep.partido} dna={dep.dna} fallbackIcon="🏛️" className="w-8 h-8 rounded-lg shrink-0" />
                        <div className="min-w-0 flex-1">
                          <strong className="text-[11px] text-slate-200 block truncate flex items-center gap-1">
                            <span>{dep.nome}</span>
                            {state.debugMode && (
                              <>
                                <DebugBadge id={dep.characterId || dep.id} />
                                <span className="text-[9px] font-mono font-bold px-1 rounded bg-purple-950 text-purple-300 border border-purple-800">
                                  #400
                                </span>
                              </>
                            )}
                            {dep.lealdadeComprada && (
                              <span className="text-emerald-400 font-bold" title="Voto Fiel Comprado">🤝</span>
                            )}
                          </strong>
                          <span className="text-[9px] text-slate-400 font-mono block">
                            Deputado &bull; {dep.estado || 'BR'} &bull; Comp: {dep.competencia}%
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
            );
          })()}
        </div>
      </div>

      {/* SEÇÃO 1: Autógrafos de Lei Aguardando Sanção ou Veto do Presidente */}
      {autografosSancao.length > 0 && (
        <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/70 rounded-xl p-5 border-2 border-amber-500/60 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-amber-500/30 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center text-xl shrink-0">
                <PenTool size={20} />
              </div>
              <div>
                <h3 className="font-bold text-amber-200 text-base font-cinzel flex items-center gap-2">
                  <span>Mesa de Despacho Presidencial &bull; Autógrafos de Lei para Sanção ou Veto</span>
                  <span className="bg-amber-500/30 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
                    Art. 66 da CF/88
                  </span>
                </h3>
                <p className="text-xs text-amber-300/80">
                  Projetos aprovados pelo Congresso Nacional aguardando sua assinatura de sanção ou mensagem de veto.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {autografosSancao.map((lei) => (
              <div 
                key={lei.id}
                className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/50 shadow-md flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold">
                      {lei.tipo} Aprovado
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400 font-bold">
                      {lei.votosRegistradosSim || lei.votosNecessariosCamara} Votos Favoráveis na Câmara
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-100 text-sm mt-1.5">{lei.titulo}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{lei.descricao}</p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Impacto: <strong className={lei.impactoFiscal >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {lei.impactoFiscal >= 0 ? `+ R$ ${lei.impactoFiscal} Bi` : `- R$ ${Math.abs(lei.impactoFiscal)} Bi`}
                    </strong>
                  </span>

                  <button
                    onClick={() => {
                      sound.playClick();
                      onOpenSancaoModal(lei.id);
                    }}
                    className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                  >
                    <PenTool size={14} />
                    <span>Analisar e Decidir (Sancionar / Vetar)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEÇÃO 1.5: Apreciação de Vetos Presidenciais pelo Congresso Nacional (Art. 66, §4º da CF/88) */}
      {vetosEmApreciacao.length > 0 && (
        <div className="bg-gradient-to-r from-rose-950/70 via-slate-900 to-rose-950/70 rounded-xl p-5 border-2 border-rose-500/60 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-rose-500/30 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 flex items-center justify-center text-xl shrink-0">
                <XCircle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-rose-200 text-base font-cinzel flex items-center gap-2">
                  <span>Sessão Conjunta &bull; Apreciação de Vetos Presidenciais</span>
                  <span className="bg-rose-500/30 text-rose-300 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
                    Art. 66, §4º da CF/88
                  </span>
                </h3>
                <p className="text-xs text-rose-300/80">
                  Projetos vetados pelo Presidente aguardando deliberação do Congresso. É necessária Maioria Absoluta (257 votos) para derrubar o veto.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {vetosEmApreciacao.map((lei) => (
              <div 
                key={lei.id}
                className="p-4 rounded-xl bg-slate-950/90 border border-rose-500/50 shadow-md flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold">
                      Veto Total em Pauta
                    </span>
                    <span className="text-[11px] font-mono text-amber-400 font-bold">
                      Quórum p/ Derrubar: 257 Votos
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-100 text-sm mt-1.5">{lei.titulo}</h4>
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 mt-2 text-xs">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                      Motivo do Veto Presidencial:
                    </span>
                    <p className="text-rose-300 italic text-[11px] mt-0.5">
                      "{lei.motivoVeto || 'Contrariedade ao interesse público e risco ao equilíbrio fiscal.'}"
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Origem: <strong className="text-slate-200 capitalize">{lei.origem || 'Congresso'}</strong>
                  </span>

                  <button
                    onClick={() => {
                      sound.playClick();
                      if (onOpenVetoModal) {
                        onOpenVetoModal(lei.id);
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                  >
                    <XCircle size={14} />
                    <span>Abrir Sessão de Apreciação de Veto</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEÇÃO 2: ORDEM DO DIA DO PLENÁRIO - REGRA: APENAS UMA PROPOSTA POR MÊS */}
      <div className="bg-slate-900 rounded-xl p-5 border border-indigo-500/40 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber-400" size={22} />
            <div>
              <h3 className="font-bold text-slate-100 text-base font-cinzel flex items-center gap-2">
                <span>Ordem do Dia do Plenário &bull; Pauta Única de Deliberação do Mês</span>
                <span className="bg-indigo-500/30 text-indigo-300 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
                  1 Proposta por Mês
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Conforme o Regimento Interno, apenas uma matéria é pautada para deliberação do Plenário neste mês.
              </p>
            </div>
          </div>
        </div>

        {!pautaDoMes ? (
          <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 text-center space-y-2">
            <CheckCircle2 size={24} className="text-slate-500 mx-auto" />
            <p className="text-xs text-slate-300 font-semibold">
              Nenhuma matéria em pauta no Plenário para este mês.
            </p>
            <p className="text-[11px] text-slate-400">
              {materiasAguardandoPauta.length > 0 
                ? 'Selecione uma proposta na fila abaixo para definir a pauta deste mês.' 
                : 'Projetos estão em tramitação nas Comissões Permanentes e subirão para a pauta assim que concluírem todas as comissões.'}
            </p>
          </div>
        ) : (
          (() => {
            const estimate = calculateLawVoteEstimate(pautaDoMes, state);
            const hasPact = agreements.some(a => a.tipoPauta === 'governabilidade_geral' || a.leiId === pautaDoMes.id);
            const isPassing = estimate.totalSim >= estimate.quorumNecessario;
            const margin = estimate.totalSim - estimate.quorumNecessario;

            return (
              <div className="p-5 rounded-xl bg-slate-950 border-2 border-indigo-500/60 shadow-lg space-y-4">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded font-bold ${
                        pautaDoMes.tipo === 'PEC' 
                          ? 'bg-purple-950 text-purple-300 border border-purple-800' 
                          : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                      }`}>
                        {pautaDoMes.tipo} &bull; Em Deliberação
                      </span>
                      {hasPact && (
                        <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 font-bold flex items-center gap-1">
                          <Handshake size={11} /> Pacto de Bancada Ativo
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        Autor: <strong className="text-slate-200">{pautaDoMes.autor}</strong>
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-100 mt-2">{pautaDoMes.titulo}</h2>
                    <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">{pautaDoMes.descricao}</p>
                  </div>

                  <div className="text-right bg-slate-900 p-3 rounded-lg border border-slate-800 shrink-0">
                    <span className="text-[10px] text-slate-400 block uppercase">Quórum Constitucional</span>
                    <strong className="text-amber-400 font-mono text-base">
                      {estimate.quorumNecessario} votos <span className="text-xs text-slate-500">/ 513</span>
                    </strong>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {pautaDoMes.tipo === 'PEC' ? 'Maioria Qualificada (3/5)' : 'Maioria Absoluta'}
                    </span>
                  </div>
                </div>

                {/* Painel de Projeção e Estimativa de Votos */}
                <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                    <span className="text-slate-200 font-bold flex items-center gap-1.5">
                      <BarChart3 size={15} className="text-indigo-400" />
                      Projeção Prévia dos 513 Votos:
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded font-mono ${
                      margin >= 15 ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' :
                      margin >= 0 ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                      'bg-rose-950 text-rose-300 border border-rose-700'
                    }`}>
                      {margin >= 15 ? `🟢 Aprovação Segura (+${margin} votos acima do quórum)` :
                       margin >= 0 ? `🟡 Votação Apertada (+${margin} votos)` :
                       `🔴 Risco Crítico de Rejeição (${margin} votos)`}
                    </span>
                  </div>

                  {/* Multi-Color Voting Bar */}
                  <div className="w-full bg-slate-800 h-3.5 rounded-full overflow-hidden flex">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-500" 
                      style={{ width: `${(estimate.totalSim / 513) * 100}%` }} 
                      title={`Sim: ${estimate.totalSim}`}
                    />
                    <div 
                      className="bg-rose-500 h-full transition-all duration-500" 
                      style={{ width: `${(estimate.totalNao / 513) * 100}%` }} 
                      title={`Não: ${estimate.totalNao}`}
                    />
                    <div 
                      className="bg-slate-500 h-full transition-all duration-500" 
                      style={{ width: `${(estimate.totalAbsten / 513) * 100}%` }} 
                      title={`Abstenção: ${estimate.totalAbsten}`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-400 font-bold">{estimate.totalSim} A FAVOR (SIM)</span>
                    <span className="text-rose-400 font-bold">{estimate.totalNao} CONTRA (NÃO)</span>
                    <span className="text-slate-400">{estimate.totalAbsten} ABSTENÇÕES</span>
                  </div>

                  {/* Party Breakdown Chips */}
                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-2">
                    {estimate.partyEstimates.map(pe => (
                      <div 
                        key={pe.partyId}
                        className={`px-2 py-1 rounded text-[11px] font-mono flex items-center gap-1.5 border ${
                          pe.hasBargain ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300' :
                          pe.inclinacao === 'favoravel' ? 'bg-slate-950 border-emerald-800/60 text-emerald-400' :
                          pe.inclinacao === 'contrario' ? 'bg-slate-950 border-rose-800/60 text-rose-400' :
                          'bg-slate-950 border-amber-800/60 text-amber-300'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: pe.cor }} />
                        <strong>{pe.sigla}:</strong>
                        <span>{pe.sim}/{pe.totalSeats} Sim</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="text-xs text-slate-400">
                    Impacto Fiscal Estimado: <strong className={pautaDoMes.impactoFiscal >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {pautaDoMes.impactoFiscal >= 0 ? `+ R$ ${pautaDoMes.impactoFiscal} Bi` : `- R$ ${Math.abs(pautaDoMes.impactoFiscal)} Bi`}
                    </strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const targetParty = parties.find(p => p.posicaoAtual !== 'base') || parties[0];
                        onOpenBargainModal(targetParty.id, pautaDoMes.id);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 text-xs font-semibold cursor-pointer border border-amber-500/30 flex items-center gap-1.5 transition-all active:scale-95"
                    >
                      <Handshake size={14} />
                      <span>Barganhar Votos</span>
                    </button>

                    <button
                      onClick={() => {
                        sound.playGavel();
                        onOpenVotingModal(pautaDoMes.id);
                      }}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer shadow-lg transition-all flex items-center gap-1.5 active:scale-95"
                    >
                      <Vote size={14} />
                      <span>Antecipar Votação Nominal</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* SEÇÃO 3: FILA DE MATÉRIAS PRONTAS AGUARDANDO INCLUSÃO EM PAUTA */}
      {materiasAguardandoPauta.length > 0 && (
        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="text-cyan-400" size={20} />
              <div>
                <h3 className="font-bold text-slate-100 text-base font-cinzel">
                  Fila do Plenário &bull; Matérias Aprovadas nas Comissões
                </h3>
                <p className="text-xs text-slate-400">
                  Projetos que já concluíram com sucesso todas as comissões permanentes e estão aptos a entrar na Ordem do Dia.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {materiasAguardandoPauta.map(lei => (
              <div 
                key={lei.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all flex flex-col justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-cyan-950 text-cyan-300 font-mono text-[10px] px-2 py-0.5 rounded font-bold border border-cyan-800">
                      {lei.tipo} &bull; Aprovado nas Comissões
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      Quórum: {lei.tipo === 'PEC' ? '308' : '257'} votos
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-100 text-sm mt-1.5">{lei.titulo}</h4>
                  <p className="text-slate-400 text-xs mt-1 line-clamp-2">{lei.descricao}</p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    Impacto: <strong className={lei.impactoFiscal >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {lei.impactoFiscal >= 0 ? `+ R$ ${lei.impactoFiscal} Bi` : `- R$ ${Math.abs(lei.impactoFiscal)} Bi`}
                    </strong>
                  </span>

                  {onPautarLei && (
                    <button
                      onClick={() => {
                        sound.playClick();
                        onPautarLei(lei.id);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer shadow transition-all flex items-center gap-1 active:scale-95"
                    >
                      <Sparkles size={13} />
                      <span>Pautar no Plenário deste Mês</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEÇÃO 4: TRAMITAÇÃO EM MÚLTIPLAS COMISSÕES PERMANENTES (CRFB/88) */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="text-indigo-400" size={22} />
            <div>
              <h3 className="font-bold text-slate-100 text-base font-cinzel">
                Tramitação Legislativa em Múltiplas Comissões (Art. 58 da CRFB/88)
              </h3>
              <p className="text-xs text-slate-400">
                Conforme a Constituição, cada matéria tramita sucessivamente por comissões de mérito temático, finanças (CFT) e constitucionalidade (CCJC).
              </p>
            </div>
          </div>
        </div>

        {materiasEmComissao.length === 0 ? (
          <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 text-center text-xs text-slate-400">
            Nenhum projeto em comissão no momento. Novas pautas são apresentadas a cada ciclo mensal.
          </div>
        ) : (
          <div className="space-y-4">
            {materiasEmComissao.map((lei) => {
              const route = lei.comissoesTramitacao || ['CDE', 'CFT', 'CCJC'];
              const currentIndex = lei.indiceComissaoAtual || 0;

              return (
                <div 
                  key={lei.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs"
                >
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-indigo-950 text-indigo-300 font-mono text-[10px] px-2 py-0.5 rounded font-bold border border-indigo-800">
                          {lei.tipo}
                        </span>
                        <strong className="text-slate-100 text-sm">{lei.titulo}</strong>
                      </div>
                      <p className="text-slate-400 text-xs mt-1">{lei.descricao}</p>
                    </div>

                    <div className="text-right shrink-0 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Comissão Atual</span>
                      <strong className="text-amber-400 font-mono text-xs">
                        {lei.comissaoAtual || route[currentIndex]}
                      </strong>
                    </div>
                  </div>

                  {/* Multi-Commission Stepper Bar */}
                  <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800/80 space-y-2">
                    <span className="text-[11px] font-bold text-slate-300 block">
                      Fluxo de Tramitação Sucessiva nas Comissões:
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {route.map((sigla, idx) => {
                        const com = getComissaoBySigla(sigla);
                        const isDone = idx < currentIndex;
                        const isCurrent = idx === currentIndex;
                        const isPending = idx > currentIndex;

                        return (
                          <React.Fragment key={sigla}>
                            <div 
                              className={`px-3 py-1.5 rounded-lg flex items-center gap-2 border font-mono text-xs transition-all ${
                                isDone ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300' :
                                isCurrent ? 'bg-amber-950/80 border-amber-500 text-amber-300 font-bold shadow' :
                                'bg-slate-950 border-slate-800 text-slate-500'
                              }`}
                              title={com?.nome || sigla}
                            >
                              <span className="text-sm">{com?.icone || '🏛️'}</span>
                              <span>{sigla}</span>
                              {isDone && <CheckCircle2 size={13} className="text-emerald-400" />}
                              {isCurrent && <Clock size={13} className="text-amber-400 animate-pulse" />}
                            </div>
                            {idx < route.length - 1 && (
                              <ArrowRight size={14} className="text-slate-600" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SEÇÃO 5: EXPLORADOR DAS 30 COMISSÕES PERMANENTES DA CÂMARA (CRFB/88) */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="text-amber-400" size={22} />
            <div>
              <h3 className="font-bold text-slate-100 text-base font-cinzel">
                Quadro Geral das 30 Comissões Permanentes da Câmara dos Deputados
              </h3>
              <p className="text-xs text-slate-400">
                Órgãos técnicos permanentes previstos no Art. 58 da Constituição Federal de 1988 e no Regimento Interno.
              </p>
            </div>
          </div>

          {/* Filter Categories */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
            {[
              { id: 'todas', label: 'Todas (30)' },
              { id: 'juridico_financas', label: 'CCJ & Finanças' },
              { id: 'economia', label: 'Econômica & Infra' },
              { id: 'social', label: 'Social & Direitos' },
              { id: 'seguranca_defesa', label: 'Segurança & Defesa' },
              { id: 'ambiental', label: 'Clima & Amazônia' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setComissaoFilter(tab.id)}
                className={`px-2.5 py-1 rounded cursor-pointer font-semibold transition-all ${
                  comissaoFilter === tab.id 
                    ? 'bg-amber-500 text-slate-950 font-bold shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Commissions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredComissoes.map(com => {
            const activeBillsHere = materiasEmComissao.filter(l => (l.comissaoAtual || l.comissoesTramitacao?.[0]) === com.sigla);
            const isSelected = selectedComissaoSigla === com.sigla;

            return (
              <div
                key={com.sigla}
                onClick={() => setSelectedComissaoSigla(isSelected ? null : com.sigla)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? 'bg-slate-800 border-amber-500 shadow-md'
                    : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{com.icone}</span>
                      <strong className="text-slate-100 font-mono text-xs">{com.sigla}</strong>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {com.ordemEscolha && (
                        <span className="bg-amber-950/80 text-amber-300 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border border-amber-700/60" title={`Escolhida na ${com.ordemEscolha}ª rodada por quem tinha mais Caixa Pessoal`}>
                          #{com.ordemEscolha}ª Escolha
                        </span>
                      )}
                      {com.partidoPresidente && (
                        <span 
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playClick();
                            const p = parties.find(party => party.sigla.toUpperCase() === com.partidoPresidente?.toUpperCase() || party.id.toLowerCase() === com.partidoPresidente?.toLowerCase());
                            if (p) setSelectedPartyForDossier(p);
                          }}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold border cursor-pointer hover:brightness-125 transition-all"
                          style={{
                            backgroundColor: `${com.partidoCor || '#3b82f6'}20`,
                            borderColor: `${com.partidoCor || '#3b82f6'}60`,
                            color: com.partidoCor || '#93c5fd'
                          }}
                          title="Clique para ver o Dossiê do Partido"
                        >
                          {com.partidoPresidente}
                        </span>
                      )}
                      {activeBillsHere.length > 0 && (
                        <span className="bg-emerald-950 text-emerald-300 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-800">
                          {activeBillsHere.length} Pauta
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="text-xs font-bold text-slate-200 mt-2 line-clamp-1">{com.nome}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{com.descricao}</p>

                  {/* Informações do Presidente da Comissão e Caixa Pessoal */}
                  {com.deputadoPresidenteNome && (
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        const dep = (state.deputados || []).find(d => d.nome === com.deputadoPresidenteNome || d.id === com.deputadoPresidenteId || d.characterId === com.deputadoPresidenteId);
                        if (dep) {
                          setSelectedDossierPolitician({
                            ...dep,
                            id: dep.id,
                            characterId: resolveNumericCharacterId(dep, dep.nome),
                            titleId: dep.titleId || TITLE_IDS.TITLE_DEPUTY,
                            nome: dep.nome,
                            partido: com.partidoPresidente || dep.partido || dep.partidoId?.toUpperCase(),
                            estado: dep.estado || dep.uf,
                            cargo: `Presidente da ${com.sigla}`,
                            funcao: `Presidência e condução dos trabalhos legislativos da Comissão (${com.nome}).`,
                            foto: dep.foto || com.deputadoPresidenteFoto,
                            traits: dep.traits,
                            caixaPessoal: com.caixaPresidenteMi || dep.caixaPessoal,
                            corrupcaoRisco: dep.corrupcaoRisco,
                            lealdade: dep.lealdade,
                            opiniaoPresidente: dep.opiniaoPresidente
                          });
                        }
                      }}
                      className="mt-2.5 p-2 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition-all flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar 
                          src={com.deputadoPresidenteFoto || '/photos/deputado_generic.jpg'} 
                          alt={com.deputadoPresidenteNome} 
                          className="w-7 h-7 rounded-full border border-slate-700 object-cover shrink-0" 
                        />
                        <div className="min-w-0">
                          <span className="text-[9px] text-slate-400 block uppercase font-mono">Presidente da Comissão:</span>
                          <span className="text-[11px] font-bold text-slate-200 truncate block hover:text-amber-300">
                            {com.deputadoPresidenteNome}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[9px] text-slate-400 block font-mono">Caixa Pessoal</span>
                        <span className="text-[11px] font-mono font-bold text-amber-400">
                          R$ {com.caixaPresidenteMi ? com.caixaPresidenteMi.toFixed(1) : '5.0'} Mi
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Área: <strong className="text-slate-300">{com.area}</strong></span>
                  {com.setorChave && SECTOR_LABELS[com.setorChave] && (
                    <span className="text-amber-400/90 font-medium">
                      {SECTOR_LABELS[com.setorChave].icon} {SECTOR_LABELS[com.setorChave].label.split('&')[0]}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SEÇÃO 6: Histórico de Leis Promulgadas & Vetos do Congresso */}
      {historicoLeis.length > 0 && (
        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-3">
          <h3 className="font-bold text-slate-100 text-sm font-cinzel flex items-center gap-2">
            <Scale size={16} className="text-indigo-400" />
            Legislação Promulgada e Matérias Apreciadas
          </h3>

          <div className="divide-y divide-slate-800">
            {historicoLeis.map((lei) => (
              <div key={lei.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded font-mono ${
                      lei.status === 'aprovada' && lei.tipo === 'PEC' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                      lei.status === 'aprovada' && lei.tipoVeto === 'parcial' ? 'bg-blue-950 text-blue-300 border border-blue-800' :
                      lei.status === 'aprovada' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                      lei.status === 'vetada' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      'bg-rose-950 text-rose-300 border border-rose-800'
                    }`}>
                      {lei.status === 'aprovada' && lei.tipo === 'PEC' ? '🏛️ Emenda Promulgada' :
                       lei.status === 'aprovada' && lei.tipoVeto === 'parcial' ? '✂️ Sancionada c/ Veto Parcial' :
                       lei.status === 'aprovada' ? '✒️ Lei Sancionada' :
                       lei.status === 'vetada' ? '🚫 Veto Total Presidencial' :
                       '❌ Rejeitada em Plenário'}
                    </span>
                    <strong className="text-slate-200">{lei.titulo}</strong>
                  </div>
                  {lei.motivoVeto && (
                    <p className="text-[11px] text-amber-400/90 mt-0.5">Mensagem de Veto: {lei.motivoVeto}</p>
                  )}
                </div>

                <span className="text-[11px] font-mono text-slate-400 shrink-0">
                  {lei.impactoFiscal >= 0 ? `+ R$ ${lei.impactoFiscal} Bi` : `- R$ ${Math.abs(lei.impactoFiscal)} Bi`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEÇÃO 7: Propostas Arquivadas (Art. 67 da CF/88 - Princípio da Irenovabilidade) */}
      {laws.some(l => l.status === 'arquivada') && (
        <div className="bg-rose-950/20 rounded-xl p-5 border border-rose-900/60 space-y-3">
          <div className="flex items-center justify-between border-b border-rose-900/40 pb-2.5">
            <h3 className="font-bold text-rose-200 text-sm font-cinzel flex items-center gap-2">
              <Archive size={16} className="text-rose-400" />
              Propostas Arquivadas no Ano (Art. 67 da CF/88 - Princípio da Irenovabilidade)
            </h3>
            <span className="text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-800 px-2 py-0.5 rounded font-bold">
              Arquivamento Constitucional
            </span>
          </div>
          <p className="text-xs text-slate-400">
            A matéria constante de projeto de lei rejeitado somente poderá constituir objeto de novo projeto, na mesma sessão legislativa, mediante proposta da maioria absoluta dos membros de qualquer das Casas do Congresso Nacional (Art. 67 CF/88). Tais matérias serão desarquivadas e retomarão tramitação no próximo Ano Legislativo.
          </p>

          <div className="divide-y divide-rose-900/40">
            {laws.filter(l => l.status === 'arquivada').map((lei) => (
              <div key={lei.id} className="py-3 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-mono text-[10px] font-bold border border-rose-800">
                      📂 ARQUIVADO (Ano {lei.anoArquivamento || state.ano})
                    </span>
                    <strong className="text-slate-200 text-sm">{lei.titulo}</strong>
                  </div>
                  <span className="text-[11px] font-mono text-amber-300">
                    Desarquivamento no Ano {(lei.anoArquivamento || state.ano) + 1}
                  </span>
                </div>
                <p className="text-slate-300 text-xs">{lei.descricao}</p>
                {lei.motivoArquivamento && (
                  <p className="text-[11px] text-rose-400 italic">
                    Motivo: {lei.motivoArquivamento}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Modal de Articulação com a Mesa Diretora */}
      {isMesaModalOpen && (
        <MesaDiretoraModal
          state={state}
          onClose={() => setIsMesaModalOpen(false)}
          onUpdateState={(newState) => {
            if (onUpdateState) {
              onUpdateState(newState);
            }
          }}
        />
      )}

      {/* Modal: Galeria Completa dos 513 Deputados Federais */}
      {isDeputadosGalleryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header with Tabs */}
            <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                    galleryTab === 'ativos'
                      ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                      : galleryTab === 'suplentes'
                      ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300'
                      : 'bg-red-500/20 border border-red-500/40 text-red-300'
                  }`}>
                    {galleryTab === 'ativos' ? <Users size={20} /> : galleryTab === 'suplentes' ? <Vote size={20} /> : <Gavel size={20} className="text-red-400" />}
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold font-cinzel text-slate-100 flex items-center gap-2">
                      <span>
                        {galleryTab === 'ativos' 
                          ? 'Galeria dos Deputados Federais' 
                          : galleryTab === 'suplentes'
                          ? 'Banco de Dados Oficial de Suplentes (TSE)'
                          : 'Políticos Cassados & Suplentes'}
                      </span>
                      <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                        galleryTab === 'ativos'
                          ? 'bg-slate-800 text-amber-400 border-slate-700'
                          : galleryTab === 'suplentes'
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-800'
                          : 'bg-red-950 text-red-300 border-red-800'
                      }`}>
                        {galleryTab === 'ativos' 
                          ? '513 Parlamentares' 
                          : galleryTab === 'suplentes'
                          ? `${bancoSuplentesList.length} Suplentes Cadastrados`
                          : 'Registro Histórico STF'}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      {galleryTab === 'ativos' 
                        ? 'Retratos oficiais, filiação partidária, estados de origem, competência técnica e traços políticos.'
                        : galleryTab === 'suplentes'
                        ? 'Linha sucessória diplomada pelo TSE por partido e estado. Busca automática em caso de cassação de mandato.'
                        : 'Histórico oficial de parlamentares e ministros com mandatos cassados pelo STF e seus respectivos suplentes empossados.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDeputadosGalleryOpen(false)}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Navigation Tabs between Ativos, Suplentes and Cassados */}
              <div className="flex items-center gap-2 border-t border-slate-800/80 pt-3 flex-wrap">
                <button
                  onClick={() => setGalleryTab('ativos')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    galleryTab === 'ativos'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850 border border-slate-800'
                  }`}
                >
                  <Users size={14} />
                  <span>Deputados Ativos (513)</span>
                  {suplentesAtivosCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded bg-cyan-900 text-cyan-200 text-[10px] font-mono border border-cyan-700">
                      {suplentesAtivosCount} Suplente(s)
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setGalleryTab('suplentes')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    galleryTab === 'suplentes'
                      ? 'bg-cyan-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850 border border-slate-800'
                  }`}
                >
                  <Vote size={14} />
                  <span>Banco de Suplentes (TSE)</span>
                  <span className="ml-1 px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 text-[10px] font-mono border border-cyan-800">
                    {bancoSuplentesList.length}
                  </span>
                </button>

                <button
                  onClick={() => setGalleryTab('cassados')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    galleryTab === 'cassados'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850 border border-slate-800'
                  }`}
                >
                  <Gavel size={14} />
                  <span>Políticos Cassados</span>
                  <span className={`ml-1 px-1.5 py-0.2 rounded text-[10px] font-mono border ${
                    cassadosTotais.length > 0 
                      ? 'bg-red-950 text-red-300 border-red-800 font-bold' 
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {cassadosTotais.length}
                  </span>
                </button>
              </div>
            </div>

            {galleryTab === 'cassados' ? (
              /* TAB DE POLÍTICOS CASSADOS */
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-h-[65vh] space-y-4">
                <div className="bg-red-950/30 border border-red-800/40 rounded-xl p-4 text-xs text-red-200 flex items-start gap-3">
                  <Gavel size={20} className="text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-sm text-red-300 font-cinzel">Registro Oficial de Inelegibilidade e Perda de Mandato</strong>
                    <p className="mt-1 text-slate-300 leading-relaxed">
                      Parlamentares condenados pelo Plenário do Supremo Tribunal Federal (maioria de 6 votos) perdem imediatamente o mandato eletivo, tornam-se inelegíveis pela Lei da Ficha Limpa e são sumariamente substituídos pelo próximo suplente diplomado do partido.
                    </p>
                  </div>
                </div>

                {cassadosTotais.length === 0 ? (
                  <div className="py-16 text-center text-slate-500 space-y-3">
                    <ShieldCheck size={44} className="mx-auto text-emerald-500/40" />
                    <p className="text-sm font-semibold text-slate-400">Nenhum parlamentar ou ministro foi cassado até o momento.</p>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Caso inquéritos do MPF avancem ao STF e obtenham maioria de 6 votos pela condenação, os políticos condenados perderão seus cargos e constarão neste livro público de registros.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {cassadosTotais.map((c, idx) => (
                      <div
                        key={c.id || idx}
                        className="bg-slate-950 border border-red-900/60 rounded-xl p-4 space-y-3 relative overflow-hidden shadow-lg"
                      >
                        {/* Faixa decorativa de cassação */}
                        <div className="absolute -right-8 top-3 bg-red-700 text-white text-[9px] uppercase font-black px-8 py-0.5 rotate-45 shadow">
                          CASSADO
                        </div>

                        <div className="flex items-start gap-3">
                          <Avatar 
                            src={c.foto} 
                            name={c.nome} 
                            identifier={c.id}
                            partyId={c.partidoSigla}
                            dna={c.dna}
                            fallbackIcon={c.cargo === 'Ministro de Estado' ? '👔' : '🏛️'} 
                            className="w-12 h-12 rounded-xl grayscale contrast-125 border border-red-800/80 shrink-0" 
                          />
                          <div className="min-w-0 flex-1 pr-6">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-100 text-sm truncate">{c.nome}</h4>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-amber-400 border border-slate-800 font-bold">
                                {c.partidoSigla}
                              </span>
                            </div>
                            <span className="text-xs font-semibold text-red-400 block mt-0.5">
                              {c.cargo}
                            </span>
                            <span className="text-[11px] text-slate-400 block font-mono">
                              Cassação: Mês {c.mesCassacao} &bull; Ano {c.anoCassacao}
                            </span>
                          </div>
                        </div>

                        {/* Motivo da Condenação */}
                        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-xs space-y-1">
                          <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                            <AlertTriangle size={12} className="text-amber-400" />
                            <span>Decisão Judicial do STF:</span>
                          </div>
                          <p className="text-slate-300 text-xs leading-relaxed">
                            {c.motivo}
                          </p>
                        </div>

                        {/* Suplente que assumiu */}
                        <div className="bg-cyan-950/40 border border-cyan-800/50 rounded-lg p-2.5 text-xs flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-cyan-400 font-bold uppercase block">
                              🔄 Vaga Ocupada Por:
                            </span>
                            <strong className="text-cyan-200 text-xs font-mono">
                              {c.suplenteOuSubstitutoNome || 'Suplente Diplomado'}
                            </strong>
                          </div>
                          {c.cargo === 'Deputado Federal' && (
                            <button
                              onClick={() => {
                                setGalleryTab('ativos');
                                setDepStatusFilter('suplentes');
                                if (c.suplenteOuSubstitutoNome) {
                                  setDepSearchTerm(c.suplenteOuSubstitutoNome.split(' ')[0]);
                                }
                              }}
                              className="px-2.5 py-1 rounded bg-cyan-900/80 hover:bg-cyan-800 text-cyan-200 text-[10px] font-bold transition-colors cursor-pointer border border-cyan-700"
                            >
                              Ver Suplente &rarr;
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : galleryTab === 'suplentes' ? (
              /* TAB DO BANCO DE SUPLENTES (TSE / CÂMARA) */
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Stats Summary Bar */}
                <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs shrink-0">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2">
                    <span className="text-slate-400 text-[11px] block">Banco Total TSE</span>
                    <strong className="text-cyan-400 font-mono text-sm">{bancoSuplentesList.length} Suplentes</strong>
                  </div>
                  <div className="bg-slate-900/80 border border-emerald-900/40 rounded-lg p-2">
                    <span className="text-slate-400 text-[11px] block">Disponíveis na Linha</span>
                    <strong className="text-emerald-400 font-mono text-sm">
                      {bancoSuplentesList.filter(s => s.status === 'disponivel').length} Diplomados
                    </strong>
                  </div>
                  <div className="bg-slate-900/80 border border-cyan-900/40 rounded-lg p-2">
                    <span className="text-slate-400 text-[11px] block">Empossados na Câmara</span>
                    <strong className="text-cyan-300 font-mono text-sm">
                      {bancoSuplentesList.filter(s => s.status === 'empossado').length} em Exercício
                    </strong>
                  </div>
                  <div className="bg-slate-900/80 border border-amber-900/40 rounded-lg p-2">
                    <span className="text-slate-400 text-[11px] block">Ex-Titulares Rotacionados</span>
                    <strong className="text-amber-300 font-mono text-sm">
                      {bancoSuplentesList.filter(s => s.id.startsWith('sup_exdep') || (s.biografia && s.biografia.includes('Ex-deputado'))).length} no Banco
                    </strong>
                  </div>
                </div>

                {/* Filters & Search Toolbar */}
                <div className="p-4 border-b border-slate-800 bg-slate-900/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 shrink-0">
                  {/* Search text */}
                  <div className="relative lg:col-span-2">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar por nome, UF, perfil..."
                      value={suplenteSearchTerm}
                      onChange={(e) => setSuplenteSearchTerm(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {/* Party Filter */}
                  <div>
                    <select
                      value={suplentePartyFilter}
                      onChange={(e) => setSuplentePartyFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="todos">Todos os Partidos</option>
                      {parties.map(p => (
                        <option key={p.id} value={p.id}>{p.sigla}</option>
                      ))}
                    </select>
                  </div>

                  {/* State Filter */}
                  <div>
                    <select
                      value={suplenteStateFilter}
                      onChange={(e) => setSuplenteStateFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="todos">Todos os Estados</option>
                      {suplentesEstados.map(uf => (
                        <option key={uf} value={uf}>{uf}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status Filter */}
                  <div>
                    <select
                      value={suplenteStatusFilter}
                      onChange={(e) => setSuplenteStatusFilter(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-semibold"
                    >
                      <option value="todos">Todos os Status</option>
                      <option value="disponivel">🟢 Disponíveis na Fila</option>
                      <option value="empossado">🔵 Em Exercício (Empossados)</option>
                      <option value="ex_titulares">🏛️ Ex-Titulares (Rotacionados)</option>
                    </select>
                  </div>

                  {/* Sort By */}
                  <div>
                    <select
                      value={suplenteSortBy}
                      onChange={(e) => setSuplenteSortBy(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="ordem">Ordem de Sucessão</option>
                      <option value="competencia">Maior Competência</option>
                      <option value="votos">Mais Votados (TSE)</option>
                      <option value="experiencia">Mais Experientes</option>
                      <option value="nome">Nome Alfabético</option>
                    </select>
                  </div>
                </div>

                {/* Suplentes Grid */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-h-[60vh]">
                  {filteredSuplentesList.length === 0 ? (
                    <div className="py-16 text-center text-slate-500 space-y-2">
                      <Search size={36} className="mx-auto text-slate-600" />
                      <p className="text-sm font-semibold text-slate-400">Nenhum suplente encontrado com os filtros aplicados.</p>
                      <p className="text-xs text-slate-500">Tente ajustar o partido, estado ou termo de busca.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filteredSuplentesList.map(sup => {
                        const party = parties.find(p => p.id === sup.partidoId);
                        const isEmpossado = sup.status === 'empossado';
                        const isExTitular = sup.id.startsWith('sup_exdep') || (sup.biografia && sup.biografia.includes('Ex-deputado'));

                        return (
                          <div
                            key={sup.id}
                            className={`rounded-xl p-4 border flex flex-col justify-between gap-3 transition-all relative overflow-hidden ${
                              isEmpossado
                                ? 'bg-slate-900/90 border-cyan-800/60 shadow-lg shadow-cyan-950/20'
                                : isExTitular
                                  ? 'bg-slate-950/90 border-amber-800/50 shadow-md'
                                  : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                            }`}
                          >
                            {/* Status Ribbon */}
                            <div className={`absolute top-0 right-0 text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-bl-lg tracking-wider ${
                              isEmpossado 
                                ? 'bg-cyan-600 text-white' 
                                : isExTitular
                                  ? 'bg-amber-950 text-amber-300 border-b border-l border-amber-800'
                                  : 'bg-emerald-950 text-emerald-400 border-b border-l border-emerald-800'
                            }`}>
                              {isEmpossado ? 'EMPOSSADO NA CÂMARA' : isExTitular ? 'EX-TITULAR (RENOVAÇÃO)' : `${sup.ordem}º SUPLENTE DIPLOMADO`}
                            </div>

                            {/* Top Info */}
                            <div className="flex items-start gap-3 mt-1">
                              <Avatar
                                src={sup.foto}
                                name={sup.nome}
                                identifier={sup.id}
                                partyId={sup.partidoId}
                                dna={sup.dna}
                                fallbackIcon="👤"
                                className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 shrink-0"
                              />
                              <div className="space-y-1 pr-12 min-w-0">
                                <h4 className="font-bold text-slate-100 text-sm truncate">{sup.nome}</h4>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className="text-[10px] font-bold px-1.5 py-0.2 rounded text-slate-950"
                                    style={{ backgroundColor: party?.cor || '#64748b' }}
                                  >
                                    {party?.sigla || sup.partidoId.toUpperCase()}
                                  </span>
                                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                    UF: {sup.estado}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Posse Info if Empossado */}
                            {isEmpossado && sup.historicoPosse && (
                              <div className="bg-cyan-950/50 border border-cyan-800/60 rounded-lg p-2.5 text-xs space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300">
                                  <span>Assumiu Vaga de Titular:</span>
                                  <span className="font-mono text-[10px] text-cyan-400">
                                    Mês {sup.historicoPosse.mesPosse}/{sup.historicoPosse.anoPosse}
                                  </span>
                                </div>
                                <p className="text-cyan-100 font-mono text-xs">
                                  {sup.historicoPosse.deputadoCassadoNome}
                                </p>
                                <p className="text-slate-400 text-[10px]">
                                  {sup.historicoPosse.motivo}
                                </p>
                              </div>
                            )}

                            {/* Stats */}
                            <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-2.5 space-y-2 text-xs">
                              <div className="flex justify-between items-center text-slate-300">
                                <span className="text-slate-400">Votos no TSE:</span>
                                <strong className="text-amber-400 font-mono font-bold">
                                  {sup.votosEleicao?.toLocaleString('pt-BR') || '---'} votos
                                </strong>
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between items-center text-slate-300">
                                  <span className="text-slate-400">Competência Legislativa:</span>
                                  <strong className="text-emerald-400 font-mono">{sup.competencia}/100</strong>
                                </div>
                                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className="bg-emerald-500 h-full rounded-full transition-all"
                                    style={{ width: `${sup.competencia}%` }}
                                  />
                                </div>
                              </div>
                              <div className="flex justify-between items-center text-slate-300">
                                <span className="text-slate-400">Experiência Política:</span>
                                <strong className="text-slate-200">{sup.experiencia} anos</strong>
                              </div>
                            </div>

                            {/* Traits */}
                            {sup.traits && sup.traits.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {sup.traits.map((t, idx) => (
                                  <span
                                    key={`cong-sup-trait-${t}-${idx}`}
                                    className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Action Button */}
                            {isEmpossado && (
                              <button
                                onClick={() => {
                                  setGalleryTab('ativos');
                                  setDepSearchTerm(sup.nome.split(' ')[0]);
                                }}
                                className="w-full py-1.5 rounded bg-cyan-900/80 hover:bg-cyan-800 text-cyan-200 text-xs font-bold transition-all cursor-pointer border border-cyan-700 flex items-center justify-center gap-1"
                              >
                                <Eye size={12} />
                                <span>Ver na Galeria de Deputados</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* TAB DE DEPUTADOS ATIVOS */
              <>
                {/* Filter & Search Bar */}
                <div className="p-4 border-b border-slate-800 bg-slate-900/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {/* Search text */}
                  <div className="relative lg:col-span-2">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar deputado por nome..."
                      value={depSearchTerm}
                      onChange={(e) => setDepSearchTerm(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Party Filter */}
                  <div>
                    <select
                      value={depPartyFilter}
                      onChange={(e) => setDepPartyFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      <option value="todos">Todos os Partidos</option>
                      {parties.map(p => (
                        <option key={p.id} value={p.id}>{p.sigla} ({p.deputados})</option>
                      ))}
                    </select>
                  </div>

                  {/* Trait Filter */}
                  <div>
                    <select
                      value={depTraitFilter}
                      onChange={(e) => setDepTraitFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      <option value="todos">Todos os Perfis</option>
                      <option value="centrao">Centrão</option>
                      <option value="tecnico">Técnico</option>
                      <option value="conservador">Conservador</option>
                      <option value="progressista">Progressista</option>
                      <option value="ruralista">Bancada Ruralista</option>
                      <option value="seguranca">Bancada da Bala</option>
                      <option value="evangelico">Bancada Evangélica</option>
                      <option value="sindicalista">Sindicalista</option>
                    </select>
                  </div>

                  {/* Status Filter (Suplentes, Acusados, etc.) */}
                  <div>
                    <select
                      value={depStatusFilter}
                      onChange={(e) => setDepStatusFilter(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-medium"
                    >
                      <option value="todos">Todos os Status</option>
                      <option value="suplentes">🔄 Suplentes em Exercício</option>
                      <option value="acusados">⚠️ Acusados de Roubo</option>
                      <option value="comprados">🤝 Voto Fiel Comprado</option>
                      <option value="investigados">🚨 Investigados MPF</option>
                    </select>
                  </div>

                  {/* Sort By */}
                  <div>
                    <select
                      value={depSortBy}
                      onChange={(e) => setDepSortBy(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      <option value="competencia">Maior Competência</option>
                      <option value="cadeiras">Mais Influentes (Votos)</option>
                      <option value="nome">Nome (A-Z)</option>
                      <option value="idade">Idade</option>
                    </select>
                  </div>
                </div>

                {/* Sub-header de contagem */}
                {(() => {
                  const suplentesCount = (state.deputados || []).filter(d => d.isSuplenteEmExercicio).length;
                  if (suplentesCount === 0) return null;
                  return (
                    <div className="mx-4 mt-2 px-3 py-1.5 rounded-lg bg-cyan-950/50 border border-cyan-800/60 text-cyan-300 text-xs flex items-center justify-between font-mono">
                      <span>🔄 <strong>{suplentesCount} Suplente(s) em Exercício</strong> no Plenário da Câmara após cassações do STF</span>
                      {depStatusFilter !== 'suplentes' && (
                        <button
                          onClick={() => setDepStatusFilter('suplentes')}
                          className="underline font-bold hover:text-cyan-200 cursor-pointer"
                        >
                          Filtrar apenas Suplentes
                        </button>
                      )}
                    </div>
                  );
                })()}

            {/* Deputies Grid */}
            <div className="flex-1 overflow-y-auto p-4 max-h-[60vh]">
              {(() => {
                const filtered = (state.deputados || []).filter(dep => {
                  const matchSearch = !depSearchTerm || dep.nome.toLowerCase().includes(depSearchTerm.toLowerCase());
                  const matchParty = depPartyFilter === 'todos' || dep.partidoId === depPartyFilter;
                  const matchTrait = depTraitFilter === 'todos' || (dep.traits && dep.traits.includes(depTraitFilter as any));
                  
                  let matchStatus = true;
                  if (depStatusFilter === 'suplentes') matchStatus = !!dep.isSuplenteEmExercicio;
                  else if (depStatusFilter === 'acusados') matchStatus = !!dep.tagAcusadoRoubo;
                  else if (depStatusFilter === 'comprados') matchStatus = !!dep.lealdadeComprada;
                  else if (depStatusFilter === 'investigados') matchStatus = !!dep.sobInvestigacaoMPF;

                  return matchSearch && matchParty && matchTrait && matchStatus;
                }).sort((a, b) => {
                  if (depSortBy === 'competencia') return b.competencia - a.competencia;
                  if (depSortBy === 'cadeiras') return b.cadeirasControle - a.cadeirasControle;
                  if (depSortBy === 'idade') return b.idade - a.idade;
                  return a.nome.localeCompare(b.nome);
                });

                if (filtered.length === 0) {
                  return (
                    <div className="py-12 text-center text-slate-500 space-y-2">
                      <p className="text-sm">Nenhum deputado encontrado com os filtros selecionados.</p>
                      <button
                        onClick={() => {
                          setDepSearchTerm('');
                          setDepPartyFilter('todos');
                          setDepTraitFilter('todos');
                          setDepStatusFilter('todos');
                        }}
                        className="text-xs text-amber-400 hover:underline cursor-pointer"
                      >
                        Limpar Filtros
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {filtered.map(dep => {
                      const party = parties.find(p => p.id === dep.partidoId);
                      return (
                        <div
                          key={dep.id}
                          className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col justify-between gap-3 group"
                        >
                          <div 
                            onClick={() => {
                              sound.playClick();
                              setSelectedDossierPolitician({
                                ...dep,
                                id: dep.id,
                                characterId: dep.characterId || resolveNumericCharacterId(dep, dep.nome),
                                titleId: dep.titleId || TITLE_IDS.TITLE_DEPUTY,
                                nome: dep.nome,
                                partido: party?.sigla || dep.partidoId?.toUpperCase(),
                                estado: dep.estado,
                                cargo: dep.cargo || 'Deputado Federal',
                                foto: dep.foto,
                                traits: dep.traits,
                                idade: dep.idade,
                                competencia: dep.competencia,
                                lealdade: dep.lealdade
                              });
                            }}
                            className="flex items-start gap-3 cursor-pointer select-none"
                            title="Clique para abrir o Dossiê do Deputado"
                          >
                            <div className="group-hover:scale-105 transition-transform shrink-0 rounded-xl">
                              <Avatar
                                src={dep.foto}
                                name={dep.nome}
                                identifier={dep.id}
                                partyId={dep.partidoId}
                                dna={dep.dna}
                                fallbackIcon="🏛️"
                                className="w-12 h-12 rounded-xl pointer-events-none"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-slate-100 text-xs truncate flex items-center gap-1 flex-wrap group-hover:text-amber-400 transition-colors" title={dep.nome}>
                                <span>{dep.nome}</span>
                                {state.debugMode && <DebugBadge id={dep.characterId || dep.id} />}
                              </h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span
                                  className="text-[10px] font-bold px-1.5 py-0.2 rounded"
                                  style={{
                                    backgroundColor: `${party?.cor || '#6366f1'}25`,
                                    color: party?.cor || '#818cf8',
                                    border: `1px solid ${party?.cor || '#6366f1'}50`
                                  }}
                                >
                                  {party?.sigla || dep.partidoId.toUpperCase()}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {dep.estado || 'DF'} &bull; {dep.idade} anos
                                </span>
                              </div>
                              <div className="flex items-center gap-1 mt-1 flex-wrap">
                                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                                  Deputado Federal
                                </span>
                                {state.debugMode && (
                                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-700">
                                    [Title ID: #{TITLE_IDS.TITLE_DEPUTY}]
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Status de Corrupção / Fidelidade / Suplência */}
                          <div className="flex flex-wrap gap-1">
                            {dep.isSuplenteEmExercicio && (
                              <span
                                className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-700"
                                title={dep.substituiuDeputadoNome ? `Assumiu a vaga parlamentar após o afastamento de ${dep.substituiuDeputadoNome}` : 'Suplente em exercício'}
                              >
                                🔄 Suplente {dep.substituiuDeputadoNome ? `(Subst. ${dep.substituiuDeputadoNome.split(' ')[0]})` : ''}
                              </span>
                            )}
                            {dep.lealdadeComprada && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                                🤝 Voto Fiel Comprado
                              </span>
                            )}
                            {dep.tagAcusadoRoubo && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                                ⚠️ Acusado de Roubo (STF)
                              </span>
                            )}
                            {dep.sobInvestigacaoMPF && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                                🚨 Investigado MPF
                              </span>
                            )}
                            {dep.cassadoPeloSTF && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-950 text-red-200 border border-red-700">
                                ⚖️ Cassado pelo STF
                              </span>
                            )}
                          </div>

                          {/* Botões de Articulação Individual */}
                          <div className="space-y-1 mt-1">
                            {onUpdateState && party && (party.caixaParalelo || 0) >= 5 && !dep.lealdadeComprada && !dep.cassadoPeloSTF && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  sound.playCoin();
                                  const res = distribuirFundoParaDeputado(state, party.id, dep.id, 5);
                                  if (res.success) {
                                    onUpdateState(res.state);
                                  }
                                }}
                                className="w-full py-1 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 text-[10px] font-bold cursor-pointer transition-all flex items-center justify-center gap-1"
                              >
                                <Coins size={11} />
                                <span>Garantir Fidelidade (R$ 5 Mi Caixa)</span>
                              </button>
                            )}

                            {onUpdateState && state.economia.orcamentoLivre >= 0.1 && !dep.cassadoPeloSTF && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  sound.playCoin();
                                  const nextState = allocateIndividualAmendment(state, dep.id, 0.1);
                                  onUpdateState(nextState);
                                }}
                                className="w-full py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer transition-all flex items-center justify-center gap-1"
                              >
                                <Coins size={11} />
                                <span>Enviar Emenda Individual (R$ 0.1 Bi)</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
              </>
            )}

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs text-slate-400">
              <span>Fonte: Dados e retratos oficiais da Câmara dos Deputados e Tribunal Superior Eleitoral</span>
              <button
                onClick={() => setIsDeputadosGalleryOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dedicado de Suplentes */}
      {isSuplentesModalOpen && (
        <SuplentesDatabaseModal
          isOpen={isSuplentesModalOpen}
          onClose={() => setIsSuplentesModalOpen(false)}
          bancoSuplentes={bancoSuplentesList}
          parties={parties}
        />
      )}

      {/* Modal Dossiê do Político / Traços Condicionais */}
      {selectedDossierPolitician && (
        <PoliticianDossierModal
          isOpen={Boolean(selectedDossierPolitician)}
          onClose={() => setSelectedDossierPolitician(null)}
          state={state}
          politician={selectedDossierPolitician}
          onUpdateState={onUpdateState}
        />
      )}

      {/* Modal Dossiê do Partido / Caixa Partidário */}
      {selectedPartyForDossier && (
        <PartyDossierModal
          isOpen={Boolean(selectedPartyForDossier)}
          onClose={() => setSelectedPartyForDossier(null)}
          state={state}
          party={selectedPartyForDossier}
          onOpenPoliticianDossier={(pol) => setSelectedDossierPolitician(pol)}
        />
      )}
    </div>
  );
};
