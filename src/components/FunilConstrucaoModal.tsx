import React, { useState, useMemo } from 'react';
import { GameState } from '../types';
import { 
  getRankedDeficitProducts, 
  getStatesListWithStats, 
  getRankedMicroregionsForIndustry, 
  getMunicipalitiesStatusForFunnel,
  runSmartBatchExpansion,
  BatchExpansionResult,
  DeficitProductItem,
  MicroregionProductivityItem
} from '../utils/investmentFunnelLogic';
import { queueIndustryConstruction, swapIndustryInMunicipality, decreaseOrCancelIndustryLevel } from '../utils/industrySlotLogic';
import { sound } from '../utils/audio';
import { IndustryCardImage } from './IndustryCardImage';
import { 
  Factory, 
  Building2, 
  MapPin, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  ArrowLeft, 
  Search, 
  X, 
  Plus, 
  Minus,
  Sparkles, 
  Clock, 
  DollarSign, 
  Zap, 
  ShieldCheck, 
  Layers, 
  Award, 
  HardHat, 
  ChevronLeft, 
  Filter, 
  Info,
  RefreshCw,
  Coins
} from 'lucide-react';

interface FunilConstrucaoModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateGameState?: (newState: GameState) => void;
  initialProductId?: string;
}

type FunnelStep = 1 | 2 | 3 | 4;

