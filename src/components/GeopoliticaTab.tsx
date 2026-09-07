import React, { useState } from 'react';
import { GameState, Country } from '../types';
import { sound } from '../utils/audio';
import { 
  signTradeAgreement, 
  applyTariffRetaliation, 
  mediateGeopoliticalCrisis 
} from '../utils/geopoliticalLogic';
import { 
  Globe, 
  TrendingUp, 
  Coins, 
  ShieldAlert, 
  Activity, 
  Compass, 
  HelpCircle, 
  Briefcase, 
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle
} from 'lucide-react';

interface GeopoliticaTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

export const GeopoliticaTab: React.FC<GeopoliticaTabProps> = ({ state, onUpdateState }) => {
  const [activeFeedback, setActiveFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success');

  const countriesList = state.countries ? (Object.values(state.countries) as Country[]) : [];

  const handleAction = (actionFn: () => { success: boolean; state: GameState; message: string }) => {
    sound.playClick();
    const result = actionFn();
    if (result.success) {
      onUpdateState(result.state);
      setFeedbackType('success');
      setActiveFeedback(result.message);
      sound.playCoin();
    } else {
      setFeedbackType('error');
      setActiveFeedback(result.message);
      sound.playCrisis();
    }
    setTimeout(() => {
      setActiveFeedback(null);
    }, 8000);
  };

  // Convert ideology label to readable portuguese
  const getIdeologyLabel = (ideology: string) => {
    switch (ideology) {
      case 'esquerda': return 'Esquerda';
      case 'direita': return 'Direita';
      case 'liberal': return 'Liberal / Centro-Direita';
      case 'social_democrata': return 'Social Democracia';
      case 'conservador': return 'Conservadorismo';
      default: return ideology;
    }
  };

  // Color code for diplomatic relations
  const getRelationColor = (val: number) => {
    if (val >= 60) return 'text-emerald-400';
    if (val >= 30) return 'text-sky-400';
    if (val >= 0) return 'text-amber-400';
    return 'text-rose-400 font-bold';
  };

  const getRelationProgressColor = (val: number) => {
    if (val >= 60) return 'bg-emerald-500';
    if (val >= 30) return 'bg-sky-500';
    if (val >= 0) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  // Global action trigger
  const handleMediate = () => {
    handleAction(() => mediateGeopoliticalCrisis(state));
  };

  return (
    <div id="geopolitica-tab-root" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <Globe className="h-5 w-5 text-sky-400" />
            Módulo Geopolítico & Relações Internacionais
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gerencie o alinhamento ideológico e comercial do Brasil com as potências globais para impulsionar o PIB e evitar embargos.
          </p>
        </div>
        <div className="mt-3 md:mt-0 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px]">AÇÕES DISPONÍVEIS</span>
            <strong className="text-sky-400 font-mono text-sm">{state.acoesRestantes} / {state.acoesMaximasTurno}</strong>
          </div>
          <div className="border-l border-slate-800 pl-4">
            <span className="text-slate-400 block text-[10px]">SALDO LIVRE (TESOURO)</span>
            <strong className="text-emerald-400 font-mono text-sm">R$ {state.economia.orcamentoLivre.toFixed(2)} Bi</strong>
          </div>
        </div>
      </div>

      {/* Action Feedback Alerts */}
      {activeFeedback && (
        <div className={`p-4 rounded-lg border transition-all duration-300 text-xs ${
          feedbackType === 'success' 
            ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200' 
            : 'bg-rose-950/40 border-rose-800/80 text-rose-200'
        }`}>
          <div className="flex items-start gap-2.5">
            <span className="text-lg">{feedbackType === 'success' ? '🛡️' : '⚠️'}</span>
            <div>
              <strong className="font-semibold block mb-0.5">{feedbackType === 'success' ? 'Despacho Diplomático Bem-Sucedido' : 'Falha na Negociação'}</strong>
              <p>{activeFeedback}</p>
            </div>
          </div>
        </div>
      )}

      {/* Global Mission Card */}
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <span className="text-[10px] uppercase tracking-wider text-sky-400 font-semibold bg-sky-950/40 px-2 py-0.5 rounded border border-sky-800/30 inline-block">Missão Global de Paz</span>
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Compass className="h-4 w-4 text-amber-400" />
            Mediação de Crise / Voo Diplomático
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Envie a comitiva do Itamaraty para mediar conflitos multilaterais. Fortalece o prestígio internacional do Brasil, elevando a aprovação do governo com todas as nações parceiras e melhorando o apoio popular.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300 mt-2">
            <span className="flex items-center gap-1">⚡ <strong>Custo:</strong> 1 Ação</span>
            <span className="flex items-center gap-1">💸 <strong>Orçamento:</strong> R$ 1.0 Bi</span>
            <span className="text-emerald-400">🎁 +8 Relação com todos, +3% Aprovação</span>
          </div>
        </div>
        <button
          onClick={handleMediate}
          disabled={(state.acoesRestantes || 0) < 1 || state.economia.orcamentoLivre < 1.0}
          className="w-full md:w-auto px-5 py-2.5 rounded-lg font-bold text-xs bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-40 disabled:cursor-not-allowed transition shadow-md whitespace-nowrap"
        >
          Enviar Missão Diplomática
        </button>
      </div>

      {/* Bilateral Nations Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
          <Activity className="h-4 w-4 text-sky-400" />
          Nações Estrangeiras e Relações Bilaterais
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {countriesList.map((c) => {
            const displayBalanceMi = c.balancaComercial * 5000; // converting Billion USD to R$ Mi approximation
            const isSurplus = displayBalanceMi >= 0;

            return (
              <div 
                key={c.id} 
                className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/60 hover:border-slate-800 transition flex flex-col justify-between space-y-4"
              >
                {/* Header & Alignment */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl" role="img" aria-label={c.nome}>
                      {c.flagCode}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">{c.nome}</h4>
                      <span className="text-[10px] text-slate-400">
                        Alinhamento: <strong className="text-sky-300">{getIdeologyLabel(c.alinhamentoIdeologico)}</strong>
                      </span>
                    </div>
                  </div>
                  {c.sancoesAtivas ? (
                    <span className="text-[9px] font-bold text-rose-300 bg-rose-950/40 px-2 py-0.5 rounded border border-rose-800/60 animate-pulse flex items-center gap-1">
                      <ShieldAlert className="h-3 w-3" /> SANÇÕES ATIVAS
                    </span>
                  ) : (
                    <span className="text-[9px] font-semibold text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-900/30">
                      Relações Ativas
                    </span>
                  )}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-3 py-1 bg-slate-950/20 p-2.5 rounded-lg border border-slate-900/40">
                  {/* Diplomatic Relationship */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 block">Relação Diplomática</span>
                    <div className="flex items-center gap-2">
                      <strong className={`font-mono text-xs ${getRelationColor(c.relacaoDiplomatica)}`}>
                        {c.relacaoDiplomatica > 0 ? `+${c.relacaoDiplomatica}` : c.relacaoDiplomatica}
                      </strong>
                      <span className="text-[9px] text-slate-500">/ 100</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1 bg-slate-850 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${getRelationProgressColor(c.relacaoDiplomatica)}`} 
                        style={{ width: `${Math.max(0, Math.min(100, (c.relacaoDiplomatica + 100) / 2))}%` }}
                      />
                    </div>
                  </div>

                  {/* Trade Balance */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 block">Balança Comercial (LOA)</span>
                    <span className={`text-xs font-mono font-bold flex items-center gap-0.5 ${isSurplus ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isSurplus ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                      R$ {Math.abs(displayBalanceMi).toLocaleString('pt-BR')} Mi
                    </span>
                    <span className="text-[9px] text-slate-500 block">
                      {isSurplus ? 'Superávit comercial' : 'Déficit comercial'}
                    </span>
                  </div>
                </div>

                {/* Trade warning if relation is critically low */}
                {c.relacaoDiplomatica < 40 && (
                  <div className="flex items-start gap-1.5 p-2 bg-rose-950/20 rounded border border-rose-900/30 text-[10px] text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Desgaste Diplomático:</strong> Relação abaixo de 40. {c.id === 'china' ? 'Exportações de commodities sofrendo entraves burocráticos.' : 'Instabilidade cambial prejudicando investimentos.'}
                    </span>
                  </div>
                )}

                {/* Bilateral Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => handleAction(() => signTradeAgreement(state, c.id))}
                    disabled={(state.acoesRestantes || 0) < 1 || state.economia.orcamentoLivre < 1.5}
                    title="Custo: R$ 1.5 Bi livre. Melhora relação (+15) e Balança comercial (+R$ 1.2 Bi). Alavanca PIB."
                    className="py-2 px-2.5 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed transition text-white font-bold text-[11px] text-center flex items-center justify-center gap-1"
                  >
                    <Coins className="h-3 w-3" /> Firmar Acordo
                  </button>
                  <button
                    onClick={() => handleAction(() => applyTariffRetaliation(state, c.id))}
                    disabled={(state.acoesRestantes || 0) < 1}
                    title="Protege indústria nacional. Mas abala relação diplomática (-20) e sofre retaliação comercial (-R$ 2.0 Bi)."
                    className="py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition text-slate-200 font-bold text-[11px] text-center flex items-center justify-center gap-1"
                  >
                    <ShieldAlert className="h-3 w-3" /> Tarifaço
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
