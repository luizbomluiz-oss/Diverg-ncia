import React, { useState } from 'react';
import { GameState, SpecialGroup, SocialClass } from '../types';
import { MapaBrasilPopularidade } from './MapaBrasilPopularidade';
import { 
  Users, 
  MessageSquare, 
  Heart, 
  Repeat, 
  MapPin, 
  Briefcase,
  Share2,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Layers,
  Scale,
  Sparkles,
  Globe2
} from 'lucide-react';

interface OpiniaoTabProps {
  state: GameState;
}

interface SectorInfo {
  key: SpecialGroup;
  name: string;
  category: string;
  icon: string;
  pautaPrioritaria: string;
  sensibilidade: string;
}

const SECTORS_CONFIG: SectorInfo[] = [
  {
    key: 'operarios',
    name: 'Operários & Trabalhadores',
    category: 'Trabalho & Indústria',
    icon: '🏭',
    pautaPrioritaria: 'Reajuste do salário mínimo, CLT, proteção ao emprego fabril e direitos em aplicativos',
    sensibilidade: 'Sensível ao desemprego, arrocho salarial e inflação de alimentos'
  },
  {
    key: 'advogados',
    name: 'Advogados & Juristas',
    category: 'Justiça & Instituições',
    icon: '⚖️',
    pautaPrioritaria: 'Segurança jurídica, harmonia entre STF e Planalto, devido processo legal e prerrogativas',
    sensibilidade: 'Sensível a atritos com a Suprema Corte, autoritarismo e quebra de regras'
  },
  {
    key: 'professores',
    name: 'Professores & Educadores',
    category: 'Educação & Ciência',
    icon: '🎓',
    pautaPrioritaria: 'Piso salarial do magistério, 10% do PIB na Educação, verbas para federais e bolsas de pesquisa',
    sensibilidade: 'Sensível a contingenciamentos de verba, cortes no MEC e reformas punitivas'
  },
  {
    key: 'empresarios',
    name: 'Empresários & Indústria',
    category: 'Setor Produtivo',
    icon: '🏢',
    pautaPrioritaria: 'Desoneração tributária, facilidade de crédito produtivo, segurança aos contratos e liberdade de negócios',
    sensibilidade: 'Sensível a aumentos de tributos, burocracia e juros Selic asfixiantes'
  },
  {
    key: 'mercado',
    name: 'Mercado Financeiro / Faria Lima',
    category: 'Finanças & Macroeconomia',
    icon: '📈',
    pautaPrioritaria: 'Superávit primário, corte de despesas públicas, respeito ao arcabouço fiscal e controle de dívida',
    sensibilidade: 'Sensível a déficits descontrolados, populismo fiscal e intervencionismo estatal'
  },
  {
    key: 'agro',
    name: 'Agronegócio & Produtores',
    category: 'Campo & Exportação',
    icon: '🌾',
    pautaPrioritaria: 'Plano Safra com juros subsidiados, logística ferroviária/rodoviária e câmbio competitivo',
    sensibilidade: 'Sensível a invasões de terra, sanções ambientais e juros rurais caros'
  },
  {
    key: 'servidores',
    name: 'Servidores Públicos',
    category: 'Funcionalismo',
    icon: '🏛️',
    pautaPrioritaria: 'Recomposição salarial inflacionária, novos concursos públicos e preservação da estabilidade',
    sensibilidade: 'Sensível a reformas administrativas com corte de benefícios e congelamento de salários'
  },
  {
    key: 'militares_seguranca',
    name: 'Militares & Segurança Pública',
    category: 'Defesa & Ordem',
    icon: '🛡️',
    pautaPrioritaria: 'Verbas de reequipamento policial, combate ostensivo a facções e previdência militar diferenciada',
    sensibilidade: 'Sensível a cortes de orçamento da Defesa, insegurança pública e desordem'
  },
  {
    key: 'evangelicos',
    name: 'Comunidades Religiosas & Evangélicos',
    category: 'Valores & Sociedade',
    icon: '📖',
    pautaPrioritaria: 'Liberdade de culto, pautas de preservação da família tradicional e apoio a entidades filantrópicas',
    sensibilidade: 'Sensível a pautas progressistas no Congresso e restrições a templos'
  },
  {
    key: 'sindicatos',
    name: 'Sindicatos & Movimentos Sociais',
    category: 'Mobilização Popular',
    icon: '🚩',
    pautaPrioritaria: 'Reforma agrária, valorização das negociações coletivas e aumento da renda básica do trabalhador',
    sensibilidade: 'Sensível a privatizações de estatais e desregulamentação trabalhista irrestrita'
  }
];

