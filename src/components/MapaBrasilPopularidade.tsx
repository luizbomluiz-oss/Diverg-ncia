import React, { useState, useMemo } from 'react';
import { GameState, Governor, RegionId } from '../types';
import { sound } from '../utils/audio';
import { BRAZIL_MAP_PATHS, BrazilStateSvgData } from '../data/brazilMapData';
import { Avatar } from './Avatar';
import { GOVERNOR_PORTRAITS } from '../data/governorPortraits';
import { 
  Globe2, 
  MapPin, 
  Building, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Info,
  Layers,
  ChevronRight,
  Handshake,
  Vote,
  Compass,
  SlidersHorizontal,
  Search,
  Maximize2
} from 'lucide-react';

interface MapaBrasilPopularidadeProps {
  state: GameState;
  onSelectGovernorDemand?: (uf: string) => void;
}

export type MetricViewMode = 'aprovacao' | 'rejeicao' | 'afinidade_gov' | 'aprovacao_gov';

export interface StatePopularityInfo {
  uf: string;
  nome: string;
  regiao: RegionId;
  capital: string;
  deputadosCount: number;
  popularidade: number;
  rejeicao: number;
  saldoAprovacao: number;
  governador: Governor;
  statusLabel: 'Alta' | 'Moderada' | 'Crítica';
  svgData: BrazilStateSvgData;
  fillColor: string;
  strokeColor: string;
  badgeBg: string;
  badgeText: string;
}

