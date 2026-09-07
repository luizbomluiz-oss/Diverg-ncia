import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, SocialClassDetail, EconomySegment, SocialMobilityFlow, SocialMobilitySectorImpact, SocialMobilityHistoryEntry } from '../types';
import { ensureEconomySegments } from '../utils/economySimulation';
import { 
  INDUSTRIAL_CONSUMER_PRODUCTS, 
  getAllCalculatedProducts, 
  CalculatedProductPrice 
} from '../data/industrialProductsData';
import { sound } from '../utils/audio';
import { 
  TrendingUp, TrendingDown, Minus, ShoppingCart, 
  Factory, Receipt, Flame, ArrowUpRight, ArrowDownRight,
  Info, ShieldCheck, AlertCircle, Coins, Sparkles,
  Layers, PieChart, BarChart3, ChevronRight, Check,
  ExternalLink, Search, Zap, HelpCircle, X, ShieldAlert,
  ArrowRight, Users, Activity, GraduationCap, Home,
  Car, Tv, Stethoscope, Bus, Utensils
} from 'lucide-react';

interface SocialPyramidChartProps {
  state: GameState;
  onNavigateToTab?: (tab: 'gabinete' | 'congresso' | 'economia' | 'social' | 'ministerios' | 'opiniao' | 'federacao' | 'stf', targetSegmentId?: string) => void;
  onGovernmentActionOnSegment?: (
    segmentId: string, 
    actionType: 'incentivo_fiscal' | 'credito_bndes' | 'subvencao' | 'investimento_estruturante' | 'importar_insumos',
    valorSubvencaoBi?: number
  ) => void;
}

