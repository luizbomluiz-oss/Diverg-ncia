import React, { useState, useEffect } from 'react';
import { GameState, EconomySegment, SectorCategory } from '../types';
import { ensureEconomySegments } from '../utils/economySimulation';
import { INDUSTRY_CATALOG_MAP } from '../data/industryCatalog';
import { sound } from '../utils/audio';
import { FunilConstrucaoModal } from './FunilConstrucaoModal';
import { IndustryCardImage } from './IndustryCardImage';
import { DebugBadge, DebugFiscalInspection } from './DebugBadge';
import { 
  DollarSign, 
  TrendingUp, 
  Percent, 
  Building2, 
  Scale, 
  Layers,
  Search,
  Zap,
  Briefcase,
  Users,
  Tag,
  Landmark,
  ShieldAlert,
  HelpCircle,
  Sparkles,
  ChevronRight,
  Factory,
  ShoppingBag,
  Wheat,
  Globe,
  ArrowUpRight,
  ArrowDownRight,
  Gauge,
  PackageCheck,
  AlertTriangle,
  Boxes,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Ship,
  HardHat,
  MapPin,
  Clock,
  X,
  Coins,
  Plus,
  Minus
} from 'lucide-react';

import { cancelObraById, decreaseOrCancelIndustryLevel, queueIndustryConstruction, isSameMuni } from '../utils/industrySlotLogic';
import { getInstalledFactoriesForSegment, getPendingFactoriesForSegment } from '../utils/investmentFunnelLogic';

interface EconomiaTabProps {
  state: GameState;
  onUpdateTaxRate: (aliquota: number) => void;
  onUpdateInfraInvestment: (valorBi: number) => void;
  onGovernmentActionOnSegment?: (
    segmentId: string, 
    actionType: 'incentivo_fiscal' | 'credito_bndes' | 'subvencao' | 'investimento_estruturante' | 'importar_insumos' | 'estocar_reserva_12m' | 'estocar_reserva_24m' | 'estocar_reserva_36m',
    valorSubvencaoBi?: number
  ) => void;
  initialTargetSegmentId?: string;
  onUpdateGameState?: (newState: GameState) => void;
  onOpenLoa?: () => void;
  onNavigateToMunicipality?: (uf: string, municipioId: string, nomeMunicipio?: string) => void;
}

type FilterCategory = 'todos' | SectorCategory | 'exportadores' | 'deficitarios' | 'insumo_critico' | 'publicos' | 'privados' | 'insumo_critico_faltante' | 'gargalo_capacidade' | 'maior_deficit_import';