export const FunilConstrucaoModal: React.FC<FunilConstrucaoModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateGameState,
  initialProductId
}) => {
  const [step, setStep] = useState<FunnelStep>(initialProductId ? 2 : 1);
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProductId || '');
  const [selectedUf, setSelectedUf] = useState<string>('');
  const [selectedMicroId, setSelectedMicroId] = useState<string>('');

  // Filtros de busca
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<'todos' | 'criticos' | 'primario' | 'base' | 'transformacao' | 'sociais' | 'infra'>('todos');
  
  const [stateSearch, setStateSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'todas' | 'sudeste' | 'sul' | 'nordeste' | 'centro_oeste' | 'norte'>('todas');

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [selectedEsfera, setSelectedEsfera] = useState<'federal' | 'estadual' | 'municipal'>(
    state.cargoJogavel === 'GOVERNADOR' ? 'estadual' :
    state.cargoJogavel === 'PREFEITO' ? 'municipal' : 'federal'
  );

  // Expansão Otimizada Automática (Construção em Lote)
  const [autoQty, setAutoQty] = useState<number>(5);
  const [autoStrategyMode, setAutoStrategyMode] = useState<'distribuir' | 'concentrar'>('distribuir');
  const [autoSelectedIndustryId, setAutoSelectedIndustryId] = useState<string>('');
  const [batchResultModal, setBatchResultModal] = useState<BatchExpansionResult | null>(null);

  // Produtos ordenados pelo MAIOR DÉFICIT
  const deficitProducts = useMemo(() => {
    return getRankedDeficitProducts(state);
  }, [state]);

  // Produto selecionado
  const selectedProduct = useMemo(() => {
    return deficitProducts.find(p => p.id === selectedProductId) || deficitProducts[0] || null;
  }, [deficitProducts, selectedProductId]);

  // Lista de Estados
  const statesList = useMemo(() => {
    return getStatesListWithStats(state);
  }, [state]);

  // Estado selecionado
  const selectedState = useMemo(() => {
    return statesList.find(s => s.uf === selectedUf) || null;
  }, [statesList, selectedUf]);

  // Microrregiões da UF ordenadas por PRODUTIVIDADE/LUCRO
  const microregions = useMemo(() => {
    if (!selectedUf || !selectedProductId) return [];
    return getRankedMicroregionsForIndustry(state, selectedUf, selectedProductId);
  }, [state, selectedUf, selectedProductId]);

  // Microrregião selecionada
  const selectedMicroItem = useMemo(() => {
    return microregions.find(m => m.microregion.id === selectedMicroId) || microregions[0] || null;
  }, [microregions, selectedMicroId]);

  // Municípios com status de nível (+1 Nível)
  const municipalities = useMemo(() => {
    if (!selectedMicroItem || !selectedProductId) return [];
    return getMunicipalitiesStatusForFunnel(state, selectedMicroItem.microregion, selectedProductId);
  }, [state, selectedMicroItem, selectedProductId]);

  if (!isOpen) return null;

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message: msg, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Clique para construir +1 Nível no município
  const handleAddBuildingLevel = (muniId: string, muniNome: string) => {
    if (!selectedProduct || !selectedUf || !selectedMicroItem) return;

    const res = queueIndustryConstruction(state, {
      uf: selectedUf,
      microrregiaoId: selectedMicroItem.microregion.id,
      municipioId: muniId,
      tipoIndustriaId: selectedProduct.id,
      nomeMunicipio: muniNome,
      microrregiaoNome: selectedMicroItem.microregion.nome,
      totalMunicipiosInMicrorregiao: selectedMicroItem.capacidadeTotal,
      esfera: selectedEsfera
    });

    if (res.success) {
      sound.playCoin();
      showToast(res.message, 'success');
      if (onUpdateGameState) {
        onUpdateGameState(res.updatedState);
      }
    } else {
      sound.playDefeat();
      showToast(res.message, 'error');
    }
  };

  // Clique para substituir/trocar fábrica existente por esta fábrica (Nível 1)
  const handleSwapIndustry = (muniId: string, muniNome: string) => {
    if (!selectedProduct || !selectedUf || !selectedMicroItem) return;

    const res = swapIndustryInMunicipality(state, {
      uf: selectedUf,
      microrregiaoId: selectedMicroItem.microregion.id,
      municipioId: muniId,
      tipoIndustriaId: selectedProduct.id,
      nomeMunicipio: muniNome,
      microrregiaoNome: selectedMicroItem.microregion.nome,
      totalMunicipiosInMicrorregiao: selectedMicroItem.capacidadeTotal,
      esfera: selectedEsfera
    });

    if (res.success) {
      sound.playCoin();
      showToast(res.message, 'success');
      if (onUpdateGameState) {
        onUpdateGameState(res.updatedState);
      }
    } else {
      sound.playDefeat();
      showToast(res.message, 'error');
    }
  };

  // Clique para diminuir nível ou cancelar última obra pendente no município
  const handleDecreaseBuildingLevel = (muniId: string, muniNome: string) => {
    const res = decreaseOrCancelIndustryLevel(state, muniId, muniNome);
    if (res.success) {
      sound.playClick();
      showToast(res.message, 'success');
      if (onUpdateGameState) {
        onUpdateGameState(res.updatedState);
      }
    } else {
      sound.playDefeat();
      showToast(res.message, 'error');
    }
  };

  // Executa Expansão Otimizada Automática (Construção em Lote)
  const handleBatchExpansion = (industryIdToUse?: string) => {
    const targetId = industryIdToUse || autoSelectedIndustryId || selectedProductId || (deficitProducts[0]?.id || '');
    if (!targetId) {
      showToast('Selecione uma indústria para a expansão automática.', 'error');
      return;
    }

    const res = runSmartBatchExpansion(state, targetId, autoQty, autoStrategyMode);
    if (res.success) {
      sound.playCoin();
      setBatchResultModal(res);
      if (onUpdateGameState) {
        onUpdateGameState(res.updatedState);
      }
    } else {
      sound.playDefeat();
      showToast(res.message, 'error');
    }
  };

  // Filtragem dos produtos
  const filteredProducts = deficitProducts.filter(item => {
    const matchSearch = item.nome.toLowerCase().includes(productSearch.toLowerCase()) ||
      item.produtoGerado.toLowerCase().includes(productSearch.toLowerCase()) ||
      item.categoria.toLowerCase().includes(productSearch.toLowerCase());

    if (!matchSearch) return false;

    if (productCategoryFilter === 'criticos') return item.statusDeficit === 'critico' || item.statusDeficit === 'alto';
    if (productCategoryFilter === 'primario') return item.categoria === 'primario_extrativo';
    if (productCategoryFilter === 'base') return item.categoria === 'industria_base';
    if (productCategoryFilter === 'transformacao') return item.categoria === 'transformacao_bens_finais';
    if (productCategoryFilter === 'sociais') return item.categoria === 'servicos_sociais';
    if (productCategoryFilter === 'infra') return item.categoria === 'infraestrutura_financas';

    return true;
  });

  // Filtragem dos estados
  const filteredStates = statesList.filter(st => {
    const matchSearch = st.nome.toLowerCase().includes(stateSearch.toLowerCase()) ||
      st.uf.toLowerCase().includes(stateSearch.toLowerCase()) ||
      st.capital.toLowerCase().includes(stateSearch.toLowerCase());

    if (!matchSearch) return false;
    if (regionFilter !== 'todas' && st.regiao !== regionFilter) return false;

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 animate-fadeIn">
      <div className="relative flex flex-col w-full max-w-5xl h-[92vh] max-h-[900px] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        
        {/* TOAST NOTIFICATION */}
        {notification && (
          <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-sm font-medium border animate-slideDown ${
            notification.type === 'success' 
              ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200' 
              : 'bg-rose-950/95 border-rose-500/50 text-rose-200'
          }`}>
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        {/* HEADER MODAL */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <HardHat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Orientação de Investimentos Industriais
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold">
                  Funil PAC
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Orçamento Federativo Livre: <strong className="text-emerald-400">R$ {(state.economia.orcamentoLivre || 0).toFixed(2)} Bi</strong> • Expansão produtiva orientada à demanda nacional
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEPPER / BREADCRUMB HEADER */}
        <div className="grid grid-cols-4 bg-slate-950/40 border-b border-slate-800 text-xs font-semibold shrink-0">
          <button
            onClick={() => { sound.playClick(); setStep(1); }}
            className={`flex items-center justify-center gap-2 py-3 px-3 border-b-2 transition-all ${
              step === 1 
                ? 'border-amber-400 text-amber-300 bg-amber-500/10' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full flex items-center justify-center bg-slate-800 text-[11px] font-bold">1</span>
            <span className="truncate">1. Produto por Déficit</span>
          </button>

          <button
            disabled={!selectedProductId}
            onClick={() => { if (selectedProductId) { sound.playClick(); setStep(2); } }}
            className={`flex items-center justify-center gap-2 py-3 px-3 border-b-2 transition-all ${
              step === 2 
                ? 'border-amber-400 text-amber-300 bg-amber-500/10' 
                : selectedProductId 
                  ? 'border-transparent text-slate-400 hover:text-slate-200' 
                  : 'border-transparent text-slate-600 opacity-50 cursor-not-allowed'
            }`}
          >
            <span className="w-5 h-5 rounded-full flex items-center justify-center bg-slate-800 text-[11px] font-bold">2</span>
            <span className="truncate">2. Estado (UF)</span>
          </button>

          <button
            disabled={!selectedUf}
            onClick={() => { if (selectedUf) { sound.playClick(); setStep(3); } }}
            className={`flex items-center justify-center gap-2 py-3 px-3 border-b-2 transition-all ${
              step === 3 
                ? 'border-amber-400 text-amber-300 bg-amber-500/10' 
                : selectedUf 
                  ? 'border-transparent text-slate-400 hover:text-slate-200' 
                  : 'border-transparent text-slate-600 opacity-50 cursor-not-allowed'
            }`}
          >
            <span className="w-5 h-5 rounded-full flex items-center justify-center bg-slate-800 text-[11px] font-bold">3</span>
            <span className="truncate">3. Microrregião</span>
          </button>

          <button
            disabled={!selectedMicroId}
            onClick={() => { if (selectedMicroId) { sound.playClick(); setStep(4); } }}
            className={`flex items-center justify-center gap-2 py-3 px-3 border-b-2 transition-all ${
              step === 4 
                ? 'border-amber-400 text-amber-300 bg-amber-500/10' 
                : selectedMicroId 
                  ? 'border-transparent text-slate-400 hover:text-slate-200' 
                  : 'border-transparent text-slate-600 opacity-50 cursor-not-allowed'
            }`}
          >
            <span className="w-5 h-5 rounded-full flex items-center justify-center bg-slate-800 text-[11px] font-bold">4</span>
            <span className="truncate">4. Município (+1 Nível)</span>
          </button>
        </div>

        {/* ACTIVE SELECTION SUMMARY BAR */}
        {(selectedProduct || selectedState || selectedMicroItem) && (
          <div className="flex items-center gap-2 px-6 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-300 overflow-x-auto shrink-0">
            <span className="text-slate-500 font-medium">Seleção Ativa:</span>
            {selectedProduct && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-200">
                <span>{selectedProduct.icone}</span>
                <strong>{selectedProduct.nome}</strong>
                <span className="text-amber-400">({selectedProduct.custoInicialFormatado})</span>
              </span>
            )}
            {selectedState && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <strong>{selectedState.nome} ({selectedState.uf})</strong>
                </span>
              </>
            )}
            {selectedMicroItem && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-200">
                  <span className="text-emerald-400 font-bold">{selectedMicroItem.produtividadePct}% Prod.</span>
                  <strong>{selectedMicroItem.microregion.nome}</strong>
                </span>
              </>
            )}
          </div>
        )}

        {/* STEP CONTENT BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ========================================================================= */}
          {/* ETAPA 1: SELEÇÃO DO PRODUTO POR DÉFICIT                                   */}
          {/* ========================================================================= */}
          {step === 1 && (
            <div className="space-y-4">

              {/* BANNER / PANEL: EXPANSÃO OTIMIZADA AUTOMÁTICA */}
              <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-emerald-950/80 border border-amber-500/40 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-emerald-500 flex items-center justify-center text-slate-950 font-bold shrink-0 shadow-lg shadow-amber-500/20">
                      <Zap className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        Expansão Otimizada Automática (Construção em Lote)
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold">
                          Algoritmo Inteligente PAC
                        </span>
                      </h3>
                      <p className="text-xs text-slate-300">
                        O algoritmo varre o mapa nacional e aloca automaticamente as unidades nos locais de <strong>MAIOR PRODUTIVIDADE/LUCRATIVIDADE</strong>, respeitando slots por município (0/1), trava de macrorregião e orçamento federativo.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
                  {/* Indústria Selecionada */}
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      <Factory className="w-3.5 h-3.5 text-amber-400" />
                      Indústria para Alocação Otimizada:
                    </label>
                    <select
                      value={autoSelectedIndustryId || selectedProductId || (deficitProducts[0]?.id || '')}
                      onChange={(e) => {
                        setAutoSelectedIndustryId(e.target.value);
                        setSelectedProductId(e.target.value);
                      }}
                      className="w-full py-2 px-3 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-medium focus:outline-none focus:border-amber-400"
                    >
                      {deficitProducts.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.icone} {p.nome} — {p.custoInicialFormatado}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Seletor de Quantidade em Lote */}
                  <div className="md:col-span-4 space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-emerald-400" />
                      Qtd. de Fábricas em Lote:
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 3, 5, 10, 20].map(qty => (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => setAutoQty(qty)}
                          className={`px-2.5 py-1.5 text-xs font-extrabold rounded-lg border transition-all ${
                            autoQty === qty
                              ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                              : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                          }`}
                        >
                          {qty}x
                        </button>
                      ))}
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={autoQty}
                        onChange={(e) => setAutoQty(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                        className="w-14 py-1.5 px-1.5 text-center text-xs font-bold bg-slate-900 border border-slate-700 rounded-lg text-amber-300 focus:outline-none focus:border-amber-400"
                        title="Quantidade personalizada (1-50)"
                      />
                    </div>
                  </div>

                  {/* Botão Confirmar Expansão Automática */}
                  <div className="md:col-span-3">
                    <button
                      type="button"
                      onClick={() => handleBatchExpansion()}
                      className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <Zap className="w-4 h-4 fill-current shrink-0" />
                      <span>Confirmar Expansão ({autoQty}x)</span>
                    </button>
                  </div>

                  {/* Seletor de Estratégia de Foco */}
                  <div className="md:col-span-12 space-y-1 mt-1 pt-2.5 border-t border-slate-800/80">
                    <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-amber-400" />
                      Foco da Construção Rápida:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => { sound.playClick(); setAutoStrategyMode('distribuir'); }}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all ${
                          autoStrategyMode === 'distribuir'
                            ? 'bg-amber-500/15 border-amber-400 text-amber-200 shadow-md ring-1 ring-amber-400/30'
                            : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold ${
                          autoStrategyMode === 'distribuir' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                        }`}>
                          📍
                        </div>
                        <div>
                          <div className="text-xs font-bold">Distribuir em Novos Municípios</div>
                          <div className="text-[10px] text-slate-400 leading-tight">
                            Espalha 1 fábrica por município/microrregião livre pelo país.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => { sound.playClick(); setAutoStrategyMode('concentrar'); }}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all ${
                          autoStrategyMode === 'concentrar'
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200 shadow-md ring-1 ring-emerald-400/30'
                            : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold ${
                          autoStrategyMode === 'concentrar' ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                        }`}>
                          🏢
                        </div>
                        <div>
                          <div className="text-xs font-bold">Construir / Expandir no Mesmo Município</div>
                          <div className="text-[10px] text-slate-400 leading-tight">
                            Expande o nível das fábricas no mesmo município até o Nível 20 (máx. eficiência).
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-rose-400" />
                    Seleção Manual ou Individual por Região
                  </h3>
                  <p className="text-xs text-slate-400">
                    Se preferir escolher o Estado e Município manualmente, selecione a indústria abaixo para prosseguir.
                  </p>
                </div>

                {/* FILTROS E BUSCA */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Buscar produto/indústria..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 w-48"
                    />
                  </div>

                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value as any)}
                    className="py-1.5 px-3 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-amber-400"
                  >
                    <option value="todos">Todos os Setores ({deficitProducts.length})</option>
                    <option value="criticos">🔴 Alta Prioridade / Críticos</option>
                    <option value="primario">🚜 Primário & Extrativo</option>
                    <option value="base">🏭 Indústria de Base</option>
                    <option value="transformacao">📦 Transformação Final</option>
                    <option value="infra">⚡ Infraestrutura & Energia</option>
                    <option value="sociais">🏛️ Serviços Sociais</option>
                  </select>
                </div>
              </div>

              {/* GRID DE PRODUTOS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredProducts.map((item, idx) => {
                  const isSelected = selectedProductId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        sound.playClick();
                        setSelectedProductId(item.id);
                        setStep(2);
                      }}
                      className={`relative flex flex-col justify-between p-4 rounded-xl border transition-all cursor-pointer hover:scale-[1.01] ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-400 shadow-lg shadow-amber-500/10'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 hover:bg-slate-800/40'
                      }`}
                    >
                      {/* BADGE DE RANKING E DÉFICIT */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-md bg-slate-800 text-xs font-bold flex items-center justify-center text-slate-400 shrink-0">
                            #{idx + 1}
                          </span>
                          <IndustryCardImage
                            id={item.id}
                            name={item.nome}
                            category={item.categoria}
                            fallbackIcon={item.icone}
                            size="sm"
                            showBadgeIcon={true}
                            className="rounded-lg shadow border border-slate-700"
                          />
                          <div>
                            <h4 className="text-sm font-bold text-white group-hover:text-amber-300">
                              {item.nome}
                            </h4>
                            <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                              Produz: {item.produtoGerado}
                            </p>
                          </div>
                        </div>

                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                          item.statusDeficit === 'critico'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : item.statusDeficit === 'alto'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              : item.statusDeficit === 'moderado'
                                ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                : item.statusDeficit === 'superavitario'
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                  : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {item.tagDestaque}
                        </span>
                      </div>

                      {/* INSUMO CRÍTICO WARNER BLOCK */}
                      {(() => {
                        const seg = state.economia?.segmentos?.find(s => s.id === item.id);
                        if (!seg || !seg.insumoRequeridoId) return null;
                        const upstream = state.economia?.segmentos?.find(s => s.id === seg.insumoRequeridoId);
                        if (!upstream || upstream.saldoComercialBi >= 0) return null;

                        const deficitPct = Math.round((upstream.saldoComercialBi / upstream.demandaNacionalBi) * 100);
                        return (
                          <div className="my-1.5 p-2 rounded bg-rose-500/10 border border-rose-500/20 text-[10px] text-rose-300 flex items-start gap-1.5 leading-tight">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                            <span>
                              Atenção: Operará com capacidade reduzida devido ao déficit de {upstream.produtoGerado || seg.insumoNome} ({deficitPct}% no mercado nacional).
                            </span>
                          </div>
                        );
                      })()}

                      {/* INDICADORES DO PRODUTO */}
                      <div className="grid grid-cols-2 gap-2 my-2 py-2 px-3 rounded-lg bg-slate-900/80 text-[11px] border border-slate-800/80">
                        <div>
                          <span className="text-slate-500 block">Demanda Nac.:</span>
                          <strong className="text-slate-200">R$ {item.demandaNacionalBi.toFixed(1)} Bi</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Produção Atual:</span>
                          <strong className="text-slate-200">R$ {item.producaoAnualBi.toFixed(1)} Bi</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Saldo Comercial:</span>
                          <strong className={item.saldoComercialBi < 0 ? 'text-rose-400' : 'text-emerald-400'}>
                            {item.saldoComercialBi < 0 ? '-' : '+'}R$ {Math.abs(item.saldoComercialBi).toFixed(1)} Bi
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Suprimento Insumo:</span>
                          <strong className={item.suprimentoInsumoPct < 85 ? 'text-amber-400' : 'text-slate-200'}>
                            {item.suprimentoInsumoPct.toFixed(0)}%
                          </strong>
                        </div>
                      </div>

                      {/* FOOTER DO CARD */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                        <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span>{item.tempoConstrucao}m</span>
                          <span>•</span>
                          <span className="text-amber-400 font-semibold">{item.custoInicialFormatado}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playClick();
                              setSelectedProductId(item.id);
                              setAutoSelectedIndustryId(item.id);
                              handleBatchExpansion(item.id);
                            }}
                            className="px-2 py-1 text-[11px] font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md flex items-center gap-1 shadow-sm transition-all hover:scale-105"
                            title="Disparar Expansão Otimizada Automática em lote pelo país"
                          >
                            <Zap className="w-3 h-3 fill-current shrink-0" />
                            <span>Lote ({autoQty}x)</span>
                          </button>

                          <button className="flex items-center gap-0.5 text-xs font-semibold text-slate-400 hover:text-white">
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* ETAPA 2: SELEÇÃO DO ESTADO (UF)                                           */}
          {/* ========================================================================= */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    Etapa 2: Selecionar o Estado (UF) para Instalação
                  </h3>
                  <p className="text-xs text-slate-400">
                    Instalando <strong>{selectedProduct?.nome}</strong> ({selectedProduct?.custoInicialFormatado} | {selectedProduct?.tempoConstrucao} meses). Selecione a unidade federativa.
                  </p>
                </div>

                {/* FILTROS DE ESTADO */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Buscar Estado ou UF..."
                      value={stateSearch}
                      onChange={(e) => setStateSearch(e.target.value)}
                      className="pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 w-44"
                    />
                  </div>

                  <select
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value as any)}
                    className="py-1.5 px-3 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-amber-400"
                  >
                    <option value="todas">Todas as Regiões (27 UFs)</option>
                    <option value="sudeste">Sudeste</option>
                    <option value="sul">Sul</option>
                    <option value="nordeste">Nordeste</option>
                    <option value="centro_oeste">Centro-Oeste</option>
                    <option value="norte">Norte</option>
                  </select>
                </div>
              </div>

              {/* GRID DE ESTADOS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredStates.map((st) => {
                  const isSelected = selectedUf === st.uf;
                  return (
                    <div
                      key={st.uf}
                      onClick={() => {
                        sound.playClick();
                        setSelectedUf(st.uf);
                        setStep(3);
                      }}
                      className={`flex flex-col justify-between p-4 rounded-xl border transition-all cursor-pointer hover:scale-[1.01] ${
                        isSelected
                          ? 'bg-emerald-500/10 border-emerald-400 shadow-lg shadow-emerald-500/10'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 hover:bg-slate-800/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-sm font-black text-amber-300 border border-slate-700">
                              {st.uf}
                            </span>
                            <div>
                              <h4 className="text-sm font-bold text-white">{st.nome}</h4>
                              <p className="text-[11px] text-slate-400">Capital: {st.capital}</p>
                            </div>
                          </div>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                            {st.regiao.replace('_', '-')}
                          </span>
                        </div>

                        {/* VOCAÇÕES DO ESTADO */}
                        <div className="flex flex-wrap gap-1 my-2">
                          {st.vocacoes.slice(0, 3).map((voc, vIdx) => (
                            <span key={vIdx} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                              {voc}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* MACRO INDICADORES DO ESTADO */}
                      <div className="pt-2 border-t border-slate-800 text-[11px] space-y-1">
                        <div className="flex justify-between text-slate-400">
                          <span>Governador:</span>
                          <strong className="text-slate-200">{st.governadorNome} ({st.governadorPartido})</strong>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Afinidade Federativa:</span>
                          <strong className={st.afinidadeAtual >= 70 ? 'text-emerald-400' : 'text-amber-400'}>
                            {st.afinidadeAtual}%
                          </strong>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Obras PAC Ativas:</span>
                          <strong className="text-amber-300">{st.obrasEmAndamentoCount} em andamento</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* ETAPA 3: SELEÇÃO DA MICRORREGIÃO POR PRODUTIVIDADE/LUCRO                  */}
          {/* ========================================================================= */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Etapa 3: Selecionar Microrregião Ordenada por Produtividade & Lucro
                  </h3>
                  <p className="text-xs text-slate-400">
                    Calculando vocação local em <strong>{selectedState?.nome} ({selectedUf})</strong> para a indústria <strong>{selectedProduct?.nome}</strong>.
                  </p>
                </div>

                <button
                  onClick={() => setStep(2)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Trocar Estado
                </button>
              </div>

              {/* LISTA DAS MICRORREGIÕES ORDENADAS */}
              <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-2">
                {microregions.map((microItem, idx) => {
                  const isSelected = selectedMicroId === microItem.microregion.id;
                  return (
                    <div
                      key={microItem.microregion.id}
                      onClick={() => {
                        sound.playClick();
                        setSelectedMicroId(microItem.microregion.id);
                        setStep(4);
                      }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer hover:scale-[1.005] ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-400 shadow-lg shadow-amber-500/10'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className={`w-8 h-8 rounded-lg text-sm font-bold flex items-center justify-center shrink-0 ${
                            idx === 0 
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            #{idx + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-white">
                                {microItem.microregion.nome}
                              </h4>
                              {idx === 0 && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1">
                                  <Award className="w-3 h-3" />
                                  Maior Produtividade
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {microItem.microregion.perfilEconomico}
                            </p>

                            {/* SINERGIAS LOCAIS */}
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {microItem.sinergias.map((sin, sIdx) => (
                                <span key={sIdx} className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 font-medium">
                                  {sin}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* MÉTRICAS DE PRODUTIVIDADE E LUCRO */}
                        <div className="flex items-center gap-4 shrink-0 bg-slate-900/80 px-4 py-2.5 rounded-xl border border-slate-800">
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block uppercase font-bold">Produtividade</span>
                            <strong className="text-emerald-400 text-sm font-bold">
                              {microItem.produtividadePct}%
                            </strong>
                          </div>
                          <div className="w-px h-7 bg-slate-800" />
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block uppercase font-bold">Lucro Estimado</span>
                            <strong className="text-amber-300 text-sm font-bold">
                              R$ {microItem.lucroEstimadoBi.toFixed(2)} Bi/ano
                            </strong>
                          </div>
                          <div className="w-px h-7 bg-slate-800" />
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block uppercase font-bold">Capacidade</span>
                            <strong className="text-slate-200 text-sm font-bold">
                              {microItem.capacidadeTotal} municípios
                            </strong>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 ml-1" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* ETAPA 4: SELEÇÃO DO MUNICÍPIO E EDIFICAÇÃO POR CLIQUE (+1 NÍVEL)          */}
          {/* ========================================================================= */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    {selectedProduct && (
                      <IndustryCardImage
                        id={selectedProduct.id}
                        name={selectedProduct.nome}
                        category={selectedProduct.categoria}
                        fallbackIcon={selectedProduct.icone}
                        size="md"
                        showBadgeIcon={true}
                        className="rounded-lg shadow border border-slate-700"
                      />
                    )}
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        Etapa 4: Municípios de {selectedMicroItem?.microregion.nome}
                      </h3>
                      <p className="text-xs text-amber-300 font-mono">
                        Instalando: {selectedProduct?.nome} ({selectedProduct?.produtoGerado})
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 max-w-2xl">
                    O <strong>Novo PAC Industrial</strong> executa as obras de forma <strong>sequencial</strong> (Limite de 1 obra ativa por município e máximo de 10 simultâneas no país). Clique em <strong>"+1 Nível de Fábrica"</strong> para adicionar projetos à Fila Nacional. A contagem de tempo do Nível subsequente só iniciará após a inauguração do nível anterior.
                  </p>
                  
                  {/* PROGRESSION TABLE / METRICS PER LEVEL */}
                  {selectedProduct && (
                    <div className="space-y-2">
                      <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px] font-mono">
                        <div className="space-y-1">
                          <span className="text-slate-500 uppercase block">Custo Incremental</span>
                          <strong className="text-amber-400 block">{selectedProduct.custoInicialFormatado} / Nível</strong>
                        </div>
                        <div className="space-y-1">
                          <span className="text-slate-500 uppercase block">Produção Adicional</span>
                          <strong className="text-emerald-400 block">+{selectedProduct.producaoAnualBi} / Nível</strong>
                        </div>
                        <div className="space-y-1">
                          <span className="text-slate-500 uppercase block">PIB Regional (+%)</span>
                          <strong className="text-sky-400 block">+{((selectedProduct.building.multiplicadores.pib - 1.0) * 1.5).toFixed(2)}% / Nível</strong>
                        </div>
                        <div className="space-y-1">
                          <span className="text-slate-500 uppercase block">Consumo de Insumo</span>
                          <strong className="text-rose-400 block">
                            {selectedProduct.building.insumos.length > 0 ? `-${(selectedProduct.producaoAnualBi * 0.8).toFixed(2)} Bi / Nível` : 'Nenhum'}
                          </strong>
                        </div>
                      </div>

                      {(() => {
                        const seg = state.economia?.segmentos?.find(s => s.id === selectedProduct.id);
                        if (!seg || !seg.insumoRequeridoId) return null;
                        const upstream = state.economia?.segmentos?.find(s => s.id === seg.insumoRequeridoId);
                        if (!upstream || upstream.saldoComercialBi >= 0) return null;

                        const deficitPct = Math.round((upstream.saldoComercialBi / upstream.demandaNacionalBi) * 100);
                        return (
                          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-start gap-2 leading-relaxed">
                            <AlertTriangle className="w-4.5 h-4.5 text-rose-400 shrink-0 mt-0.5" />
                            <span>
                              <strong>Alerta de Insumo Crítico Faltante:</strong> A construção desta planta operará com capacidade e eficiência reduzidas devido ao déficit nacional de {upstream.produtoGerado || seg.insumoNome} ({deficitPct}% no mercado nacional). Considere licitar {upstream.nome} primeiro no PAC para restabelecer o suprimento de insumos.
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setStep(3)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Trocar Microrregião
                  </button>
                </div>
              </div>

              {/* SELETOR DE ESFERA DE FINANCIAMENTO NO FUNIL */}
              <div className="px-2 pt-2 pb-1">
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5 shrink-0">
                    <Coins size={14} className="text-amber-400" />
                    Financiado por:
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 w-full sm:w-auto text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedEsfera('federal');
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                        selectedEsfera === 'federal'
                          ? 'bg-amber-500/25 text-amber-300 border-amber-500/60 shadow'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
                      }`}
                    >
                      <div>🏛️ PAC Federal</div>
                      <span className="text-[10px] text-amber-400/80 block font-normal">
                        R$ {(state.economia?.orcamentoLivre ?? 0).toFixed(1)} Bi
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedEsfera('estadual');
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                        selectedEsfera === 'estadual'
                          ? 'bg-sky-500/25 text-sky-300 border-sky-500/60 shadow'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
                      }`}
                    >
                      <div>🏢 Governo ({selectedUf || 'UF'})</div>
                      <span className="text-[10px] text-sky-400/80 block font-normal">
                        R$ {(state.caixaEstadual?.[selectedUf] ?? 10.0).toFixed(1)} Bi
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedEsfera('municipal');
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                        selectedEsfera === 'municipal'
                          ? 'bg-emerald-500/25 text-emerald-300 border-emerald-500/60 shadow'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
                      }`}
                    >
                      <div>🏘️ Prefeituras</div>
                      <span className="text-[10px] text-emerald-400/80 block font-normal">
                        Caixa Local
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* LISTA DE MUNICÍPIOS */}
              <div className="max-h-[60vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 p-2">
                {municipalities.map((muniItem) => {
                  return (
                    <div
                      key={muniItem.municipio.id}
                      className="flex flex-col justify-between p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                              {muniItem.municipio.nome}
                              {muniItem.nivelTotal > 0 && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                                  Nível {muniItem.nivelTotal}
                                </span>
                              )}
                            </h4>
                            <p className="text-[11px] text-slate-400">
                              Pop: {muniItem.municipio.populacao} • PIB: R$ {muniItem.municipio.pibBi.toFixed(1)} Bi
                            </p>
                          </div>

                          {/* STATUS DO SLOT */}
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                            muniItem.status === 'em_ampliacao'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : muniItem.status === 'em_obras'
                                ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                                : muniItem.status === 'ativa'
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                  : (muniItem.status === 'bloqueado_macrorregiao' || muniItem.status === 'bloqueado_municipio_cheio')
                                    ? 'bg-rose-950/40 text-rose-300 border-rose-500/30'
                                    : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}>
                            {muniItem.status === 'em_ampliacao' && `🔄 Ampliação (Nível ${muniItem.nivelTotal})`}
                            {muniItem.status === 'em_obras' && `🏗️ Em Obras (${muniItem.mesesRestantesMin}m)`}
                            {muniItem.status === 'ativa' && `🏭 Fábrica Ativa (Nível ${muniItem.nivelAtivo})`}
                            {muniItem.status === 'bloqueado_macrorregiao' && '🔒 Tipo já construído'}
                            {muniItem.status === 'bloqueado_municipio_cheio' && (muniItem.outraIndustriaNome ? `🔄 Ocupado (${muniItem.outraIndustriaNome})` : '⛔ 1/1 Ocupado')}
                            {muniItem.status === 'sem_instalacao' && 'Disponível'}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-400 my-2 space-y-1 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                          <div className="flex justify-between">
                            <span>Prefeito(a):</span>
                            <strong className="text-slate-300">{muniItem.municipio.prefeitoNome} ({muniItem.municipio.prefeitoPartido})</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Fábricas Concluídas:</span>
                            <strong className="text-emerald-400">{muniItem.nivelAtivo} Nível(is)</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Em Construção (PAC):</span>
                            <strong className="text-amber-300">{muniItem.nivelEmObras} em andamento</strong>
                          </div>
                        </div>
                      </div>

                      {/* BOTÕES DE CONSTRUIR / EXPANDIR / TROCAR / REDUZIR */}
                      {(() => {
                        const isSameIndustry = muniItem.nivelTotal > 0 && (muniItem.status === 'ativa' || muniItem.status === 'em_obras' || muniItem.status === 'em_ampliacao');
                        const isAnotherIndustry = muniItem.status === 'bloqueado_municipio_cheio' && muniItem.outraIndustriaNome;
                        const isMaxLevel = muniItem.nivelTotal >= 20;
                        const isFree = muniItem.status === 'sem_instalacao';
                        const isBlockedMacro = muniItem.status === 'bloqueado_macrorregiao';

                        if (isSameIndustry) {
                          return (
                            <div className="mt-3 space-y-2">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleDecreaseBuildingLevel(muniItem.municipio.id, muniItem.municipio.nome)}
                                  className="py-2 px-3 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 font-black text-xs flex items-center justify-center transition-all active:scale-95 shadow cursor-pointer shrink-0"
                                  title={muniItem.nivelEmObras > 0 ? "Cancelar última obra pendente na fila" : "Diminuir 1 Nível / Desativar"}
                                >
                                  <Minus className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  disabled={isMaxLevel}
                                  onClick={() => handleAddBuildingLevel(muniItem.municipio.id, muniItem.municipio.nome)}
                                  className={`flex-1 py-2 px-3 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-lg active:scale-[0.98] cursor-pointer border ${
                                    isMaxLevel 
                                      ? 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                                      : 'bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:to-emerald-500 text-white border-emerald-400/40'
                                  }`}
                                >
                                  <Plus className="w-4 h-4 stroke-[3]" />
                                  <span>{isMaxLevel ? 'Nível Máximo (20)' : `+1 Nível (${selectedProduct?.custoInicialFormatado})`}</span>
                                </button>
                              </div>
                            </div>
                          );
                        }

                        if (isAnotherIndustry) {
                          return (
                            <button
                              onClick={() => handleSwapIndustry(muniItem.municipio.id, muniItem.municipio.nome)}
                              className="mt-3 w-full py-2.5 px-4 rounded-sm font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-cyan-700 via-cyan-600 to-cyan-700 hover:from-cyan-600 hover:to-cyan-500 text-white border border-cyan-400/40 shadow-lg active:scale-[0.98] cursor-pointer"
                              title={`Substituir ${muniItem.outraIndustriaNome || 'fábrica atual'} por ${selectedProduct?.nome} Nível 1`}
                            >
                              <RefreshCw className="w-4 h-4" />
                              <span>Trocar Fábrica por esta (Nível 1)</span>
                            </button>
                          );
                        }

                        if (isFree) {
                          return (
                            <button
                              onClick={() => handleAddBuildingLevel(muniItem.municipio.id, muniItem.municipio.nome)}
                              className="mt-3 w-full py-2.5 px-4 rounded-sm font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 border border-amber-400/40 shadow-lg active:scale-[0.98] cursor-pointer"
                            >
                              <Plus className="w-4 h-4 stroke-[3]" />
                              <span>Consignar Licitação ({selectedProduct?.custoInicialFormatado})</span>
                            </button>
                          );
                        }

                        return (
                          <button
                            disabled
                            className="mt-3 w-full py-2.5 px-4 rounded-sm font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 bg-slate-900/80 text-slate-500 cursor-not-allowed border border-slate-800"
                          >
                            <span>{isBlockedMacro ? 'Outra cidade na micro já possui este tipo' : 'Indisponível'}</span>
                          </button>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* FOOTER BAR */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-950/80 border-t border-slate-800 shrink-0 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                onClick={() => {
                  sound.playClick();
                  setStep((step - 1) as FunnelStep);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Voltar</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span>Passo {step} de 4</span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
            >
              Concluir & Fechar
            </button>
          </div>
        </div>

        {/* MODAL DE RESUMO DA EXPANSÃO AUTOMÁTICA EM LOTE */}
        {batchResultModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
            <div className="relative flex flex-col w-full max-w-3xl max-h-[85vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
              
              {/* HEADER */}
              <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      Resumo da Expansão Otimizada Automática
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                        Fila do PAC
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Indústria: <strong className="text-amber-300">{batchResultModal.industryName}</strong> • {batchResultModal.allocatedCount} de {batchResultModal.requestedCount} unidades agendadas
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    sound.playClick();
                    setBatchResultModal(null);
                  }}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* MESSAGE & STATS BODY */}
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
                <div className={`p-4 rounded-xl border text-xs leading-relaxed flex items-center gap-3 ${
                  batchResultModal.allocatedCount === batchResultModal.requestedCount
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                    : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
                }`}>
                  <Sparkles className="w-5 h-5 shrink-0 text-amber-400" />
                  <span>{batchResultModal.message}</span>
                </div>

                {/* TABELA / LISTA DE ALOCAÇÕES */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400 px-1">
                    <span>Locais Alocados (Ordenados da Maior Produtividade para a Menor):</span>
                    <span>{batchResultModal.allocations.length} Municípios</span>
                  </div>

                  <div className="max-h-[45vh] overflow-y-auto space-y-2 pr-1">
                    {batchResultModal.allocations.map((alloc, i) => (
                      <div
                        key={`${alloc.municipioId}_${i}`}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-950/80 border border-slate-800 rounded-xl gap-2 hover:border-slate-700 transition-colors text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-md bg-slate-800 font-bold text-amber-400 flex items-center justify-center shrink-0 border border-slate-700">
                            #{i + 1}
                          </span>
                          <div>
                            <div className="font-bold text-white flex items-center gap-2">
                              <span>{alloc.municipioNome}</span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
                                {alloc.stateName} ({alloc.uf})
                              </span>
                              {alloc.nivelAlocado && (
                                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                                  Nível {alloc.nivelAlocado}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">
                              Microrregião: <strong>{alloc.microrregiaoNome}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:text-right shrink-0">
                          <div className="bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg text-[11px]">
                            <span className="text-slate-400 block text-[10px]">Produtividade:</span>
                            <strong className="text-emerald-400 font-bold">{alloc.produtividadePct}% Prod.</strong>
                          </div>

                          <div className="bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg text-[11px]">
                            <span className="text-slate-400 block text-[10px]">Lucro Est.:</span>
                            <strong className="text-amber-300 font-bold">+R$ {alloc.lucroEstimadoBi.toFixed(2)} Bi/ano</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-t border-slate-800 shrink-0">
                <span className="text-xs text-slate-400">
                  Todas as obras foram agendadas e adicionadas à <strong>Fila do PAC</strong>.
                </span>
                <button
                  onClick={() => {
                    sound.playClick();
                    setBatchResultModal(null);
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all"
                >
                  Entendido / Fechar
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