export const SocialPyramidChart: React.FC<SocialPyramidChartProps> = ({ 
  state,
  onNavigateToTab,
  onGovernmentActionOnSegment
}) => {
  const economia = state.economia;
  const classes = economia.classesSociais;
  const relatorio = economia.relatorioMobilidadeSocial;
  const populacaoTotal = economia.populacaoMilhoes || 215.0;
  const sm = economia.salarioMinimo || 1518;
  const aliquotaImposto = state.aliquotaImposto || 33.0;
  const inflacaoAnual = economia.inflation || 4.2;
  const inflacaoMensal = inflacaoAnual / 12;

  const [activeTab, setActiveTab] = useState<'piramide' | 'mobilidade' | 'mercadorias' | 'orcamento'>('piramide');
  const [selectedClassId, setSelectedClassId] = useState<'classe_a' | 'classe_b' | 'classe_c' | 'classe_d' | 'classe_e'>('classe_c');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('todos');
  const [productClassFilter, setProductClassFilter] = useState<string>('todos');
  const [productSearch, setProductSearch] = useState<string>('');
  const [selectedHistoryIndex, setSelectedHistoryIndex] = useState<number | null>(null);
  
  // Selected product to inspect its direct industry segment link
  const [inspectingProduct, setInspectingProduct] = useState<CalculatedProductPrice | null>(null);

  const segments = ensureEconomySegments(state);
  const calculatedProducts = getAllCalculatedProducts(segments, aliquotaImposto, inflacaoMensal, state.economia.indicePrecosAcumulado);

  if (!classes) {
    return null;
  }

  const pyramidTiers: Array<{
    id: 'classe_a' | 'classe_b' | 'classe_c' | 'classe_d' | 'classe_e';
    detail: SocialClassDetail;
    color: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    accentColor: string;
    faixaNome: string;
    icon: string;
  }> = [
    {
      id: 'classe_a',
      detail: classes.classeA,
      color: 'from-amber-500/20 to-yellow-600/30',
      bgColor: 'bg-amber-950/40',
      borderColor: 'border-amber-500/50',
      textColor: 'text-amber-300',
      accentColor: 'bg-amber-500',
      faixaNome: 'Classe A (Acima de 10 SM)',
      icon: '👑'
    },
    {
      id: 'classe_b',
      detail: classes.classeB,
      color: 'from-sky-500/20 to-blue-600/30',
      bgColor: 'bg-sky-950/40',
      borderColor: 'border-sky-500/50',
      textColor: 'text-sky-300',
      accentColor: 'bg-sky-500',
      faixaNome: 'Classe B (5 a 10 SM)',
      icon: '💼'
    },
    {
      id: 'classe_c',
      detail: classes.classeC,
      color: 'from-emerald-500/20 to-teal-600/30',
      bgColor: 'bg-emerald-950/40',
      borderColor: 'border-emerald-500/50',
      textColor: 'text-emerald-300',
      accentColor: 'bg-emerald-500',
      faixaNome: 'Classe C (2 a 5 SM)',
      icon: '🛠️'
    },
    {
      id: 'classe_d',
      detail: classes.classeD,
      color: 'from-orange-500/20 to-amber-600/30',
      bgColor: 'bg-orange-950/40',
      borderColor: 'border-orange-500/50',
      textColor: 'text-orange-300',
      accentColor: 'bg-orange-500',
      faixaNome: 'Classe D (1 a 2 SM)',
      icon: '🚜'
    },
    {
      id: 'classe_e',
      detail: classes.classeE,
      color: 'from-rose-500/20 to-red-600/30',
      bgColor: 'bg-rose-950/40',
      borderColor: 'border-rose-500/50',
      textColor: 'text-rose-300',
      accentColor: 'bg-rose-500',
      faixaNome: 'Classe E (Menos de 1 SM)',
      icon: '🤲'
    }
  ];

  const selectedTier = pyramidTiers.find(t => t.id === selectedClassId) || pyramidTiers[2];

  // Filtered manufactured products for the "Cestas de Mercadorias" tab
  const filteredProducts = calculatedProducts.filter(p => {
    const matchesCat = productCategoryFilter === 'todos' || p.product.categoria === productCategoryFilter;
    const matchesClass = productClassFilter === 'todos' || (p.product.consumoMensalPorClasse[productClassFilter as keyof typeof p.product.consumoMensalPorClasse] > 0);
    const q = productSearch.toLowerCase();
    const matchesQuery = !q || 
      p.product.nome.toLowerCase().includes(q) ||
      p.product.descricao.toLowerCase().includes(q) ||
      (p.segment && p.segment.nome.toLowerCase().includes(q));
    return matchesCat && matchesClass && matchesQuery;
  });

  const categoriesList = [
    'todos', 
    'Alimentos & Agroindústria', 
    'Combustíveis & Energia', 
    'Saúde & Fármacos', 
    'Vestuário & Calçados', 
    'Bens de Consumo & Eletros', 
    'Materiais de Construção & Moradia', 
    'Mobilidade & Automotivo',
    'Higiene & Papel',
    'Serviços, Educação & Finanças'
  ];

  // Handle direct click on a manufactured product to inspect its industry segment
  const handleInspectProduct = (calcProduct: CalculatedProductPrice) => {
    sound.playClick();
    setInspectingProduct(calcProduct);
  };

  // Handle jump to segment in Economia Tab
  const handleJumpToEconomiaSegment = (segmentId: string) => {
    sound.playClick();
    setInspectingProduct(null);
    if (onNavigateToTab) {
      onNavigateToTab('economia', segmentId);
    }
  };

  return (
    <div id="social-pyramid-container" className="space-y-6">
      {/* Header with Monthly Social Mobility Dynamics Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-md relative overflow-hidden shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Estratificação & Mobilidade Social
              </span>
              <span className="text-xs text-slate-400">
                População Total: <strong className="text-white">{populacaoTotal.toFixed(1)}M</strong> cidadãos
              </span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-amber-400" />
              Pirâmide Social & Cestas de Consumo Industrial
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Acompanhe a mobilidade entre as 5 classes sociais calculada mês a mês em função do Salário Mínimo (R$ {sm.toLocaleString('pt-BR')}), 
              do Índice de Preços dos 60 setores industriais, da carga tributária ({aliquotaImposto.toFixed(1)}%) e do custo real dos produtos fabricados.
            </p>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-start lg:self-center">
            <button
              id="btn-tab-piramide"
              onClick={() => { sound.playClick(); setActiveTab('piramide'); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'piramide'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Pirâmide Social
            </button>
            <button
              id="btn-tab-mobilidade"
              onClick={() => { sound.playClick(); setActiveTab('mobilidade'); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'mobilidade'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Matriz de Mobilidade
            </button>
            <button
              id="btn-tab-mercadorias"
              onClick={() => { sound.playClick(); setActiveTab('mercadorias'); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'mercadorias'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Factory className="w-3.5 h-3.5" />
              Produtos da Indústria ({calculatedProducts.length})
            </button>
            <button
              id="btn-tab-orcamento"
              onClick={() => { sound.playClick(); setActiveTab('orcamento'); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'orcamento'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              Orçamento Familiar
            </button>
          </div>
        </div>

        {/* Dynamic Monthly Mobility Highlight Alert */}
        {relatorio && (
          <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Ascensões no Mês:
              </span>
              <span className="font-bold text-emerald-400 text-sm">+{(relatorio.ascensoesTotalMilhoes ?? 0).toFixed(2)}M</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-rose-400" />
                Rebaixamentos:
              </span>
              <span className="font-bold text-rose-400 text-sm">-{(relatorio.rebaixamentosTotalMilhoes ?? 0).toFixed(2)}M</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Factory className="w-4 h-4 text-amber-400" />
                Pressão Preço Indústria:
              </span>
              <span className={`font-bold text-sm ${(relatorio.pressaoPrecosIndustriaPct ?? 0) > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {(relatorio.pressaoPrecosIndustriaPct ?? 0) > 0 ? '+' : ''}{relatorio.pressaoPrecosIndustriaPct ?? 0}%
              </span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-sky-400" />
                Carga Tributária Efetiva:
              </span>
              <span className="font-bold text-sky-400 text-sm">{relatorio.impactoCargaTributariaPct ?? 30}%</span>
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: INTERACTIVE SOCIAL PYRAMID */}
      {activeTab === 'piramide' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Visual Pyramid (Tiers) */}
          <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                  Estrutura da Pirâmide Populacional
                </h3>
                <span className="text-xs text-slate-400">
                  Clique em uma classe para inspecionar produtos
                </span>
              </div>

              {/* Pyramid Tier Bars */}
              <div className="space-y-3 pt-2">
                {pyramidTiers.map((tier, index) => {
                  const popPct = ((tier.detail.populacaoMilhoes / populacaoTotal) * 100);
                  const isSelected = selectedClassId === tier.id;
                  const varPop = tier.detail.variacaoPopulacaoMes ?? 0;

                  return (
                    <motion.div
                      key={tier.id}
                      id={`pyramid-tier-${tier.id}`}
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        sound.playClick();
                        setSelectedClassId(tier.id);
                      }}
                      className={`cursor-pointer rounded-xl p-3.5 border transition-all relative overflow-hidden ${
                        isSelected 
                          ? `${tier.bgColor} ${tier.borderColor} ring-2 ring-amber-400/80 shadow-lg` 
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                      }`}
                    >
                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{tier.icon}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`font-bold text-sm ${tier.textColor}`}>
                                {tier.detail.nome}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded bg-slate-900/80 text-slate-300 border border-slate-800">
                                {tier.detail.faixaSalariosMinimos}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              Renda Média: <strong className="text-slate-200">R$ {tier.detail.rendaMediaMensal.toLocaleString('pt-BR')}</strong>
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-base font-extrabold text-white">
                            {tier.detail.populacaoMilhoes.toFixed(1)}M
                          </div>
                          <div className="text-xs text-slate-400 flex items-center justify-end gap-1">
                            <span>{popPct.toFixed(1)}% do país</span>
                            {varPop !== 0 && (
                              <span className={`font-bold ${varPop > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                ({varPop > 0 ? '+' : ''}{varPop.toFixed(2)}M)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Visual Relative Width Fill Bar */}
                      <div className="mt-2.5 w-full bg-slate-950/80 rounded-full h-2 overflow-hidden border border-slate-800/60">
                        <div 
                          className={`h-full rounded-full bg-gradient-to-r ${tier.color} transition-all duration-500`}
                          style={{ width: `${Math.max(8, Math.min(100, popPct * 2.2))}%` }}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Micro Explanatory Footnote */}
            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Critério: Salário Mínimo oficial de R$ {sm.toLocaleString('pt-BR')}</span>
              <span className="text-amber-400/90 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Vínculo Direto com Indústria Ativo
              </span>
            </div>
          </div>

          {/* Right Column: Selected Class Deep Inspector & Manufactured Products Basket */}
          <div className="lg:col-span-6 space-y-4">
            <div className={`p-5 rounded-2xl border ${selectedTier.bgColor} ${selectedTier.borderColor} shadow-xl backdrop-blur-md`}>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <span className="text-3xl">{selectedTier.icon}</span>
                  <div>
                    <h3 className={`text-lg font-extrabold ${selectedTier.textColor}`}>
                      {selectedTier.detail.nome}
                    </h3>
                    <div className="text-xs text-slate-400">
                      {selectedTier.detail.faixaRendaReais || selectedTier.detail.faixaSalariosMinimos} • População: <strong className="text-white">{selectedTier.detail.populacaoMilhoes.toFixed(1)} Milhões</strong>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    (selectedTier.detail.saldoMensalFamiliar ?? 0) >= 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {(selectedTier.detail.saldoMensalFamiliar ?? 0) >= 0 ? 'Superávit Familiar' : 'Déficit Familiar'}
                  </span>
                </div>
              </div>

              {/* Economic Fundamentals Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 text-xs">
                <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-slate-400 block">Renda Média:</span>
                  <span className="text-sm font-bold text-white mt-0.5 block">
                    R$ {selectedTier.detail.rendaMediaMensal.toLocaleString('pt-BR')}
                  </span>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-slate-400 block">Cesta de Consumo:</span>
                  <span className="text-sm font-bold text-amber-300 mt-0.5 block">
                    R$ {(selectedTier.detail.custoCestaConsumoAtual ?? selectedTier.detail.custoCestaConsumoBase ?? 0).toLocaleString('pt-BR')}
                  </span>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-slate-400 block">Saldo Líquido:</span>
                  <span className={`text-sm font-bold mt-0.5 block ${
                    (selectedTier.detail.saldoMensalFamiliar ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    R$ {(selectedTier.detail.saldoMensalFamiliar ?? 0).toLocaleString('pt-BR')}
                  </span>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-slate-400 block">Poupança Total:</span>
                  <span className="text-sm font-bold text-sky-300 mt-0.5 block">
                    R$ {selectedTier.detail.poupancaAcumuladaBi.toFixed(1)} Bi
                  </span>
                </div>
              </div>

              {/* Manufactured Products Section Header */}
              <div className="mt-5 pt-4 border-t border-slate-800/80">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Factory className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Produtos Fabricados Consumidos por esta Classe
                    </h4>
                  </div>
                  <span className="text-[11px] text-amber-400/90 font-medium">
                    Clique em um produto para abrir o setor industrial
                  </span>
                </div>

                {/* Manufactured Products List for this class */}
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {calculatedProducts.map(p => {
                    const qtd = p.product.consumoMensalPorClasse[selectedClassId];
                    if (qtd <= 0) return null; // Don't show products not consumed by this class

                    const gastoMensal = p.gastosMensaisPorClasse[selectedClassId];
                    const seg = p.segment;

                    return (
                      <motion.div
                        key={p.product.id}
                        id={`class-product-${p.product.id}`}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => handleInspectProduct(p)}
                        className="bg-slate-950/80 hover:bg-slate-900 border border-slate-800/90 hover:border-amber-500/50 p-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xl p-1.5 rounded-lg bg-slate-900 border border-slate-800 group-hover:scale-110 transition-transform">
                            {p.product.icone}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white truncate group-hover:text-amber-300 transition-colors">
                                {p.product.nome}
                              </span>
                              {seg && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-amber-300/90 border border-slate-700 hidden sm:inline-flex items-center gap-1 shrink-0 font-medium">
                                  <span>{seg.icone}</span>
                                  <span className="truncate max-w-[160px]">{seg.nome}</span>
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>Consumo: <strong className="text-slate-200">{qtd} {p.product.unidade}</strong></span>
                              <span>•</span>
                              <span>Preço: <strong className="text-slate-200">R$ {p.precoAtualUnitario.toFixed(2)}</strong></span>
                              {p.variacaoPct !== 0 && (
                                <span className={`font-semibold ${p.variacaoPct > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                  ({p.variacaoPct > 0 ? '+' : ''}{p.variacaoPct}%)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 flex items-center gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-amber-300">
                              R$ {gastoMensal.toLocaleString('pt-BR')}/mês
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Gasto total
                            </div>
                          </div>
                          <div className="p-1 rounded bg-slate-800 text-slate-400 group-hover:text-amber-400 group-hover:bg-slate-700 transition-colors">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: MATRIZ DE MOBILIDADE SOCIAL DINÂMICA */}
      {activeTab === 'mobilidade' && (
        <div className="space-y-6">
          {/* Dynamic Headline & Summary KPI Card */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-amber-950/40 border border-amber-500/30 rounded-2xl p-5 shadow-xl relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Simulação em Tempo Real
                  </span>
                  <span className="text-xs text-slate-400">
                    Mês {state.mes} / {state.ano} • População Ativa: <strong className="text-white">{populacaoTotal.toFixed(1)}M</strong>
                  </span>
                </div>
                <h3 className="text-lg md:text-xl font-black text-white leading-snug">
                  {relatorio?.destaqueMes || 'Equilíbrio na transição entre classes sociais na economia.'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  A população migra ativamente entre as classes de acordo com a relação entre a <strong>Renda Real Familiar</strong> e o <strong>Custo da Cesta de Consumo</strong>. 
                  Ascensões à Classe C ampliam a demanda por bens duráveis, veículos e habitação; quedas de renda sobrecarregam o SUS e o transporte público coletivo.
                </p>
              </div>

              {/* Net Balance Highlight Badge */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-center shrink-0 min-w-[200px]">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Saldo Líquido Mensal</span>
                <div className={`text-2xl md:text-3xl font-black mt-1 ${
                  (relatorio?.saldoLiquidoMilhoes ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {(relatorio?.saldoLiquidoMilhoes ?? 0) > 0 ? '+' : ''}{(relatorio?.saldoLiquidoMilhoes ?? 0).toFixed(2)}M
                </div>
                <span className="text-[11px] text-slate-400 mt-0.5 block">
                  {(relatorio?.saldoLiquidoMilhoes ?? 0) >= 0 ? 'Cidadãos Ascendendo' : 'Cidadãos em Rebaixamento'}
                </span>
              </div>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800/80 text-xs">
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  Ascensões Totais:
                </span>
                <strong className="text-emerald-400 text-sm block mt-1">
                  +{(relatorio?.ascensoesTotalMilhoes ?? 0).toFixed(2)}M cidadãos
                </strong>
                <span className="text-[10px] text-slate-500 block">E ➔ D, D ➔ C, C ➔ B, B ➔ A</span>
              </div>

              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                  Rebaixamentos Totais:
                </span>
                <strong className="text-rose-400 text-sm block mt-1">
                  -{(relatorio?.rebaixamentosTotalMilhoes ?? 0).toFixed(2)}M cidadãos
                </strong>
                <span className="text-[10px] text-slate-500 block">A ➔ B, B ➔ C, C ➔ D, D ➔ E</span>
              </div>

              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 flex items-center gap-1">
                  <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
                  Cesta Básica Nacional:
                </span>
                <strong className="text-amber-300 text-sm block mt-1">
                  R$ {(relatorio?.custoCestaBasicaNacional ?? 0).toLocaleString('pt-BR')}
                </strong>
                <span className="text-[10px] text-slate-500 block">Piso: R$ {(sm || 1518).toLocaleString('pt-BR')} SM</span>
              </div>

              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-sky-400" />
                  Renda Média Classe C:
                </span>
                <strong className="text-sky-300 text-sm block mt-1">
                  R$ {(classes?.classeC?.rendaMediaMensal ?? 0).toLocaleString('pt-BR')}/mês
                </strong>
                <span className="text-[10px] text-slate-500 block">Pop: {(classes?.classeC?.populacaoMilhoes ?? 0).toFixed(1)}M</span>
              </div>
            </div>
          </div>

          {/* Section 1: Fluxos Dinâmicos de Transição (Sankey-style Flow Cards) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                Matriz de Transição Social & Fluxos Ativos no Mês
              </h4>
              <span className="text-xs text-slate-400">
                Movimentação líquida calculada a cada rodada
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Ascensões Sociais */}
              <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-4 space-y-3 shadow-lg">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" />
                    Fluxos de Ascensão Social (Superação e Crescimento)
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    +{(relatorio?.ascensoesTotalMilhoes ?? 0).toFixed(2)}M
                  </span>
                </div>

                <div className="space-y-2.5">
                  {/* D -> C Flow Highlight */}
                  <div className="bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 p-3 rounded-xl space-y-2 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30">Classe D 🚜</span>
                        <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Classe C 🛠️</span>
                      </div>
                      <span className="text-xs font-black text-emerald-400">
                        +{(relatorio?.ascensoesClasseC ?? 0.35).toFixed(2)}M pessoas
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Famílias da Classe D conquistaram renda real superior ao custo da cesta de subsistência e acumularam poupança, ascendendo para a <strong>Nova Classe Média</strong>.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        🛒 Cesta Cabe no Orçamento
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        🎓 Qualificação Técnica ({economia.qualificacaoTecnicaPct?.toFixed(1) || '32.0'}%)
                      </span>
                    </div>
                  </div>

                  {/* E -> D Flow */}
                  <div className="bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 p-3 rounded-xl space-y-2 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">Classe E 🤲</span>
                        <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30">Classe D 🚜</span>
                      </div>
                      <span className="text-xs font-black text-emerald-400">
                        +0.28M pessoas
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Superação da extrema vulnerabilidade através de contratações formais no setor de serviços e estabilidade do preço de alimentos básicos.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        💼 Emprego Formal
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        🍚 Arroz & Feijão Estáveis
                      </span>
                    </div>
                  </div>

                  {/* C -> B & B -> A Flows */}
                  <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Classe C 🛠️</span>
                        <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">Classe B 💼</span>
                      </div>
                      <span className="text-xs font-black text-sky-400">
                        +0.08M pessoas
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Profissionais especializados com ensino superior ({economia.ensinoSuperiorPct?.toFixed(1) || '21.0'}%) e poupança robusta conquistando a classe média alta.
                    </p>
                  </div>
                </div>
              </div>

              {/* Rebaixamentos Sociais */}
              <div className="bg-slate-900/90 border border-rose-500/30 rounded-2xl p-4 space-y-3 shadow-lg">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase text-rose-400 flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4" />
                    Fluxos de Queda e Pressão de Renda
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    -{(relatorio?.rebaixamentosTotalMilhoes ?? 0).toFixed(2)}M
                  </span>
                </div>

                <div className="space-y-2.5">
                  {/* C -> D Flow Highlight */}
                  <div className="bg-slate-950/80 border border-slate-800 hover:border-rose-500/50 p-3 rounded-xl space-y-2 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Classe C 🛠️</span>
                        <ArrowRight className="w-3.5 h-3.5 text-rose-400" />
                        <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30">Classe D 🚜</span>
                      </div>
                      <span className="text-xs font-black text-rose-400">
                        -{(relatorio?.rebaixamentosClasseC ?? 0.12).toFixed(2)}M pessoas
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Famílias da Classe C pressionadas por juros rotativos do cartão, perda de horas de trabalho e inflação de alimentos caíram para a <strong>Classe D</strong>.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-rose-300 border border-slate-800">
                        ⚠️ Sobrecarga no SUS & Ônibus
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        💳 Juros de Carnês (Selic {economia.selic.toFixed(2)}%)
                      </span>
                    </div>
                  </div>

                  {/* D -> E Flow */}
                  <div className="bg-slate-950/80 border border-slate-800 hover:border-rose-500/50 p-3 rounded-xl space-y-2 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30">Classe D 🚜</span>
                        <ArrowRight className="w-3.5 h-3.5 text-rose-400" />
                        <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">Classe E 🤲</span>
                      </div>
                      <span className="text-xs font-black text-rose-400">
                        -0.06M pessoas
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Queda para extrema vulnerabilidade provocada pelo custo do botijão de gás e energia elétrica, consumindo todo o orçamento mensal.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        🔥 Gás de Cozinha & Luz
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">
                        📉 Desemprego Base ({classes.classeD.taxaDesempregoPct}%)
                      </span>
                    </div>
                  </div>

                  {/* B -> C Flow */}
                  <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">Classe B 💼</span>
                        <ArrowRight className="w-3.5 h-3.5 text-rose-400" />
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Classe C 🛠️</span>
                      </div>
                      <span className="text-xs font-black text-slate-400">
                        -0.03M pessoas
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Ajuste de padrão de vida discricionário devido ao encarecimento de mensalidades escolares privadas e planos de saúde.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Efeitos nos Segmentos Produtivos (Real Economy Bidirectional Feedback) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Factory className="w-4 h-4 text-amber-400" />
                  Efeitos Reais nos 60 Segmentos da Economia
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Como as ascensões e quedas de classe alteram diretamente a demanda de bens duráveis, veículos, habitação e serviços públicos:
                </p>
              </div>
              <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 self-start sm:self-center">
                Feedback Bidirecional Ativo
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {/* 1. s15 Eletrônicos & Linha Branca */}
              <div className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 p-4 rounded-xl space-y-2.5 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">📺</span>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Bens Duráveis (s15)</span>
                      <h5 className="text-xs font-bold text-white">Eletrônicos & Eletrodomésticos ZFM</h5>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    +3.5% Demanda
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Famílias que entraram na Classe C impulsionam compras de <strong>geladeiras, smart TVs, lavadoras e smartphones</strong> parcelados em carnês.
                </p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Impacto: <strong>+R$ 2.8 Bi/ano</strong></span>
                  {onGovernmentActionOnSegment && (
                    <button
                      onClick={() => onGovernmentActionOnSegment('s15', 'incentivo_fiscal')}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 transition-all"
                    >
                      Incentivo Fiscal
                    </button>
                  )}
                </div>
              </div>

              {/* 2. s03 Automóveis & Motos */}
              <div className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 p-4 rounded-xl space-y-2.5 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">🚗</span>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Mobilidade (s03)</span>
                      <h5 className="text-xs font-bold text-white">Indústria Automobilística & Motos</h5>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    +2.8% Demanda
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Aquecimento na procura por <strong>motocicletas 125/150cc e carros populares 1.0 financiados</strong> com a nova margem de crédito da Classe C.
                </p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Impacto: <strong>+R$ 3.4 Bi/ano</strong></span>
                  {onGovernmentActionOnSegment && (
                    <button
                      onClick={() => onGovernmentActionOnSegment('s03', 'credito_bndes')}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-white border border-sky-500/30 transition-all"
                    >
                      Crédito BNDES
                    </button>
                  )}
                </div>
              </div>

              {/* 3. s06 Habitação & Construção Civil */}
              <div className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 p-4 rounded-xl space-y-2.5 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">🏗️</span>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Habitação (s06)</span>
                      <h5 className="text-xs font-bold text-white">Construção Civil & MCMV</h5>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    +2.2% Demanda
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Famílias ascendentes contratando financiamento habitacional no <strong>Minha Casa Minha Vida</strong> e comprando cimento e materiais.
                </p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Impacto: <strong>+R$ 4.1 Bi/ano</strong></span>
                  {onGovernmentActionOnSegment && (
                    <button
                      onClick={() => onGovernmentActionOnSegment('s06', 'investimento_estruturante')}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/30 transition-all"
                    >
                      Investimento Estrutural
                    </button>
                  )}
                </div>
              </div>

              {/* 4. t06 SUS & Saúde Pública (Public Burden) */}
              <div className="bg-slate-950/80 border border-slate-800 hover:border-rose-500/50 p-4 rounded-xl space-y-2.5 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">🏥</span>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Saúde Pública (t06)</span>
                      <h5 className="text-xs font-bold text-white">SUS & Rede Hospitalar Pública</h5>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    Sobrecarga de Uso
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Quedas de renda da Classe C para D/E levam ao cancelamento de convênios particulares, sobrecarregando <strong>leitos, UPAs e remédios da Farmácia Popular</strong>.
                </p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Custo União: <strong>R$ 45 Bi/ano</strong></span>
                  {onGovernmentActionOnSegment && (
                    <button
                      onClick={() => onGovernmentActionOnSegment('t06', 'subvencao', 2.5)}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 transition-all"
                    >
                      Aporte Emergencial SUS
                    </button>
                  )}
                </div>
              </div>

              {/* 5. t04 Transporte Público Urbano */}
              <div className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 p-4 rounded-xl space-y-2.5 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">🚌</span>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Mobilidade Urbana (t04)</span>
                      <h5 className="text-xs font-bold text-white">Transporte Coletivo (Ônibus & Metrô)</h5>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Pressão Tarifária
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  População das Classes D e E depende 100% de linhas de ônibus municipais e trens periféricos. Subsídios ao diesel contêm reajustes de passagens.
                </p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Tarifa Média: <strong>R$ 4,80</strong></span>
                  {onGovernmentActionOnSegment && (
                    <button
                      onClick={() => onGovernmentActionOnSegment('t04', 'subvencao', 1.5)}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 transition-all"
                    >
                      Subvenção Tarifária
                    </button>
                  )}
                </div>
              </div>

              {/* 6. p09 Frango & Ovos (Proteína de Substituição) */}
              <div className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 p-4 rounded-xl space-y-2.5 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">🍗</span>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Alimentação Básica (p09)</span>
                      <h5 className="text-xs font-bold text-white">Avicultura & Suinocultura</h5>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                    Proteína Essencial
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Quando a carne bovina encarece ou a renda aperta, as Classes C, D e E ampliam a compra de <strong>frango, cortes suínos e ovos</strong> para manter a nutrição familiar.
                </p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Consumo Médio: <strong>14 kg/mês</strong></span>
                  {onGovernmentActionOnSegment && (
                    <button
                      onClick={() => onGovernmentActionOnSegment('p09', 'incentivo_fiscal')}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-white border border-sky-500/30 transition-all"
                    >
                      Desoneração de Ração
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Gráfico Histórico Interativo de Transição Social */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                  Evolução Histórica da Pirâmide Social no Mandato Presidencial
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Acompanhe como as decisões econômicas transformaram o número de brasileiros em cada classe social ao longo dos meses:
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span> Classe A</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block"></span> Classe B</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span> Classe C</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block"></span> Classe D</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block"></span> Classe E</span>
              </div>
            </div>

            {/* Historical Timeline Graph */}
            {relatorio?.historico && relatorio.historico.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {relatorio.historico.map((entry, idx) => {
                    const isSelected = selectedHistoryIndex === idx || (selectedHistoryIndex === null && idx === relatorio.historico.length - 1);
                    return (
                      <button
                        key={`${entry.mes}-${entry.ano}`}
                        onClick={() => { sound.playClick(); setSelectedHistoryIndex(idx); }}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 shadow-md ring-1 ring-amber-400/80'
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                        }`}
                      >
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">{entry.rotuloTempo}</span>
                        <div className="text-xs font-bold text-white mt-1">
                          Classe C: <strong className="text-emerald-400">{entry.distribuicaoMilhoes.classe_c.toFixed(1)}M</strong>
                        </div>
                        <div className={`text-[10px] font-semibold mt-0.5 ${entry.saldoLiquidoMilhoes >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          Saldo: {entry.saldoLiquidoMilhoes >= 0 ? '+' : ''}{entry.saldoLiquidoMilhoes.toFixed(2)}M
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Month Deep Inspector */}
                {(() => {
                  const curr = (selectedHistoryIndex !== null && relatorio.historico[selectedHistoryIndex]) 
                    ? relatorio.historico[selectedHistoryIndex] 
                    : relatorio.historico[relatorio.historico.length - 1];

                  return (
                    <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-amber-300">
                          Instantâneo de Mobilidade: {curr.rotuloTempo}
                        </span>
                        <span className="text-xs text-slate-400">
                          Cesta Básica no Período: <strong className="text-white">R$ {curr.custoCestaBasica.toLocaleString('pt-BR')}</strong>
                        </span>
                      </div>

                      {/* Population Distribution Visual Stack */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Distribuição Populacional Total (215 Milhões):</span>
                          <span className="text-slate-300 font-medium">
                            Classe C ({((curr.distribuicaoMilhoes.classe_c / populacaoTotal) * 100).toFixed(1)}%) • Classes D/E ({(((curr.distribuicaoMilhoes.classe_d + curr.distribuicaoMilhoes.classe_e) / populacaoTotal) * 100).toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-6 w-full rounded-xl overflow-hidden flex bg-slate-900 border border-slate-800">
                          <div 
                            title={`Classe A: ${curr.distribuicaoMilhoes.classe_a.toFixed(1)}M`}
                            style={{ width: `${(curr.distribuicaoMilhoes.classe_a / populacaoTotal) * 100}%` }} 
                            className="bg-amber-500 h-full flex items-center justify-center text-[10px] font-black text-slate-950"
                          >
                            A
                          </div>
                          <div 
                            title={`Classe B: ${curr.distribuicaoMilhoes.classe_b.toFixed(1)}M`}
                            style={{ width: `${(curr.distribuicaoMilhoes.classe_b / populacaoTotal) * 100}%` }} 
                            className="bg-sky-500 h-full flex items-center justify-center text-[10px] font-black text-white"
                          >
                            B
                          </div>
                          <div 
                            title={`Classe C: ${curr.distribuicaoMilhoes.classe_c.toFixed(1)}M`}
                            style={{ width: `${(curr.distribuicaoMilhoes.classe_c / populacaoTotal) * 100}%` }} 
                            className="bg-emerald-500 h-full flex items-center justify-center text-[10px] font-black text-slate-950"
                          >
                            C ({curr.distribuicaoMilhoes.classe_c.toFixed(1)}M)
                          </div>
                          <div 
                            title={`Classe D: ${curr.distribuicaoMilhoes.classe_d.toFixed(1)}M`}
                            style={{ width: `${(curr.distribuicaoMilhoes.classe_d / populacaoTotal) * 100}%` }} 
                            className="bg-orange-500 h-full flex items-center justify-center text-[10px] font-black text-slate-950"
                          >
                            D ({curr.distribuicaoMilhoes.classe_d.toFixed(1)}M)
                          </div>
                          <div 
                            title={`Classe E: ${curr.distribuicaoMilhoes.classe_e.toFixed(1)}M`}
                            style={{ width: `${(curr.distribuicaoMilhoes.classe_e / populacaoTotal) * 100}%` }} 
                            className="bg-rose-500 h-full flex items-center justify-center text-[10px] font-black text-white"
                          >
                            E
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="p-6 text-center text-slate-500 text-xs">
                O histórico de transição será gerado conforme os meses do mandato avançam.
              </div>
            )}
          </div>

          {/* Section 4: Guia Presidencial de Mobilidade Social */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Guia Presidencial: Como Alavancar a Ascensão de Classes
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                <strong className="text-amber-300 block font-bold">1. Política de Salário Mínimo</strong>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Aumentos reais do Salário Mínimo elevam a renda bruta das Classes D e E, superando a cesta básica e puxando a ascensão para a Classe C.
                </p>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                <strong className="text-emerald-400 block font-bold">2. Desoneração da Cesta</strong>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Reduzir tributos e subsidiar insumos agropecuários reduz o custo de alimentos (arroz, feijão, frango e leite), gerando superávit familiar imediato.
                </p>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                <strong className="text-sky-400 block font-bold">3. Educação & Cursos Técnicos</strong>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Atingir mais de 28% de qualificação técnica desbloqueia empregos formais mais bem remunerados nos 60 setores industriais da economia.
                </p>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                <strong className="text-rose-400 block font-bold">4. Controle de Juros e Inflação</strong>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Juros Selic muito altos e inflação de alimentos corroem os salários e provocam rebaixamentos de famílias da Classe C para a Classe D.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'mercadorias' && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="search-industrial-products"
                  type="text"
                  placeholder="Buscar produto manufaturado ou setor industrial..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              {/* Class Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mr-1">Filtrar por Classe:</span>
                {[
                  { id: 'todos', label: 'Todas as Classes', icon: '👥', color: 'bg-amber-500 text-slate-950' },
                  { id: 'classe_e', label: 'Classe E', icon: '🤲', color: 'bg-rose-500 text-white' },
                  { id: 'classe_d', label: 'Classe D', icon: '🚜', color: 'bg-orange-500 text-white' },
                  { id: 'classe_c', label: 'Classe C', icon: '🛠️', color: 'bg-emerald-500 text-slate-950' },
                  { id: 'classe_b', label: 'Classe B', icon: '💼', color: 'bg-sky-500 text-white' },
                  { id: 'classe_a', label: 'Classe A', icon: '👑', color: 'bg-yellow-500 text-slate-950' },
                ].map(cls => (
                  <button
                    key={cls.id}
                    onClick={() => { sound.playClick(); setProductClassFilter(cls.id); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1 ${
                      productClassFilter === cls.id
                        ? `${cls.color} font-bold shadow`
                        : 'bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    <span>{cls.icon}</span>
                    <span>{cls.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Category Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full border-t border-slate-800/60 pt-2.5">
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mr-1">Setor:</span>
              {categoriesList.map(cat => (
                <button
                  key={cat}
                  onClick={() => { sound.playClick(); setProductCategoryFilter(cat); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    productCategoryFilter === cat
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {cat === 'todos' ? 'Todos os Setores' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map(p => {
              const seg = p.segment;
              const consumingClasses = Object.entries(p.product.consumoMensalPorClasse)
                .filter(([_, qtd]) => qtd > 0)
                .map(([cls]) => {
                  switch (cls) {
                    case 'classe_e': return { label: 'E', name: 'Classe E', bg: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
                    case 'classe_d': return { label: 'D', name: 'Classe D', bg: 'bg-orange-500/20 text-orange-300 border-orange-500/30' };
                    case 'classe_c': return { label: 'C', name: 'Classe C', bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
                    case 'classe_b': return { label: 'B', name: 'Classe B', bg: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
                    case 'classe_a': return { label: 'A', name: 'Classe A', bg: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
                    default: return { label: cls, name: cls, bg: 'bg-slate-800 text-slate-300 border-slate-700' };
                  }
                });

              return (
                <motion.div
                  key={p.product.id}
                  id={`product-card-${p.product.id}`}
                  whileHover={{ y: -2 }}
                  className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 flex flex-col justify-between shadow-lg transition-all"
                >
                  <div>
                    {/* Top: Icon + Name + Category */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl p-2 rounded-xl bg-slate-950 border border-slate-800">
                          {p.product.icone}
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-white leading-tight">
                            {p.product.nome}
                          </h4>
                          <span className="text-[11px] text-amber-400/90 font-medium">
                            {p.product.categoria}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-extrabold text-white">
                          R$ {p.precoAtualUnitario.toFixed(2)}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          por {p.product.unidade}
                        </span>
                      </div>
                    </div>

                    {/* Consuming Social Classes Badges */}
                    <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Consumido por:</span>
                      {consumingClasses.map(c => (
                        <span 
                          key={c.label} 
                          title={c.name}
                          className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold border ${c.bg}`}
                        >
                          {c.label}
                        </span>
                      ))}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-400 mt-2.5 line-clamp-2">
                      {p.product.descricao}
                    </p>

                    {/* Price Formation Formula Breakdown */}
                    <div className="mt-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Custo Base Unitário:</span>
                        <strong className="text-slate-200">R$ {p.product.precoBaseUnitario.toFixed(2)}</strong>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Índice Preço da Indústria:</span>
                        <strong className={p.fatorPrecoIndustria > 100 ? 'text-rose-400' : 'text-emerald-400'}>
                          {p.fatorPrecoIndustria}%
                        </strong>
                      </div>
                      {p.descontoSubvencao > 0 && (
                        <div className="flex items-center justify-between text-emerald-400">
                          <span>Subvenção Estatal:</span>
                          <strong>-{p.descontoSubvencao}%</strong>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Impacto Tributos & Inflação:</span>
                        <strong className="text-sky-300">+{p.fatorImpostos}%</strong>
                      </div>
                    </div>

                    {/* Linked Industrial Segment Badge */}
                    {seg ? (
                      <div className="mt-3 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <Factory className="w-4 h-4 text-amber-400 shrink-0" />
                          <div className="truncate">
                            <span className="text-[10px] text-slate-500 uppercase font-bold block">Segmento Fabril</span>
                            <span className="font-semibold text-slate-200 truncate block">{seg.nome}</span>
                          </div>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-bold border border-slate-700 shrink-0">
                          Cap: {seg.eficienciaProducaoPct}%
                        </span>
                      </div>
                    ) : (
                      <div className="mt-3 p-2 rounded bg-slate-950 text-[11px] text-slate-500">
                        Segmento de referência global
                      </div>
                    )}
                  </div>

                  {/* Action Button: Open Industry Link Modal */}
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    <button
                      id={`btn-inspect-prod-${p.product.id}`}
                      onClick={() => handleInspectProduct(p)}
                      className="flex-1 py-2 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-all border border-amber-500/40"
                    >
                      <Factory className="w-3.5 h-3.5" />
                      Inspecionar Vínculo Industrial
                    </button>
                    {seg && onNavigateToTab && (
                      <button
                        title="Ir para a Aba Economia"
                        onClick={() => handleJumpToEconomiaSegment(seg.id)}
                        className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: FAMILY BUDGET & PURCHASING POWER COMPARISON */}
      {activeTab === 'orcamento' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-400" />
              Comparativo de Renda, Cesta de Consumo e Poupança por Classe
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Veja a composição matemática do orçamento de cada família brasileira. O superávit gera poupança e impulsiona a ascensão social; o déficit leva ao endividamento e rebaixamento de classe.
            </p>
          </div>

          {/* Comprehensive Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Estrato Social</th>
                  <th className="py-3 px-3">População</th>
                  <th className="py-3 px-3">Renda Média</th>
                  <th className="py-3 px-3">Cesta Produtos</th>
                  <th className="py-3 px-3">Impostos Efetivos</th>
                  <th className="py-3 px-3">Saldo Familiar</th>
                  <th className="py-3 px-3">Poupança Total</th>
                  <th className="py-3 px-3">Mobilidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {pyramidTiers.map(tier => {
                  const d = tier.detail;
                  const basket = d.custoCestaConsumoAtual ?? d.custoCestaConsumoBase ?? 0;
                  const balance = d.saldoMensalFamiliar ?? (d.rendaMediaMensal - basket);
                  return (
                    <tr key={tier.id} className="hover:bg-slate-950/40 transition-colors">
                      <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                        <span>{tier.icon}</span>
                        <span className={tier.textColor}>{d.nome}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">
                        {d.populacaoMilhoes.toFixed(1)}M
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">
                        R$ {d.rendaMediaMensal.toLocaleString('pt-BR')}
                      </td>
                      <td className="py-3 px-3 font-semibold text-amber-300">
                        R$ {basket.toLocaleString('pt-BR')}
                      </td>
                      <td className="py-3 px-3 text-slate-400">
                        {d.impactoImpostosMesPct ?? 30}%
                      </td>
                      <td className="py-3 px-3">
                        <span className={`font-bold ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {balance >= 0 ? '+' : ''}R$ {balance.toLocaleString('pt-BR')}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-sky-300">
                        R$ {d.poupancaAcumuladaBi.toFixed(1)} Bi
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          d.tendenciaMobilidade === 'ascensao'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : d.tendenciaMobilidade === 'rebaixamento'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}>
                          {d.tendenciaMobilidade === 'ascensao' ? '▲ Ascensão' : d.tendenciaMobilidade === 'rebaixamento' ? '▼ Rebaixamento' : '● Estável'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: DIRECT INDUSTRIAL SEGMENT LINK INSPECTOR */}
      <AnimatePresence>
        {inspectingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="text-4xl p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
                    {inspectingProduct.product.icone}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {inspectingProduct.product.categoria}
                      </span>
                      <span className="text-xs text-slate-400">
                        Preço Atual: <strong className="text-white">R$ {inspectingProduct.precoAtualUnitario.toFixed(2)}</strong> / {inspectingProduct.product.unidade}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-white mt-0.5">
                      {inspectingProduct.product.nome}
                    </h3>
                  </div>
                </div>

                <button
                  id="btn-close-product-modal"
                  onClick={() => { sound.playClick(); setInspectingProduct(null); }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Linked Industrial Segment Detail Card */}
              {inspectingProduct.segment ? (
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Factory className="w-5 h-5 text-amber-400" />
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Segmento Produtor (Economia Nacional)</span>
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <span>{inspectingProduct.segment.icone}</span>
                          <span>{inspectingProduct.segment.nome}</span>
                        </h4>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                      Setor {inspectingProduct.segment.setor.toUpperCase()}
                    </span>
                  </div>

                  {/* Segment Core Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-2">
                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Índice de Preços:</span>
                      <strong className={`text-sm ${inspectingProduct.segment.indicePreco > 100 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {inspectingProduct.segment.indicePreco}%
                      </strong>
                    </div>

                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Eficiência Fabril:</span>
                      <strong className="text-sm text-sky-300">
                        {inspectingProduct.segment.eficienciaProducaoPct}%
                      </strong>
                    </div>

                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Produção Anual:</span>
                      <strong className="text-sm text-slate-200">
                        R$ {inspectingProduct.segment.producaoAnualBi} Bi
                      </strong>
                    </div>

                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Empregos Gerados:</span>
                      <strong className="text-sm text-emerald-400">
                        {inspectingProduct.segment.empregosMilhoes}M vagas
                      </strong>
                    </div>
                  </div>

                  {/* Upstream Supply Chain Connection */}
                  {inspectingProduct.upstreamSegment && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">⛓️</span>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Insumo Requerido da Cadeia:</span>
                          <span className="text-amber-300 font-semibold">
                            {inspectingProduct.segment.insumoNome} ({inspectingProduct.upstreamSegment.nome})
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Preço Insumo:</span>
                        <strong className={`text-xs ${inspectingProduct.upstreamSegment.indicePreco > 100 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {inspectingProduct.upstreamSegment.indicePreco}%
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-slate-950 rounded-xl text-xs text-slate-400">
                  Segmento não associado individualmente. Preço segue a média da indústria de transformação.
                </div>
              )}

              {/* Real Purchasing Power Explanation */}
              <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Impacto Direto no Poder de Compra das Famílias
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {inspectingProduct.product.impactoPoderCompra}
                </p>
              </div>

              {/* Interventions & Presidential Actions */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Ações Governamentais Diretas no Preço / Indústria
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {inspectingProduct.segment && onGovernmentActionOnSegment && (
                    <>
                      <button
                        id="btn-action-subsidio"
                        onClick={() => {
                          onGovernmentActionOnSegment(inspectingProduct.segment!.id, 'subvencao', 2.0);
                          setInspectingProduct(null);
                        }}
                        className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow"
                      >
                        <Coins className="w-4 h-4" />
                        Subvenção de Preço (R$ 2.0 Bi)
                      </button>

                      <button
                        id="btn-action-incentivo"
                        onClick={() => {
                          onGovernmentActionOnSegment(inspectingProduct.segment!.id, 'incentivo_fiscal');
                          setInspectingProduct(null);
                        }}
                        className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow"
                      >
                        <Zap className="w-4 h-4" />
                        Incentivo Fiscal ao Setor
                      </button>
                    </>
                  )}

                  {inspectingProduct.segment && onNavigateToTab && (
                    <button
                      id="btn-jump-to-economy-tab"
                      onClick={() => handleJumpToEconomiaSegment(inspectingProduct.segment!.id)}
                      className="sm:col-span-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all border border-slate-700"
                    >
                      <Factory className="w-4 h-4 text-amber-400" />
                      Abrir Detalhes Completos na Aba Economia
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