export const EconomiaTab: React.FC<EconomiaTabProps> = ({
  state,
  onUpdateTaxRate,
  onUpdateInfraInvestment,
  onGovernmentActionOnSegment,
  initialTargetSegmentId,
  onUpdateGameState,
  onOpenLoa,
  onNavigateToMunicipality
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<EconomySegment | null>(null);
  const [isComercioExteriorModalOpen, setIsComercioExteriorModalOpen] = useState(false);
  const [comercioModalTab, setComercioModalTab] = useState<'balanca' | 'reservas_usd'>('balanca');
  const [comercioFilter, setComercioFilter] = useState<'todos' | 'exportadores' | 'deficitarios'>('todos');
  const [isFunilConstrucaoOpen, setIsFunilConstrucaoOpen] = useState(false);
  const [funilTargetProductId, setFunilTargetProductId] = useState<string | undefined>(undefined);
  const [showEconomiaHelp, setShowEconomiaHelp] = useState(false);
  const [showPacHelp, setShowPacHelp] = useState(false);
  const [hoveredSegmentId, setHoveredSegmentId] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isTelemetryFanOpen, setIsTelemetryFanOpen] = useState(false);
  const [isObrasOpen, setIsObrasOpen] = useState(true);
  const [showAllObrasModal, setShowAllObrasModal] = useState(false);
  const [obrasFilterEsfera, setObrasFilterEsfera] = useState<'todas' | 'federal' | 'estadual' | 'municipal'>('todas');
  const [obrasSearchTerm, setObrasSearchTerm] = useState('');
  const [obrasStatusFilter, setObrasStatusFilter] = useState<'todas' | 'em_obras' | 'na_fila'>('todas');
  const [obrasUfFilter, setObrasUfFilter] = useState<string>('todas');
  const [obrasViewMode, setObrasViewMode] = useState<'construcoes' | 'instalacoes_ativas'>('construcoes');
  const [localToast, setLocalToast] = useState<string | null>(null);
  const showLocalToast = (msg: string) => {
    setLocalToast(msg);
    setTimeout(() => setLocalToast(null), 4000);
  };

  const segments = ensureEconomySegments(state);

  // Helper to trace dependency tree
  const getDependencyTree = (segId: string) => {
    const upstream: EconomySegment[] = [];
    // Map to quickly find supplier segment by ID inside helper
    const localMap = new Map<string, EconomySegment>();
    segments.forEach(s => localMap.set(s.id, s));

    let currentId = localMap.get(segId)?.insumoRequeridoId;
    const visitedUpstream = new Set<string>();
    
    while (currentId && !visitedUpstream.has(currentId)) {
      visitedUpstream.add(currentId);
      const pSeg = localMap.get(currentId);
      if (pSeg) {
        upstream.push(pSeg);
        currentId = pSeg.insumoRequeridoId;
      } else {
        break;
      }
    }

    const downstream = segments.filter(s => s.insumoRequeridoId === segId);
    return { upstream, downstream };
  };

  // Calculate raw supply ratio without government imports for display
  const populationRatio = (state.economia.populacaoMilhoes || 215.0) / 215.0;
  const purchasingPowerFactor = (state.economia.poderCompraIndice || 100.0) / 100.0;
  const finalConsumerDemandMultiplier = populationRatio * purchasingPowerFactor;

  const rawDemandMap: { [segmentId: string]: number } = {};
  segments.forEach(seg => {
    const baseConsumerDemand = seg.demandaNacionalBi || Math.round(seg.producaoAnualBi * 0.7);
    const elasticity = seg.natureza === 'publico' ? 1.0 : 0.85;
    const scaledDemand = baseConsumerDemand * Math.pow(finalConsumerDemandMultiplier, elasticity);
    rawDemandMap[seg.id] = Number(scaledDemand.toFixed(1));
  });

  segments.forEach(seg => {
    if (seg.insumoRequeridoId && rawDemandMap[seg.insumoRequeridoId] !== undefined) {
      rawDemandMap[seg.insumoRequeridoId] += seg.demandaInsumoBi;
    }
  });

  // Map to quickly find supplier segment by ID
  const segmentMap = new Map<string, EconomySegment>();
  segments.forEach(s => segmentMap.set(s.id, s));

  // Jump directly to supplier segment
  const handleJumpToSegment = (targetId: string) => {
    if (!targetId) return;
    const targetSeg = segmentMap.get(targetId);
    if (!targetSeg) return;

    sound.playClick();
    setActiveFilter('todos');
    setSearchQuery('');
    setSelectedSegment(null);

    setTimeout(() => {
      const el = document.getElementById(`segment-card-${targetId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', 'ring-amber-400', 'scale-[1.03]');
        setTimeout(() => {
          el.classList.remove('ring-2', 'ring-amber-400', 'scale-[1.03]');
        }, 2500);
      }
    }, 120);
  };

  useEffect(() => {
    if (initialTargetSegmentId) {
      handleJumpToSegment(initialTargetSegmentId);
    }
  }, [initialTargetSegmentId]);

  // Filter segments based on tab & search query
  let filteredSegments = segments.filter(seg => {
    let matchesCategory = true;
    if (activeFilter === 'primario' || activeFilter === 'secundario' || activeFilter === 'terciario') {
      matchesCategory = seg.setor === activeFilter;
    } else if (activeFilter === 'exportadores') {
      matchesCategory = seg.saldoComercialBi > 0;
    } else if (activeFilter === 'deficitarios') {
      matchesCategory = seg.saldoComercialBi < 0;
    } else if (activeFilter === 'insumo_critico') {
      matchesCategory = seg.suprimentoInsumoPct < 100;
    } else if (activeFilter === 'publicos') {
      matchesCategory = seg.natureza === 'publico';
    } else if (activeFilter === 'privados') {
      matchesCategory = seg.natureza === 'privado';
    } else if (activeFilter === 'insumo_critico_faltante') {
      const isRequired = segments.some(s => s.insumoRequeridoId === seg.id);
      matchesCategory = isRequired && seg.saldoComercialBi < 0;
    } else if (activeFilter === 'gargalo_capacidade') {
      const inputSeg = seg.insumoRequeridoId ? segmentMap.get(seg.insumoRequeridoId) : null;
      const hasEnoughInput = !inputSeg || inputSeg.saldoComercialBi >= 0;
      matchesCategory = seg.saldoComercialBi < 0 && hasEnoughInput;
    } else if (activeFilter === 'maior_deficit_import') {
      matchesCategory = seg.saldoComercialBi < 0;
    }

    const q = searchQuery.toLowerCase();
    const matchesQuery = !q || 
      seg.nome.toLowerCase().includes(q) ||
      seg.produtoGerado.toLowerCase().includes(q) ||
      seg.insumoNome.toLowerCase().includes(q) ||
      seg.servicoPopulacao.toLowerCase().includes(q);

    return matchesCategory && matchesQuery;
  });

  if (activeFilter === 'maior_deficit_import') {
    filteredSegments = [...filteredSegments].sort((a, b) => Math.abs(b.saldoComercialBi) - Math.abs(a.saldoComercialBi));
  }

  // Trade Balance & Global Metrics
  const totalProducao = segments.reduce((sum, s) => sum + s.producaoAnualBi, 0);
  const totalEmpregos = segments.reduce((sum, s) => sum + s.empregosMilhoes, 0);
  const totalExportacoes = segments.reduce((sum, s) => sum + (s.saldoComercialBi > 0 ? s.saldoComercialBi : 0), 0);
  const totalImportacoes = segments.reduce((sum, s) => sum + (s.saldoComercialBi < 0 ? Math.abs(s.saldoComercialBi) : 0), 0);
  const balancaComercialBi = totalExportacoes - totalImportacoes;

  const avgEficiencia = Math.round(
    segments.reduce((sum, s) => sum + s.eficienciaProducaoPct, 0) / segments.length
  );
  const avgAtendimento = Math.round(
    segments.reduce((sum, s) => sum + s.nivelAtendimentoPopulacao, 0) / segments.length
  );

  const primariosCount = segments.filter(s => s.setor === 'primario').length;
  const secundariosCount = segments.filter(s => s.setor === 'secundario').length;
  const terciariosCount = segments.filter(s => s.setor === 'terciario').length;
  const exportadoresCount = segments.filter(s => s.saldoComercialBi > 0).length;
  const deficitariosCount = segments.filter(s => s.saldoComercialBi < 0).length;
  const insumosCriticosCount = segments.filter(s => s.suprimentoInsumoPct < 100).length;
  const insumosCriticosFaltantesCount = segments.filter(seg => segments.some(s => s.insumoRequeridoId === seg.id) && seg.saldoComercialBi < 0).length;
  const gargaloCapacidadeCount = segments.filter(seg => seg.saldoComercialBi < 0 && (!seg.insumoRequeridoId || (segmentMap.get(seg.insumoRequeridoId)?.saldoComercialBi ?? 0) >= 0)).length;
  const maiorDeficitCount = segments.filter(seg => seg.saldoComercialBi < 0).length;

  const publicosCount = segments.filter(s => s.natureza === 'publico').length;
  const privadosCount = segments.filter(s => s.natureza === 'privado').length;
  const totalCustoPublicoUniaoBi = segments.reduce((sum, s) => sum + (s.natureza === 'publico' ? (s.custoManutencaoUniaoBi || 0) : 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="text-amber-400" size={24} />
            <h1 className="text-xl font-bold font-cinzel text-slate-100 flex items-center gap-2">
              <span>Economia & Indústria Nacional</span>
              <button
                onClick={() => {
                  sound.playClick();
                  setShowEconomiaHelp(!showEconomiaHelp);
                }}
                className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded-full hover:bg-slate-800 cursor-pointer"
                title="Ajuda de Economia"
              >
                <HelpCircle size={15} />
              </button>
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Matriz de dependência insumo-produto dos 60 segmentos, obras do PAC e comércio exterior.
          </p>
          {showEconomiaHelp && (
            <div className="mt-2.5 p-3 rounded-lg bg-slate-950/90 border border-slate-800 text-xs text-slate-300 leading-relaxed max-w-2xl animate-in fade-in duration-150">
              <span className="font-bold text-amber-400 block mb-1">Cadeia Produtiva & Mercado Real:</span>
              Cada município individual representa um slot de expansão. Cada Microrregião aceita apenas uma fábrica do mesmo tipo; diversifique indústrias e elimine déficits de insumos críticos para poupar reservas cambiais e controlar a inflação do IPCA.
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              sound.playClick();
              setIsComercioExteriorModalOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/60 text-indigo-200 text-xs font-semibold shadow transition-all group cursor-pointer"
          >
            <Globe size={15} className="text-indigo-400 group-hover:rotate-12 transition-transform" />
            <span>Ver Balança de Exportações / Comércio Exterior</span>
          </button>

          {onOpenLoa && (
            <button
              onClick={() => {
                sound.playClick();
                onOpenLoa();
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-600/60 text-amber-200 text-xs font-semibold shadow transition-all group cursor-pointer"
            >
              <Coins size={15} className="text-amber-400 group-hover:scale-110 transition-transform" />
              <span>Lei Orçamentária Anual (LOA)</span>
            </button>
          )}

          <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 flex items-center gap-4">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Balança (Trade)</span>
              <strong className={`font-mono text-sm ${
                balancaComercialBi >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {balancaComercialBi >= 0 ? `+R$ ${balancaComercialBi.toFixed(1)} Bi` : `-R$ ${Math.abs(balancaComercialBi).toFixed(1)} Bi`}
              </strong>
            </div>
            <div className="border-l border-slate-800 pl-4">
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Eficiência Média</span>
              <strong className="font-mono text-sm text-amber-300">
                {avgEficiencia}%
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry Horizontal Fan Toggle Button */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => {
            sound.playClick();
            setIsTelemetryFanOpen(!isTelemetryFanOpen);
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0c101d] to-[#121929] hover:from-slate-900 hover:to-slate-800 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-2.5 shadow-xl transition-all cursor-pointer group"
        >
          <TrendingUp size={16} className="text-amber-400 group-hover:scale-110 transition-transform" />
          <span>{isTelemetryFanOpen ? 'Ocultar Leque de Telemetria Econômica' : '📈 Telemetria Econômica (Abrir Leque Horizontal)'}</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-emerald-400 border border-slate-800">
            {isTelemetryFanOpen ? '▲ Fechar' : '▼ 7 Indicadores'}
          </span>
        </button>
      </div>

      {/* Main Macroeconomic Telemetry Panels (Horizontal Fan Drawer) */}
      {isTelemetryFanOpen && (
        <div className="flex overflow-x-auto gap-3 pb-3 pt-1 scrollbar-thin scrollbar-thumb-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* GDP Panel */}
          <div className="bg-[#0c101d]/90 rounded-sm border border-slate-800/80 border-t-2 border-t-emerald-500/80 p-3.5 shadow-2xl backdrop-blur-md space-y-2 shrink-0 w-64">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 tracking-widest font-mono uppercase font-semibold">
              Crescimento do PIB
            </span>
            <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-0.5">
              ↑ +0.3% trim
            </span>
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-100">
            {state.economia.pibGrowth > 0 ? `+${state.economia.pibGrowth}%` : `${state.economia.pibGrowth}%`}
          </div>
          {/* Micro Progress Bar & Marker */}
          <div className="space-y-1 pt-0.5">
            <div className="relative w-full h-1.5 bg-[#060911] rounded-none overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${Math.min(100, Math.max(0, ((state.economia.pibGrowth + 2) / 7) * 100))}%` }}
              />
              {/* Threshold Marker 2.0% (Meta) */}
              <div className="absolute top-0 bottom-0 left-[57%] w-[2px] bg-[#d4af37] z-10" title="Meta Sustentável (2.0%)" />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>PIB: R$ {totalProducao.toFixed(0)}Bi</span>
              <span className="text-[#d4af37]">Meta 2%</span>
            </div>
          </div>
        </div>

        {/* Inflation Panel (IPCA) */}
        <div className="bg-[#0c101d]/90 rounded-sm border border-slate-800/80 border-t-2 border-t-[#d4af37] p-3.5 shadow-2xl backdrop-blur-md space-y-2 shrink-0 w-64">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 tracking-widest font-mono uppercase font-semibold">
              Inflação (IPCA)
            </span>
            <span className={`text-[10px] font-mono font-bold flex items-center gap-0.5 ${
              state.economia.inflation <= 4.5 ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {state.economia.inflation <= 3.5 ? '↓ -0.1%' : '↑ +0.2%'}
            </span>
          </div>
          <div className={`text-xl font-bold font-mono tabular-nums ${
            state.economia.inflation <= 4.5 ? 'text-slate-100' : 'text-rose-400'
          }`}>
            {state.economia.inflation}%
          </div>
          {/* Micro Progress Bar with BC Target & LRF Ceiling Markers */}
          <div className="space-y-1 pt-0.5">
            <div className="relative w-full h-1.5 bg-[#060911] rounded-none overflow-hidden border border-slate-800">
              <div 
                className={`h-full transition-all ${
                  state.economia.inflation <= 3.0 ? 'bg-emerald-500' : state.economia.inflation <= 4.5 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, (state.economia.inflation / 8.0) * 100))}%` }}
              />
              {/* Target 3.0% Marker */}
              <div className="absolute top-0 bottom-0 left-[37.5%] w-[1.5px] bg-emerald-400 z-10" title="Meta Central BC (3.0%)" />
              {/* LRF Ceiling 4.5% Marker */}
              <div className="absolute top-0 bottom-0 left-[56.25%] w-[1.5px] bg-rose-500 z-10" title="Teto LRF (4.5%)" />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>Meta 3.0%</span>
              <span className="text-rose-400">Teto 4.5%</span>
            </div>
          </div>
        </div>

        {/* Public Debt Panel */}
        <div className={`bg-[#0c101d]/90 rounded-sm border border-slate-800/80 border-t-2 p-3.5 shadow-2xl backdrop-blur-md space-y-2 shrink-0 w-64 ${
          state.economia.dividaPib > 80 ? 'border-t-rose-500' : 'border-t-amber-500/80'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 tracking-widest font-mono uppercase font-semibold">
              Dívida Bruta / PIB
            </span>
            <span className={`text-[10px] font-mono font-bold ${
              state.economia.dividaPib > 80 ? 'text-rose-400' : 'text-amber-400'
            }`}>
              {state.economia.dividaPib > 80 ? '↑ Risco' : '↓ Estável'}
            </span>
          </div>
          <div className={`text-xl font-bold font-mono tabular-nums ${
            state.economia.dividaPib > 80 ? 'text-rose-400' : 'text-slate-100'
          }`}>
            {state.economia.dividaPib}%
          </div>
          {/* Micro Progress Bar with LRF Risk Ceiling Marker */}
          <div className="space-y-1 pt-0.5">
            <div className="relative w-full h-1.5 bg-[#060911] rounded-none overflow-hidden border border-slate-800">
              <div 
                className={`h-full transition-all ${state.economia.dividaPib > 80 ? 'bg-rose-500' : 'bg-amber-500'}`}
                style={{ width: `${Math.min(100, (state.economia.dividaPib / 110) * 100)}%` }}
              />
              {/* LRF Limit 80% Marker */}
              <div className="absolute top-0 bottom-0 left-[72.7%] w-[2px] bg-rose-500 z-10" title="Limite de Risco LRF (80%)" />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>Ref 60%</span>
              <span className="text-rose-400">Alerta 80%</span>
            </div>
          </div>
        </div>

        {/* Primary Surplus Panel */}
        <div className="bg-[#0c101d]/90 rounded-sm border border-slate-800/80 border-t-2 border-t-blue-500/80 p-3.5 shadow-2xl backdrop-blur-md space-y-2 shrink-0 w-64">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 tracking-widest font-mono uppercase font-semibold">
              Resultado Primário
            </span>
            <span className={`text-[10px] font-mono font-bold ${
              state.economia.superavitDeficit >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {state.economia.superavitDeficit >= 0 ? '↑ Superávit' : '↓ Déficit'}
            </span>
          </div>
          <div className={`text-xl font-bold font-mono tabular-nums ${
            state.economia.superavitDeficit >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {state.economia.superavitDeficit >= 0 ? `+R$ ${state.economia.superavitDeficit.toFixed(2)} Bi` : `-R$ ${Math.abs(state.economia.superavitDeficit).toFixed(2)} Bi`}
          </div>
          {/* Micro Gauge for Primary Result */}
          <div className="space-y-1 pt-0.5">
            <div className="relative w-full h-1.5 bg-[#060911] rounded-none overflow-hidden border border-slate-800">
              <div 
                className={`h-full transition-all ${state.economia.superavitDeficit >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                style={{ width: `${Math.min(100, Math.max(10, (Math.abs(state.economia.superavitDeficit) / 50) * 100))}%` }}
              />
              <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-slate-600 z-10" />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>Meta 0,00%</span>
              <span className="text-slate-300">LRF Anual</span>
            </div>
          </div>
        </div>

        {/* Exports Panel */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsComercioExteriorModalOpen(true);
          }}
          className="bg-[#0c101d]/90 rounded-sm border border-slate-800/80 border-t-2 border-t-emerald-500/80 p-3.5 shadow-2xl backdrop-blur-md space-y-2 hover:border-indigo-500/60 transition-all cursor-pointer group shrink-0 w-64"
          title="Clique para abrir os detalhes de Comércio Exterior"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 tracking-widest font-mono uppercase font-semibold group-hover:text-indigo-300">
              Exportações Totais
            </span>
            <span className="text-[10px] font-mono font-bold text-emerald-400">
              ↑ +2.1% vol
            </span>
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-100">
            +R$ {totalExportacoes.toFixed(0)} Bi
          </div>
          {/* Micro Trade Gauge */}
          <div className="space-y-1 pt-0.5">
            <div className="relative w-full h-1.5 bg-[#060911] rounded-none overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${Math.min(100, Math.max(20, (totalExportacoes / (totalExportacoes + 100)) * 100))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>Saldo: R$ {balancaComercialBi.toFixed(0)}Bi</span>
              <span className="text-indigo-400 underline uppercase">Balança</span>
            </div>
          </div>
        </div>

        {/* Exchange Rate Panel (Dólar) */}
        <div className="bg-[#0c101d]/90 rounded-sm border border-slate-800/80 border-t-2 border-t-[#d4af37] p-3.5 shadow-2xl backdrop-blur-md space-y-2 shrink-0 w-64">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 tracking-widest font-mono uppercase font-semibold">
              Câmbio (Dólar PTAX)
            </span>
            <span className="text-[10px] font-mono font-bold text-indigo-400">
              ↓ -0.04
            </span>
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-indigo-300">
            R$ {state.economia.dolar.toFixed(2)}
          </div>
          {/* Micro Reserves Bar */}
          <div className="space-y-1 pt-0.5">
            <div className="relative w-full h-1.5 bg-[#060911] rounded-none overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-indigo-500 transition-all"
                style={{ width: `${Math.min(100, (state.economia.reservaInternacional / 400) * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>Reserva US$ {state.economia.reservaInternacional}Bi</span>
              <span className="text-indigo-300">Bacen</span>
            </div>
          </div>
        </div>

        {/* Tax Burden Panel (Carga Tributária) */}
        <div className="bg-[#0c101d]/90 rounded-sm border border-slate-800/80 border-t-2 border-t-amber-500/80 p-3.5 shadow-2xl backdrop-blur-md space-y-2 shrink-0 w-64">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 tracking-widest font-mono uppercase font-semibold">
              Carga Tributária
            </span>
            <span className="text-[10px] font-mono font-bold text-amber-400">
              {state.impostoUnicoAtivo ? 'IVA Dual' : 'Tradicional'}
            </span>
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-100">
            {state.aliquotaImposto.toFixed(1)}%
          </div>
          {/* Micro Progress Bar */}
          <div className="space-y-1 pt-0.5">
            <div className="relative w-full h-1.5 bg-[#060911] rounded-none overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-amber-500 transition-all"
                style={{ width: `${Math.min(100, Math.max(20, ((state.aliquotaImposto - 25) / 15) * 100))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>Consumo: {(state.impostoConsumo ?? 15).toFixed(0)}%</span>
              <span className="text-amber-400">LOA Anual</span>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* PAINEL DE OBRAS EM ANDAMENTO (FILA FEDERAL, ESTADUAL E MUNICIPAL) */}
      {/* ======================================================== */}
      {(() => {
        const allConstrucoes = state.construcoesEmAndamento || [];
        
        const federalCount = allConstrucoes.filter(c => !c.esfera || c.esfera === 'federal').length;
        const estadualCount = allConstrucoes.filter(c => c.esfera === 'estadual').length;
        const municipalCount = allConstrucoes.filter(c => c.esfera === 'municipal').length;

        const construcoesFiltradas = allConstrucoes.filter(c => {
          if (obrasFilterEsfera === 'federal') return !c.esfera || c.esfera === 'federal';
          if (obrasFilterEsfera === 'estadual') return c.esfera === 'estadual';
          if (obrasFilterEsfera === 'municipal') return c.esfera === 'municipal';
          return true;
        });

        const totalCustoMensalObrasMi = construcoesFiltradas.reduce((acc, c) => {
          const val = c.custoManutencaoMensal > 1_000_000 
            ? c.custoManutencaoMensal / 1_000_000 
            : c.custoManutencaoMensal * 1000;
          return acc + val;
        }, 0);

        const displayedConstructions = construcoesFiltradas.slice(0, 24);

        return (
          <div className="bg-slate-900 rounded-lg p-3.5 border border-slate-800 space-y-3 shadow-lg">
            {/* Thin Obras Header Box */}
            <div 
              onClick={() => {
                sound.playClick();
                setIsObrasOpen(!isObrasOpen);
              }}
              className="bg-slate-950/80 rounded-md px-3.5 py-2.5 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer hover:border-amber-500/40 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded bg-amber-950/80 border border-amber-500/40 text-amber-400">
                  <HardHat size={18} />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-slate-100 font-cinzel">
                    🏗️ Fila Federativa de Construções
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-amber-950 border border-amber-700/60 text-amber-300 font-mono text-[11px] font-bold">
                    {allConstrucoes.length} em andamento
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap" onClick={e => e.stopPropagation()}>
                <div className="bg-slate-900 px-3 py-1 rounded border border-slate-800 text-[11px] text-slate-300">
                  Custeio {obrasFilterEsfera === 'todas' ? 'Geral' : obrasFilterEsfera.toUpperCase()}: <strong className="text-amber-400 font-mono">R$ {totalCustoMensalObrasMi.toFixed(0)} Mi/mês</strong>
                </div>

                <button
                  onClick={() => {
                    sound.playClick();
                    setFunilTargetProductId(undefined);
                    setIsFunilConstrucaoOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs transition-all cursor-pointer shadow"
                >
                  <HardHat size={14} />
                  <span>Construir</span>
                </button>

                <button
                  onClick={() => setIsObrasOpen(!isObrasOpen)}
                  className="text-slate-400 hover:text-slate-200 text-xs font-mono px-2 py-1 rounded bg-slate-800/80 cursor-pointer"
                >
                  {isObrasOpen ? '▲ Fechar Fila' : '▼ Abrir Fila'}
                </button>
              </div>
            </div>

            {/* Collapsible Queue */}
            {isObrasOpen && (
              <div className="space-y-3 pt-1">
                {/* Federative Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-mono border-b border-slate-800">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setObrasFilterEsfera('todas');
                    }}
                    className={`px-3 py-1.5 rounded-t-md font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      obrasFilterEsfera === 'todas'
                        ? 'bg-amber-500/20 text-amber-300 border-b-2 border-amber-400'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span>🏗️ Todas as Obras</span>
                    <span className="px-1.5 py-0.2 rounded bg-slate-950 text-[10px] font-bold">
                      {allConstrucoes.length}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      setObrasFilterEsfera('federal');
                    }}
                    className={`px-3 py-1.5 rounded-t-md font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      obrasFilterEsfera === 'federal'
                        ? 'bg-amber-500/20 text-amber-300 border-b-2 border-amber-400'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span>🏛️ Fila Federal (PAC)</span>
                    <span className="px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-700/50 text-[10px] font-bold">
                      {federalCount} / máx 10
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      setObrasFilterEsfera('estadual');
                    }}
                    className={`px-3 py-1.5 rounded-t-md font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      obrasFilterEsfera === 'estadual'
                        ? 'bg-sky-500/20 text-sky-300 border-b-2 border-sky-400'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span>🏢 Fila Estadual (Governadores)</span>
                    <span className="px-1.5 py-0.2 rounded bg-sky-950 text-sky-300 border border-sky-700/50 text-[10px] font-bold">
                      {estadualCount} (3/UF)
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      setObrasFilterEsfera('municipal');
                    }}
                    className={`px-3 py-1.5 rounded-t-md font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      obrasFilterEsfera === 'municipal'
                        ? 'bg-emerald-500/20 text-emerald-300 border-b-2 border-emerald-400'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <span>🏘️ Fila Municipal (Prefeituras)</span>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/50 text-[10px] font-bold">
                      {municipalCount} (1/Micro)
                    </span>
                  </button>
                </div>

                {construcoesFiltradas.length === 0 ? (
                  <div className="bg-[#060911]/80 rounded-sm border border-dashed border-slate-750 p-6 text-center space-y-3">
                    <div className="w-10 h-10 rounded bg-[#060911] border border-slate-800 flex items-center justify-center mx-auto text-amber-400">
                      <HardHat size={20} />
                    </div>
                    <h4 className="text-sm font-semibold text-slate-200 font-mono uppercase tracking-wider">
                      Nenhuma Obra {obrasFilterEsfera === 'todas' ? 'na Fila' : `na Fila ${obrasFilterEsfera.toUpperCase()}`}
                    </h4>
                    <p className="text-xs text-slate-400 max-w-lg mx-auto">
                      {obrasFilterEsfera === 'estadual'
                        ? 'Governadores com superávit em caixa podem autorizar obras estaduais em seus municípios para impulsionar o PIB estadual.'
                        : obrasFilterEsfera === 'municipal'
                          ? 'Prefeituras com caixa disponível realizam obras autônomas municipais para acelerar o desenvolvimento local.'
                          : 'Consigne indústrias, polos extrativos e serviços públicos nos municípios para acelerar a produção de insumos, gerar empregos e zerar déficits da balança comercial.'}
                    </p>
                    <div>
                      <button
                        onClick={() => {
                          sound.playClick();
                          setFunilTargetProductId(undefined);
                          setIsFunilConstrucaoOpen(true);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-sm bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer border border-amber-400/40"
                      >
                        <HardHat size={15} className="stroke-[2.5]" />
                        <span>Abrir Funil de Construção &amp; Licitação</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {displayedConstructions.map((item, index) => {
                        const ind = INDUSTRY_CATALOG_MAP[item.tipoIndustriaId];
                        const tempoTotal = ind?.tempoConstrucao || 4;
                        const mesesConcluidos = Math.max(0, tempoTotal - item.mesesRestantes);
                        const progresso = item.mesesRestantes <= 0 ? 100 : Math.max(0, Math.min(99, Math.round((mesesConcluidos / tempoTotal) * 100)));
                        const custoMi = (item.custoManutencaoMensal > 1_000_000
                          ? item.custoManutencaoMensal / 1_000_000
                          : item.custoManutencaoMensal * 1000).toFixed(0);

                        const esfera = item.esfera || (item.financiamento === 'local' ? 'municipal' : 'federal');
                        const esferaLabel = esfera === 'estadual'
                          ? `🏢 Estadual (${item.uf})`
                          : esfera === 'municipal'
                            ? `🏘️ Municipal (${item.nomeMunicipio || item.municipioId})`
                            : '🏛️ Federal (PAC)';

                        const autorFormatado = item.autorNome || (
                          esfera === 'estadual' ? `Governo de ${item.uf}` :
                          esfera === 'municipal' ? `Prefeitura de ${item.nomeMunicipio || item.municipioId}` : 'Governo Federal (PAC)'
                        );

                        return (
                          <div
                            key={item.id}
                            className={`bg-[#0c101d]/90 border rounded-sm p-3 space-y-2.5 transition-all shadow-sm relative group cursor-pointer ${
                              esfera === 'estadual'
                                ? 'border-sky-500/40 hover:border-sky-400'
                                : esfera === 'municipal'
                                  ? 'border-emerald-500/40 hover:border-emerald-400'
                                  : 'border-dashed border-slate-750 hover:border-amber-500/80'
                            }`}
                            onClick={() => {
                              sound.playClick();
                              if (onNavigateToMunicipality) {
                                onNavigateToMunicipality(item.uf, item.municipioId);
                              }
                            }}
                          >
                            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-amber-400 font-bold">
                              #{index + 1}
                            </div>
                            <div className="flex items-start justify-between gap-2 pr-6">
                              <div className="flex items-center gap-2.5">
                                <span className="text-2xl p-1.5 rounded bg-[#060911] border border-slate-800 shrink-0">
                                  {ind?.icone || '🏗️'}
                                </span>
                                <div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h4 className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition-colors line-clamp-1">
                                      {item.nomeIndustria || ind?.nome || 'Indústria'}
                                    </h4>
                                    <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-amber-950/60 border border-amber-700/50 text-amber-300 font-semibold uppercase">
                                      {item.uf}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5 flex-wrap">
                                    <MapPin size={12} className="text-slate-500 shrink-0" />
                                    <span className="truncate">
                                      {item.nomeMunicipio || 'Município'}{item.microrregiaoNome ? ` (${item.microrregiaoNome})` : ''}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border block whitespace-nowrap uppercase ${
                                  item.mesesRestantes <= 0
                                    ? 'text-emerald-300 bg-emerald-950/70 border-emerald-700/50'
                                    : 'text-amber-300 bg-amber-950/70 border-amber-700/50'
                                }`}>
                                  {item.mesesRestantes <= 0 ? 'Concluída' : `${Math.ceil(item.mesesRestantes)} ${Math.ceil(item.mesesRestantes) === 1 ? 'mês' : 'meses'}`}
                                </span>
                                <span className="block text-[10px] font-mono text-slate-400 mt-0.5">
                                  R$ {custoMi} Mi/mês
                                </span>
                              </div>
                            </div>

                            {/* Esfera Badge & Sponsor */}
                            <div className="flex items-center justify-between text-[10px] font-mono px-2 py-1 rounded bg-slate-950/90 border border-slate-800">
                              <span className={`font-bold ${
                                esfera === 'estadual' ? 'text-sky-300' :
                                esfera === 'municipal' ? 'text-emerald-300' : 'text-amber-300'
                              }`}>
                                {esferaLabel}
                              </span>
                              <span className="text-slate-400 truncate max-w-[140px]" title={autorFormatado}>
                                {autorFormatado}
                              </span>
                            </div>

                            {/* Progress bar */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                                <span className="uppercase tracking-wider text-[9px]">
                                  {item.status === 'em_obras' ? '⚡ Em Execução' : '⏳ Na Fila de Espera'}
                                </span>
                                <strong className="text-amber-400">{progresso}%</strong>
                              </div>
                              <div className="w-full bg-[#060911] rounded-none h-1.5 overflow-hidden border border-slate-800">
                                <div
                                  className={`h-full rounded-none transition-all duration-300 ${
                                    esfera === 'estadual'
                                      ? 'bg-gradient-to-r from-sky-600 via-sky-400 to-emerald-400'
                                      : esfera === 'municipal'
                                        ? 'bg-gradient-to-r from-emerald-600 via-teal-400 to-emerald-300'
                                        : 'bg-gradient-to-r from-amber-600 via-amber-400 to-emerald-400'
                                  }`}
                                  style={{ width: `${progresso}%` }}
                                />
                              </div>
                            </div>

                            {/* Actions Footer */}
                            <div className="flex items-center justify-between pt-1 border-t border-slate-850 text-[10px] font-mono">
                              <span className="text-emerald-400 font-semibold hover:underline flex items-center gap-1">
                                🔍 Inspecionar Município
                              </span>
                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  title="Diminuir nível ou cancelar obra"
                                  onClick={() => {
                                    sound.playClick();
                                    const res = decreaseOrCancelIndustryLevel(state, item.municipioId, item.nomeMunicipio);
                                    if (res.success) {
                                      if (onUpdateGameState) onUpdateGameState(res.updatedState);
                                      showLocalToast(`ℹ️ ${res.message}`);
                                    } else {
                                      showLocalToast(`⚠️ ${res.message}`);
                                    }
                                  }}
                                  className="w-5 h-5 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 font-black flex items-center justify-center cursor-pointer active:scale-95"
                                >
                                  <Minus size={11} />
                                </button>
                                {(() => {
                                  const obrasDesteMuni = (state.construcoesEmAndamento || []).filter(o => isSameMuni(o.municipioId, o.nomeMunicipio, item.municipioId, item.nomeMunicipio));
                                  const maxLvl = Math.max(...obrasDesteMuni.map(o => o.nivel || 1));
                                  return (
                                    <div className="flex items-center gap-1">
                                      <span className="text-slate-300 font-bold px-1">
                                        Nível {item.nivel || 1}
                                      </span>
                                      {obrasDesteMuni.length > 1 && (
                                        <span className="text-[9px] text-amber-400 font-bold" title={`Existem ${obrasDesteMuni.length} obras na fila para este município (Alvo Nível ${maxLvl})`}>
                                          (+{obrasDesteMuni.length - 1} na fila)
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}
                                <button
                                  type="button"
                                  title="Aumentar +1 Nível de Expansão"
                                  onClick={() => {
                                    sound.playClick();
                                    const res = queueIndustryConstruction(state, {
                                      uf: item.uf,
                                      microrregiaoId: item.microrregiaoId,
                                      municipioId: item.municipioId,
                                      tipoIndustriaId: item.tipoIndustriaId,
                                      nomeMunicipio: item.nomeMunicipio,
                                      microrregiaoNome: item.microrregiaoNome,
                                      esfera: item.esfera || (item.financiamento === 'local' ? 'municipal' : 'federal')
                                    });
                                    if (res.success) {
                                      if (onUpdateGameState) onUpdateGameState(res.updatedState);
                                      showLocalToast(`✅ ${res.message}`);
                                    } else {
                                      showLocalToast(`⚠️ ${res.message}`);
                                    }
                                  }}
                                  className="w-5 h-5 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 font-black flex items-center justify-center cursor-pointer active:scale-95 shadow"
                                >
                                  <Plus size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    sound.playClick();
                                    const res = cancelObraById(state, item.id);
                                    if (res.success) {
                                      if (onUpdateGameState) onUpdateGameState(res.updatedState);
                                      showLocalToast(`🗑️ ${res.message}`);
                                    } else {
                                      showLocalToast(`⚠️ ${res.message}`);
                                    }
                                  }}
                                  className="ml-1 px-2 py-0.5 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 font-bold transition-all cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {construcoesFiltradas.length > 24 && (
                      <div className="text-center pt-2">
                        <button
                          onClick={() => {
                            sound.playClick();
                            setShowAllObrasModal(true);
                          }}
                          className="px-5 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold text-xs font-mono uppercase tracking-wider transition-all shadow cursor-pointer"
                        >
                          📂 Ver todas as construções ({construcoesFiltradas.length} total)
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Modal for viewing all constructions if > 24 */}
            {showAllObrasModal && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-[#0c101d] border border-slate-700 rounded-xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in duration-200">
                  <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
                    <h3 className="text-sm font-bold text-slate-100 font-cinzel flex items-center gap-2">
                      <span>🏗️ Todas as Construções ({construcoesFiltradas.length} Obras)</span>
                    </h3>
                    <button
                      onClick={() => setShowAllObrasModal(false)}
                      className="text-slate-400 hover:text-white px-2.5 py-1 rounded bg-slate-900 border border-slate-800 font-mono text-xs cursor-pointer"
                    >
                      ✕ Fechar
                    </button>
                  </div>

                  <div className="p-5 overflow-y-auto space-y-3 flex-1">
                    <p className="text-xs text-slate-400 mb-2">
                      Fila federativa de obras (Federal: até 10 simultâneas no país; Estadual: até 3 simultâneas por UF; Municipal: 1 simultânea por cidade).
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {construcoesFiltradas.map((item, index) => {
                        const ind = INDUSTRY_CATALOG_MAP[item.tipoIndustriaId];
                        const tempoTotal = ind?.tempoConstrucao || 4;
                        const mesesConcluidos = Math.max(0, tempoTotal - item.mesesRestantes);
                        const progresso = item.mesesRestantes <= 0 ? 100 : Math.max(0, Math.min(99, Math.round((mesesConcluidos / tempoTotal) * 100)));

                        return (
                          <div
                            key={item.id}
                            className="bg-[#060911] border border-slate-800 hover:border-amber-500/80 rounded p-3 space-y-2 relative cursor-pointer group transition-all"
                            onClick={() => {
                              sound.playClick();
                              setShowAllObrasModal(false);
                              if (onNavigateToMunicipality) {
                                onNavigateToMunicipality(item.uf, item.municipioId);
                              }
                            }}
                          >
                            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-amber-400 font-bold">
                              #{index + 1}
                            </div>
                            <div className="flex items-center gap-2 pr-6">
                              <span className="text-xl p-1 rounded bg-slate-900 border border-slate-800">
                                {ind?.icone || '🏗️'}
                              </span>
                              <div>
                                <h4 className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition-colors">{item.nomeIndustria || ind?.nome || 'Indústria'}</h4>
                                <span className="text-[10px] font-mono text-amber-400">{item.nomeMunicipio} ({item.uf})</span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                              <span>Restante: {item.mesesRestantes <= 0 ? 'Concluída' : `${item.mesesRestantes} meses`}</span>
                              <strong className="text-amber-400">{progresso}%</strong>
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-slate-850 text-[10px] font-mono">
                              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                                🔍 Inspecionar
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  sound.playClick();
                                  const res = cancelObraById(state, item.id);
                                  if (res.success && onUpdateGameState) {
                                    onUpdateGameState(res.updatedState);
                                  }
                                }}
                                className="px-2 py-0.5 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 font-bold transition-all cursor-pointer"
                              >
                                Cancelar Obra
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ======================================================== */}
      {/* 60 DYNAMIC ECONOMY SEGMENTS MATRIX */}
      {/* ======================================================== */}
      <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 space-y-6">
        {/* Title & Stats Summary Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="text-amber-400" size={20} />
              <h2 className="text-lg font-bold text-slate-100 font-cinzel">
                Matriz de Insumo-Produto (60 Segmentos)
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Cada segmento necessita de 1 insumo gerado por outro setor. Se o insumo nacional for insuficiente, o setor precisa importar com sobrecusto. Excedentes são exportados gerando receita de comércio exterior.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800/80">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Produção Total</span>
              <span className="text-sm font-bold font-mono text-emerald-400">R$ {totalProducao.toFixed(0)} Bi</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Empregos Totais</span>
              <span className="text-sm font-bold font-mono text-amber-300">{totalEmpregos.toFixed(1)} Mi</span>
            </div>
            <div className="bg-sky-950/40 p-1.5 rounded border border-sky-900/60">
              <span className="text-[10px] text-sky-400 font-semibold uppercase tracking-wider block">🏛️ Manutenção União</span>
              <span className="text-sm font-bold font-mono text-sky-300">R$ {totalCustoPublicoUniaoBi.toFixed(0)} Bi/ano</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Atendimento Povo</span>
              <span className="text-sm font-bold font-mono text-indigo-300">{avgAtendimento}%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Eficiência Média</span>
              <span className="text-sm font-bold font-mono text-cyan-400">{avgEficiencia}%</span>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* PAINEL DE DIAGNÓSTICO DE GARGALOS (MAPEAMENTO RAIZ)      */}
        {/* ======================================================== */}
        {(() => {
          // Helper to trace downstream descendants of a segment inside render
          const localGetDescendants = (startId: string): string[] => {
            const visited = new Set<string>();
            const queue: string[] = [startId];
            while (queue.length > 0) {
              const currId = queue.shift()!;
              const children = segments.filter(s => s.insumoRequeridoId === currId);
              for (const child of children) {
                if (!visited.has(child.id)) {
                  visited.add(child.id);
                  queue.push(child.id);
                }
              }
            }
            return Array.from(visited);
          };

          const bottlenecks = segments
            .filter(seg => {
              if (seg.saldoComercialBi >= 0) return false;
              if (!seg.insumoRequeridoId) return true;
              const upstream = segmentMap.get(seg.insumoRequeridoId);
              return !upstream || upstream.saldoComercialBi >= 0;
            })
            .map(seg => {
              const descendants = localGetDescendants(seg.id);
              const deficitDescendants = descendants.filter(id => {
                const s = segmentMap.get(id);
                return s && s.saldoComercialBi < 0;
              });
              const impactedNames = deficitDescendants
                .map(id => segmentMap.get(id)?.nome || '')
                .filter(Boolean);

              const deficitValue = Math.abs(seg.saldoComercialBi);
              let severity: 'high' | 'medium' | 'low' = 'low';
              if (deficitValue > 40 || deficitDescendants.length >= 3) {
                severity = 'high';
              } else if (deficitValue > 15 || deficitDescendants.length >= 1) {
                severity = 'medium';
              }

              return {
                segment: seg,
                deficitValue,
                impactedCount: deficitDescendants.length,
                impactedNames,
                severity
              };
            })
            .sort((a, b) => {
              const severityOrder = { high: 3, medium: 2, low: 1 };
              if (severityOrder[a.severity] !== severityOrder[b.severity]) {
                return severityOrder[b.severity] - severityOrder[a.severity];
              }
              return b.deficitValue - a.deficitValue;
            });

          if (bottlenecks.length === 0) return null;

          return (
            <div className="bg-[#0b0e17] border border-slate-800/90 rounded-sm shadow-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="text-amber-500/80" size={18} />
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 font-cinzel">
                      Diagnóstico de Gargalos de Cadeia (Mapeamento Raiz)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Identificação das causas raízes de desabastecimento de matérias-primas e insumos estruturantes no país.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                  {bottlenecks.length} Gargalos Primários
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {bottlenecks.slice(0, 6).map(({ segment, deficitValue, impactedCount, impactedNames, severity }) => {
                  const isHigh = severity === 'high';
                  const isMedium = severity === 'medium';
                  const badgeColor = isHigh 
                    ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                    : isMedium 
                    ? 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                    : 'bg-slate-900 text-slate-400 border-slate-800';

                  const badgeLabel = isHigh ? 'Severo' : isMedium ? 'Moderado' : 'Monitoramento';

                  return (
                    <div 
                      key={segment.id} 
                      className="bg-slate-900/60 border border-slate-800/80 rounded-sm p-3 flex flex-col justify-between gap-3 hover:border-slate-700 transition-all duration-200"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{segment.icone}</span>
                            <div>
                              <h4 className="text-xs font-bold text-white leading-tight">{segment.nome}</h4>
                              <span className="text-[10px] text-slate-500 font-mono">Produto: {segment.produtoGerado}</span>
                            </div>
                          </div>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${badgeColor} uppercase tracking-wider font-mono`}>
                            {badgeLabel}
                          </span>
                        </div>

                        <div className="space-y-1 text-[11px]">
                          <div className="flex justify-between font-mono">
                            <span className="text-slate-400">Déficit Raiz:</span>
                            <strong className="text-rose-400">-R$ {deficitValue.toFixed(1)} Bi/ano</strong>
                          </div>

                          <div className="pt-1.5 border-t border-slate-800/50">
                            <span className="text-slate-400 block font-semibold text-[10px] uppercase tracking-wider">Impacto Downstream (Clientes):</span>
                            {impactedCount > 0 ? (
                              <div className="text-[10px] text-amber-300/90 leading-normal font-mono">
                                <span>Gargalo Primário: Falta de {segment.produtoGerado} &rarr; Impacta {impactedCount} {impactedCount === 1 ? 'indústria derivada' : 'indústrias derivadas'}</span>
                                <span className="block text-slate-500 truncate mt-0.5">({impactedNames.slice(0, 3).join(', ')}{impactedNames.length > 3 ? '...' : ''})</span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic block">Impacta diretamente apenas o consumo de mercado final.</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          sound.playClick();
                          setFunilTargetProductId(segment.id);
                          setIsFunilConstrucaoOpen(true);
                        }}
                        className="w-full py-1.5 px-2 rounded-sm bg-amber-500/10 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <HardHat size={12} className="stroke-[2.5]" />
                        <span>Licitar Fábrica no PAC</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Sector Tabs & Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Tabs Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800 overflow-x-auto">
            <button
              onClick={() => { sound.playClick(); setActiveFilter('todos'); }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'todos' 
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              Todos ({segments.length})
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('publicos'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'publicos' 
                  ? 'bg-sky-600 text-white shadow-md font-bold' 
                  : 'text-sky-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Landmark size={14} className="text-sky-400" />
              <span>🏛️ Públicos / União ({publicosCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('privados'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'privados' 
                  ? 'bg-slate-700 text-white shadow-md font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Building2 size={14} className="text-slate-400" />
              <span>🏢 Privados ({privadosCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('primario'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'primario' 
                  ? 'bg-emerald-600 text-white shadow-md font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Wheat size={14} className="text-emerald-400" />
              <span>Primário ({primariosCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('secundario'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'secundario' 
                  ? 'bg-amber-600 text-white shadow-md font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Factory size={14} className="text-amber-400" />
              <span>Secundário ({secundariosCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('terciario'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'terciario' 
                  ? 'bg-indigo-600 text-white shadow-md font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ShoppingBag size={14} className="text-indigo-400" />
              <span>Terciário ({terciariosCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('exportadores'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'exportadores' 
                  ? 'bg-emerald-700 text-white shadow-md font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ArrowUpRight size={14} className="text-emerald-400" />
              <span>Exportadores ({exportadoresCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('deficitarios'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'deficitarios' 
                  ? 'bg-rose-700 text-white shadow-md font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ArrowDownRight size={14} className="text-rose-400" />
              <span>Déficit/Importadores ({deficitariosCount})</span>
            </button>

            {insumosCriticosCount > 0 && (
              <button
                onClick={() => { sound.playClick(); setActiveFilter('insumo_critico'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === 'insumo_critico' 
                    ? 'bg-amber-600 text-white shadow-md font-bold' 
                    : 'text-amber-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <AlertTriangle size={14} />
                <span>Gargalo de Insumo ({insumosCriticosCount})</span>
              </button>
            )}

            <button
              onClick={() => { sound.playClick(); setActiveFilter('insumo_critico_faltante'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'insumo_critico_faltante' 
                  ? 'bg-rose-600 text-white shadow-md font-bold' 
                  : 'text-rose-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <AlertTriangle size={14} />
              <span>Insumos Críticos Faltantes ({insumosCriticosFaltantesCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('gargalo_capacidade'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'gargalo_capacidade' 
                  ? 'bg-orange-600 text-white shadow-md font-bold' 
                  : 'text-orange-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Factory size={14} />
              <span>Gargalo de Capacidade Fabril ({gargaloCapacidadeCount})</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveFilter('maior_deficit_import'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === 'maior_deficit_import' 
                  ? 'bg-red-700 text-white shadow-md font-bold' 
                  : 'text-red-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <TrendingUp size={14} />
              <span>Maior Déficit de Importação ({maiorDeficitCount})</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px]">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-500" />
            <input 
              type="text"
              placeholder="Buscar segmento, produto, insumo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Action Points Notice */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span 
              className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 font-mono"
              title={
                state.detalhesRolagemAcoes
                  ? `Rolagem: ${state.detalhesRolagemAcoes.tipo} -> [${
                      state.detalhesRolagemAcoes.tipo === '1d6+1d12'
                        ? `${state.detalhesRolagemAcoes.d6_1} e ${state.detalhesRolagemAcoes.d12}`
                        : `${state.detalhesRolagemAcoes.d6_1} e ${state.detalhesRolagemAcoes.d6_2}`
                    }] = ${state.detalhesRolagemAcoes.total}`
                  : ''
              }
            >
              ⚡ {state.acoesRestantes} / {state.acoesMaximasTurno} Ações de Governo Restantes
            </span>
            <span>Intervenções estatais consomem 1 Ação Presidencial para expandir insumos ou baixar preços.</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => {
                sound.playClick();
                setFunilTargetProductId(undefined);
                setIsFunilConstrucaoOpen(true);
              }}
              className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Abrir o Orientador de Investimentos Industriais em 4 Etapas"
            >
              <HardHat size={14} className="stroke-[2.5]" />
              <span>🏗️ Construir Fábrica (PAC)</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setIsComercioExteriorModalOpen(true);
              }}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 underline cursor-pointer"
            >
              <Globe size={13} />
              <span>Ver Balança de Exportações</span>
            </button>
            <span className="text-slate-400 text-[11px] font-mono">
              Orçamento Livre: <strong className="text-emerald-400">R$ {state.economia.orcamentoLivre} Bi</strong>
            </span>
          </div>
        </div>

        {/* Grid of Segments */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full">
          {filteredSegments.map((seg) => {
            const isPrimario = seg.setor === 'primario';
            const isSecundario = seg.setor === 'secundario';

            const sectorBadgeColor = isPrimario 
              ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60'
              : isSecundario
              ? 'bg-amber-950/80 text-amber-300 border-amber-800/60'
              : 'bg-indigo-950/80 text-indigo-300 border-indigo-800/60';

            const sectorLabel = isPrimario ? 'Primário' : isSecundario ? 'Secundário' : 'Terciário';

            // Find provider segment name
            const providerSeg = segmentMap.get(seg.insumoRequeridoId);
            const providerName = providerSeg ? providerSeg.nome : 'Mercado Interno';

            // Consumer class badge
            const classLabel = 
              seg.classeConsumidoraPrincipal === 'classe_de' ? 'Classe DE (Baixa Renda)' :
              seg.classeConsumidoraPrincipal === 'classe_c' ? 'Classe C (Média)' :
              seg.classeConsumidoraPrincipal === 'classe_ab' ? 'Classe AB (Alta Renda)' : 'Todas as Classes';

            return (
              <div 
                key={seg.id}
                id={`segment-card-${seg.id}`}
                className="min-w-0 w-full overflow-hidden p-4 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg transition-all flex flex-col justify-between gap-4 group shadow-md duration-300"
                onMouseEnter={(e) => {
                  setHoveredSegmentId(seg.id);
                  setTooltipPosition({ x: e.clientX, y: e.clientY });
                }}
                onMouseMove={(e) => {
                  setTooltipPosition({ x: e.clientX, y: e.clientY });
                }}
                onMouseLeave={() => {
                  setHoveredSegmentId(null);
                }}
              >
                {/* Header Segment info */}
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <IndustryCardImage
                        id={seg.id}
                        name={seg.nome}
                        category={isPrimario ? 'primario_extrativo' : isSecundario ? 'industria_base' : 'servicos_sociais'}
                        fallbackIcon={seg.icone}
                        size="md"
                        showBadgeIcon={true}
                        className="rounded-lg shadow group-hover:scale-105 transition-transform"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-slate-100 text-sm group-hover:text-amber-300 transition-colors">
                            {seg.nome}
                          </h3>
                          {state.debugMode && <DebugBadge id={seg.id} />}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-semibold border ${sectorBadgeColor} uppercase tracking-wider`}>
                            {sectorLabel}
                          </span>
                          {seg.natureza === 'publico' ? (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-950 text-sky-300 border border-sky-800/80 flex items-center gap-1" title="Segmento essencial mantido e financiado pelo orçamento da União">
                              🏛️ Público (União)
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-slate-900 text-slate-400 border border-slate-800 flex items-center gap-1">
                              🏢 Privado
                            </span>
                          )}
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-slate-900 text-slate-400 border border-slate-800">
                            Eficiência: <strong className={seg.eficienciaProducaoPct >= 100 ? 'text-emerald-400' : 'text-amber-400'}>{seg.eficienciaProducaoPct}%</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => { sound.playClick(); setSelectedSegment(seg); }}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs"
                      title="Detalhar Cadeia de Insumos"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  {/* Interconnected Input-Output Dependency Box */}
                  <div className="bg-slate-900/80 rounded-lg p-2.5 border border-slate-800 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between text-slate-200 flex-wrap gap-1">
                      <span className="flex items-center gap-1 flex-wrap">
                        <strong className="text-slate-400 font-semibold">📦 Produto Gerado:</strong> {seg.produtoGerado}
                        {state.debugMode && <DebugBadge id={seg.produtoGerado} label="Prod:" />}
                      </span>
                    </div>

                    {/* Required Input & Supplier */}
                    <div className="pt-1 border-t border-slate-800/80 flex items-start justify-between gap-1">
                      <div>
                        <span className="text-slate-400 font-semibold block">🔄 Insumo Necessário:</span>
                        <div className="flex items-center gap-1 flex-wrap">
                          <button
                            onClick={() => handleJumpToSegment(seg.insumoRequeridoId)}
                            className="text-left font-medium text-amber-300 hover:text-amber-200 hover:underline flex items-center gap-1 group/btn cursor-pointer"
                            title={`Ver segmento fornecedor: ${providerName}`}
                          >
                            <span>{seg.insumoNome}</span>
                            <ExternalLink size={12} className="opacity-70 group-hover/btn:opacity-100 group-hover/btn:translate-x-0.5 transition-all text-amber-400" />
                          </button>
                          {state.debugMode && <DebugBadge id={seg.insumoRequeridoId} label="Insumo:" />}
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          Demanda: R$ {seg.demandaInsumoBi} Bi/ano (Fornecedor:{' '}
                          <button
                            onClick={() => handleJumpToSegment(seg.insumoRequeridoId)}
                            className="text-amber-400/90 hover:text-amber-300 underline font-semibold cursor-pointer"
                            title={`Ir para segmento ${providerName}`}
                          >
                            {providerName}
                          </button>)
                        </span>
                      </div>

                      <div className="text-right">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                          seg.suprimentoInsumoPct >= 100 
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800' 
                            : 'bg-rose-950/80 text-rose-300 border-rose-800'
                        }`}>
                          {seg.suprimentoInsumoPct >= 100 ? '100% Nacional' : `${seg.suprimentoInsumoPct}% (Gargalo)`}
                        </span>
                      </div>
                    </div>

                    {/* Trade Balance / Export / Import status */}
                    <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                      <span className="text-slate-400">Comércio Exterior:</span>
                      {seg.saldoComercialBi > 0 ? (
                        <span className="font-mono font-bold text-emerald-400 flex items-center gap-0.5">
                          <ArrowUpRight size={12} /> Exportado: +R$ {seg.saldoComercialBi} Bi
                        </span>
                      ) : seg.saldoComercialBi < 0 ? (
                        <span className="font-mono font-bold text-rose-400 flex items-center gap-0.5">
                          <ArrowDownRight size={12} /> Importado: -R$ {Math.abs(seg.saldoComercialBi)} Bi
                        </span>
                      ) : (
                        <span className="font-mono text-slate-400">Equilibrado</span>
                      )}
                    </div>

                    {/* Union Public Budget Guarantee */}
                    {seg.natureza === 'publico' && (
                      <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                        <span className="text-sky-300 font-semibold flex items-center gap-1">🏛️ Financiado pela União:</span>
                        <span className="font-mono font-bold text-sky-200">R$ {seg.custoManutencaoUniaoBi} Bi/ano</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-800/60 text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Produção Anual</span>
                    <strong className="text-xs font-mono font-bold text-emerald-400">
                      R$ {seg.producaoAnualBi} Bi
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Empregos</span>
                    <strong className="text-xs font-mono font-bold text-amber-300">
                      {seg.empregosMilhoes} Mi
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Índice Preço</span>
                    <strong className={`text-xs font-mono font-bold ${seg.indicePreco > 108 ? 'text-rose-400' : 'text-slate-200'}`}>
                      {seg.indicePreco} pts
                    </strong>
                  </div>
                </div>

                {/* Population Satisfaction Bar & Demographic Target */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">{classLabel}:</span>
                    <span className="font-mono font-bold text-indigo-300">{seg.nivelAtendimentoPopulacao}% Cobertura</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="bg-gradient-to-r from-amber-500 via-indigo-500 to-emerald-400 h-full transition-all duration-500" 
                      style={{ width: `${seg.nivelAtendimentoPopulacao}%` }}
                    />
                  </div>
                </div>

                {/* Active Badges */}
                <div className="flex flex-wrap gap-1 text-[10px]">
                  {seg.incentivoFiscalAtivo && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      🏷️ Incentivo Fiscal
                    </span>
                  )}
                  {seg.creditoBndesAtivo && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                      🏦 Crédito BNDES
                    </span>
                  )}
                  {seg.investimentoEstruturanteAtivo && (
                    <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                      ⚡ Estruturante
                    </span>
                  )}
                  {seg.insumosImportadosGoverno && (
                    <span className="px-1.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                      🚢 Insumo Importado (Reservas USD)
                    </span>
                  )}
                  {seg.reservaInsumoEstocadaBRL && seg.reservaInsumoEstocadaBRL > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      🔋 Estoque Estratégico Ativo (R$ {seg.reservaInsumoEstocadaBRL.toFixed(2)} Bi)
                    </span>
                  )}
                  {seg.subvencaoGovernoBi && seg.subvencaoGovernoBi > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                      💸 Subvenção R$ {seg.subvencaoGovernoBi} Bi
                    </span>
                  )}
                </div>

                {/* Government Action Buttons & Direct Construction */}
                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase text-slate-400">
                      Intervenções (1 Ação):
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        setFunilTargetProductId(seg.id);
                        setIsFunilConstrucaoOpen(true);
                      }}
                      className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
                      title={`Construir ou expandir fábrica de ${seg.nome} em um município`}
                    >
                      <HardHat size={11} className="stroke-[2.5]" />
                      <span>Construir</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      disabled={state.acoesRestantes <= 0}
                      onClick={() => {
                        sound.playClick();
                        if (onGovernmentActionOnSegment) {
                          onGovernmentActionOnSegment(seg.id, 'incentivo_fiscal');
                        }
                      }}
                      className={`px-2 py-1.5 rounded text-[11px] font-medium border transition-all text-left flex items-center justify-between ${
                        seg.incentivoFiscalAtivo 
                          ? 'bg-emerald-900/60 border-emerald-600 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800'
                      } disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                      <span>🏷️ Isenção Fiscal</span>
                      <span className="font-mono text-[9px] text-slate-400">+Eficiência</span>
                    </button>

                    <button
                      disabled={state.acoesRestantes <= 0 || seg.creditoBndesAtivo}
                      onClick={() => {
                        sound.playClick();
                        if (onGovernmentActionOnSegment) {
                          onGovernmentActionOnSegment(seg.id, 'credito_bndes');
                        }
                      }}
                      className="px-2 py-1.5 rounded text-[11px] font-medium border bg-slate-900 border-slate-800 text-slate-300 hover:border-amber-600/60 hover:text-amber-300 hover:bg-slate-800 transition-all text-left flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>🏦 Crédito BNDES</span>
                      <span className="font-mono text-[9px] text-slate-400">+Insumos</span>
                    </button>

                    <button
                      disabled={state.acoesRestantes <= 0 || state.economia.orcamentoLivre < 2.0}
                      onClick={() => {
                        sound.playClick();
                        if (onGovernmentActionOnSegment) {
                          onGovernmentActionOnSegment(seg.id, 'subvencao', 2.0);
                        }
                      }}
                      className="px-2 py-1.5 rounded text-[11px] font-medium border bg-slate-900 border-slate-800 text-slate-300 hover:border-rose-600/60 hover:text-rose-300 hover:bg-slate-800 transition-all text-left flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>💸 Subvenção</span>
                      <span className="font-mono text-[9px] text-slate-400">R$2 Bi</span>
                    </button>

                    <button
                      disabled={state.acoesRestantes <= 0 || state.economia.orcamentoLivre < 3.0 || seg.investimentoEstruturanteAtivo}
                      onClick={() => {
                        sound.playClick();
                        if (onGovernmentActionOnSegment) {
                          onGovernmentActionOnSegment(seg.id, 'investimento_estruturante');
                        }
                      }}
                      className="px-2 py-1.5 rounded text-[11px] font-medium border bg-slate-900 border-slate-800 text-slate-300 hover:border-indigo-600/60 hover:text-indigo-300 hover:bg-slate-800 transition-all text-left flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>⚡ Estruturante</span>
                      <span className="font-mono text-[9px] text-slate-400">R$3 Bi</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Modal for Selected Segment */}
      {selectedSegment && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3.5">
                <IndustryCardImage
                  id={selectedSegment.id}
                  name={selectedSegment.nome}
                  category={selectedSegment.setor === 'primario' ? 'primario_extrativo' : selectedSegment.setor === 'secundario' ? 'industria_base' : 'servicos_sociais'}
                  fallbackIcon={selectedSegment.icone}
                  size="lg"
                  showBadgeIcon={true}
                  className="rounded-xl border border-slate-700 shadow-md"
                />
                <div>
                  <h3 className="text-lg font-bold text-white font-cinzel">{selectedSegment.nome}</h3>
                  <span className="text-xs text-amber-400 uppercase tracking-wider font-mono">
                    Setor {selectedSegment.setor.toUpperCase()} • Eficiência: {selectedSegment.eficienciaProducaoPct}%
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedSegment(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Supply Chain Details */}
            <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 font-bold block mb-0.5">📦 Produto Final Gerado:</span>
                <p className="text-emerald-300 font-medium">{selectedSegment.produtoGerado}</p>
              </div>

              <div>
                <span className="text-slate-400 font-bold block mb-1">🔄 Insumo Requerido (Matéria-prima):</span>
                <button
                  onClick={() => handleJumpToSegment(selectedSegment.insumoRequeridoId)}
                  className="w-full text-left font-medium text-amber-300 hover:text-amber-200 flex items-center justify-between gap-2 bg-amber-950/40 hover:bg-amber-900/50 px-3 py-2 rounded-lg border border-amber-800/60 transition-colors my-1 group/btn cursor-pointer"
                  title={`Ir para o segmento fornecedor: ${segmentMap.get(selectedSegment.insumoRequeridoId)?.nome || 'Mercado Interno'}`}
                >
                  <div>
                    <span className="block text-xs font-bold text-amber-200">{selectedSegment.insumoNome}</span>
                    <span className="text-[11px] text-slate-300">
                      Fornecido pelo segmento: <strong className="text-amber-400 font-semibold">{segmentMap.get(selectedSegment.insumoRequeridoId)?.nome || 'Mercado Interno'}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-amber-400 font-bold shrink-0">
                    <span>Ir ao Segmento</span>
                    <ExternalLink size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
                  </div>
                </button>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Demanda Anual de Insumo: R$ {selectedSegment.demandaInsumoBi} Bi | Suprimento Nacional: <strong>{selectedSegment.suprimentoInsumoPct}%</strong>
                </span>
                {selectedSegment.custoImportacaoExtraBi > 0 && (
                  <span className="text-[11px] text-rose-400 font-mono mt-0.5 block">
                    ⚠️ Déficit de Insumo! Custos de Importação Extra: R$ {selectedSegment.custoImportacaoExtraBi} Bi/ano.
                  </span>
                )}
              </div>

              <div>
                <span className="text-amber-400 font-bold block mb-0.5">👥 Serviço/Produto Entregue ao Cidadão:</span>
                <p className="text-slate-200">{selectedSegment.servicoPopulacao}</p>
              </div>
            </div>

            {/* Ownership & State Funding Nature Box */}
            <div className={`p-3.5 rounded-xl border text-xs space-y-1 ${
              selectedSegment.natureza === 'publico' 
                ? 'bg-sky-950/60 border-sky-800/80 text-sky-100' 
                : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5 text-sm">
                  {selectedSegment.natureza === 'publico' ? '🏛️ Segmento Público Estatal (Financiado pela União)' : '🏢 Segmento de Iniciativa Privada'}
                </span>
                {selectedSegment.natureza === 'publico' && (
                  <span className="font-mono font-bold text-sky-300 text-xs bg-sky-900/80 px-2 py-0.5 rounded border border-sky-700">
                    Custo União: R$ {selectedSegment.custoManutencaoUniaoBi} Bi/ano
                  </span>
                )}
              </div>
              <p className="text-[11px] opacity-90 leading-relaxed pt-1">
                {selectedSegment.natureza === 'publico'
                  ? 'Representa uma despesa pública essencial mantida diretamente pela União. O orçamento federal custeia sua infraestrutura, pessoal e operação para assegurar serviços fundamentais à sociedade e estabilidade à economia.'
                  : 'Gerido e mantido pela iniciativa privada através de investimento de capital livre, operando sob dinâmicas comerciais, oferta e demanda do mercado.'}
              </p>
            </div>

            {/* Performance Indicators */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Capacidade Máxima</span>
                <strong className="text-sm font-mono text-emerald-400">R$ {selectedSegment.capacidadeMaxBi} Bi/Ano</strong>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Balança Comercial</span>
                <strong className={`text-sm font-mono ${selectedSegment.saldoComercialBi >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {selectedSegment.saldoComercialBi >= 0 
                    ? `+R$ ${selectedSegment.saldoComercialBi} Bi` 
                    : `-R$ ${Math.abs(selectedSegment.saldoComercialBi)} Bi`}
                </strong>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Caixa Acumulado</span>
                <strong className="text-sm font-mono text-amber-400">R$ {selectedSegment.caixaBi ?? 0} Bi</strong>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Salário Médio Setorial</span>
                <strong className="text-sm font-mono text-indigo-300">R$ {selectedSegment.salarioMedioSegmento ?? 3000}</strong>
              </div>
            </div>

            {/* Direct PAC Factory Construction Action */}
            <div className="p-3.5 bg-amber-950/40 border border-amber-500/40 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <HardHat size={15} /> Expansão Industrial PAC
                </span>
                <span className="text-[10px] text-amber-400/80 font-mono font-bold">+1 Nível Municipal</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Instale ou expanda uma planta deste segmento em municípios com alta vocação regional, logística integrada e slots livres.
              </p>
              <button
                onClick={() => {
                  sound.playClick();
                  const prodId = selectedSegment.id;
                  setSelectedSegment(null);
                  setFunilTargetProductId(prodId);
                  setIsFunilConstrucaoOpen(true);
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-[0.98]"
              >
                <HardHat size={14} className="stroke-[2.5]" />
                <span>Construir / Expandir Planta Industrial no Brasil</span>
              </button>
            </div>

            <button
              onClick={() => setSelectedSegment(null)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl transition-colors text-xs uppercase tracking-wider cursor-pointer"
            >
              Fechar Detalhes
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL DE BALANÇA COMERCIAL & COMÉRCIO EXTERIOR */}
      {/* ======================================================== */}
      {isComercioExteriorModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 bg-slate-950/90 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-950 border border-indigo-700/60 text-indigo-400">
                  <Globe size={22} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100 font-cinzel">
                    Balança Comercial & Comércio Exterior
                  </h3>
                  <p className="text-xs text-slate-400">
                    Exportações líquidas, importações de insumos estratégicos e balança de pagamentos.
                  </p>
                </div>
              </div>

              {/* Indicators Summary Bar */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-xs">
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Saldo Comercial</span>
                  <strong className={`text-xs ${balancaComercialBi >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {balancaComercialBi >= 0 ? `+R$ ${balancaComercialBi.toFixed(1)} Bi` : `-R$ ${Math.abs(balancaComercialBi).toFixed(1)} Bi`}
                  </strong>
                </div>

                <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-xs">
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Reservas Cambiais</span>
                  <strong className="text-indigo-300 text-xs">
                    US$ {(state.economia.reservaInternacional || 345.0).toFixed(2)} Bi
                  </strong>
                </div>

                <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-xs">
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Câmbio</span>
                  <strong className="text-amber-400 text-xs">
                    R$ {state.economia.dolar.toFixed(2)} / US$
                  </strong>
                </div>

                <button
                  onClick={() => setIsComercioExteriorModalOpen(false)}
                  className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors ml-1"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Modal Tabs Header */}
            <div className="flex items-center gap-2 px-5 pt-3 border-b border-slate-800 bg-slate-950/40">
              <button
                onClick={() => {
                  sound.playClick();
                  setComercioModalTab('balanca');
                }}
                className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
                  comercioModalTab === 'balanca'
                    ? 'border-indigo-500 text-indigo-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Boxes size={14} />
                <span>Balança Comercial por Segmento ({segments.length})</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setComercioModalTab('reservas_usd');
                }}
                className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
                  comercioModalTab === 'reservas_usd'
                    ? 'border-indigo-500 text-indigo-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Ship size={14} />
                <span>Central de Importação & Reservas (USD)</span>
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="p-5 overflow-y-auto max-h-[calc(90vh-140px)] scrollbar-thin space-y-4">
              {/* TAB 1: BALANÇA POR SEGMENTO */}
              {comercioModalTab === 'balanca' && (
                <div className="space-y-4">
                  {/* Filter Sub-bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-2 overflow-x-auto">
                      <button
                        onClick={() => { sound.playClick(); setComercioFilter('todos'); }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                          comercioFilter === 'todos'
                            ? 'bg-indigo-600 text-white shadow'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        Todos ({segments.length})
                      </button>
                      <button
                        onClick={() => { sound.playClick(); setComercioFilter('exportadores'); }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                          comercioFilter === 'exportadores'
                            ? 'bg-emerald-600 text-white shadow'
                            : 'text-emerald-400 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        <ArrowUpRight size={13} />
                        <span>Exportadores Superavitários ({exportadoresCount})</span>
                      </button>
                      <button
                        onClick={() => { sound.playClick(); setComercioFilter('deficitarios'); }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                          comercioFilter === 'deficitarios'
                            ? 'bg-rose-600 text-white shadow'
                            : 'text-rose-400 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        <ArrowDownRight size={13} />
                        <span>Déficit / Importadores ({deficitariosCount})</span>
                      </button>
                    </div>

                    <div className="text-xs text-slate-400 font-mono">
                      Exportações: <strong className="text-emerald-400">+R$ {totalExportacoes.toFixed(0)} Bi</strong> &middot; Importações: <strong className="text-rose-400">-R$ {totalImportacoes.toFixed(0)} Bi</strong>
                    </div>
                  </div>

                  {/* Trade Balance Table */}
                  <div className="overflow-x-auto bg-slate-950/60 rounded-xl border border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] bg-slate-900/80">
                          <th className="p-3 font-semibold">Segmento</th>
                          <th className="p-3 font-semibold">Setor</th>
                          <th className="p-3 font-semibold">Produto Final Gerado</th>
                          <th className="p-3 font-semibold text-right">Produção Anual</th>
                          <th className="p-3 font-semibold text-right">Demanda Interna</th>
                          <th className="p-3 font-semibold text-right">Saldo Comercial</th>
                          <th className="p-3 font-semibold text-center">Detalhes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {segments
                          .filter(s => {
                            if (comercioFilter === 'exportadores') return s.saldoComercialBi > 0;
                            if (comercioFilter === 'deficitarios') return s.saldoComercialBi < 0;
                            return true;
                          })
                          .sort((a, b) => b.saldoComercialBi - a.saldoComercialBi)
                          .map(seg => {
                            const isSuperavit = seg.saldoComercialBi >= 0;
                            return (
                              <tr 
                                key={`trade-${seg.id}`} 
                                className="even:bg-slate-900/40 hover:bg-slate-900/60 transition-colors"
                                onMouseEnter={(e) => {
                                  setHoveredSegmentId(seg.id);
                                  setTooltipPosition({ x: e.clientX, y: e.clientY });
                                }}
                                onMouseMove={(e) => {
                                  setTooltipPosition({ x: e.clientX, y: e.clientY });
                                }}
                                onMouseLeave={() => {
                                  setHoveredSegmentId(null);
                                }}
                              >
                                <td className="p-3">
                                  <div className="flex items-center gap-2">
                                    <span className="text-lg bg-slate-900 p-1 rounded border border-slate-800">{seg.icone}</span>
                                    <div>
                                      <span className="font-bold text-slate-200 block">{seg.nome}</span>
                                      <span className="text-[10px] text-slate-500">{seg.natureza === 'publico' ? '🏛️ Estatal' : '🏢 Privado'}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono font-semibold ${
                                    seg.setor === 'primario'
                                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                                      : seg.setor === 'secundario'
                                      ? 'bg-amber-950 text-amber-300 border border-amber-800/60'
                                      : 'bg-indigo-950 text-indigo-300 border border-indigo-800/60'
                                  }`}>
                                    {seg.setor}
                                  </span>
                                </td>
                                <td className="p-3 text-slate-300 font-medium">
                                  {seg.produtoGerado}
                                </td>
                                <td className="p-3 text-right font-mono tabular-nums text-slate-200 font-bold">
                                  R$ {seg.producaoAnualBi} Bi
                                </td>
                                <td className="p-3 text-right font-mono tabular-nums text-slate-400">
                                  R$ {seg.demandaNacionalBi} Bi
                                </td>
                                <td className="p-3 text-right font-mono">
                                  <span className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold px-2 py-0.5 rounded border text-xs ${
                                    isSuperavit
                                      ? 'bg-emerald-950/60 text-emerald-400 border-amber-500/40'
                                      : 'bg-rose-950/60 text-rose-400 border-sky-500/40'
                                  }`}>
                                    {isSuperavit ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                    {isSuperavit ? `+R$ ${seg.saldoComercialBi} Bi` : `-R$ ${Math.abs(seg.saldoComercialBi)} Bi`}
                                  </span>
                                </td>
                                <td className="p-3 text-center">
                                  <button
                                    onClick={() => {
                                      sound.playClick();
                                      setSelectedSegment(seg);
                                    }}
                                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-300 transition-colors"
                                    title="Ver cadeia de suprimentos do segmento"
                                  >
                                    <ExternalLink size={14} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: CENTRAL DE IMPORTAÇÃO & RESERVAS USD */}
              {comercioModalTab === 'reservas_usd' && (
                <div className="space-y-4">
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs space-y-2 text-slate-300">
                    <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <Ship size={16} className="text-indigo-400" />
                      Mecanismos de Importação Federal & Reservas Cambiais (USD)
                    </h4>
                    <p className="leading-relaxed text-slate-400">
                      O governo pode agir de duas formas para garantir o abastecimento de insumos industriais críticos sem penalizar a produção:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                        <strong className="text-sky-300 block mb-1">🚢 1. Importação Mensal Contínua</strong>
                        <p className="text-[11px] text-slate-400">
                          Garante o suprimento contínuo de 100% mês a mês, deduzindo uma despesa fixa recorrente em dólares das Reservas Internacionais.
                        </p>
                      </div>
                      <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                        <strong className="text-emerald-300 block mb-1">🔋 2. Estoque Estratégico Antecipado</strong>
                        <p className="text-[11px] text-slate-400">
                          Investimento pontual de dólares para estocar insumos para <strong>1, 2 ou 3 anos</strong>. Os insumos são consumidos mensalmente sem custo até o término do estoque!
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bottlenecks and Strategic Purchasing Table */}
                  <div className="overflow-x-auto bg-slate-950/60 rounded-xl border border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] bg-slate-900/80">
                          <th className="p-3 font-semibold">Setor Beneficiado</th>
                          <th className="p-3 font-semibold">Insumo Crítico</th>
                          <th className="p-3 font-semibold text-center">Abastecimento & Estoque</th>
                          <th className="p-3 font-semibold text-center">Custos em Dólares (USD)</th>
                          <th className="p-3 font-semibold text-right">Ações do Governo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {segments.filter(seg => {
                          const provider = segmentMap.get(seg.insumoRequeridoId);
                          const providerDemand = provider ? (rawDemandMap[provider.id] || provider.producaoAnualBi) : 0;
                          const supplyRatio = provider && providerDemand > 0 ? provider.producaoAnualBi / providerDemand : 1.0;
                          return supplyRatio < 1.0 || seg.insumosImportadosGoverno || (seg.reservaInsumoEstocadaBRL && seg.reservaInsumoEstocadaBRL > 0);
                        }).map(seg => {
                          const provider = segmentMap.get(seg.insumoRequeridoId);
                          const providerDemand = provider ? (rawDemandMap[provider.id] || provider.producaoAnualBi) : 0;
                          const supplyRatio = provider && providerDemand > 0 ? provider.producaoAnualBi / providerDemand : 1.0;
                          const missingBRL = seg.demandaInsumoBi * (1 - supplyRatio);
                          const costUSD = (missingBRL / 12) / state.economia.dolar;
                          
                          // Strategic Stockpile upfront costs
                          const baseBottleneckBRL = Math.max(0.12, missingBRL);
                          const cost1YrUSD = baseBottleneckBRL / state.economia.dolar;
                          const cost2YrUSD = (baseBottleneckBRL * 2) / state.economia.dolar;
                          const cost3YrUSD = (baseBottleneckBRL * 3) / state.economia.dolar;

                          const stockpileBRL = seg.reservaInsumoEstocadaBRL || 0;
                          const monthlyConsumptionBRL = missingBRL / 12;
                          const monthsRemaining = stockpileBRL > 0 && monthlyConsumptionBRL > 0 
                            ? stockpileBRL / monthlyConsumptionBRL 
                            : stockpileBRL > 0 ? 99 : 0;
                          
                          return (
                            <tr key={`import-modal-row-${seg.id}`} className="hover:bg-slate-900/40 transition-colors">
                              <td className="p-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg bg-slate-900 p-1 rounded border border-slate-800">{seg.icone}</span>
                                  <div>
                                    <span className="font-bold text-slate-200 block">{seg.nome}</span>
                                    <span className="text-[10px] text-slate-500 uppercase tracking-wider">{seg.setor}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">
                                <div>
                                  <span className="font-medium text-slate-300 block">{seg.insumoNome}</span>
                                  <span className="text-[10px] text-slate-500">Fornecedor: {provider ? provider.nome : 'Mercado'}</span>
                                </div>
                              </td>
                              <td className="p-3 text-center">
                                <div className="flex flex-col items-center gap-1.5">
                                  {stockpileBRL > 0 ? (
                                    <div className="bg-emerald-950/40 border border-emerald-800/60 rounded px-2.5 py-1 text-center max-w-[170px]">
                                      <span className="text-[10px] text-emerald-300 font-bold block">🔋 ESTOQUE ATIVO</span>
                                      <span className="font-mono text-emerald-400 font-bold block text-[11px] mt-0.5">R$ {stockpileBRL.toFixed(2)} Bi</span>
                                      <span className="text-[9px] text-slate-400 block mt-0.5">
                                        {monthsRemaining >= 90 ? 'Segurança Permanente' : `~${monthsRemaining.toFixed(1)} meses restantes`}
                                      </span>
                                    </div>
                                  ) : seg.insumosImportadosGoverno ? (
                                    <span className="px-2.5 py-0.5 rounded font-mono font-bold text-[10px] bg-sky-950/60 text-sky-300 border border-sky-800/50">
                                      🚢 100% (Importação Contínua)
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-0.5 rounded font-mono font-bold text-[10px] bg-rose-950/60 text-rose-300 border border-rose-800/50">
                                      ⚠️ {Math.round(supplyRatio * 100)}% (Gargalo Ativo)
                                    </span>
                                  )}
                                  <span className="text-[9px] text-slate-500">Produção nacional: {Math.round(supplyRatio * 100)}%</span>
                                </div>
                              </td>
                              <td className="p-3 text-center">
                                <div className="space-y-1 text-left inline-block font-mono text-[10px]">
                                  <div>
                                    <span className="text-slate-500">Mensal:</span> <span className="text-rose-400 font-bold">US$ {costUSD.toFixed(3)} Bi</span>
                                  </div>
                                  <div className="border-t border-slate-800/60 my-1"></div>
                                  <div>
                                    <span className="text-slate-400">1 Ano:</span> <span className="text-emerald-400 font-bold">US$ {cost1YrUSD.toFixed(3)} Bi</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-400">2 Anos:</span> <span className="text-emerald-400 font-bold">US$ {cost2YrUSD.toFixed(3)} Bi</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-400">3 Anos:</span> <span className="text-emerald-400 font-bold">US$ {cost3YrUSD.toFixed(3)} Bi</span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex flex-col gap-2 items-end">
                                  {/* Monthly Toggle Button */}
                                  <button
                                    disabled={state.acoesRestantes <= 0 && !seg.insumosImportadosGoverno}
                                    onClick={() => {
                                      sound.playClick();
                                      if (onGovernmentActionOnSegment) {
                                        onGovernmentActionOnSegment(seg.id, 'importar_insumos');
                                      }
                                    }}
                                    className={`w-full max-w-[170px] px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all inline-flex items-center justify-center gap-1.5 ${
                                      seg.insumosImportadosGoverno
                                        ? 'bg-sky-950 text-sky-300 border-sky-800 hover:bg-sky-900/60'
                                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                                    } disabled:opacity-40 disabled:cursor-not-allowed`}
                                  >
                                    <Ship size={12} />
                                    <span>{seg.insumosImportadosGoverno ? 'Contrato Contínuo' : 'Importação Mensal'}</span>
                                  </button>

                                  {/* Upfront Strategic Stockpile Buttons */}
                                  <div className="flex flex-col gap-1 w-full max-w-[170px] text-right">
                                    <span className="text-[9px] text-slate-500 font-semibold block pr-1 uppercase tracking-wider">⚡ Comprar Estoque</span>
                                    <div className="grid grid-cols-3 gap-1">
                                      <button
                                        disabled={state.acoesRestantes <= 0}
                                        onClick={() => {
                                          sound.playClick();
                                          if (onGovernmentActionOnSegment) {
                                            onGovernmentActionOnSegment(seg.id, 'estocar_reserva_12m');
                                          }
                                        }}
                                        className="bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/40 rounded py-1 font-bold text-[10px] transition-colors disabled:opacity-40"
                                        title={`Gastar US$ ${cost1YrUSD.toFixed(3)} Bi para estocar 1 ano de insumos`}
                                      >
                                        +1 Ano
                                      </button>
                                      <button
                                        disabled={state.acoesRestantes <= 0}
                                        onClick={() => {
                                          sound.playClick();
                                          if (onGovernmentActionOnSegment) {
                                            onGovernmentActionOnSegment(seg.id, 'estocar_reserva_24m');
                                          }
                                        }}
                                        className="bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/40 rounded py-1 font-bold text-[10px] transition-colors disabled:opacity-40"
                                        title={`Gastar US$ ${cost2YrUSD.toFixed(3)} Bi para estocar 2 anos de insumos`}
                                      >
                                        +2 Anos
                                      </button>
                                      <button
                                        disabled={state.acoesRestantes <= 0}
                                        onClick={() => {
                                          sound.playClick();
                                          if (onGovernmentActionOnSegment) {
                                            onGovernmentActionOnSegment(seg.id, 'estocar_reserva_36m');
                                          }
                                        }}
                                        className="bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/40 rounded py-1 font-bold text-[10px] transition-colors disabled:opacity-40"
                                        title={`Gastar US$ ${cost3YrUSD.toFixed(3)} Bi para estocar 3 anos de insumos`}
                                      >
                                        +3 Anos
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {segments.filter(seg => {
                          const provider = segmentMap.get(seg.insumoRequeridoId);
                          const providerDemand = provider ? (rawDemandMap[provider.id] || provider.producaoAnualBi) : 0;
                          const supplyRatio = provider && providerDemand > 0 ? provider.producaoAnualBi / providerDemand : 1.0;
                          return supplyRatio < 1.0 || seg.insumosImportadosGoverno || (seg.reservaInsumoEstocadaBRL && seg.reservaInsumoEstocadaBRL > 0);
                        }).length === 0 && (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-slate-400">
                              <div className="flex flex-col items-center justify-center gap-2">
                                <span className="text-2xl">🌱</span>
                                <span className="font-semibold text-slate-300 text-sm">Abastecimento Perfeito!</span>
                                <p className="max-w-md text-[11px] text-slate-500 leading-relaxed mt-1">
                                  Toda a cadeia produtiva nacional está com 100% de abastecimento interno de insumos! Não há gargalos de produção ativos no momento.
                                </p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex justify-end">
              <button
                onClick={() => setIsComercioExteriorModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-colors"
              >
                Fechar Painel
              </button>
            </div>
          </div>
        </div>
      )}

      {isFunilConstrucaoOpen && onUpdateGameState && (
        <FunilConstrucaoModal
          isOpen={isFunilConstrucaoOpen}
          onClose={() => setIsFunilConstrucaoOpen(false)}
          state={state}
          onUpdateGameState={onUpdateGameState}
          initialProductId={funilTargetProductId}
        />
      )}

      {/* Floating Dependency Tree & Factory Profitability Tooltip */}
      {hoveredSegmentId && (() => {
        const seg = segmentMap.get(hoveredSegmentId);
        if (!seg) return null;

        const { upstream, downstream } = getDependencyTree(hoveredSegmentId);
        const factories = getInstalledFactoriesForSegment(state, seg.id, seg.nome, seg.produtoGerado);
        const pending = getPendingFactoriesForSegment(state, seg.id, seg.nome);
        const isSuperavit = seg.saldoComercialBi >= 0;
        
        // Anti-overflow screen edge adjustments
        const tooltipLeft = tooltipPosition.x + 340 > window.innerWidth ? Math.max(10, tooltipPosition.x - 340) : tooltipPosition.x + 16;
        const tooltipTop = tooltipPosition.y + 360 > window.innerHeight ? Math.max(10, tooltipPosition.y - 320) : tooltipPosition.y + 16;

        return (
          <div 
            className="fixed z-[100] w-80 bg-[#080b11] border border-slate-700/80 rounded-lg shadow-2xl p-3 text-slate-200 pointer-events-none text-[11px] space-y-2.5 animate-in fade-in duration-100 backdrop-blur-md"
            style={{ 
              left: `${tooltipLeft}px`, 
              top: `${tooltipTop}px` 
            }}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xl">{seg.icone}</span>
                <div>
                  <h4 className="font-bold text-white text-xs">{seg.nome}</h4>
                  <span className="text-[10px] text-slate-400 block">{seg.produtoGerado || seg.insumoNome}</span>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border ${
                isSuperavit ? 'bg-emerald-950/80 text-emerald-400 border-emerald-700/60' : 'bg-rose-950/80 text-rose-400 border-rose-700/60'
              }`}>
                {isSuperavit ? `+R$ ${seg.saldoComercialBi.toFixed(1)}Bi` : `-R$ ${Math.abs(seg.saldoComercialBi).toFixed(1)}Bi`}
              </span>
            </div>

            {/* Indústrias/Fábricas Mais Lucrativas do Produto */}
            <div className="space-y-1 bg-slate-900/90 p-2 rounded-md border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-amber-400 font-bold uppercase tracking-wider text-[9px] flex items-center gap-1">
                  <Factory size={11} /> Fábricas / Indústrias Instaladas ({factories.length})
                </span>
                <span className="text-[9px] text-slate-400 font-mono">Ranking por Lucro</span>
              </div>

              {factories.length === 0 ? (
                <div className="text-[10px] text-slate-400 italic py-1 text-center bg-slate-950/50 rounded border border-slate-800/60">
                  {isSuperavit 
                    ? '🏭 Produção descentralizada em pequenos produtores autônomos.' 
                    : '⚠️ Nenhuma fábrica de grande porte instalada (100% dependente de importação).'}
                </div>
              ) : (
                <div className="space-y-1 max-h-32 overflow-y-auto pr-1 scrollbar-thin">
                  {factories.slice(0, 4).map((fac, idx) => (
                    <div key={fac.slotId || idx} className="flex items-center justify-between bg-slate-950/80 px-2 py-1 rounded border border-slate-800/80 text-[10px]">
                      <div className="truncate max-w-[170px]">
                        <span className="text-amber-300 font-bold mr-1">#{idx + 1}</span>
                        <strong className="text-slate-200">{fac.nomeMunicipio} ({fac.uf})</strong>
                        <span className="text-[9px] text-slate-400 block font-mono">Nível {fac.nivel} &bull; {fac.microrregiaoNome || fac.uf}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="text-emerald-400 font-bold block">+R$ {fac.lucroEstimadoMi} Mi/ano</span>
                        <span className="text-[9px] text-slate-400">R$ {fac.producaoAnualBi} Bi prod</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {pending.length > 0 && (
                <div className="text-[9px] text-indigo-300 font-mono pt-0.5 border-t border-slate-800 flex items-center justify-between">
                  <span>🏗️ Em obras / expansão:</span>
                  <strong>{pending.length} unidade(s)</strong>
                </div>
              )}
            </div>

            {/* Upstream (Montante) */}
            <div className="space-y-1">
              <span className="text-amber-500/80 font-bold uppercase tracking-wider text-[9px] flex items-center gap-1">
                <TrendingUp size={10} className="rotate-180" /> Montante (Insumos Necesários)
              </span>
              {upstream.length === 0 ? (
                <p className="text-slate-500 italic pl-1 text-[10px]">Sem dependência de insumos (Setor Primário/Básico)</p>
              ) : (
                <div className="space-y-1.5 pl-1.5 border-l border-slate-800">
                  {upstream.map((u, index) => {
                    const isDeficit = u.saldoComercialBi < 0;
                    return (
                      <div key={u.id} className="flex items-center justify-between gap-1.5">
                        <span className="text-slate-300 font-medium truncate max-w-[140px]">
                          {index > 0 ? '↳ ' : ''}{u.nome}
                        </span>
                        <span className={`font-mono text-[9px] px-1 rounded ${
                          isDeficit ? 'bg-rose-950/60 text-rose-300' : 'bg-slate-900 text-slate-400'
                        }`}>
                          {isDeficit ? `Déficit: -R$ ${Math.abs(u.saldoComercialBi).toFixed(1)}Bi` : 'Suprido'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Downstream (Jusante) */}
            <div className="space-y-1">
              <span className="text-indigo-400 font-bold uppercase tracking-wider text-[9px] flex items-center gap-1">
                <TrendingUp size={10} /> Jusante (Setores Dependentes)
              </span>
              {downstream.length === 0 ? (
                <p className="text-slate-500 italic pl-1 text-[10px]">Consumido apenas pelo mercado final</p>
              ) : (
                <div className="flex flex-wrap gap-1 pl-1 text-[9px]">
                  {downstream.map(d => {
                    const isShortage = d.suprimentoInsumoPct < 100;
                    return (
                      <span 
                        key={d.id} 
                        className={`px-1.5 py-0.5 rounded border leading-tight ${
                          isShortage 
                            ? 'bg-amber-950/60 text-amber-300 border-amber-800/40' 
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        {d.nome}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })()}
      {/* Toast Feedback Notification */}
      {localToast && (
        <div className="fixed bottom-6 right-6 z-[100] max-w-md bg-slate-950/95 border border-amber-500/80 text-amber-200 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md font-mono text-xs animate-bounce flex items-center gap-2.5">
          <span className="text-base shrink-0">🔔</span>
          <span className="flex-1 leading-snug">{localToast}</span>
        </div>
      )}
    </div>
  );
};