export const MapaBrasilPopularidade: React.FC<MapaBrasilPopularidadeProps> = ({
  state,
  onSelectGovernorDemand
}) => {
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<RegionId | 'todos'>('todos');
  const [selectedStateUf, setSelectedStateUf] = useState<string>('SP');
  const [hoveredStateUf, setHoveredStateUf] = useState<string | null>(null);
  const [metricMode, setMetricMode] = useState<MetricViewMode>('aprovacao');
  const [viewLayout, setViewLayout] = useState<'mapa' | 'grade'>('mapa');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Helper para calcular métricas e cores estaduais dinâmicas
  const stateDataList: StatePopularityInfo[] = useMemo(() => {
    return BRAZIL_MAP_PATHS.map(svgState => {
      const gov = state.governadores.find(g => g.uf === svgState.uf) || {
        uf: svgState.uf,
        estado: svgState.nome,
        regiao: svgState.regiao,
        nome: `Governador de ${svgState.nome}`,
        partido: 'Centro',
        aprovacaoLocal: 55,
        afinidadeGoverno: 50,
        demandaAtual: 'Infraestrutura e apoio orçamentário.',
        atendida: false
      };

      const regPop = state.popularidade.regioes[svgState.regiao] ?? state.popularidade.geral;
      // Modificador de afinidade do governador (+/- 8% na aprovação local)
      const affinityMod = (gov.afinidadeGoverno - 50) * 0.16;
      const pop = Math.max(8, Math.min(96, Math.round(regPop + affinityMod)));
      const rej = Math.max(4, Math.min(92, Math.round((100 - pop) * 0.88)));
      const saldo = pop - rej;

      let statusLabel: 'Alta' | 'Moderada' | 'Crítica' = 'Moderada';
      if (pop >= 55) statusLabel = 'Alta';
      else if (pop < 43) statusLabel = 'Crítica';

      // Cálculo da cor baseado no modo da métrica
      let fillColor = '#d97706'; // Amber default
      let strokeColor = '#f59e0b';
      let badgeBg = 'bg-amber-950/80 border-amber-600/50';
      let badgeText = 'text-amber-300';

      if (metricMode === 'aprovacao') {
        if (pop >= 65) {
          fillColor = '#059669'; // Emerald-600
          strokeColor = '#34d399';
          badgeBg = 'bg-emerald-950/90 border-emerald-500/60';
          badgeText = 'text-emerald-300';
        } else if (pop >= 55) {
          fillColor = '#0d9488'; // Teal-600
          strokeColor = '#2dd4bf';
          badgeBg = 'bg-teal-950/90 border-teal-500/60';
          badgeText = 'text-teal-300';
        } else if (pop >= 45) {
          fillColor = '#d97706'; // Amber-600
          strokeColor = '#fbbf24';
          badgeBg = 'bg-amber-950/90 border-amber-500/60';
          badgeText = 'text-amber-300';
        } else if (pop >= 35) {
          fillColor = '#ea580c'; // Orange-600
          strokeColor = '#fb923c';
          badgeBg = 'bg-orange-950/90 border-orange-500/60';
          badgeText = 'text-orange-300';
        } else {
          fillColor = '#e11d48'; // Rose-600
          strokeColor = '#f43f5e';
          badgeBg = 'bg-rose-950/90 border-rose-500/60';
          badgeText = 'text-rose-300';
        }
      } else if (metricMode === 'rejeicao') {
        if (rej >= 60) {
          fillColor = '#be123c'; // Rose-700
          strokeColor = '#fb7185';
          badgeBg = 'bg-rose-950/90 border-rose-500/60';
          badgeText = 'text-rose-300';
        } else if (rej >= 45) {
          fillColor = '#c2410c'; // Orange-700
          strokeColor = '#fdba74';
          badgeBg = 'bg-orange-950/90 border-orange-500/60';
          badgeText = 'text-orange-300';
        } else if (rej >= 35) {
          fillColor = '#b45309'; // Amber-700
          strokeColor = '#fde68a';
          badgeBg = 'bg-amber-950/90 border-amber-500/60';
          badgeText = 'text-amber-300';
        } else {
          fillColor = '#047857'; // Emerald-700
          strokeColor = '#6ee7b7';
          badgeBg = 'bg-emerald-950/90 border-emerald-500/60';
          badgeText = 'text-emerald-300';
        }
      } else if (metricMode === 'afinidade_gov') {
        if (gov.afinidadeGoverno >= 70) {
          fillColor = '#0284c7'; // Sky-600
          strokeColor = '#38bdf8';
          badgeBg = 'bg-sky-950/90 border-sky-500/60';
          badgeText = 'text-sky-300';
        } else if (gov.afinidadeGoverno >= 50) {
          fillColor = '#0d9488'; // Teal-600
          strokeColor = '#2dd4bf';
          badgeBg = 'bg-teal-950/90 border-teal-500/60';
          badgeText = 'text-teal-300';
        } else if (gov.afinidadeGoverno >= 35) {
          fillColor = '#ca8a04'; // Yellow-600
          strokeColor = '#facc15';
          badgeBg = 'bg-yellow-950/90 border-yellow-500/60';
          badgeText = 'text-yellow-300';
        } else {
          fillColor = '#9333ea'; // Purple-600
          strokeColor = '#c084fc';
          badgeBg = 'bg-purple-950/90 border-purple-500/60';
          badgeText = 'text-purple-300';
        }
      } else {
        // Aprovacao gov
        if (gov.aprovacaoLocal >= 65) {
          fillColor = '#16a34a';
          strokeColor = '#4ade80';
          badgeBg = 'bg-emerald-950/90 border-emerald-500/60';
          badgeText = 'text-emerald-300';
        } else if (gov.aprovacaoLocal >= 45) {
          fillColor = '#d97706';
          strokeColor = '#fbbf24';
          badgeBg = 'bg-amber-950/90 border-amber-500/60';
          badgeText = 'text-amber-300';
        } else {
          fillColor = '#dc2626';
          strokeColor = '#f87171';
          badgeBg = 'bg-rose-950/90 border-rose-500/60';
          badgeText = 'text-rose-300';
        }
      }

      return {
        uf: svgState.uf,
        nome: svgState.nome,
        regiao: svgState.regiao,
        capital: svgState.capital,
        deputadosCount: svgState.deputadosCount,
        popularidade: pop,
        rejeicao: rej,
        saldoAprovacao: saldo,
        governador: gov,
        statusLabel,
        svgData: svgState,
        fillColor,
        strokeColor,
        badgeBg,
        badgeText
      };
    });
  }, [state.popularidade, state.governadores, metricMode]);

  // Estado ativo selecionado
  const activeSelectedState = useMemo(() => {
    return stateDataList.find(s => s.uf === selectedStateUf) || stateDataList[0];
  }, [stateDataList, selectedStateUf]);

  const activeHoveredState = useMemo(() => {
    if (!hoveredStateUf) return null;
    return stateDataList.find(s => s.uf === hoveredStateUf) || null;
  }, [stateDataList, hoveredStateUf]);

  // Filtros aplicados
  const filteredStates = useMemo(() => {
    return stateDataList.filter(s => {
      const matchesRegion = selectedRegionFilter === 'todos' || s.regiao === selectedRegionFilter;
      const matchesSearch = !searchTerm || 
        s.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.uf.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.governador.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.governador.partido.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesRegion && matchesSearch;
    });
  }, [stateDataList, selectedRegionFilter, searchTerm]);

  // Estatísticas e Destaques Nacionais
  const statsOverview = useMemo(() => {
    const sorted = [...stateDataList].sort((a, b) => b.popularidade - a.popularidade);
    const topState = sorted[0];
    const bottomState = sorted[sorted.length - 1];
    const altaCount = stateDataList.filter(s => s.popularidade >= 55).length;
    const mediaCount = stateDataList.filter(s => s.popularidade >= 43 && s.popularidade < 55).length;
    const baixaCount = stateDataList.filter(s => s.popularidade < 43).length;

    return {
      topState,
      bottomState,
      altaCount,
      mediaCount,
      baixaCount
    };
  }, [stateDataList]);

  // Médias Regionais
  const getRegionAverage = (reg: RegionId) => {
    const list = stateDataList.filter(s => s.regiao === reg);
    if (!list.length) return 50;
    return Math.round(list.reduce((acc, curr) => acc + curr.popularidade, 0) / list.length);
  };

  const getMetricValueDisplay = (st: StatePopularityInfo) => {
    if (metricMode === 'aprovacao') return `${st.popularidade}%`;
    if (metricMode === 'rejeicao') return `${st.rejeicao}%`;
    if (metricMode === 'afinidade_gov') return `${st.governador.afinidadeGoverno}%`;
    return `${st.governador.aprovacaoLocal}%`;
  };

  const getMetricLabel = () => {
    if (metricMode === 'aprovacao') return 'Aprovação Presidencial';
    if (metricMode === 'rejeicao') return 'Rejeição Presidencial';
    if (metricMode === 'afinidade_gov') return 'Afinidade do Governador';
    return 'Aprovação do Governador';
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 sm:p-6 space-y-6 shadow-2xl">
      {/* Header & Subtitle */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-inner">
              <Globe2 size={22} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-cinzel text-slate-100 flex items-center gap-2">
                Mapa Interativo do Brasil & Popularidade nos 27 Estados
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Clique nos estados no mapa vetorial para inspecionar aprovação popular, bancadas federais e articulação com governadores.
              </p>
            </div>
          </div>
        </div>

        {/* View Toggle & Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar estado, UF ou gov..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-44 sm:w-56"
            />
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                sound.playClick();
                setViewLayout('mapa');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewLayout === 'mapa'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass size={14} />
              Mapa SVG
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setViewLayout('grade');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewLayout === 'grade'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers size={14} />
              Grade de UFs
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Metric Selector & Regional Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs">
        {/* Metric Mode Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase mr-1 flex items-center gap-1">
            <SlidersHorizontal size={13} /> Métrica:
          </span>
          <button
            onClick={() => {
              sound.playClick();
              setMetricMode('aprovacao');
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              metricMode === 'aprovacao'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <TrendingUp size={13} className="text-emerald-300" />
            Aprovação Presidencial
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setMetricMode('rejeicao');
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              metricMode === 'rejeicao'
                ? 'bg-rose-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <TrendingDown size={13} className="text-rose-300" />
            Rejeição Local
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setMetricMode('afinidade_gov');
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              metricMode === 'afinidade_gov'
                ? 'bg-sky-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Handshake size={13} className="text-sky-300" />
            Alinhamento Gov.
          </button>
        </div>

        {/* Region Filter */}
        <div className="flex flex-wrap items-center gap-1">
          {(['todos', 'sudeste', 'sul', 'nordeste', 'centro_oeste', 'norte'] as const).map(reg => (
            <button
              key={reg}
              onClick={() => {
                sound.playClick();
                setSelectedRegionFilter(reg);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                selectedRegionFilter === reg
                  ? 'bg-slate-700 text-white border border-slate-500'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {reg === 'todos' ? 'Todas Regiões' : reg.replace('_', '-')}
            </button>
          ))}
        </div>
      </div>

      {/* Regional Quick Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
        {(['sudeste', 'sul', 'nordeste', 'centro_oeste', 'norte'] as const).map(reg => {
          const avgPop = getRegionAverage(reg);
          const isSelected = selectedRegionFilter === reg;
          return (
            <button
              key={reg}
              onClick={() => {
                sound.playClick();
                setSelectedRegionFilter(isSelected ? 'todos' : reg);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected 
                  ? 'bg-emerald-950/60 border-emerald-500 shadow-lg' 
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                  {reg.replace('_', '-')}
                </span>
                <span className={`text-xs font-mono font-bold ${
                  avgPop >= 55 ? 'text-emerald-400' : avgPop >= 43 ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {avgPop}%
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1.5">
                <div 
                  className={`h-full ${avgPop >= 55 ? 'bg-emerald-500' : avgPop >= 43 ? 'bg-amber-500' : 'bg-rose-500'}`}
                  style={{ width: `${avgPop}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* MAIN VIEW: INTERACTIVE SVG MAP + STATE DOSSIER */}
      {viewLayout === 'mapa' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* SVG Map Canvas (7 cols on large screens) */}
          <div className="lg:col-span-7 bg-slate-950/90 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[480px]">
            {/* Background Map Grid Effect */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

            {/* Compass Rose / North Indicator */}
            <div className="absolute top-3 left-3 bg-slate-900/90 px-2.5 py-1.5 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center gap-1.5 pointer-events-none z-10">
              <Compass size={14} className="text-emerald-400 animate-spin-slow" />
              <span>Norte Magnético</span>
            </div>

            {/* Heatmap Legend Overlay */}
            <div className="absolute bottom-3 left-3 bg-slate-900/95 p-2 rounded-xl border border-slate-800 text-[10px] space-y-1 pointer-events-none z-10 shadow-lg">
              <span className="font-bold text-slate-400 uppercase block font-mono">
                Legenda ({getMetricLabel()}):
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-slate-300">Alta (&gt;55%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="text-slate-300">Moderada (45-54%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="text-slate-300">Baixa (&lt;45%)</span>
              </div>
            </div>

            {/* SVG Interactive Brazil Map */}
            <div className="w-full max-w-[560px] aspect-square flex items-center justify-center relative">
              <svg
                viewBox="0 0 620 620"
                className="w-full h-full filter drop-shadow-[0_10px_25px_rgba(0,0,0,0.7)] select-none"
              >
                <defs>
                  {/* Glow filter for selected state */}
                  <filter id="state-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter id="state-shadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.4" />
                  </filter>
                </defs>

                {/* State SVG Paths */}
                {stateDataList.map((st) => {
                  const isSelected = selectedStateUf === st.uf;
                  const isHovered = hoveredStateUf === st.uf;
                  const isDimmed = selectedRegionFilter !== 'todos' && st.regiao !== selectedRegionFilter;

                  return (
                    <g
                      key={st.uf}
                      id={`map-state-${st.uf}`}
                      className="cursor-pointer transition-all duration-150"
                      onClick={() => {
                        sound.playClick();
                        setSelectedStateUf(st.uf);
                      }}
                      onMouseEnter={() => {
                        setHoveredStateUf(st.uf);
                      }}
                      onMouseLeave={() => {
                        setHoveredStateUf(null);
                      }}
                    >
                      <path
                        d={st.svgData.d}
                        fill={st.fillColor}
                        stroke={isSelected ? '#ffffff' : isHovered ? '#38bdf8' : '#090d16'}
                        strokeWidth={isSelected ? 2.8 : isHovered ? 2.0 : 0.9}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        opacity={isDimmed ? 0.22 : 1}
                        filter={isSelected ? 'url(#state-glow)' : 'url(#state-shadow)'}
                        className={`transition-all duration-150 ${
                          isSelected 
                            ? 'brightness-125 saturate-125' 
                            : isHovered 
                              ? 'brightness-110 saturate-110' 
                              : 'hover:brightness-105'
                        }`}
                      />

                      {/* State UF Label */}
                      <text
                        x={st.svgData.labelX}
                        y={st.svgData.labelY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={['DF', 'SE', 'AL', 'PB', 'RN', 'ES', 'RJ'].includes(st.uf) ? 8.5 : 10.5}
                        fontWeight="900"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                        fill={isSelected ? '#ffffff' : '#090d16'}
                        stroke={isSelected ? '#090d16' : 'rgba(255,255,255,0.85)'}
                        strokeWidth={isSelected ? 1.8 : 0.6}
                        paintOrder="stroke"
                        pointerEvents="none"
                        opacity={isDimmed ? 0.25 : 1}
                      >
                        {st.uf}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Floating Tooltip when hovering over a state */}
              {activeHoveredState && (
                <div 
                  className="absolute top-3 right-3 bg-slate-900/95 border border-cyan-500/60 rounded-xl p-2.5 shadow-2xl text-xs space-y-1 pointer-events-none z-20 animate-fadeIn min-w-[170px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="font-mono text-cyan-300 font-bold px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800">
                        {activeHoveredState.uf}
                      </span>
                      {activeHoveredState.nome}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono pt-1 border-t border-slate-800">
                    <span className="text-slate-400">Aprovação:</span>
                    <strong className="text-emerald-400 font-bold">{activeHoveredState.popularidade}%</strong>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Rejeição:</span>
                    <strong className="text-rose-400 font-bold">{activeHoveredState.rejeicao}%</strong>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate pt-0.5">
                    Gov. {activeHoveredState.governador.nome} ({activeHoveredState.governador.partido})
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* State Dossier / Inspector Panel (5 cols on large screens) */}
          <div className="lg:col-span-5 bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-5 shadow-xl">
            {/* Dossier Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl font-mono font-black text-xl flex items-center justify-center border shadow-lg ${activeSelectedState.badgeBg} ${activeSelectedState.badgeText}`}>
                  {activeSelectedState.uf}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-100 font-cinzel">
                      {activeSelectedState.nome}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-900 text-slate-400 border border-slate-800">
                      {activeSelectedState.regiao.replace('_', '-')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Capital: <strong className="text-slate-200">{activeSelectedState.capital}</strong> &bull; Bancada: <strong className="text-cyan-300 font-mono">{activeSelectedState.deputadosCount} Deputados</strong>
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                activeSelectedState.popularidade >= 55 
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-700' 
                  : activeSelectedState.popularidade >= 43 
                    ? 'bg-amber-950 text-amber-300 border-amber-700' 
                    : 'bg-rose-950 text-rose-300 border-rose-700'
              }`}>
                {activeSelectedState.statusLabel}
              </span>
            </div>

            {/* Popularity & Rejection Meters */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Aprovação Presidencial</span>
                <div className="flex items-baseline justify-between">
                  <strong className="text-2xl font-mono font-black text-emerald-400">
                    {activeSelectedState.popularidade}%
                  </strong>
                  <TrendingUp size={16} className="text-emerald-400" />
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 mt-1">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500" 
                    style={{ width: `${activeSelectedState.popularidade}%` }} 
                  />
                </div>
              </div>

              <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Rejeição Local Estimada</span>
                <div className="flex items-baseline justify-between">
                  <strong className="text-2xl font-mono font-black text-rose-400">
                    {activeSelectedState.rejeicao}%
                  </strong>
                  <TrendingDown size={16} className="text-rose-400" />
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 mt-1">
                  <div 
                    className="h-full bg-rose-500 transition-all duration-500" 
                    style={{ width: `${activeSelectedState.rejeicao}%` }} 
                  />
                </div>
              </div>
            </div>

            {/* Governor Dossier Card */}
            <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={GOVERNOR_PORTRAITS[activeSelectedState.uf]}
                    name={activeSelectedState.governador.nome}
                    className="w-12 h-12 rounded-xl shadow-md border border-teal-500/40"
                    fallbackIcon="🏛️"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 line-clamp-1">
                      Gov. {activeSelectedState.governador.nome}
                    </h4>
                    <span className="text-[11px] text-slate-400">
                      Partido: <strong className="text-cyan-300 font-mono">{activeSelectedState.governador.partido}</strong>
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Afinidade com o Planalto</span>
                  <strong className={`text-sm font-mono font-bold ${
                    activeSelectedState.governador.afinidadeGoverno >= 70 ? 'text-emerald-400' :
                    activeSelectedState.governador.afinidadeGoverno >= 45 ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {activeSelectedState.governador.afinidadeGoverno}%
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-800/80">
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">Aprovação Estadual do Gov.</span>
                  <strong className="text-slate-200 font-mono text-xs">{activeSelectedState.governador.aprovacaoLocal}%</strong>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">Status do Pleito</span>
                  <strong className={`text-xs ${activeSelectedState.governador.atendida ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {activeSelectedState.governador.atendida ? '✓ Atendido' : '⏳ Pendente'}
                  </strong>
                </div>
              </div>
            </div>

            {/* State Demand & Federal Action */}
            <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 space-y-2.5">
              <span className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <Info size={14} className="text-cyan-400" />
                Demanda Prioritária do Estado / Infraestrutura:
              </span>
              <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                "{activeSelectedState.governador.demandaAtual}"
              </p>

              {onSelectGovernorDemand && !activeSelectedState.governador.atendida && (
                <button
                  onClick={() => {
                    sound.playClick();
                    onSelectGovernorDemand(activeSelectedState.uf);
                  }}
                  className="w-full mt-2 py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Handshake size={14} />
                  Atender Demanda deste Estado (Liberar Verba/Pacto)
                </button>
              )}
            </div>

            {/* Political Quick Summary */}
            <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
              <strong className="text-slate-300 block">Destaque Político:</strong>
              <p>
                {activeSelectedState.popularidade >= 60 
                  ? `Base eleitoral sólida para a reeleição. A bancada de ${activeSelectedState.deputadosCount} deputados federais de ${activeSelectedState.uf} tende a votar alinhada às pautas do Palácio do Planalto.`
                  : activeSelectedState.popularidade >= 45
                    ? `Estado com eleitorado disputado e voto volátil. Atender a demandas de infraestrutura locais pode destravar votos cruciais no Congresso.`
                    : `Região de forte oposição e cobrança social. Manter diálogo com o governador e entidades de classe é vital para reduzir a rejeição.`}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* GRADE DE UFS ALTERNATIVA */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {filteredStates.map(st => (
            <div
              key={st.uf}
              onClick={() => {
                sound.playClick();
                setSelectedStateUf(st.uf);
                setViewLayout('mapa');
              }}
              className={`p-3 rounded-xl border transition-all cursor-pointer shadow-md flex flex-col justify-between space-y-2 ${st.badgeBg} hover:scale-[1.02]`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono font-black text-xs px-2 py-0.5 rounded border bg-slate-950 ${st.badgeText}`}>
                  {st.uf}
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${st.badgeText}`}>
                  {st.statusLabel}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 text-xs line-clamp-1">{st.nome}</h4>
                <p className="text-[10px] text-slate-400 truncate">Gov. {st.governador.nome}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                  <span className="text-slate-400">{metricMode === 'rejeicao' ? 'Rejeição' : 'Aprovação'}</span>
                  <strong className={`font-bold ${st.badgeText}`}>{getMetricValueDisplay(st)}</strong>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full transition-all duration-500 bg-emerald-500" 
                    style={{ 
                      width: `${metricMode === 'rejeicao' ? st.rejeicao : st.popularidade}%`,
                      backgroundColor: st.fillColor
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
