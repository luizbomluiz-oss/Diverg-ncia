import React, { useState } from 'react';
import { 
  Building2, 
  Vote, 
  Info, 
  Plane, 
  Handshake, 
  Factory, 
  HardHat, 
  Hammer, 
  CheckCircle2, 
  Search, 
  Clock, 
  Layers, 
  Sparkles,
  Package,
  Boxes,
  ArrowRight,
  X,
  TrendingUp,
  AlertCircle,
  Coins,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Wallet,
  Minus,
  Plus,
  Users,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { GameState } from '../types';
import { BalanceteOrcamentarioCard } from './BalanceteOrcamentarioCard';
import { DebugBadge, DebugFiscalInspection } from './DebugBadge';
import { IndustryCardImage } from './IndustryCardImage';
import { 
  Municipality, 
  PARTY_INFO, 
  getLocalLeadership, 
  getMunicipalitiesForState, 
  getMuniRegionIndex 
} from './MapaBrasilPopularidade';
import { 
  getMunicipioSlotStatus, 
  getMicrorregiaoCapacity, 
  getOccupiedSlotsCountInMicrorregiao, 
  getAvailableSlotsCountInMicrorregiao,
  queueIndustryConstruction,
  decreaseOrCancelIndustryLevel,
  cancelObraById,
  swapIndustryInMunicipality,
  isSameMuni
} from '../utils/industrySlotLogic';
import { 
  INDUSTRY_CATALOG,
  industryCatalog,
  INDUSTRY_CATALOG_MAP, 
  calculateBuildingCost,
  calculateFactoryProductionByLevel,
  calculateFactoryInputConsumptionMultiplier,
  calculateFactoryJobsByLevel,
  MAX_FACTORY_LEVEL,
  IndustryBuilding,
  IndustryCategory,
  INDUSTRY_CATEGORIES_INFO
} from '../data/industryCatalog';
import { findMicroregionInfo, BRAZIL_MICROREGIONS_BY_UF } from '../data/brazilLocationsData';
import { sound } from '../utils/audio';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { TITLE_IDS } from '../types/office';

export function formatMoedaBR(valorBi: number): string {
  if (Math.abs(valorBi) >= 1) {
    return `R$ ${valorBi.toFixed(2)} Bi`;
  }
  const valorMi = valorBi * 1000;
  return `R$ ${Math.round(valorMi)} Mi`;
}

export interface EnteOrcamentarioInfo {
  enteNome: string;
  enteTipo: 'Estado' | 'Município' | 'Microrregião';
  uf: string;
  caixa: number;
  saldo: number;
  saldoFormatado: string;
  reparticao: {
    investimentosProprios70Bi: number;
    investimentosProprios70Formatado: string;
    fundoFederal30Bi: number;
    fundoFederal30Formatado: string;
    descricaoLoa: string;
  };
}

export interface PainelDetalhesRegiaoProps {
  state: GameState;
  onUpdateGameState?: (newState: GameState) => void;
  activeSelectedState: {
    uf: string;
    nome: string;
    regiao: string;
    badgeBg?: string;
    badgeText?: string;
  };
  selectedMunicipalityId: string | null;
  stateGeoJson: any;
  muniMetadata: Record<string, { nome: string; microrregiao?: string }>;
  muniSearchTerm: string;
  setMuniSearchTerm: (term: string) => void;
  handleSelectMunicipality: (cod: string, feature?: any) => void;
  localMunicipalApprovals: Record<string, number>;
  setLocalMunicipalApprovals: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  localMunicipalAlignments: Record<string, number>;
  setLocalMunicipalAlignments: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  showLocalToast: (msg: string) => void;
  onOpenBuildModal?: () => void;
  onBackToCountry: () => void;
  statePathGenerator?: any;
  subdivisionType?: 'municipio' | 'microrregiao';
  isModalView?: boolean;
  onCloseModal?: () => void;
  onOpenMuniModal?: () => void;
}

export const PainelDetalhesRegiao: React.FC<PainelDetalhesRegiaoProps> = ({
  state,
  onUpdateGameState,
  activeSelectedState,
  selectedMunicipalityId,
  stateGeoJson,
  muniMetadata,
  muniSearchTerm,
  setMuniSearchTerm,
  handleSelectMunicipality,
  localMunicipalApprovals,
  setLocalMunicipalApprovals,
  localMunicipalAlignments,
  setLocalMunicipalAlignments,
  showLocalToast,
  onOpenBuildModal,
  onBackToCountry,
  statePathGenerator,
  subdivisionType = 'municipio',
  isModalView = false,
  onCloseModal,
  onOpenMuniModal
}) => {
  // Modal de Seleção do PAC (37 indústrias agrupadas por 5 categorias)
  const [isPacModalOpen, setIsPacModalOpen] = useState(false);
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<'todas' | IndustryCategory>('todas');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [quickIndustrySelection, setQuickIndustrySelection] = useState<string>(INDUSTRY_CATALOG[0]?.id || 'escolas');
  const [selectedEsfera, setSelectedEsfera] = useState<'federal' | 'estadual' | 'municipal'>(
    state.cargoJogavel === 'GOVERNADOR' ? 'estadual' :
    state.cargoJogavel === 'PREFEITO' ? 'municipal' : 'federal'
  );

  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [dossierPolitician, setDossierPolitician] = useState<any>(null);

  const handleOpenMayorDossier = () => {
    sound.playClick();
    const charId = Math.abs(String(activeLeadership.mayor).split('').reduce((acc, char) => {
      acc = ((acc << 5) - acc) + char.charCodeAt(0);
      return acc & acc;
    }, 0)) % 10000 + 5000;

    setDossierPolitician({
      id: selectedMunicipalityId || `pref-${activeSelectedState.uf.toLowerCase()}`,
      characterId: charId,
      nome: activeLeadership.mayor,
      foto: `/photos/prefeito_generic.jpg`,
      partido: activeLeadership.party,
      cargo: `Prefeito de ${displayName}`,
      funcao: `Chefia do Executivo Municipal de ${displayName}, com foco em serviços públicos essenciais, UBSs e zeladoria urbana.`,
      municipioNome: displayName,
      uf: activeSelectedState.uf,
      estado: activeSelectedState.uf,
      idade: 48,
      biografia: `Prefeito de ${displayName} (${activeSelectedState.uf}). Eleito pelo partido ${activeLeadership.party} com alinhamento político atual de ${currentAlignment}%.`,
      traits: undefined, // Permite que o modal chame getPoliticianDefaultTraits automaticamente
      titleId: TITLE_IDS.TITLE_MAYOR,
    });
    setIsDossierOpen(true);
  };

  const municipalities = getMunicipalitiesForState(activeSelectedState.uf, activeSelectedState.nome);

  let activeMuniFeature: any = null;
  let activeMuniName = '';
  let activeMuniCodarea = '';
  let activeMuniMicro = '';
  let activeMuniRegionIndex = 0;

  if (stateGeoJson && stateGeoJson.features && stateGeoJson.features.length > 0) {
    if (selectedMunicipalityId) {
      const normTarget = String(selectedMunicipalityId).toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      activeMuniFeature = stateGeoJson.features.find((f: any) => {
        const fid = String(f.properties?.id || f.id || f.properties?.codarea || '').trim();
        const fname = String(f.properties?.name || f.properties?.nome || muniMetadata[fid]?.nome || '').trim();
        const normName = fname.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return (
          fid === selectedMunicipalityId ||
          normName === normTarget ||
          (normTarget.length >= 3 && (normName.includes(normTarget) || normTarget.includes(normName)))
        );
      });
    }

    // Só faz fallback para o primeiro município se nenhum tiver sido especificado pelo usuário
    if (!activeMuniFeature && !selectedMunicipalityId) {
      activeMuniFeature = stateGeoJson.features[0];
    }

    if (activeMuniFeature) {
      activeMuniCodarea = String(activeMuniFeature.properties?.id || activeMuniFeature.id || activeMuniFeature.properties?.codarea || '');
      const meta = muniMetadata[activeMuniCodarea];
      activeMuniName = activeMuniFeature.properties?.name || meta?.nome || activeMuniFeature.properties?.nome || '';
      activeMuniMicro = meta?.microrregiao || activeMuniFeature.properties?.microrregiao?.nome || '';
      if (statePathGenerator) {
        activeMuniRegionIndex = getMuniRegionIndex(activeMuniFeature, statePathGenerator, [400, 300], 800, 600);
      }
    }
  }

  // Busca de contingência em BRAZIL_MICROREGIONS_BY_UF caso o GeoJSON esteja carregando ou nome seja passado diretamente
  let fallbackMuniData: any = null;
  const ufMicros = BRAZIL_MICROREGIONS_BY_UF[activeSelectedState.uf] || [];
  if (selectedMunicipalityId) {
    const normTarget = String(selectedMunicipalityId).toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (const micro of ufMicros) {
      const foundM = micro.municipios?.find(m => {
        const mid = String(m.id).trim();
        const mname = String(m.nome).toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return mid === selectedMunicipalityId || mname === normTarget || (normTarget.length >= 3 && (mname.includes(normTarget) || normTarget.includes(mname)));
      });
      if (foundM) {
        fallbackMuniData = { muni: foundM, micro };
        break;
      }
    }
  }

  // Busca em obras ou slots já existentes no estado do jogo
  const existingObraOrSlot = (state.construcoesEmAndamento || []).find(o => 
    isSameMuni(o.municipioId, o.nomeMunicipio, selectedMunicipalityId, selectedMunicipalityId)
  ) || Object.values(state.slotsOcupados || {}).find((s: any) => 
    isSameMuni(s.municipioId, s.nomeMunicipio, selectedMunicipalityId, selectedMunicipalityId)
  );

  const activeMuniModel = municipalities[activeMuniRegionIndex] || municipalities[0];
  const activeMuniId = activeMuniCodarea || fallbackMuniData?.muni?.id || existingObraOrSlot?.municipioId || selectedMunicipalityId || activeMuniModel.id;
  const displayName = activeMuniName || fallbackMuniData?.muni?.nome || existingObraOrSlot?.nomeMunicipio || (selectedMunicipalityId && isNaN(Number(selectedMunicipalityId)) ? selectedMunicipalityId : activeMuniModel.name);
  const currentApp = localMunicipalApprovals[activeMuniId] ?? activeMuniModel.initialApproval;
  const currentAlignment = localMunicipalAlignments[activeMuniId] ?? activeMuniModel.alinhamentoPrefeito;
  const activeLeadership = getLocalLeadership(activeMuniId, displayName, activeSelectedState.uf, activeMuniModel);

  // Dados da Microrregião e capacidade de slots industriais
  const microregionObj = fallbackMuniData?.micro || findMicroregionInfo({
    uf: activeSelectedState.uf,
    muniId: activeMuniId,
    muniNome: displayName,
    microNome: activeMuniMicro
  });

  const microMuniCount = microregionObj ? microregionObj.municipios.length : (
    stateGeoJson?.features?.filter((f: any) => {
      const cod = String(f.properties?.id || f.id || f.properties?.codarea || '');
      const m = muniMetadata[cod]?.microrregiao || f.properties?.microrregiao?.nome || f.properties?.microrregiao || '';
      return activeMuniMicro && m === activeMuniMicro;
    }).length || 5
  );

  const microId = microregionObj?.id || activeMuniMicro || `micro_${activeSelectedState.uf}`;
  const microNome = microregionObj?.nome || activeMuniMicro || 'Local';

  const microCapacity = getMicrorregiaoCapacity(microMuniCount);
  const microOccupied = getOccupiedSlotsCountInMicrorregiao(state, microId, microregionObj);
  const microAvailable = getAvailableSlotsCountInMicrorregiao(state, microId, microMuniCount, microregionObj);

  // Status do slot específico do município inspecionado com busca cruzada por ID e Nome
  const slotStatus = getMunicipioSlotStatus(state, activeMuniId, displayName);

  // Autocomplete e busca inteligente de municípios e tipos de indústrias/obras
  const searchResults: Array<{
    feature: any;
    cod: string;
    name: string;
    matchedIndTitle?: string;
    matchedIndIcon?: string;
    matchedStatus?: string;
    matchedLevel?: number;
  }> = (muniSearchTerm.trim() && stateGeoJson?.features)
    ? (() => {
        const term = muniSearchTerm.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const results: Array<{
          feature: any;
          cod: string;
          name: string;
          matchedIndTitle?: string;
          matchedIndIcon?: string;
          matchedStatus?: string;
          matchedLevel?: number;
        }> = [];

        for (const f of stateGeoJson.features) {
          const cod = String(f.properties?.id || f.id || f.properties?.codarea || '');
          const name = f.properties?.name || muniMetadata[cod]?.nome || f.properties?.nome || 'Município';
          const normName = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

          // Match no nome do município
          const nameMatch = normName.includes(term);

          // Match em indústria instalada/operacional
          const slot = state.slotsOcupados?.[cod] || Object.values(state.slotsOcupados || {}).find((s: any) => isSameMuni(s.municipioId, s.nomeMunicipio, cod, name));
          let indMatch = false;
          let matchedIndTitle: string | undefined = undefined;
          let matchedIndIcon: string | undefined = undefined;
          let matchedStatus: string | undefined = undefined;
          let matchedLevel: number | undefined = undefined;

          if (slot) {
            const indNome = (slot.nomeIndustria || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            const indTipo = (slot.tipoIndustriaId || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            const indProd = (slot.produtoFinal || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            const isWoodMatch = term.includes('madeir') && (indTipo.includes('madeir') || indProd.includes('madeir') || indNome.includes('madeir'));
            if (indNome.includes(term) || indTipo.includes(term) || indProd.includes(term) || isWoodMatch) {
              indMatch = true;
              matchedIndTitle = slot.nomeIndustria;
              matchedStatus = 'Operando';
              matchedLevel = slot.nivel || 1;
              const cat = INDUSTRY_CATALOG_MAP[slot.tipoIndustriaId];
              matchedIndIcon = cat?.icone || '🏭';
            }
          }

          // Match em obra em andamento ou na fila
          if (!indMatch) {
            const obra = (state.construcoesEmAndamento || []).find(o => isSameMuni(o.municipioId, o.nomeMunicipio, cod, name));
            if (obra) {
              const obraNome = (obra.nomeIndustria || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              const obraTipo = (obra.tipoIndustriaId || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              const obraProd = (obra.produtoFinal || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              const isWoodMatch = term.includes('madeir') && (obraTipo.includes('madeir') || obraProd.includes('madeir') || obraNome.includes('madeir'));
              if (obraNome.includes(term) || obraTipo.includes(term) || obraProd.includes(term) || isWoodMatch) {
                indMatch = true;
                matchedIndTitle = obra.nomeIndustria;
                matchedStatus = obra.status === 'em_obras' ? 'Em Construção' : 'Na Fila';
                matchedLevel = obra.nivel || 1;
                const cat = INDUSTRY_CATALOG_MAP[obra.tipoIndustriaId];
                matchedIndIcon = cat?.icone || '🏗️';
              }
            }
          }

          if (nameMatch || indMatch) {
            results.push({
              feature: f,
              cod,
              name,
              matchedIndTitle,
              matchedIndIcon,
              matchedStatus,
              matchedLevel
            });
          }
          if (results.length >= 8) break;
        }

        return results;
      })()
    : [];

  // Categorias Oficiais do PAC para agrupamento
  const PAC_OFFICIAL_CATEGORIES = [
    { key: 'servicos_sociais' as IndustryCategory, label: 'Sociais', icon: '🏛️', count: INDUSTRY_CATALOG.filter(i => i.categoria === 'servicos_sociais').length },
    { key: 'primario_extrativo' as IndustryCategory, label: 'Extrativas', icon: '🚜', count: INDUSTRY_CATALOG.filter(i => i.categoria === 'primario_extrativo').length },
    { key: 'industria_base' as IndustryCategory, label: 'Base', icon: '🏭', count: INDUSTRY_CATALOG.filter(i => i.categoria === 'industria_base').length },
    { key: 'transformacao_bens_finais' as IndustryCategory, label: 'Transformação', icon: '📦', count: INDUSTRY_CATALOG.filter(i => i.categoria === 'transformacao_bens_finais').length },
    { key: 'infraestrutura_financas' as IndustryCategory, label: 'Infraestrutura', icon: '⚡', count: INDUSTRY_CATALOG.filter(i => i.categoria === 'infraestrutura_financas').length }
  ];

  // Catálogo filtrado para a interface e seleção dinâmica (37 indústrias)
  const filteredCatalog = industryCatalog.filter(ind => {
    const matchesCategory = selectedCategoryTab === 'todas' || ind.categoria === selectedCategoryTab;
    const term = catalogSearch.toLowerCase().trim();
    const matchesSearch = !term || 
      ind.nome.toLowerCase().includes(term) ||
      ind.produtoFinal.toLowerCase().includes(term) ||
      ind.insumos.some(ins => ins.toLowerCase().includes(term));
    return matchesCategory && matchesSearch;
  });

  // Ação de Início de Obra Federal no Slot do Município Selecionado
  const handleStartObra = (ind: IndustryBuilding) => {
    sound.playClick();
    const costInfo = calculateBuildingCost(ind.tempoConstrucao);
    const custoTotalMi = costInfo.custo / 1_000_000;
    const custoMensalMi = (costInfo.custo / ind.tempoConstrucao) / 1_000_000;
    const custoMensalBi = custoMensalMi / 1000;
    const orcamentoLivreBi = state.economia?.orcamentoLivre ?? 0;

    const currentMuniCash = state.caixaMunicipal?.[activeMuniId] ?? 0.50;
    const localObras70 = Math.max(0, currentMuniCash * 0.70);

    if (localObras70 < custoMensalBi && orcamentoLivreBi < custoMensalBi) {
      showLocalToast(`⚠️ Saldo insuficiente! Caixa do Ente: ${formatMoedaBR(localObras70)} | Orçamento Federal: ${formatMoedaBR(orcamentoLivreBi)}.`);
      return;
    }

    const isAnotherIndustryActive = slotStatus.status === 'ocupado' && slotStatus.slotOcupado?.tipoIndustriaId !== ind.id;
    const isAnotherIndustryInConstruction = slotStatus.status === 'em_construcao' && slotStatus.obraEmAndamento?.tipoIndustriaId !== ind.id;
    const isSwap = isAnotherIndustryActive || isAnotherIndustryInConstruction;

    if (microAvailable <= 0 && !isSwap && slotStatus.status === 'disponivel') {
      showLocalToast(`⚠️ Capacidade da microrregião esgotada! Limite de ${microCapacity} slots atingido.`);
      return;
    }

    const res = isSwap 
      ? swapIndustryInMunicipality(state, {
          uf: activeSelectedState.uf,
          microrregiaoId: microId,
          municipioId: activeMuniId,
          tipoIndustriaId: ind.id,
          nomeMunicipio: displayName,
          microrregiaoNome: microNome,
          totalMunicipiosInMicrorregiao: microMuniCount,
          esfera: selectedEsfera
        })
      : queueIndustryConstruction(state, {
          uf: activeSelectedState.uf,
          microrregiaoId: microId,
          municipioId: activeMuniId,
          tipoIndustriaId: ind.id,
          nomeMunicipio: displayName,
          microrregiaoNome: microNome,
          totalMunicipiosInMicrorregiao: microMuniCount,
          esfera: selectedEsfera
        });

    if (res.success) {
      if (onUpdateGameState) {
        onUpdateGameState(res.updatedState);
      }
      setIsPacModalOpen(false);
      const suplementacao = localObras70 < custoMensalBi 
        ? " (Aporte do PAC com Suplementação Orçamentária do Governo Federal)" 
        : " (100% Custeado com Saldo de Investimentos do Ente)";
      showLocalToast(`${res.message}${suplementacao}`);
    } else {
      showLocalToast(`⚠️ ${res.message}`);
    }
  };

  const containerClass = isModalView
    ? "w-full bg-[#050811] space-y-4 font-sans text-slate-100"
    : "lg:col-span-5 bg-[#050811] rounded-lg border-2 border-dashed border-[#d4af37]/40 p-5 space-y-4 shadow-2xl lg:sticky lg:top-4 max-h-[calc(100vh-140px)] overflow-y-auto scrollbar-thin";

  return (
    <div className={containerClass}>
      {/* Busca e Autocomplete de Municípios / Microrregiões */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder={subdivisionType === 'microrregiao' ? `Buscar microrregião de ${activeSelectedState.nome}...` : `Buscar município ou construção de ${activeSelectedState.nome} (ex: madeireiro, refinaria)...`}
          value={muniSearchTerm}
          onChange={(e) => setMuniSearchTerm(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
        />
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-30 max-h-60 overflow-y-auto divide-y divide-slate-800">
            {searchResults.map((item) => {
              return (
                <button
                  key={item.cod}
                  onClick={() => {
                    handleSelectMunicipality(item.cod, item.feature);
                    setMuniSearchTerm('');
                  }}
                  className="w-full text-left px-3 py-2.5 hover:bg-emerald-950/60 text-xs font-mono text-slate-200 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-100">{item.name}</span>
                      {item.matchedIndTitle && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-mono font-bold flex items-center gap-1">
                          <span>{item.matchedIndIcon || '🏭'}</span>
                          <span>{item.matchedIndTitle}</span>
                        </span>
                      )}
                    </div>
                    {item.matchedStatus && (
                      <span className="text-[10px] text-amber-400 font-sans mt-0.5">
                        Status: <strong>{item.matchedStatus}</strong> {item.matchedLevel ? `(Nível ${item.matchedLevel})` : ''}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">Cód: {item.cod}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Header: Nome do Município e Estado */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-teal-950/90 border border-teal-500/40 text-teal-400 text-xl font-bold flex items-center justify-center shadow-lg shrink-0">
            <Building2 size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-bold text-slate-100 font-cinzel truncate">
                {displayName}
              </h3>
              {state.debugMode && (
                <DebugBadge id={activeMuniId} />
              )}
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-slate-900 text-amber-300 border border-slate-800 shrink-0">
                {activeSelectedState.uf}
              </span>
              {state.debugMode && (
                <DebugBadge id={activeSelectedState.uf} />
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">
              Estado: <strong className="text-slate-200">{activeSelectedState.nome} ({activeSelectedState.uf})</strong>
              {activeMuniMicro ? (
                <> &bull; Microrregião: <strong className="text-slate-300">{activeMuniMicro}</strong> {state.debugMode && <DebugBadge id={microId} />}</>
              ) : null}
            </p>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-teal-300 font-mono bg-teal-950/70 px-2 py-0.5 rounded border border-teal-800/40 flex items-center gap-1">
                <MapPin size={11} className="text-teal-400" />
                <span>{activeMuniMicro ? 'Microrregião Oficial' : 'Município'}</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                Perfil: {activeMuniModel.profile}
              </span>
            </div>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shrink-0 font-mono ${
          currentApp >= 55 
            ? 'bg-emerald-950 text-emerald-300 border-emerald-700' 
            : currentApp >= 45 
              ? 'bg-amber-950 text-amber-300 border-amber-700' 
              : 'bg-rose-950 text-rose-300 border-rose-700'
        }`}>
          {currentApp >= 55 ? 'Estável' : currentApp >= 45 ? 'Disputado' : 'Crítico'}
        </span>
      </div>

      {/* Painel de Inspeção Fiscal e Investimento Autônomo (Debug Mode) */}
      {state.debugMode && (
        <div className="space-y-1.5">
          <DebugFiscalInspection
            state={state}
            entityType="municipio"
            id={activeMuniId}
            uf={activeSelectedState.uf}
            microId={microId}
          />
          <DebugFiscalInspection
            state={state}
            entityType="estado"
            id={activeSelectedState.uf}
            uf={activeSelectedState.uf}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* CARD DE INFORMAÇÕES DO MUNICÍPIO: HABITANTES, APROVAÇÃO, REJEIÇÃO & POPULAÇÃO */}
      {/* ========================================================================= */}
      {(() => {
        const specificMuniObj = microregionObj?.municipios?.find(
          m => String(m.id) === String(activeMuniId) || m.nome.toLowerCase() === displayName.toLowerCase()
        );

        const basePib = (activeMuniModel as any).pibBi || 1.2;
        const populacaoTexto = specificMuniObj?.populacao || (
          basePib > 5 ? '450 mil hab.' : basePib > 2 ? '180 mil hab.' : '85 mil hab.'
        );

        const pibMuniVal = state.pibMunicipal?.[activeMuniId] ?? specificMuniObj?.pibBi ?? basePib;
        const localRejection = Math.max(0, Math.min(100, Math.round(100 - currentApp)));

        const classesAB = state.popularidade?.classes?.classe_ab ?? 45;
        const classesC = state.popularidade?.classes?.classe_c ?? 50;
        const classesDE = state.popularidade?.classes?.classe_de ?? 55;

        return (
          <div className="bg-[#080d1a] rounded-xl p-4 border border-teal-500/40 shadow-xl space-y-3 font-mono">
            {/* Topo do Card */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-teal-950/90 border border-teal-500/50 text-teal-400">
                  <Users size={18} />
                </div>
                <div>
                  <h4 className="text-xs uppercase font-bold text-slate-100 tracking-wider">
                    Demografia &amp; Opinião Pública
                  </h4>
                  <span className="text-[10px] text-slate-400 font-sans">
                    Indicadores Locais &bull; {displayName} ({activeSelectedState.uf})
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-900 text-teal-300 border border-slate-800">
                IBGE &amp; Pesquisas
              </span>
            </div>

            {/* METRICAS CHAVE: HABITANTES, APROVAÇÃO, REJEIÇÃO */}
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              {/* Habitantes */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-400 block truncate">
                  👥 Habitantes
                </span>
                <strong className="text-xs sm:text-sm font-black text-slate-100 block truncate">
                  {populacaoTexto}
                </strong>
                <span className="text-[9px] text-slate-500 block">Pop. Estimada</span>
              </div>

              {/* Aprovação */}
              <div className="bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-500/30 space-y-1">
                <span className="text-[9px] uppercase font-bold text-emerald-400 block truncate">
                  👍 Aprovação
                </span>
                <strong className="text-xs sm:text-sm font-black text-emerald-300 block">
                  {currentApp}%
                </strong>
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-400 h-full" style={{ width: `${currentApp}%` }} />
                </div>
              </div>

              {/* Rejeição */}
              <div className="bg-rose-950/40 p-2.5 rounded-lg border border-rose-500/30 space-y-1">
                <span className="text-[9px] uppercase font-bold text-rose-400 block truncate">
                  👎 Rejeição
                </span>
                <strong className="text-xs sm:text-sm font-black text-rose-300 block">
                  {localRejection}%
                </strong>
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-rose-500 h-full" style={{ width: `${localRejection}%` }} />
                </div>
              </div>
            </div>

            {/* STATUS DA POPULAÇÃO E LIDERANÇA */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2 text-[10px]">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                <span className="text-slate-400 font-bold uppercase flex items-center gap-1">
                  <Sparkles size={12} className="text-teal-400" /> Status da População:
                </span>
                <span className={`font-bold ${
                  currentApp >= 60 ? 'text-emerald-400' : currentApp >= 45 ? 'text-amber-300' : 'text-rose-400'
                }`}>
                  {currentApp >= 60 ? '🟢 Alta Satisfação Popular' : currentApp >= 45 ? '🟡 Demanda Empregos & Obras' : '🔴 Forte Insatisfação Local'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-0.5 font-sans text-slate-300">
                <div>
                  <span className="text-slate-500 text-[9px] uppercase block font-mono font-bold">PIB Territorial</span>
                  <strong className="text-amber-300 font-mono text-xs">R$ {(pibMuniVal).toFixed(1)} Bi</strong>
                  <span className="text-[9px] text-slate-400 block">Vocação: {activeMuniModel.profile}</span>
                </div>

                <div>
                  <span className="text-slate-500 text-[9px] uppercase block font-mono font-bold">Liderança Política</span>
                  <button
                    type="button"
                    onClick={handleOpenMayorDossier}
                    className="text-teal-300 font-bold hover:underline font-mono truncate block text-left text-[11px]"
                  >
                    {activeLeadership.mayor} ({activeLeadership.party})
                  </button>
                  <span className="text-[9px] text-slate-400 block font-mono">Alinhamento: {currentAlignment}%</span>
                </div>
              </div>

              {/* Estratos Sociais */}
              <div className="pt-2 border-t border-slate-850 font-mono text-[9px] flex items-center justify-between text-slate-400 flex-wrap gap-1">
                <span>Estratos Sociais:</span>
                <span className="text-slate-200">Alta Renda (A/B): <strong className="text-emerald-400">{classesAB}%</strong></span>
                <span className="text-slate-200">Média (C): <strong className="text-amber-300">{classesC}%</strong></span>
                <span className="text-slate-200">Baixa (D/E): <strong className="text-sky-300">{classesDE}%</strong></span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* CARD DE DESTAQUE: CAIXA ORÇAMENTÁRIO DO ESTADO / MUNICÍPIO (70% / 30%)    */}
      {/* ========================================================================= */}
      {(() => {
        const muniId = selectedMunicipalityId || activeMuniId || `${activeSelectedState.uf.toLowerCase()}-capital`;
        const caixaMuni = state.caixaMunicipal?.[muniId] ?? 0.50;
        const caixaMicro = state.caixaMicrorregiao?.[microId] ?? 1.80;
        const caixaState = state.caixaEstadual?.[activeSelectedState.uf] ?? 10.0;

        const muniProprios70 = Math.max(0, caixaMuni * 0.70);
        const muniReparticao30 = caixaMuni * 0.30;

        const stateProprios70 = Math.max(0, caixaState * 0.70);
        const stateReparticao30 = caixaState * 0.30;

        const enteMuniInfo: EnteOrcamentarioInfo = {
          enteNome: displayName,
          enteTipo: 'Município',
          uf: activeSelectedState.uf,
          caixa: caixaMuni,
          saldo: caixaMuni,
          saldoFormatado: formatMoedaBR(caixaMuni),
          reparticao: {
            investimentosProprios70Bi: muniProprios70,
            investimentosProprios70Formatado: formatMoedaBR(muniProprios70),
            fundoFederal30Bi: muniReparticao30,
            fundoFederal30Formatado: formatMoedaBR(muniReparticao30),
            descricaoLoa: '70% Investimentos Próprios Locais / 30% Fundo de Liberação Federal'
          }
        };

        const enteStateInfo: EnteOrcamentarioInfo = {
          enteNome: activeSelectedState.nome,
          enteTipo: 'Estado',
          uf: activeSelectedState.uf,
          caixa: caixaState,
          saldo: caixaState,
          saldoFormatado: formatMoedaBR(caixaState),
          reparticao: {
            investimentosProprios70Bi: stateProprios70,
            investimentosProprios70Formatado: formatMoedaBR(stateProprios70),
            fundoFederal30Bi: stateReparticao30,
            fundoFederal30Formatado: formatMoedaBR(stateReparticao30),
            descricaoLoa: '70% Fundo Estadual Próprio / 30% Repartição FPE Federal'
          }
        };

        return (
          <div className="bg-[#080d1a] rounded-xl p-4 border border-emerald-500/40 shadow-xl space-y-3 font-mono">
            {/* Topo do Card */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-emerald-950/90 border border-emerald-500/50 text-emerald-400">
                  <Coins size={18} />
                </div>
                <div>
                  <h4 className="text-xs uppercase font-bold text-slate-100 tracking-wider flex items-center gap-1.5">
                    <span>Caixa Orçamentário do Estado / Município</span>
                  </h4>
                  <span className="text-[10px] text-slate-400 font-sans">
                    Saldos do Ente Federativo &bull; {displayName} &amp; {activeSelectedState.uf}
                  </span>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                caixaMuni >= 0 ? 'bg-emerald-950 text-emerald-300 border-emerald-700/80' : 'bg-rose-950 text-rose-300 border-rose-700/80'
              }`}>
                {caixaMuni >= 0 ? 'Superávit' : 'Déficit'}
              </span>
            </div>

            {/* Grid dos Saldos Financeiros em R$ */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {/* Caixa do Município */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400 block truncate">
                  Caixa {enteMuniInfo.enteNome}
                </span>
                <strong className="text-lg font-black text-emerald-300 block">
                  {enteMuniInfo.saldoFormatado}
                </strong>
                <div className="text-[9px] text-slate-400 font-sans space-y-0.5 pt-1 border-t border-slate-850">
                  <span className="block">
                    70% Próprios: <strong className="text-emerald-300">{enteMuniInfo.reparticao.investimentosProprios70Formatado}</strong>
                  </span>
                  <span className="block">
                    30% LOA/Federal: <strong className="text-amber-300">{enteMuniInfo.reparticao.fundoFederal30Formatado}</strong>
                  </span>
                </div>
              </div>

              {/* Caixa do Estado (UF) */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 space-y-1">
                <span className="text-[10px] uppercase font-bold text-sky-400 block truncate">
                  Caixa Estado ({enteStateInfo.uf})
                </span>
                <strong className="text-lg font-black text-sky-300 block">
                  {enteStateInfo.saldoFormatado}
                </strong>
                <div className="text-[9px] text-slate-400 font-sans space-y-0.5 pt-1 border-t border-slate-850">
                  <span className="block">
                    70% Próprios: <strong className="text-sky-300">{enteStateInfo.reparticao.investimentosProprios70Formatado}</strong>
                  </span>
                  <span className="block">
                    30% LOA/Federal: <strong className="text-amber-300">{enteStateInfo.reparticao.fundoFederal30Formatado}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Repartição da LOA */}
            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 text-[10px] space-y-1">
              <span className="text-amber-400 font-bold block flex items-center gap-1">
                <ShieldCheck size={12} /> Repartição Orçamentária da LOA:
              </span>
              <p className="text-slate-300 leading-tight font-sans">
                <strong>70% Investimentos Próprios Locais</strong> (custeio direto e licitações) &bull; <strong>30% Fundo de Liberação Federal</strong> (retido para repasses e garantias).
              </p>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* PAINEL DE SLOT DO MUNICÍPIO & CONSTRUÇÃO DO PAC (VÍNCULO COM 37 INDÚSTRIAS) */}
      {/* ========================================================================= */}
      {/* 2. CANTEIRO DE OBRAS DO PAC E MAPA DE SLOTS MUNICIPAIS                    */}
      {/* ========================================================================= */}
      <div className="bg-slate-900/95 rounded-sm p-4 border border-dashed border-slate-750 shadow-md space-y-3">
        {/* Header do Slot com Planta Baixa e Nome do Município/Estado */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded bg-[#060911] border border-amber-500/50 text-amber-400">
              <Factory size={16} />
            </div>
            <div>
              <span className="text-xs uppercase font-bold text-slate-100 font-mono block tracking-wider">
                Canteiro de Obras PAC &bull; Slot Municipal
              </span>
              <span className="text-[10px] text-slate-400 font-sans">
                {displayName} &bull; {activeSelectedState.nome} ({activeSelectedState.uf})
              </span>
            </div>
          </div>

          {/* Status do Slot Badge */}
          <div>
            {slotStatus.status === 'disponivel' && (
              <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-600/50 flex items-center gap-1.5 tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Disponível p/ Licitação
              </span>
            )}
            {slotStatus.status === 'em_construcao' && (
              <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-amber-950/80 text-amber-300 border border-amber-600/50 flex items-center gap-1.5 tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" />
                Obra em Execução
              </span>
            )}
            {slotStatus.status === 'ocupado' && (
              <span className="px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase bg-cyan-950/80 text-cyan-300 border border-cyan-600/50 flex items-center gap-1.5 tracking-wider">
                <CheckCircle2 size={12} className="text-cyan-400" />
                Planta Operacional Concluída
              </span>
            )}
          </div>
        </div>

        {/* Microrregião Balance Info */}
        <div className="bg-slate-950/70 px-3 py-2 rounded border border-dashed border-slate-800 flex items-center justify-between text-[11px] font-mono">
          <span className="text-slate-400">
            Microrregião ({microNome}):
          </span>
          <span className="text-slate-300">
            <strong className="text-emerald-400">{microOccupied}</strong>/{microCapacity} vagas industriais
          </span>
        </div>

        {/* 1. SLOT LIVRE -> SELEÇÃO DIRETA NO CANTEIRO & GALERIA DO PAC */}
        {slotStatus.status === 'disponivel' && (
          <div className="bg-[#060911]/90 rounded-sm p-3.5 border border-dashed border-emerald-500/40 space-y-3 font-mono">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold text-slate-100 font-mono tracking-wide uppercase">
                  Slot de Licitação Disponível
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                Este município em <strong className="text-slate-100">{activeSelectedState.nome}</strong> possui canteiro qualificado para consignar uma obra do <strong className="text-emerald-400">PAC Federal</strong>.
              </p>
            </div>

            {/* SELETOR DE ESFERA DE FINANCIAMENTO / GOVERNO */}
            <div className="space-y-1.5 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] font-bold text-slate-300 uppercase flex items-center gap-1.5">
                <Coins size={12} className="text-amber-400" />
                Esfera de Financiamento &amp; Licitação:
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setSelectedEsfera('federal')}
                  className={`py-1.5 px-2 rounded font-bold border transition-all text-center ${
                    selectedEsfera === 'federal'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
                  }`}
                >
                  <div className="truncate">🏛️ Federal (PAC)</div>
                  <span className="text-[9px] text-amber-400/80 block font-normal">
                    R$ {(state.economia?.orcamentoLivre ?? 0).toFixed(1)} Bi
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedEsfera('estadual')}
                  className={`py-1.5 px-2 rounded font-bold border transition-all text-center ${
                    selectedEsfera === 'estadual'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/50 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
                  }`}
                >
                  <div className="truncate">🏢 Estadual ({activeSelectedState.uf})</div>
                  <span className="text-[9px] text-sky-400/80 block font-normal">
                    R$ {(state.caixaEstadual?.[activeSelectedState.uf] ?? 10.0).toFixed(1)} Bi
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedEsfera('municipal')}
                  className={`py-1.5 px-2 rounded font-bold border transition-all text-center ${
                    selectedEsfera === 'municipal'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
                  }`}
                >
                  <div className="truncate">🏘️ Municipal</div>
                  <span className="text-[9px] text-emerald-400/80 block font-normal">
                    R$ {(state.caixaMunicipal?.[activeMuniId] ?? 0.5).toFixed(1)} Bi
                  </span>
                </button>
              </div>
            </div>

            {/* SELETOR DIRETO DE CONSTRUÇÃO NO CANTEIRO */}
            <div className="bg-slate-950 p-2.5 rounded-lg border border-amber-500/40 space-y-2">
              <label className="text-[10px] uppercase font-bold text-amber-300 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Hammer size={12} /> Selecionar Obra do Canteiro ({selectedEsfera.toUpperCase()}):
                </span>
                <span className="text-[9px] text-slate-400 font-normal">37 Opções</span>
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={quickIndustrySelection}
                  onChange={(e) => setQuickIndustrySelection(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg py-1.5 px-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                >
                  {INDUSTRY_CATALOG.map(ind => {
                    const costInfo = calculateBuildingCost(ind.tempoConstrucao);
                    return (
                      <option key={ind.id} value={ind.id}>
                        {ind.icone} {ind.nome} — {costInfo.formatado} ({ind.tempoConstrucao}m)
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const targetInd = INDUSTRY_CATALOG_MAP[quickIndustrySelection] || INDUSTRY_CATALOG[0];
                    if (targetInd) handleStartObra(targetInd);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1 shrink-0 active:scale-95"
                >
                  <Plus size={14} /> Iniciar ({selectedEsfera === 'federal' ? 'PAC' : selectedEsfera === 'estadual' ? 'Estado' : 'Prefeitura'})
                </button>
              </div>
            </div>

            {/* Ação Secundária: Galeria do PAC em Modal Full-Screen */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsPacModalOpen(true);
              }}
              className="w-full py-2.5 px-3 rounded-sm bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs transition-all cursor-pointer flex items-center justify-between font-mono border border-slate-800 uppercase tracking-wider active:scale-[0.99]"
            >
              <div className="flex items-center gap-2">
                <HardHat size={14} className="text-amber-400" />
                <span className="text-xs">Galeria Completa do PAC (37 Obras)</span>
              </div>
              <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* 2. OBRA EM ANDAMENTO -> BARRA DE PROGRESSO E CONTROLES */}
        {slotStatus.status === 'em_construcao' && slotStatus.obraEmAndamento && (() => {
          const obra = slotStatus.obraEmAndamento;
          const ind = INDUSTRY_CATALOG_MAP[obra.tipoIndustriaId];
          const tempoTotal = ind?.tempoConstrucao || 4;
          const mesesRestantes = obra.mesesRestantes;
          const progresso = Math.max(0, Math.min(100, Math.round(((tempoTotal - mesesRestantes) / tempoTotal) * 100)));
          const custoMensalMi = (obra.custoManutencaoMensal > 1_000_000
            ? obra.custoManutencaoMensal / 1_000_000
            : obra.custoManutencaoMensal * 1000).toFixed(0);

          const lvl = obra.nivel || 1;
          const prodMonthly = calculateFactoryProductionByLevel(lvl);
          const inputMult = calculateFactoryInputConsumptionMultiplier(lvl);
          const jobsInfo = calculateFactoryJobsByLevel(ind, lvl);

          return (
            <div className="bg-amber-950/25 rounded-xl p-3.5 border border-amber-500/40 space-y-3">
              {/* Título & Identificação */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <IndustryCardImage
                    id={obra.tipoIndustriaId}
                    name={obra.nomeIndustria}
                    category={ind?.categoria}
                    fallbackIcon={ind?.icone || '🏗️'}
                    size="md"
                    showBadgeIcon={true}
                    className="border-amber-500/50 shadow"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-amber-200 font-mono">
                      Em construção: {obra.nomeIndustria}
                    </h4>
                    <span className="text-[11px] text-slate-300 font-sans block">
                      Produto previsto: <strong className="text-emerald-300">{obra.produtoFinal}</strong>
                    </span>
                  </div>
                </div>
                <span className="px-2 py-1 rounded bg-amber-900/60 border border-amber-600/50 text-amber-300 font-mono text-[10px] font-bold shrink-0">
                  {mesesRestantes} {mesesRestantes === 1 ? 'mês restante' : 'meses restantes'}
                </span>
              </div>

              {/* CONTROLES DE EXPANSÃO / ALTERAÇÃO DE NÍVEL (- e +) */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/80 border border-amber-500/30 font-mono">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      const res = decreaseOrCancelIndustryLevel(state, activeMuniId);
                      if (res.success) {
                        if (onUpdateGameState) onUpdateGameState(res.updatedState);
                        showLocalToast(res.message);
                      } else {
                        showLocalToast(`⚠️ ${res.message}`);
                      }
                    }}
                    className="w-8 h-8 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 font-black text-sm flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow"
                    title="Cancelar obra em andamento / Diminuir Nível"
                  >
                    <Minus size={16} />
                  </button>

                  <div className="text-center px-2">
                    <span className="text-[9px] text-slate-400 block uppercase font-semibold">Nível Alvo</span>
                    <span className="text-xs font-bold text-amber-300">
                      Nível {slotStatus.obrasNaFila && slotStatus.obrasNaFila.length > 0 ? Math.max(...slotStatus.obrasNaFila.map(o => o.nivel || 1)) : lvl}
                    </span>
                    {slotStatus.obrasNaFila && slotStatus.obrasNaFila.length > 1 && (
                      <span className="text-[9px] text-amber-400 block font-bold">
                        ({slotStatus.obrasNaFila.length} na fila)
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      const targetMuniId = obra.municipioId || activeMuniId;
                      const targetMuniNome = obra.nomeMunicipio || displayName;
                      const targetMicroId = obra.microrregiaoId || microId;
                      const targetMicroNome = obra.microrregiaoNome || microNome;
                      const res = queueIndustryConstruction(state, {
                        uf: activeSelectedState.uf,
                        microrregiaoId: targetMicroId,
                        municipioId: targetMuniId,
                        tipoIndustriaId: obra.tipoIndustriaId,
                        nomeMunicipio: targetMuniNome,
                        microrregiaoNome: targetMicroNome,
                        totalMunicipiosInMicrorregiao: microMuniCount,
                        esfera: (obra.esfera as any) || selectedEsfera
                      });
                      if (res.success) {
                        if (onUpdateGameState) onUpdateGameState(res.updatedState);
                        showLocalToast(res.message);
                      } else {
                        showLocalToast(`⚠️ ${res.message}`);
                      }
                    }}
                    className="w-8 h-8 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 font-black text-sm flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow"
                    title="Aumentar +1 Nível na Fila"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    const res = cancelObraById(state, obra.id);
                    if (res.success) {
                      if (onUpdateGameState) onUpdateGameState(res.updatedState);
                      showLocalToast(res.message);
                    } else {
                      showLocalToast(`⚠️ ${res.message}`);
                    }
                  }}
                  className="px-2.5 py-1 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-700/60 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                >
                  <X size={12} />
                  <span>Cancelar Obra</span>
                </button>
              </div>

              {/* Barra de Progresso da Fila Federal */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-300">
                  <span className="flex items-center gap-1 text-amber-300 font-bold">
                    <Hammer size={12} className="animate-spin-slow" />
                    Progresso da Obra Federal
                  </span>
                  <span className="text-amber-300 font-black">{progresso}% Concluído</span>
                </div>
                <div className="h-3 bg-slate-950 rounded-full overflow-hidden border border-amber-700/40 p-0.5">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-400 rounded-full transition-all duration-700 shadow-sm"
                    style={{ width: `${Math.max(8, progresso)}%` }}
                  />
                </div>
              </div>

              {/* Produtividade e Mão de Obra Previstas */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1">
                <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 space-y-0.5">
                  <span className="text-slate-400 uppercase font-bold flex items-center gap-1">
                    <TrendingUp size={12} className="text-emerald-400" /> Produtividade:
                  </span>
                  <div className="text-emerald-300 font-bold text-[11px]">
                    {prodMonthly} un/mês
                  </div>
                  <div className="text-slate-400 text-[9px]">
                    Insumos: {inputMult}x
                  </div>
                </div>

                <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 space-y-0.5">
                  <span className="text-slate-400 uppercase font-bold flex items-center gap-1">
                    <Users size={12} className="text-sky-400" /> Mão de Obra:
                  </span>
                  <div className="text-sky-300 font-bold text-[11px]">
                    {jobsInfo.totalEmpregosFormatado}
                  </div>
                  <div className="text-slate-400 text-[9px]">
                    ({jobsInfo.empregosDiretosMil}k diretos)
                  </div>
                </div>
              </div>

              {/* Métricas e Bônus da Obra */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400 pt-2 border-t border-amber-900/40">
                <div>
                  <span className="text-slate-500 block">Custo Mensal:</span>
                  <strong className="text-amber-300">R$ {custoMensalMi} Mi/mês</strong>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">Conclusão:</span>
                  <span className="text-emerald-400 font-bold">+15% Aprovação</span>
                </div>
              </div>

              {/* OBRAS DE EXPANSÃO NA FILA/EM ANDAMENTO */}
              {slotStatus.obrasNaFila && slotStatus.obrasNaFila.length > 1 && (
                <div className="mt-3 space-y-2 border-t border-amber-900/40 pt-3">
                  <span className="text-[10px] uppercase text-amber-400 font-bold flex items-center gap-1.5">
                    <Hammer size={12} /> Outras Expansões na Fila ({slotStatus.obrasNaFila.length - 1})
                  </span>
                  <div className="space-y-1.5">
                    {slotStatus.obrasNaFila.slice(1).map((obra, idx) => {
                      const ind = INDUSTRY_CATALOG_MAP[obra.tipoIndustriaId];
                      const tempoTotal = ind?.tempoConstrucao || 4;
                      const progresso = Math.max(0, Math.min(100, Math.round(((tempoTotal - obra.mesesRestantes) / tempoTotal) * 100)));
                      
                      return (
                        <div key={obra.id} className="bg-amber-950/20 p-2 rounded-lg border border-amber-900/30 text-[10px] font-mono flex items-center justify-between">
                          <div>
                            <div className="text-slate-300 font-bold">Nível {obra.nivel}</div>
                            <div className="text-slate-400 text-[9px]">
                              {obra.status === 'em_obras' ? `${obra.mesesRestantes}m restantes` : 'Na Fila de Espera'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              const res = cancelObraById(state, obra.id);
                              if (res.success) {
                                if (onUpdateGameState) onUpdateGameState(res.updatedState);
                                showLocalToast(res.message);
                              }
                            }}
                            className="px-2 py-0.5 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-700/60 rounded text-[9px] font-bold cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Opção de Trocar Fábrica por Outra (Nível 1) */}
              <div className="pt-2 border-t border-amber-900/40 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setIsPacModalOpen(true);
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-amber-300 font-mono text-xs flex items-center justify-between border border-amber-800/40 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 font-bold">
                    <RefreshCw size={13} className="text-amber-400" />
                    Trocar por outra fábrica (Nível 1)
                  </span>
                  <span className="text-[10px] text-slate-400">Ver Catálogo PAC &rarr;</span>
                </button>
                <p className="text-[9px] text-slate-400 font-mono text-center">
                  Regra: Limite de 1 tipo de indústria por município. Use (+) ou (-) para alterar níveis ou substitua por outra fábrica Nível 1.
                </p>
              </div>
            </div>
          );
        })()}

        {/* 3. SLOT OCUPADO -> NOME, PRODUTO FINAL GERADO E INSUMOS NECESSÁRIOS */}
        {slotStatus.status === 'ocupado' && slotStatus.slotOcupado && (() => {
          const ocupado = slotStatus.slotOcupado;
          const ind = INDUSTRY_CATALOG_MAP[ocupado.tipoIndustriaId];
          const insumosList = ind?.insumos && ind.insumos.length > 0 
            ? ind.insumos.join(', ') 
            : 'Nenhum (Indústria Primária / Extrativa)';

          const lvl = ocupado.nivel || 1;
          const prodMonthly = calculateFactoryProductionByLevel(lvl);
          const inputMult = calculateFactoryInputConsumptionMultiplier(lvl);
          const jobsInfo = calculateFactoryJobsByLevel(ind, lvl);

          return (
            <div className="bg-slate-950/90 rounded-xl p-3.5 border border-emerald-500/40 space-y-3">
              {/* Nome da Indústria / Instalação */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <IndustryCardImage
                    id={ocupado.tipoIndustriaId}
                    name={ocupado.nomeIndustria}
                    category={ind?.categoria}
                    fallbackIcon={ind?.icone || '🏭'}
                    size="md"
                    showBadgeIcon={true}
                    className="border-emerald-500/40 shadow"
                  />
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider block">
                      Instalação Operacional
                    </span>
                    <h4 className="text-sm font-bold text-slate-100 font-mono">
                      {ocupado.nomeIndustria}
                    </h4>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-mono text-[10px] font-bold">
                  Operando
                </span>
              </div>

              {/* CONTROLES DE EXPANSÃO / ALTERAÇÃO DE NÍVEL (- e +) */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 font-mono">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      const res = decreaseOrCancelIndustryLevel(state, ocupado.municipioId || activeMuniId, ocupado.nomeMunicipio || displayName);
                      if (res.success) {
                        if (onUpdateGameState) onUpdateGameState(res.updatedState);
                        showLocalToast(res.message);
                      } else {
                        showLocalToast(`⚠️ ${res.message}`);
                      }
                    }}
                    className="w-8 h-8 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 font-black text-sm flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow"
                    title={slotStatus.obrasNaFila && slotStatus.obrasNaFila.length > 0 ? "Cancelar obra pendente na fila" : "Diminuir 1 Nível (Instantâneo)"}
                  >
                    <Minus size={16} />
                  </button>

                  <div className="text-center px-3">
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">Nível Atual</span>
                    <span className="text-sm font-bold text-amber-300">
                      Nível {lvl}
                    </span>
                    {slotStatus.obrasNaFila && slotStatus.obrasNaFila.length > 0 && (
                      <span className="text-[9px] text-amber-400 block font-bold">
                        (+{slotStatus.obrasNaFila.length} na fila • Alvo Nível {Math.max(lvl, ...slotStatus.obrasNaFila.map(o => o.nivel || 1))})
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      const targetMuniId = ocupado.municipioId || activeMuniId;
                      const targetMuniNome = ocupado.nomeMunicipio || displayName;
                      const targetMicroId = ocupado.microrregiaoId || microId;
                      const targetMicroNome = ocupado.microrregiaoNome || microNome;
                      const res = queueIndustryConstruction(state, {
                        uf: activeSelectedState.uf,
                        microrregiaoId: targetMicroId,
                        municipioId: targetMuniId,
                        tipoIndustriaId: ocupado.tipoIndustriaId,
                        nomeMunicipio: targetMuniNome,
                        microrregiaoNome: targetMicroNome,
                        totalMunicipiosInMicrorregiao: microMuniCount,
                        esfera: selectedEsfera
                      });
                      if (res.success) {
                        if (onUpdateGameState) onUpdateGameState(res.updatedState);
                        showLocalToast(res.message);
                      } else {
                        showLocalToast(`⚠️ ${res.message}`);
                      }
                    }}
                    className="w-8 h-8 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 font-black text-sm flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow"
                    title="Aumentar +1 Nível de Expansão"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    const res = decreaseOrCancelIndustryLevel(state, activeMuniId);
                    if (res.success) {
                      if (onUpdateGameState) onUpdateGameState(res.updatedState);
                      showLocalToast(res.message);
                    } else {
                      showLocalToast(`⚠️ ${res.message}`);
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-700/50 text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <X size={13} />
                  <span>{slotStatus.obrasNaFila && slotStatus.obrasNaFila.length > 0 ? "Cancelar Obra" : "Desativar / Reduzir"}</span>
                </button>
              </div>

              {/* DETALHES DE PRODUTIVIDADE E MÃO DE OBRA */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1">
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-slate-400 uppercase font-bold flex items-center gap-1">
                    <TrendingUp size={12} className="text-emerald-400" /> Produtividade:
                  </span>
                  <div className="text-emerald-300 font-bold text-[12px]">
                    {prodMonthly} un/mês
                  </div>
                  <div className="text-slate-400 text-[9px]">
                    Consumo Insumos: <strong className="text-amber-300">{inputMult}x</strong>
                  </div>
                </div>

                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-slate-400 uppercase font-bold flex items-center gap-1">
                    <Users size={12} className="text-sky-400" /> Mão de Obra:
                  </span>
                  <div className="text-sky-300 font-bold text-[12px]">
                    {jobsInfo.totalEmpregosFormatado}
                  </div>
                  <div className="text-slate-400 text-[9px]">
                    ({jobsInfo.empregosDiretosMil}k vagas diretas)
                  </div>
                </div>
              </div>

              {/* Status do Slot Textual Explicito */}
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 space-y-2.5 text-xs">
                <div className="text-slate-300 font-mono text-[11px] pb-1 border-b border-slate-800/80 flex justify-between">
                  <div>
                    <strong className="text-cyan-300">Status do Slot:</strong>{' '}
                    <span className="text-slate-100 font-bold">Ocupado por {ocupado.nomeIndustria}</span>
                  </div>
                  <span className="text-emerald-400 font-bold">Nível {lvl}</span>
                </div>

                {/* Progressão de Métricas (Produção/PIB) */}
                <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-slate-500 uppercase">Produção Adicional</span>
                    <strong className="text-emerald-400">+{((ind?.custoInicialBi || 1.0) * 0.8 * lvl).toFixed(1)} / Ano</strong>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500 uppercase">Crescimento PIB Regional</span>
                    <strong className="text-sky-400">+{( ((ind?.multiplicadores?.pib || 1.3) - 1.0) * 1.5 * lvl ).toFixed(2)}%</strong>
                  </div>
                </div>

                {/* Produto Final Gerado */}
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 flex items-center gap-1.5 font-mono">
                    <Package size={13} className="text-emerald-400" />
                    Produto Final Gerado:
                  </span>
                  <strong className="text-emerald-300 font-mono font-bold">
                    {ocupado.produtoFinal || ind?.produtoFinal}
                  </strong>
                </div>

                {/* Insumos Necessários */}
                <div className="flex items-start justify-between text-[11px] pt-1 border-t border-slate-800/60">
                  <span className="text-slate-400 flex items-center gap-1.5 font-mono shrink-0">
                    <Boxes size={13} className="text-amber-400" />
                    Insumos Necessários:
                  </span>
                  <span className="text-slate-200 text-right font-mono text-[10px] max-w-[200px] leading-tight">
                    {insumosList}
                  </span>
                </div>
              </div>

              {/* Bônus Ativos */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1">
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  +15% Aprovação Ativa
                </span>
                <span className="text-slate-400 text-right">
                  Inaugurado no Mês {ocupado.mesConclusao}/A{ocupado.anoConclusao}
                </span>
              </div>
              
              {/* OBRAS DE EXPANSÃO NA FILA/EM ANDAMENTO */}
              {slotStatus.obrasNaFila && slotStatus.obrasNaFila.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-emerald-900/40 pt-3">
                  <span className="text-[10px] uppercase text-amber-400 font-bold flex items-center gap-1.5">
                    <Hammer size={12} /> Expansões em Progresso / Fila ({slotStatus.obrasNaFila.length})
                  </span>
                  <div className="space-y-1.5">
                    {slotStatus.obrasNaFila.map((obra, idx) => {
                      const ind = INDUSTRY_CATALOG_MAP[obra.tipoIndustriaId];
                      const tempoTotal = ind?.tempoConstrucao || 4;
                      const progresso = Math.max(0, Math.min(100, Math.round(((tempoTotal - obra.mesesRestantes) / tempoTotal) * 100)));
                      
                      return (
                        <div key={obra.id} className="bg-amber-950/20 p-2 rounded-lg border border-amber-900/30 text-[10px] font-mono">
                          <div className="flex justify-between mb-1">
                            <span className="text-slate-300 font-bold">Nível {obra.nivel}</span>
                            <span className={`px-1.5 py-0.5 rounded font-bold ${obra.status === 'em_obras' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
                              {obra.status === 'em_obras' ? `${obra.mesesRestantes} meses restantes` : 'Na Fila de Espera'}
                            </span>
                          </div>
                          {obra.status === 'em_obras' && (
                            <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-amber-700/40">
                              <div className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-400" style={{ width: `${Math.max(5, progresso)}%` }} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Opção de Trocar Fábrica por Outra (Nível 1) */}
              <div className="pt-2 border-t border-emerald-900/40 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setIsPacModalOpen(true);
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-amber-300 font-mono text-xs flex items-center justify-between border border-emerald-800/40 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 font-bold">
                    <RefreshCw size={13} className="text-amber-400" />
                    Trocar por outra fábrica (Nível 1)
                  </span>
                  <span className="text-[10px] text-slate-400">Ver Catálogo PAC &rarr;</span>
                </button>
                <p className="text-[9px] text-slate-400 font-mono text-center">
                  Regra: Limite de 1 tipo de indústria por município. Use (+) ou (-) para alterar níveis ou substitua por outra fábrica Nível 1.
                </p>
              </div>
            </div>
          );
        })()}
      </div>

      {/* BALANCETE ORÇAMENTÁRIO & CASCATA TRIBUTÁRIA (MUNICÍPIO / ENTE FEDERATIVO) */}
      <BalanceteOrcamentarioCard
        state={state}
        entityId={selectedMunicipalityId || activeMuniId}
        esfera="municipio"
        uf={activeSelectedState.uf}
        nomePlaceholder={displayName}
      />

      {/* Aprovação Presidencial Local (%) */}
      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono flex items-center gap-1.5">
            <Vote size={13} className="text-emerald-400" />
            Aprovação Presidencial Local (%)
          </span>
          <span className={`text-xs font-mono font-bold ${
            currentApp >= 55 ? 'text-emerald-400' : currentApp >= 45 ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {currentApp >= 55 ? 'Maioria Favorável' : currentApp >= 45 ? 'Zona de Disputa' : 'Rejeição Expressiva'}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <strong className="text-3xl font-mono font-black text-emerald-400">
            {currentApp}%
          </strong>
          <span className="text-xs text-slate-400 font-mono">
            Rejeição Local: <strong className="text-rose-400">{Math.max(0, 100 - currentApp - 5)}%</strong>
          </span>
        </div>
        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-850 mt-1">
          <div 
            className={`h-full transition-all duration-500 ${
              currentApp >= 55 ? 'bg-emerald-500' : currentApp >= 45 ? 'bg-amber-500' : 'bg-rose-500'
            }`}
            style={{ width: `${currentApp}%` }} 
          />
        </div>
      </div>

      {/* Dados Locais: PIB Regional (R$), Prefeito/Liderança e Partido */}
      <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-2.5">
        <span className="text-[11px] uppercase font-bold text-slate-400 block font-mono flex items-center gap-1.5">
          <Info size={13} className="text-cyan-400" />
          Dados Locais do Município
        </span>

        <div className="grid grid-cols-2 gap-2.5">
          {/* PIB Regional (R$) */}
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">
              PIB Regional (R$)
            </span>
            <strong className="text-sm font-mono font-black text-sky-400">
              {activeLeadership.pibRegional}
            </strong>
          </div>

          {/* Eleitorado Local */}
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">
              Eleitorado Estimado
            </span>
            <strong className="text-sm font-mono font-black text-cyan-300">
              {activeLeadership.population}
            </strong>
          </div>

          {/* Saúde Fiscal Federativa (Caixa Independente, Microrregião, Dívida/PIB e Eficiência) */}
          {(() => {
            const muniId = selectedMunicipalityId || activeMuniId || `${activeSelectedState.uf.toLowerCase()}-capital`;
            const fiscalMicroId = microId;
            const fiscalMicroNome = microNome;

            const caixaMuni = state.caixaMunicipal?.[muniId] ?? 0.4;
            const pibMuni = state.pibMunicipal?.[muniId] ?? 1.2;
            const effMuni = state.fatorEficienciaMunicipal?.[muniId] ?? 1.0;

            const caixaMicro = state.caixaMicrorregiao?.[fiscalMicroId] ?? 1.8;
            const pibMicro = state.pibMicrorregiao?.[fiscalMicroId] ?? 6.5;
            const dividaMicro = state.percentualDividaMicrorregiao?.[fiscalMicroId] ?? 0;
            const effMicro = state.fatorEficienciaMicrorregiao?.[fiscalMicroId] ?? 1.0;

            const caixaState = state.caixaEstadual?.[activeSelectedState.uf] ?? 0;
            const effState = state.fatorEficienciaEstadual?.[activeSelectedState.uf] ?? 1.0;

            const isMuniDebt = caixaMuni < 0;
            const isMicroDebt = caixaMicro < 0;
            const isStateDebt = caixaState < 0;

            return (
              <div className="col-span-2 bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                  <span className="text-[10px] uppercase font-bold text-amber-400 font-mono flex items-center gap-1">
                    <Coins size={12} className="text-amber-400" />
                    Saúde Fiscal & Repasse Federativo (30%)
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    PIB Microrregião: <strong className="text-emerald-400">R$ {pibMicro.toFixed(1)} Bi</strong>
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                  {/* Caixa Municipal */}
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 space-y-0.5">
                    <span className="text-[9px] uppercase text-slate-400 block truncate">Município</span>
                    <strong className={`text-[11px] font-black block ${isMuniDebt ? 'text-rose-400' : 'text-emerald-400'}`}>
                      R$ {caixaMuni > 0 ? `+${caixaMuni.toFixed(2)}` : caixaMuni.toFixed(2)} Bi
                    </strong>
                    <span className="text-[8px] text-slate-400 block">PIB: R$ {pibMuni.toFixed(1)} Bi</span>
                  </div>

                  {/* Caixa Microrregião */}
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-amber-900/40 space-y-0.5">
                    <span className="text-[9px] uppercase text-amber-300 block truncate font-bold">Microrregião ({fiscalMicroNome})</span>
                    <strong className={`text-[11px] font-black block ${isMicroDebt ? 'text-rose-400' : 'text-emerald-400'}`}>
                      R$ {caixaMicro > 0 ? `+${caixaMicro.toFixed(2)}` : caixaMicro.toFixed(2)} Bi
                    </strong>
                    <span className="text-[8px] text-amber-200 block">
                      {isMicroDebt ? `Dívida: ${dividaMicro}% | Efic: ${(effMicro * 100).toFixed(0)}%` : `Repasse Estado: 30%`}
                    </span>
                  </div>

                  {/* Caixa Estadual */}
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 space-y-0.5">
                    <span className="text-[9px] uppercase text-slate-400 block truncate">Estado ({activeSelectedState.uf})</span>
                    <strong className={`text-[11px] font-black block ${isStateDebt ? 'text-rose-400' : 'text-emerald-400'}`}>
                      R$ {caixaState > 0 ? `+${caixaState.toFixed(1)}` : caixaState.toFixed(1)} Bi
                    </strong>
                    <span className="text-[8px] text-slate-400 block">
                      Repasse União: 30%
                    </span>
                  </div>
                </div>

                {(effMuni < 1.0 || effMicro < 1.0 || effState < 1.0) && (
                  <div className="bg-amber-950/40 border border-amber-800/50 p-2 rounded-lg text-[10px] text-amber-200 flex items-start gap-1.5 font-mono">
                    <AlertCircle size={13} className="text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Penalidade PAC:</strong> Devido ao endividamento territorial, construções operam a {(Math.min(effMuni, effMicro, effState) * 100).toFixed(1)}% da velocidade normal.
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Prefeito/Liderança e Partido */}
          <div 
            onClick={handleOpenMayorDossier}
            className="col-span-2 bg-slate-950 p-3 rounded-xl border border-slate-850 cursor-pointer hover:border-primary/50 transition-colors select-none space-y-1.5 group"
            title="Clique para abrir o Dossiê do Prefeito"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">
                Prefeito / Liderança Local
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-mono">Partido:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-black uppercase border ${
                  PARTY_INFO[activeLeadership.party]?.bg || 'bg-slate-900'
                } ${
                  PARTY_INFO[activeLeadership.party]?.text || 'text-cyan-300'
                } ${
                  PARTY_INFO[activeLeadership.party]?.border || 'border-slate-700'
                }`}>
                  {activeLeadership.party}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm font-bold text-slate-100 truncate group-hover:text-emerald-400 transition-colors">
                {activeLeadership.mayor}
              </strong>
              <span className="text-[11px] font-mono text-slate-400 shrink-0">
                Alinhamento: <strong className={`${
                  currentAlignment >= 70 ? 'text-emerald-400' : currentAlignment >= 45 ? 'text-amber-400' : 'text-rose-400'
                }`}>{currentAlignment}%</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Demanda Prioritária Local */}
      <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-850 space-y-1">
        <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5 font-mono">
          <MessageSquare size={12} className="text-amber-400" />
          Demanda Prioritária Local:
        </span>
        <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-950 p-2 rounded-lg border border-slate-850">
          "{activeMuniModel.demand}"
        </p>
      </div>

      {/* Ações Políticas Federativas Locais */}
      <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-[11px] uppercase font-bold text-slate-300 font-mono flex items-center gap-1.5">
            <Building2 size={14} className="text-emerald-400" />
            Ações Políticas Federativas
          </span>
          <span className="text-[10px] text-slate-500 font-mono font-semibold">
            Planalto
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {/* 1. Viagem Presidencial */}
          <button
            id="btn-viagem-presidencial"
            onClick={() => {
              sound.playClick();
              if (currentApp >= 95) {
                showLocalToast("Aprovação máxima já consolidada neste município!");
                return;
              }
              setLocalMunicipalApprovals(prev => ({
                ...prev,
                [activeMuniId]: Math.min(100, currentApp + 8)
              }));
              showLocalToast(`✈️ Viagem Presidencial realizada com sucesso em ${displayName} (${activeSelectedState.uf})! Aprovação local +8%!`);
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-indigo-700 hover:bg-indigo-600 active:scale-[0.99] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-between text-left font-mono border border-indigo-500/40"
          >
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 shrink-0">
                <Plane size={15} />
              </span>
              <div>
                <span className="block font-bold text-slate-100">1. Viagem Presidencial</span>
                <span className="text-[10px] text-indigo-200 font-normal font-sans">Visita de Estado e palanque regional</span>
              </div>
            </div>
            <span className="text-[10px] font-black bg-indigo-950 px-2 py-0.5 rounded text-indigo-300 border border-indigo-700/60 shrink-0">
              +8% Aprov.
            </span>
          </button>

          {/* 2. Negociação Política */}
          <button
            id="btn-negociacao-politica"
            onClick={() => {
              sound.playClick();
              if (currentAlignment >= 95) {
                showLocalToast("Prefeito e lideranças locais já possuem alinhamento máximo!");
                return;
              }
              setLocalMunicipalAlignments(prev => ({
                ...prev,
                [activeMuniId]: Math.min(100, currentAlignment + 15)
              }));
              setLocalMunicipalApprovals(prev => ({
                ...prev,
                [activeMuniId]: Math.min(100, (prev[activeMuniId] ?? activeMuniModel.initialApproval) + 4)
              }));
              showLocalToast(`🤝 Negociação Política exitosa com ${activeLeadership.mayor} (${activeLeadership.party}) em ${displayName}! Alinhamento +15% e aprovação +4%!`);
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-amber-700 hover:bg-amber-600 active:scale-[0.99] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-between text-left font-mono border border-amber-500/40"
          >
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-amber-950/80 border border-amber-500/40 text-amber-300 shrink-0">
                <Handshake size={15} />
              </span>
              <div>
                <span className="block font-bold text-slate-100">2. Negociação Política</span>
                <span className="text-[10px] text-amber-200 font-normal font-sans">Audiência no Planalto com liderança partidária</span>
              </div>
            </div>
            <span className="text-[10px] font-black bg-amber-950 px-2 py-0.5 rounded text-amber-300 border border-amber-700/60 shrink-0">
              +15% Alinh.
            </span>
          </button>
        </div>
      </div>

      {/* Botão de Retorno ao Brasil */}
      <button
        onClick={() => {
          sound.playClick();
          onBackToCountry();
        }}
        className="w-full py-2.5 border border-slate-850 hover:border-slate-750 bg-slate-900/80 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-850 transition-colors cursor-pointer text-center font-mono font-bold"
      >
        &larr; Voltar ao Mapa de Estados do Brasil
      </button>

      {/* ========================================================================= */}
      {/* MODAL OFICIAL DO PAC: 37 INDÚSTRIAS E INFRAESTRUTURAS (5 CATEGORIAS)      */}
      {/* ========================================================================= */}
      {isPacModalOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-750 w-full max-w-7xl w-11/12 mx-auto max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Header do Modal */}
            <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-400 shrink-0">
                  <HardHat size={24} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-100 font-cinzel truncate">
                    Catálogo de Obras do PAC &middot; Slot Municipal de {displayName} ({activeSelectedState.uf})
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-0.5 flex-wrap">
                    <span>Microrregião: <strong className="text-slate-200">{activeMuniMicro || 'Regional'}</strong></span>
                    <span>Capacidade: <strong className="text-emerald-400">{microAvailable}/{microCapacity} slots</strong></span>
                    <span>Orçamento Livre: <strong className="text-emerald-400">R$ {((state.economia?.orcamentoLivre ?? 0) * 1000).toLocaleString('pt-BR')} Mi</strong> (R$ {(state.economia?.orcamentoLivre ?? 0).toFixed(1)} Bi)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsPacModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Barra de Busca e Tabs de Categorias Oficiais */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-800 bg-slate-900/90 space-y-2.5">
              {/* Campo de Busca Rápida no Catálogo */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filtrar por nome da indústria, produto final ou insumo..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              {/* Tabs das 5 Categorias Oficiais */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin pb-1">
                <button
                  onClick={() => setSelectedCategoryTab('todas')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategoryTab === 'todas'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Todas as Obras ({INDUSTRY_CATALOG.length})
                </button>
                {PAC_OFFICIAL_CATEGORIES.map(cat => (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedCategoryTab(cat.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      selectedCategoryTab === cat.key
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label} ({cat.count})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Grid de Cards das Indústrias do Catálogo */}
            <div className="p-4 sm:p-5 overflow-y-auto max-h-[calc(92vh-190px)] scrollbar-thin grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full">
              {filteredCatalog.map(ind => {
                const costInfo = calculateBuildingCost(ind.tempoConstrucao);
                const custoTotalMi = costInfo.custo / 1_000_000;
                const custoMensalMi = (costInfo.custo / ind.tempoConstrucao) / 1_000_000;
                const custoMensalBi = custoMensalMi / 1000;

                const muniId = selectedMunicipalityId || activeMuniId || `${activeSelectedState.uf.toLowerCase()}-capital`;
                const caixaMuni = state.caixaMunicipal?.[muniId] ?? 0.50;
                const localObras70 = Math.max(0, caixaMuni * 0.70);

                const orcamentoLivreBi = state.economia?.orcamentoLivre ?? 0;
                const temSaldoLocal = localObras70 >= custoMensalBi;
                const temSaldoFederal = orcamentoLivreBi >= custoMensalBi;
                const canAfford = temSaldoLocal || temSaldoFederal;

                const friendlyCategoryName = 
                  ind.categoria === 'servicos_sociais' ? 'Sociais' :
                  ind.categoria === 'primario_extrativo' ? 'Extrativas' :
                  ind.categoria === 'industria_base' ? 'Base' :
                  ind.categoria === 'transformacao_bens_finais' ? 'Transformação' : 'Infraestrutura';

                return (
                  <div
                    key={ind.id}
                    className="min-w-0 w-full overflow-hidden p-4 bg-slate-900 border border-slate-800 rounded-lg flex flex-col justify-between space-y-3 transition-all hover:border-slate-700 shadow-sm font-mono"
                  >
                    <div>
                      {/* Topo do Card: Ícone/Foto, Nome, Categoria e Tempo */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <IndustryCardImage
                            id={ind.id}
                            name={ind.nome}
                            category={ind.categoria}
                            fallbackIcon={ind.icone}
                            size="sm"
                            showBadgeIcon={true}
                            className="rounded-lg shadow border border-slate-700"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 flex-wrap">
                              <h4 className="text-xs font-bold text-slate-100 truncate">{ind.nome}</h4>
                              {state.debugMode && <DebugBadge id={ind.id} />}
                            </div>
                            <span className="text-[10px] text-emerald-400 font-semibold block truncate">
                              {friendlyCategoryName}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300 shrink-0">
                          ⏱️ {ind.tempoConstrucao}m
                        </span>
                      </div>

                      {/* Produto Final e Insumos Requeridos */}
                      <div className="space-y-1.5 text-[11px] bg-slate-950/80 p-2.5 rounded-lg border border-slate-850">
                        <div className="flex items-center justify-between gap-1 flex-wrap">
                          <span className="text-slate-400 text-[10px] shrink-0">Gera:</span>
                          <div className="flex items-center gap-1">
                            <strong className="text-emerald-300 text-[11px] truncate">{ind.produtoFinal}</strong>
                            {state.debugMode && <DebugBadge id={ind.produtoFinal} label="Prod:" />}
                          </div>
                        </div>
                        <div className="flex items-start justify-between gap-1 pt-1 border-t border-slate-800/60">
                          <span className="text-slate-400 text-[10px] shrink-0">Insumos:</span>
                          <span className="text-slate-300 text-[10px] text-right truncate">
                            {ind.insumos.length > 0 ? ind.insumos.join(', ') : 'Nenhum'}
                          </span>
                        </div>
                      </div>

                      {/* Custo (R$) e Status de Aporte do Caixa */}
                      <div className="space-y-1.5 mt-2 pt-2 border-t border-slate-850 text-[10px]">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Custo Licitação:</span>
                          <strong className="text-amber-300">
                            {costInfo.formatado}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between text-[9px] text-slate-400">
                          <span>Parcela Mensal:</span>
                          <strong className="text-slate-200">{formatMoedaBR(custoMensalBi)}/mês</strong>
                        </div>

                        {/* Cobertura de Caixa do Ente vs Suplementação Federal */}
                        <div className="pt-1">
                          {temSaldoLocal ? (
                            <span className="text-[9px] bg-emerald-950/90 text-emerald-300 border border-emerald-700/60 px-2 py-1 rounded block leading-tight font-sans">
                              ✓ Saldo Suficiente no Caixa Local (Aporte {formatMoedaBR(localObras70)})
                            </span>
                          ) : temSaldoFederal ? (
                            <span className="text-[9px] bg-amber-950/90 text-amber-300 border border-amber-700/60 px-2 py-1 rounded block leading-tight font-sans">
                              ⚡ Necessitará de Suplementação Orçamentária do Governo Federal
                            </span>
                          ) : (
                            <span className="text-[9px] bg-rose-950/90 text-rose-300 border border-rose-700/60 px-2 py-1 rounded block leading-tight font-sans">
                              ❌ Insuficiente (Caixa Local e Orçamento Federal esgotados)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Botão de Construção / Expansão / Troca no Slot */}
                    {(() => {
                      const currentActiveId = slotStatus.slotOcupado?.tipoIndustriaId || slotStatus.obraEmAndamento?.tipoIndustriaId;
                      const isCurrent = currentActiveId === ind.id;
                      const isSwap = !!currentActiveId && !isCurrent;
                      const isFree = !currentActiveId;

                      const btnLabel = isCurrent
                        ? `➕ Expandir (+1 Nível)`
                        : isSwap
                          ? `🔄 Trocar por esta (Nível 1)`
                          : `Autorizar Licitação do PAC`;

                      const isDisabled = !canAfford || (isFree && microAvailable <= 0);

                      return (
                        <button
                          onClick={() => handleStartObra(ind)}
                          disabled={isDisabled}
                          className={`w-full py-2.5 px-3 rounded-sm text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow border uppercase tracking-wider ${
                            isDisabled
                              ? 'bg-slate-800 text-slate-500 border-slate-750 cursor-not-allowed opacity-50'
                              : isCurrent
                                ? 'bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:to-emerald-500 text-white border-emerald-400/40 active:scale-[0.99]'
                                : isSwap
                                  ? 'bg-gradient-to-r from-cyan-700 via-cyan-600 to-cyan-700 hover:from-cyan-600 hover:to-cyan-500 text-white border-cyan-400/40 active:scale-[0.99]'
                                  : 'bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 border border-amber-400/40 active:scale-[0.99]'
                          }`}
                        >
                          {isSwap ? <RefreshCw size={14} /> : isCurrent ? <Plus size={14} /> : <Hammer size={14} />}
                          <span className="truncate">
                            {!canAfford 
                              ? 'Saldo Insuficiente' 
                              : (isFree && microAvailable <= 0) 
                                ? 'Capacidade Esgotada' 
                                : btnLabel}
                          </span>
                        </button>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <PoliticianDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        state={state}
        politician={dossierPolitician}
      />
    </div>
  );
};
