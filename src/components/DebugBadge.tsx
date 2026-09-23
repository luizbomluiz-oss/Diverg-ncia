import React from 'react';
import { GameState } from '../types';
import { inspectAutonomousInvestmentForEntity } from '../utils/simulation';
import { openDebugEntityEditor } from '../utils/entityDebugger';

interface DebugBadgeProps {
  id?: string | number | null;
  label?: string; // Default: 'ID:'
  className?: string;
  title?: string;
  onClick?: (e: React.MouseEvent) => void;
}

export const DebugBadge: React.FC<DebugBadgeProps> = ({
  id,
  label = 'ID:',
  className = '',
  title,
  onClick
}) => {
  if (id === undefined || id === null || id === '') return null;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClick) {
      onClick(e);
    } else {
      openDebugEntityEditor(id);
    }
  };

  return (
    <span
      onClick={handleClick}
      className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono font-bold tracking-tight bg-yellow-950/80 border border-yellow-500/60 text-yellow-300 select-all mx-1 shadow-sm shrink-0 cursor-pointer hover:bg-yellow-800 hover:border-yellow-400 hover:scale-105 transition-all ${className}`}
      title={title || `Debug Telemetria - Identificador Técnico: ${id} (Clique para abrir Editor de Entidade)`}
    >
      <span>[{label} {String(id)}]</span>
      <span className="text-[9px] opacity-75 hover:opacity-100">✏️</span>
    </span>
  );
};

interface DebugFiscalInspectionProps {
  state: GameState;
  entityType: 'municipio' | 'estado';
  id: string;
  uf: string;
  microId?: string;
  className?: string;
}

export const DebugFiscalInspection: React.FC<DebugFiscalInspectionProps> = ({
  state,
  entityType,
  id,
  uf,
  microId,
  className = ''
}) => {
  if (!state.debugMode) return null;

  const inspection = inspectAutonomousInvestmentForEntity(state, entityType, id, uf, microId);

  return (
    <div className={`mt-2 p-2 rounded bg-yellow-950/30 border border-yellow-500/40 text-yellow-300 font-mono text-[10px] space-y-1 ${className}`}>
      <div className="flex items-center justify-between border-b border-yellow-500/30 pb-1 font-bold">
        <span className="flex items-center gap-1">
          <span>🐞 TELEMETRIA FISCAL &amp; INVESTIMENTO AUTÔNOMO</span>
          <span className="text-yellow-400">({entityType.toUpperCase()})</span>
        </span>
        <span className="text-[9px] bg-yellow-900/60 px-1 py-0.5 rounded border border-yellow-500/30">
          ID: {id}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 pt-0.5">
        {/* Caixa Próprio */}
        <div className="bg-yellow-950/60 p-1.5 rounded border border-yellow-500/30">
          <span className="text-yellow-400/80 block text-[9px]">Caixa Próprio:</span>
          <span className="font-bold text-yellow-200">
            [Caixa Próprio: R$ {inspection.caixaProprioBi.toFixed(2)} Bi]
          </span>
        </div>

        {/* PIB Local */}
        <div className="bg-yellow-950/60 p-1.5 rounded border border-yellow-500/30">
          <span className="text-yellow-400/80 block text-[9px]">PIB Local:</span>
          <span className="font-bold text-yellow-200">
            [PIB Local: R$ {inspection.pibLocalBi.toFixed(2)} Bi]
          </span>
        </div>

        {/* Margem p/ Auto-investimento */}
        <div className="bg-yellow-950/60 p-1.5 rounded border border-yellow-500/30">
          <span className="text-yellow-400/80 block text-[9px]">Margem p/ Auto-investimento:</span>
          <span className={`font-bold ${inspection.temMargemAutoInvestimento ? 'text-emerald-400' : 'text-amber-400'}`}>
            [Margem p/ Auto-investimento: {inspection.temMargemAutoInvestimento ? 'SIM' : 'NÃO'}]
          </span>
        </div>

        {/* Obra de Maior ROI Calculada */}
        <div className="bg-yellow-950/60 p-1.5 rounded border border-yellow-500/30">
          <span className="text-yellow-400/80 block text-[9px]">Obra de Maior ROI:</span>
          <span className="font-bold text-yellow-200 truncate block" title={inspection.melhorObraRoiNome || 'Nenhuma'}>
            [Obra de Maior ROI Calculada: {inspection.melhorObraRoiId || 'N/A'}]
          </span>
        </div>
      </div>
    </div>
  );
};
