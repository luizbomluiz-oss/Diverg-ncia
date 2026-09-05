import React, { useState } from 'react';
import { GameState, Governor, RegionId } from '../types';
import { sound } from '../utils/audio';
import { MapaBrasilPopularidade } from './MapaBrasilPopularidade';
import { Avatar } from './Avatar';
import { GOVERNOR_PORTRAITS } from '../data/governorPortraits';
import { 
  Building, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  DollarSign,
  ChevronRight
} from 'lucide-react';

interface FederacaoTabProps {
  state: GameState;
  onAttendGovernorDemand: (uf: string) => void;
}

export const FederacaoTab: React.FC<FederacaoTabProps> = ({
  state,
  onAttendGovernorDemand
}) => {
  const [selectedRegion, setSelectedRegion] = useState<RegionId | 'todos'>('todos');

  const filteredGovs = state.governadores.filter(g => 
    selectedRegion === 'todos' ? true : g.regiao === selectedRegion
  );

  return (
    <div className="space-y-6">
      {/* Visual Interactive Heatmap of Brazil */}
      <MapaBrasilPopularidade 
        state={state} 
        onSelectGovernorDemand={(uf) => onAttendGovernorDemand(uf)} 
      />

      {/* Header */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Building className="text-teal-400" size={24} />
            <h1 className="text-xl font-bold font-cinzel text-slate-100">
              Pacto Federativo - 27 Governadores de Estado
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Articule com os chefes de Executivo estaduais, atenda demandas de infraestrutura e renegocie dívidas com a União.
          </p>
        </div>

        {/* Region Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
          {(['todos', 'sudeste', 'sul', 'nordeste', 'centro_oeste', 'norte'] as const).map((reg) => (
            <button
              key={reg}
              onClick={() => {
                sound.playClick();
                setSelectedRegion(reg);
              }}
              className={`px-2.5 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                selectedRegion === reg
                  ? 'bg-teal-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {reg === 'todos' ? 'Todos (27)' : reg.replace('_', '-')}
            </button>
          ))}
        </div>
      </div>

      {/* Governors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGovs.map((gov) => (
          <div
            key={gov.uf}
            className="bg-slate-900 rounded-xl p-4 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={GOVERNOR_PORTRAITS[gov.uf]}
                    name={gov.nome}
                    className="w-12 h-12 rounded-xl shadow-md border border-teal-500/40"
                    fallbackIcon="🏛️"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                        {gov.uf}
                      </span>
                      <h3 className="font-bold text-slate-200 text-sm line-clamp-1">{gov.nome}</h3>
                    </div>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      {gov.estado} &bull; <strong className="text-slate-300 font-mono">{gov.partido}</strong>
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Afinidade</span>
                  <strong className={`text-xs font-mono ${
                    gov.afinidadeGoverno >= 70 ? 'text-emerald-400' :
                    gov.afinidadeGoverno >= 45 ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {gov.afinidadeGoverno}%
                  </strong>
                </div>
              </div>

              {/* Demand Box */}
              <div className="mt-3 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                  Demanda Principal do Estado:
                </span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {gov.demandaAtual}
                </p>
              </div>
            </div>

            {/* Action */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Aprovação local: <strong className="text-slate-200 font-mono">{gov.aprovacaoLocal}%</strong>
              </span>

              {gov.atendida ? (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <CheckCircle2 size={13} /> Atendida
                </span>
              ) : (
                <button
                  onClick={() => {
                    sound.playStamp();
                    onAttendGovernorDemand(gov.uf);
                  }}
                  className="px-2.5 py-1 rounded bg-teal-600/20 hover:bg-teal-600 text-teal-300 hover:text-white text-xs font-semibold border border-teal-500/40 transition-all cursor-pointer"
                >
                  Liberar Repasse
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
