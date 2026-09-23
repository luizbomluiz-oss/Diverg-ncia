import React, { useState } from 'react';
import { BRAZIL_MAP_PATHS, BrazilStateSvgData } from '../data/brazilMapData';
import { BRAZIL_STATES_LOCATIONS } from '../data/brazilLocationsData';
import { BRAZIL_MICROREGIONS_BY_UF } from '../data/brazilLocationsData';

interface MapaBrasilInterativoProps {
  selectedUf: string | null;
  onSelectUf: (uf: string) => void;
  mode: 'PRESIDENTE' | 'GOVERNADOR' | 'PREFEITO';
  hoveredUf?: string | null;
  onHoverUf?: (uf: string | null) => void;
}

export const MapaBrasilInterativo: React.FC<MapaBrasilInterativoProps> = ({
  selectedUf,
  onSelectUf,
  mode,
  hoveredUf: externalHoveredUf,
  onHoverUf: externalOnHoverUf
}) => {
  const [internalHoveredUf, setInternalHoveredUf] = useState<string | null>(null);

  const hoveredUf = externalHoveredUf !== undefined ? externalHoveredUf : internalHoveredUf;
  const setHoveredUf = (uf: string | null) => {
    if (externalOnHoverUf) externalOnHoverUf(uf);
    setInternalHoveredUf(uf);
  };

  const hoveredStateInfo = hoveredUf 
    ? BRAZIL_STATES_LOCATIONS.find(s => s.uf === hoveredUf)
    : selectedUf 
      ? BRAZIL_STATES_LOCATIONS.find(s => s.uf === selectedUf)
      : null;

  const microCount = hoveredStateInfo 
    ? (BRAZIL_MICROREGIONS_BY_UF[hoveredStateInfo.uf]?.length || 0)
    : 0;

  const totalMayors = hoveredStateInfo
    ? (BRAZIL_MICROREGIONS_BY_UF[hoveredStateInfo.uf]?.reduce((acc, m) => acc + m.municipios.length, 0) || 0)
    : 0;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-2 select-none">
      {/* Dynamic Badge / Header Overlay */}
      <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between pointer-events-none">
        <div className="bg-[#0b101b]/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/60 shadow-lg text-[11px] text-slate-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-slate-200">
            {mode === 'PREFEITO'
              ? 'Clique em qualquer Estado para abrir as Macrorregiões'
              : mode === 'GOVERNADOR'
                ? 'Clique no Estado para inspecionar o Governador'
                : 'Mapa Político da Federação Brasileira'}
          </span>
        </div>

        {hoveredStateInfo && (
          <div className="bg-[#0f172a]/90 backdrop-blur-md px-3 py-1 rounded-lg border border-amber-500/40 shadow-xl text-[11px] text-amber-200 font-mono flex items-center gap-2">
            <span className="font-bold text-white bg-amber-600/60 px-1.5 py-0.5 rounded text-[10px]">
              {hoveredStateInfo.uf}
            </span>
            <span className="font-semibold text-slate-100">{hoveredStateInfo.nome}</span>
            {mode === 'PREFEITO' ? (
              <span className="text-emerald-400 text-[10px]">
                ({microCount} regiões • {totalMayors} prefeituras)
              </span>
            ) : (
              <span className="text-amber-300 text-[10px]">
                Gov. {hoveredStateInfo.governadorNome} ({hoveredStateInfo.governadorPartido})
              </span>
            )}
          </div>
        )}
      </div>

      {/* Brazil SVG Map */}
      <div className="w-full max-w-[540px] max-h-[480px] aspect-square flex items-center justify-center">
        <svg
          viewBox="0 0 620 620"
          className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.7)]"
        >
          <defs>
            <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#f59e0b" floodOpacity="0.8" />
            </filter>
            <filter id="emeraldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#10b981" floodOpacity="0.8" />
            </filter>
            <linearGradient id="selectedStateGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="prefeitoSelectedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>

          {/* Render State Polygons */}
          <g>
            {BRAZIL_MAP_PATHS.map((statePath: BrazilStateSvgData) => {
              const isSelected = selectedUf === statePath.uf;
              const isHovered = hoveredUf === statePath.uf;

              let fillColor = '#1e293b';
              let strokeColor = '#334155';
              let strokeWidth = '1';
              let filter = '';

              if (isSelected) {
                if (mode === 'PREFEITO') {
                  fillColor = 'url(#prefeitoSelectedGrad)';
                  strokeColor = '#34d399';
                  strokeWidth = '2.5';
                  filter = 'url(#emeraldGlow)';
                } else {
                  fillColor = 'url(#selectedStateGrad)';
                  strokeColor = '#fbbf24';
                  strokeWidth = '2.5';
                  filter = 'url(#goldGlow)';
                }
              } else if (isHovered) {
                fillColor = mode === 'PREFEITO' ? '#065f46' : '#854d0e';
                strokeColor = mode === 'PREFEITO' ? '#10b981' : '#f59e0b';
                strokeWidth = '2';
              }

              return (
                <path
                  key={statePath.uf}
                  id={`svg-state-${statePath.uf}`}
                  d={statePath.d}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  filter={filter}
                  className="transition-all duration-200 cursor-pointer hover:brightness-125 active:brightness-150"
                  onClick={() => onSelectUf(statePath.uf)}
                  onMouseEnter={() => setHoveredUf(statePath.uf)}
                  onMouseLeave={() => setHoveredUf(null)}
                />
              );
            })}
          </g>

          {/* State Abbreviation Labels */}
          <g className="pointer-events-none">
            {BRAZIL_MAP_PATHS.map((statePath: BrazilStateSvgData) => {
              const isSelected = selectedUf === statePath.uf;
              const isHovered = hoveredUf === statePath.uf;

              return (
                <text
                  key={`label-${statePath.uf}`}
                  x={statePath.labelX}
                  y={statePath.labelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isSelected || isHovered ? '11px' : '9px'}
                  fontWeight={isSelected || isHovered ? '900' : '600'}
                  fill={isSelected ? '#ffffff' : isHovered ? '#fef08a' : '#cbd5e1'}
                  className="font-mono tracking-tighter drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] select-none transition-all duration-150"
                >
                  {statePath.uf}
                </text>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Mini Legend */}
      <div className="flex items-center gap-4 text-[10px] text-slate-400 mt-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#1e293b] border border-[#334155]"></span>
          <span>Estados da Federação</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 border border-amber-300"></span>
          <span>Estado Selecionado</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 border border-emerald-400"></span>
          <span>Região com Municípios Ativos</span>
        </div>
      </div>
    </div>
  );
};