export const OpiniaoTab: React.FC<OpiniaoTabProps> = ({ state }) => {
  const [filterSector, setFilterSector] = useState<'todos' | 'aliados' | 'neutros' | 'criticos'>('todos');
  const [activeTab, setActiveTab] = useState<'mapa' | 'estratos' | 'setores' | 'tradeoffs'>('mapa');

  const ricosVal = state.popularidade?.classes?.classe_ab ?? 50;
  const mediaVal = state.popularidade?.classes?.classe_c ?? 50;
  const pobresVal = state.popularidade?.classes?.classe_de ?? 50;

  const getStatusBadge = (val: number) => {
    if (val >= 65) return { label: 'Apoio Sólido', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', icon: CheckCircle2 };
    if (val >= 50) return { label: 'Majoritário', color: 'bg-teal-500/20 text-teal-300 border-teal-500/40', icon: TrendingUp };
    if (val >= 40) return { label: 'Dividido / Neutro', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40', icon: HelpCircle };
    if (val >= 25) return { label: 'Crítico / Oposição', color: 'bg-orange-500/20 text-orange-300 border-orange-500/40', icon: TrendingDown };
    return { label: 'Revolta Declarada', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40', icon: AlertCircle };
  };

  const filteredSectors = SECTORS_CONFIG.filter(sec => {
    const val = state.popularidade.grupos[sec.key] ?? 50;
    if (filterSector === 'aliados') return val >= 55;
    if (filterSector === 'neutros') return val >= 40 && val < 55;
    if (filterSector === 'criticos') return val < 40;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header com Panorama Geral */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="text-blue-400" size={24} />
            <h1 className="text-xl font-bold font-cinzel text-slate-100">
              Opinião Pública, Estratos & Setores Sociais
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Monitoramento da aprovação nos 3 estratos socioeconômicos, 10 categorias profissionais e feed ao vivo das ruas.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-950 px-4 py-2 rounded-lg border border-slate-800 text-center min-w-[110px]">
            <span className="text-[11px] text-slate-400 block">Aprovação Média</span>
            <strong className="text-emerald-400 font-mono text-xl">{state.popularidade.geral}%</strong>
          </div>
          <div className="bg-slate-950 px-4 py-2 rounded-lg border border-slate-800 text-center min-w-[110px]">
            <span className="text-[11px] text-slate-400 block">Rejeição Geral</span>
            <strong className="text-rose-400 font-mono text-xl">{state.popularidade.rejeicao}%</strong>
          </div>
        </div>
      </div>

      {/* Navegação Secundária da Aba */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('mapa')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'mapa'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Globe2 size={15} />
          Mapa do Brasil & Estados (Heatmap)
        </button>
        <button
          onClick={() => setActiveTab('estratos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'estratos'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Layers size={15} />
          Os 3 Estratos Sociais (Rico, Média, Pobre)
        </button>
        <button
          onClick={() => setActiveTab('setores')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'setores'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Briefcase size={15} />
          Setores & Categorias Profissionais (10 Grupos)
        </button>
        <button
          onClick={() => setActiveTab('tradeoffs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'tradeoffs'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Scale size={15} />
          Guia de Trade-offs & Conflito de Interesses
        </button>
      </div>

      {activeTab === 'mapa' && (
        <MapaBrasilPopularidade state={state} />
      )}

      {activeTab !== 'mapa' && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colunas Principais (Esquerda 2/3) */}
        <div className="lg:col-span-2 space-y-6">

          {/* ABA 1: OS 3 ESTRATOS SOCIAIS */}
          {activeTab === 'estratos' && (
            <div className="space-y-6">
              {/* Cards dos 3 Estratos */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* 1. Ricos / Classe Alta (A/B) */}
                {(() => {
                  const badge = getStatusBadge(ricosVal);
                  const Icon = badge.icon;
                  return (
                    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3 relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                            Ricos (Classe A/B)
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">10% eleitorado</span>
                        </div>
                        <div className="mt-2 flex items-baseline justify-between">
                          <div className="text-3xl font-extrabold font-mono text-amber-300">
                            {ricosVal}%
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 font-medium ${badge.color}`}>
                            <Icon size={10} /> {badge.label}
                          </span>
                        </div>

                        {/* Barra de progresso */}
                        <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800 mt-2">
                          <div
                            className="bg-gradient-to-r from-amber-500 to-yellow-300 h-full transition-all duration-500"
                            style={{ width: `${ricosVal}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-800/80 text-[11px]">
                        <div>
                          <strong className="text-slate-300 block text-[10px] font-semibold text-emerald-400">
                            ✓ Prioridades do Estrato:
                          </strong>
                          <p className="text-slate-400 leading-tight mt-0.5">
                            Superávit fiscal, desregulamentação, baixa carga tributária e estabilidade jurídica.
                          </p>
                        </div>
                        <div>
                          <strong className="text-slate-300 block text-[10px] font-semibold text-rose-400">
                            ✗ O que tira popularidade:
                          </strong>
                          <p className="text-slate-400 leading-tight mt-0.5">
                            Aumento de impostos sobre renda/patrimônio, déficits públicos e intervencionismo.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 2. Classe Média (Classe C) */}
                {(() => {
                  const badge = getStatusBadge(mediaVal);
                  const Icon = badge.icon;
                  return (
                    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3 relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                            Classe Média (C)
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">40% eleitorado</span>
                        </div>
                        <div className="mt-2 flex items-baseline justify-between">
                          <div className="text-3xl font-extrabold font-mono text-emerald-400">
                            {mediaVal}%
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 font-medium ${badge.color}`}>
                            <Icon size={10} /> {badge.label}
                          </span>
                        </div>

                        {/* Barra de progresso */}
                        <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800 mt-2">
                          <div
                            className="bg-gradient-to-r from-emerald-500 to-teal-300 h-full transition-all duration-500"
                            style={{ width: `${mediaVal}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-800/80 text-[11px]">
                        <div>
                          <strong className="text-slate-300 block text-[10px] font-semibold text-emerald-400">
                            ✓ Prioridades do Estrato:
                          </strong>
                          <p className="text-slate-400 leading-tight mt-0.5">
                            Emprego formal, juros Selic baixos para crédito, combustível barato e segurança.
                          </p>
                        </div>
                        <div>
                          <strong className="text-slate-300 block text-[10px] font-semibold text-rose-400">
                            ✗ O que tira popularidade:
                          </strong>
                          <p className="text-slate-400 leading-tight mt-0.5">
                            Inflação de consumo, taxa Selic nas alturas, desemprego e arrocho da tabela do IR.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 3. Pobres / Classe Baixa (D/E) */}
                {(() => {
                  const badge = getStatusBadge(pobresVal);
                  const Icon = badge.icon;
                  return (
                    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3 relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                            Pobres (Classe D/E)
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">50% eleitorado</span>
                        </div>
                        <div className="mt-2 flex items-baseline justify-between">
                          <div className="text-3xl font-extrabold font-mono text-blue-400">
                            {pobresVal}%
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 font-medium ${badge.color}`}>
                            <Icon size={10} /> {badge.label}
                          </span>
                        </div>

                        {/* Barra de progresso */}
                        <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800 mt-2">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-indigo-400 h-full transition-all duration-500"
                            style={{ width: `${pobresVal}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-800/80 text-[11px]">
                        <div>
                          <strong className="text-slate-300 block text-[10px] font-semibold text-emerald-400">
                            ✓ Prioridades do Estrato:
                          </strong>
                          <p className="text-slate-400 leading-tight mt-0.5">
                            Bolsa Família, valorização real do salário mínimo, SUS fortalecido e tarifa social.
                          </p>
                        </div>
                        <div>
                          <strong className="text-slate-300 block text-[10px] font-semibold text-rose-400">
                            ✗ O que tira popularidade:
                          </strong>
                          <p className="text-slate-400 leading-tight mt-0.5">
                            Carestia de alimentos (arroz, feijão, gás), desemprego e cortes em programas sociais.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              </div>

              {/* Aprovação Regional */}
              <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4">
                <h2 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                  <MapPin size={16} className="text-emerald-400" />
                  Aprovação Regional (% Favorável)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Nordeste (Forte peso de classes populares)', key: 'nordeste' as const, color: 'from-amber-500 to-emerald-400' },
                    { label: 'Sudeste (Forte peso da classe média e indústria)', key: 'sudeste' as const, color: 'from-blue-500 to-indigo-500' },
                    { label: 'Sul (Forte peso empresarial e classe média)', key: 'sul' as const, color: 'from-teal-500 to-cyan-500' },
                    { label: 'Centro-Oeste (Forte peso do Agronegócio)', key: 'centro_oeste' as const, color: 'from-emerald-500 to-green-600' },
                    { label: 'Norte (Sensível a repasses federais e meio ambiente)', key: 'norte' as const, color: 'from-emerald-600 to-teal-700' }
                  ].map((reg) => {
                    const val = state.popularidade.regioes[reg.key] ?? 50;
                    return (
                      <div key={reg.key} className="space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium truncate pr-2">{reg.label}</span>
                          <strong className="font-mono text-slate-200">{val}%</strong>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                          <div
                            className={`bg-gradient-to-r ${reg.color} h-full transition-all duration-500`}
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ABA 2: SETORES & CATEGORIAS PROFISSIONAIS */}
          {activeTab === 'setores' && (
            <div className="space-y-4">
              {/* Filtros rápidos */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 font-medium">Filtrar por postura com o Governo:</span>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    onClick={() => setFilterSector('todos')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      filterSector === 'todos' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Todos (10)
                  </button>
                  <button
                    onClick={() => setFilterSector('aliados')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      filterSector === 'aliados' ? 'bg-emerald-600 text-white' : 'text-emerald-400 hover:bg-emerald-950/40'
                    }`}
                  >
                    Aliados (≥55%)
                  </button>
                  <button
                    onClick={() => setFilterSector('neutros')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      filterSector === 'neutros' ? 'bg-amber-600 text-white' : 'text-amber-400 hover:bg-amber-950/40'
                    }`}
                  >
                    Divididos (40-54%)
                  </button>
                  <button
                    onClick={() => setFilterSector('criticos')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      filterSector === 'criticos' ? 'bg-rose-600 text-white' : 'text-rose-400 hover:bg-rose-950/40'
                    }`}
                  >
                    Críticos (&lt;40%)
                  </button>
                </div>
              </div>

              {/* Lista dos Setores */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredSectors.map((sec) => {
                  const val = state.popularidade.grupos[sec.key] ?? 50;
                  const badge = getStatusBadge(val);
                  return (
                    <div
                      key={sec.key}
                      className="bg-slate-900 rounded-xl p-4 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5 flex flex-col justify-between shadow-sm"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{sec.icon}</span>
                            <div>
                              <h3 className="text-xs font-bold text-slate-100">{sec.name}</h3>
                              <span className="text-[10px] text-slate-500">{sec.category}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-mono text-lg font-bold text-slate-100">{val}%</span>
                          </div>
                        </div>

                        {/* Barra */}
                        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800 mt-2">
                          <div
                            className={`h-full transition-all duration-500 ${
                              val >= 60 ? 'bg-emerald-500' : val >= 45 ? 'bg-teal-500' : val >= 30 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-slate-800/60 text-[10px]">
                        <div>
                          <strong className="text-emerald-400">Pauta Central: </strong>
                          <span className="text-slate-300">{sec.pautaPrioritaria}</span>
                        </div>
                        <div>
                          <strong className="text-rose-400">Sensibilidade: </strong>
                          <span className="text-slate-400">{sec.sensibilidade}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ABA 3: TRADE-OFFS & CONFLITOS DE INTERESSES */}
          {activeTab === 'tradeoffs' && (
            <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-5">
              <div>
                <div className="flex items-center gap-2">
                  <Scale className="text-amber-400" size={20} />
                  <h2 className="font-bold text-slate-100 text-base">
                    A Lógica do Presidencialismo de Coalizão
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  No Brasil, toda medida política gera ganhos em determinados setores e perdas em outros. Entenda como suas decisões equilibram ou desestabilizam o tabuleiro:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                
                {/* 1. Política Fiscal & Gastos Sociais */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-slate-200 font-bold">
                    <span>💰</span>
                    <span>Aumento de Gastos Sociais & Salário Mínimo</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <p className="text-emerald-400 flex items-center gap-1">
                      ▲ <strong>Ganham:</strong> Pobres (+14%), Operários (+10%), Professores (+8%), Sindicatos (+12%)
                    </p>
                    <p className="text-rose-400 flex items-center gap-1">
                      ▼ <strong>Perdem:</strong> Ricos (-8%), Mercado Financeiro (-10%), Empresários (-6%)
                    </p>
                    <p className="text-slate-400 text-[10px] mt-1 pt-1 border-t border-slate-800">
                      Garante base eleitoral massiva, mas exige caixa fiscal ou aumento de receita.
                    </p>
                  </div>
                </div>

                {/* 2. Austeridade & Superávit */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-slate-200 font-bold">
                    <span>📊</span>
                    <span>Austeridade Fiscal Dura & Corte de Despesas</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <p className="text-emerald-400 flex items-center gap-1">
                      ▲ <strong>Ganham:</strong> Mercado Financeiro (+18%), Ricos (+12%), Empresários (+10%)
                    </p>
                    <p className="text-rose-400 flex items-center gap-1">
                      ▼ <strong>Perdem:</strong> Servidores (-25%), Professores (-20%), Pobres (-12%), Sindicatos (-18%)
                    </p>
                    <p className="text-slate-400 text-[10px] mt-1 pt-1 border-t border-slate-800">
                      Acalma a Faria Lima e o câmbio, mas gera protestos e greves nas ruas.
                    </p>
                  </div>
                </div>

                {/* 3. Tributação e Impostos */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-slate-200 font-bold">
                    <span>🧾</span>
                    <span>Reforma Tributária & Isenção do IR até R$ 5k</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <p className="text-emerald-400 flex items-center gap-1">
                      ▲ <strong>Ganham:</strong> Classe Média (+20%), Pobres (+15%), Operários (+18%)
                    </p>
                    <p className="text-rose-400 flex items-center gap-1">
                      ▼ <strong>Perdem:</strong> Ricos (-10% com imposto sobre dividendos), Mercado (-6%)
                    </p>
                    <p className="text-slate-400 text-[10px] mt-1 pt-1 border-t border-slate-800">
                      Alivia o poder de compra de 80% do país compensado pela tributação de alta renda.
                    </p>
                  </div>
                </div>

                {/* 4. Estabilidade Institucional & STF */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-slate-200 font-bold">
                    <span>🏛️</span>
                    <span>Pacto Republicano com STF e OAB</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <p className="text-emerald-400 flex items-center gap-1">
                      ▲ <strong>Ganham:</strong> Advogados (+28%), STF (+25%), Mercado (+10%), Classe Média (+8%)
                    </p>
                    <p className="text-rose-400 flex items-center gap-1">
                      ▼ <strong>Perdem:</strong> Ala radical de oposição e grupos anti-institucionais
                    </p>
                    <p className="text-slate-400 text-[10px] mt-1 pt-1 border-t border-slate-800">
                      Reduz risco de impeachment e garante previsibilidade aos contratos.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Coluna Direita (1/3): Feed Social / Voz das Ruas */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="text-blue-400" size={18} />
              <h2 className="font-bold text-slate-100 text-base">
                Piuí & Voz das Ruas
              </h2>
            </div>
            <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Em Tempo Real
            </span>
          </div>

          <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
            {(state.feedSocial || []).map((post) => (
              <div
                key={post.id}
                className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-2.5 shadow hover:border-slate-700 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-base border border-slate-700">
                      {post.avatar}
                    </div>
                    <div>
                      <strong className="text-xs text-slate-200 block truncate max-w-[140px]">{post.autor}</strong>
                      <span className="text-[10px] text-slate-500 font-mono">{post.arroba}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">{post.horario}</span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {post.conteudo}
                </p>

                <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-2 border-t border-slate-800/60 font-mono">
                  <span className="flex items-center gap-1 hover:text-rose-400 transition-colors cursor-pointer">
                    <Heart size={12} /> {post.curtidas}
                  </span>
                  <span className="flex items-center gap-1 hover:text-emerald-400 transition-colors cursor-pointer">
                    <Repeat size={12} /> {post.retweets}
                  </span>
                  <span className="flex items-center gap-1 hover:text-blue-400 transition-colors cursor-pointer ml-auto">
                    <Share2 size={12} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};
