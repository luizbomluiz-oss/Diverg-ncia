import React, { useState } from 'react';
import { GameState, Governor, RegionId } from '../types';
import { sound } from '../utils/audio';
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
  Info
} from 'lucide-react';

interface MapaBrasilPopularidadeProps {
  state: GameState;
  onSelectGovernorDemand?: (uf: string) => void;
}

export interface StatePopularityInfo {
  uf: string;
  nome: string;
  regiao: RegionId;
  popularidade: number;
  rejeicao: number;
  governador: Governor;
  statusLabel: 'Alta' | 'Moderada' | 'Crítica';
  colorTheme: {
    bgCard: string;
    border: string;
    text: string;
    badgeBg: string;
    badgeText: string;
    progressBg: string;
  };
}

export const MapaBrasilPopularidade: React.FC<MapaBrasilPopularidadeProps> = ({
  state,
  onSelectGovernorDemand
}) => {
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<RegionId | 'todos'>('todos');
  const [selectedStateUf, setSelectedStateUf] = useState<string | null>(null);

  // Helper to calculate state-level presidential popularity
  const getStatePopularityData = (gov: Governor): StatePopularityInfo => {
    const regPop = state.popularidade.regioes[gov.regiao] ?? state.popularidade.geral;
    // Affinity modifier: Governors with high affinity boost local approval slightly (+/- 8%)
    const affinityMod = (gov.afinidadeGoverno - 50) * 0.16;
    const pop = Math.max(8, Math.min(96, Math.round(regPop + affinityMod)));
    const rej = Math.max(4, Math.min(92, Math.round((100 - pop) * 0.88)));

    let statusLabel: 'Alta' | 'Moderada' | 'Crítica' = 'Moderada';
    let colorTheme = {
      bgCard: 'bg-amber-950/20 hover:bg-amber-950/40',
      border: 'border-amber-700/60 hover:border-amber-500',
      text: 'text-amber-400',
      badgeBg: 'bg-amber-900/80 text-amber-200 border-amber-600/50',
      badgeText: 'text-amber-300',
      progressBg: 'bg-amber-500'
    };

    if (pop >= 55) {
      statusLabel = 'Alta';
      colorTheme = {
        bgCard: 'bg-emerald-950/20 hover:bg-emerald-950/40',
        border: 'border-emerald-700/60 hover:border-emerald-500',
        text: 'text-emerald-400',
        badgeBg: 'bg-emerald-900/80 text-emerald-200 border-emerald-600/50',
        badgeText: 'text-emerald-300',
        progressBg: 'bg-emerald-500'
      };
    } else if (pop < 43) {
      statusLabel = 'Crítica';
      colorTheme = {
        bgCard: 'bg-rose-950/20 hover:bg-rose-950/40',
        border: 'border-rose-700/60 hover:border-rose-500',
        text: 'text-rose-400',
        badgeBg: 'bg-rose-900/80 text-rose-200 border-rose-600/50',
        badgeText: 'text-rose-300',
        progressBg: 'bg-rose-500'
      };
    }

    return {
      uf: gov.uf,
      nome: gov.estado,
      regiao: gov.regiao,
      popularidade: pop,
      rejeicao: rej,
      governador: gov,
      statusLabel,
      colorTheme
    };
  };

  const allStateData = state.governadores.map(g => getStatePopularityData(g));

  const filteredStates = allStateData.filter(s => 
    selectedRegionFilter === 'todos' ? true : s.regiao === selectedRegionFilter
  );

  const activeSelectedState = allStateData.find(s => s.uf === selectedStateUf);

  // Region stats summary
  const getRegionAverage = (reg: RegionId) => {
    const list = allStateData.filter(s => s.regiao === reg);
    if (!list.length) return 50;
    return Math.round(list.reduce((acc, curr) => acc + curr.popularidade, 0) / list.length);
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 sm:p-6 space-y-5 shadow-xl">
      {/* Header & Subtitle */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="text-emerald-400" size={24} />
            <h2 className="text-lg sm:text-xl font-bold font-cinzel text-slate-100">
              Mapa Político & Popularidade nos 27 Estados do Brasil
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Heatmap da aprovação do Presidente da República em cada Unidade Federativa. O tom verde indica aprovação em alta (&gt;55%), amarelo estabilidade (43-54%) e vermelho rejeição forte (&lt;43%).
          </p>
        </div>

        {/* Heatmap Legend */}
        <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 text-xs">
          <span className="text-[10px] font-mono text-slate-400 font-bold uppercase mr-1">Legenda:</span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Alta (&gt;55%)
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Média (43-54%)
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            Baixa (&lt;43%)
          </span>
        </div>
      </div>

      {/* Regional Quick Bar */}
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

      {/* States Heatmap Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {filteredStates.map(st => (
          <div
            key={st.uf}
            onClick={() => {
              sound.playClick();
              setSelectedStateUf(st.uf);
            }}
            className={`p-3 rounded-xl border transition-all cursor-pointer shadow-md flex flex-col justify-between space-y-2 ${st.colorTheme.bgCard} ${st.colorTheme.border}`}
          >
            <div className="flex items-center justify-between">
              <span className={`font-mono font-black text-xs px-2 py-0.5 rounded border ${st.colorTheme.badgeBg}`}>
                {st.uf}
              </span>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${st.colorTheme.text}`}>
                {st.statusLabel}
              </span>
            </div>

            <div>
              <h4 className="font-bold text-slate-100 text-xs line-clamp-1">{st.nome}</h4>
              <p className="text-[10px] text-slate-400 truncate">Gov. {st.governador.nome}</p>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                <span className="text-slate-400">Aprovação</span>
                <strong className={`font-bold ${st.colorTheme.text}`}>{st.popularidade}%</strong>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${st.colorTheme.progressBg}`} 
                  style={{ width: `${st.popularidade}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* State Detail Drawer/Modal */}
      {activeSelectedState && (
        <div className="mt-4 p-4 sm:p-5 bg-slate-950 rounded-xl border border-indigo-500/40 space-y-3 relative animate-fadeIn">
          <button
            onClick={() => setSelectedStateUf(null)}
            className="absolute top-3 right-3 text-slate-400 hover:text-slate-200 text-xs font-mono font-bold px-2 py-1 rounded bg-slate-900 border border-slate-800 cursor-pointer"
          >
            ✕ Fechar
          </button>

          <div className="flex items-center gap-3">
            <span className={`font-mono font-black text-lg px-3 py-1 rounded border ${activeSelectedState.colorTheme.badgeBg}`}>
              {activeSelectedState.uf}
            </span>
            <div>
              <h3 className="font-bold text-slate-100 text-base font-cinzel">
                Estado de {activeSelectedState.nome} ({activeSelectedState.regiao.toUpperCase().replace('_', '-')})
              </h3>
              <p className="text-xs text-slate-400">
                Governador: <strong className="text-slate-200">{activeSelectedState.governador.nome}</strong> ({activeSelectedState.governador.partido})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Popularidade Presidencial</span>
              <strong className={`text-xl font-mono font-black ${activeSelectedState.colorTheme.text}`}>
                {activeSelectedState.popularidade}%
              </strong>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Rejeição local estimada: {activeSelectedState.rejeicao}%
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Afinidade do Governador</span>
              <strong className={`text-xl font-mono font-black ${
                activeSelectedState.governador.afinidadeGoverno >= 70 ? 'text-emerald-400' :
                activeSelectedState.governador.afinidadeGoverno >= 45 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {activeSelectedState.governador.afinidadeGoverno}%
              </strong>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Alinhamento com o Palácio do Planalto
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Demanda do Estado</span>
              <span className={`text-xs font-bold block mt-1 ${activeSelectedState.governador.atendida ? 'text-emerald-400' : 'text-amber-400'}`}>
                {activeSelectedState.governador.atendida ? '✓ Pleito Atendido' : '⏳ Demanda Pendente'}
              </span>
            </div>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
              <Info size={12} className="text-indigo-400" />
              Demanda de Infraestrutura / Dívida com a União:
            </span>
            <p className="text-xs text-slate-300 italic">
              "{activeSelectedState.governador.demandaAtual}"
            </p>
            {onSelectGovernorDemand && !activeSelectedState.governador.atendida && (
              <button
                onClick={() => {
                  sound.playClick();
                  onSelectGovernorDemand(activeSelectedState.uf);
                }}
                className="mt-2 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow transition-all cursor-pointer"
              >
                Atender Demanda deste Estado
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
