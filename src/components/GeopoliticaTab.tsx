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
  AlertTriangle,
  Handshake,
  Shield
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
    if (val >= 30) return 'text-amber-300';
    if (val >= 0) return 'text-amber-400';
    return 'text-rose-400 font-bold';
  };

  const getRelationProgressColor = (val: number) => {
    if (val >= 60) return 'bg-emerald-500';
    if (val >= 30) return 'bg-amber-400';
    if (val >= 0) return 'bg-amber-600';
    return 'bg-rose-500';
  };

  // Global action trigger
  const handleMediate = () => {
    handleAction(() => mediateGeopoliticalCrisis(state));
  };

  return (
    <div id="geopolitica-tab-root" className="space-y-6">
      
      {/* Header Banner - Brushed Metal & Gold Accents */}
      <div 
        style={{
          background: 'linear-gradient(180deg, #1f2b23 0%, #111a14 100%)',
          borderLeft: '1.5px solid rgba(212, 175, 55, 0.25)',
          borderRight: '1.5px solid rgba(212, 175, 55, 0.25)',
          borderBottom: '1.5px solid rgba(212, 175, 55, 0.25)',
          borderTop: '2px solid rgba(255, 255, 255, 0.1)',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 24px rgba(0,0,0,0.65)',
        }}
        className="rounded-xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-100 flex items-center gap-2.5 font-serif">
            <Globe className="h-6 w-6 text-amber-400" />
            <span>Módulo Geopolítico & Relações Internacionais</span>
          </h2>
          <p className="text-xs text-emerald-100/70 max-w-2xl leading-relaxed">
            Gerencie o alinhamento ideológico e comercial do Brasil com as potências globais para impulsionar o PIB, firmar acordos bilaterais e evitar embargos.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div 
            style={{
              background: 'linear-gradient(180deg, #2b2214 0%, #140f08 100%)',
              border: '1px solid rgba(212, 175, 55, 0.4)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
            }}
            className="px-3.5 py-2 rounded-lg text-xs font-mono"
          >
            <span className="text-amber-400/80 block text-[9px] uppercase tracking-wider font-bold">AÇÕES DISPONÍVEIS</span>
            <strong className="text-amber-200 font-bold text-sm">{state.acoesRestantes} / {state.acoesMaximasTurno}</strong>
          </div>

          <div 
            style={{
              background: 'linear-gradient(180deg, #13241a 0%, #08130d 100%)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
            }}
            className="px-3.5 py-2 rounded-lg text-xs font-mono"
          >
            <span className="text-emerald-400/80 block text-[9px] uppercase tracking-wider font-bold">SALDO LIVRE (TESOURO)</span>
            <strong className="text-emerald-300 font-bold text-sm">R$ {state.economia.orcamentoLivre.toFixed(2)} Bi</strong>
          </div>
        </div>
      </div>

      {/* Action Feedback Alerts */}
      {activeFeedback && (
        <div 
          style={{
            background: feedbackType === 'success' 
              ? 'linear-gradient(180deg, #102619 0%, #06140b 100%)' 
              : 'linear-gradient(180deg, #301014 0%, #170608 100%)',
            border: feedbackType === 'success' ? '1.5px solid rgba(16, 185, 129, 0.5)' : '1.5px solid rgba(244, 63, 94, 0.5)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.6)'
          }}
          className="p-4 rounded-xl text-xs transition-all duration-300 animate-fade-in"
        >
          <div className="flex items-start gap-3">
            <span className="text-xl shrink-0">{feedbackType === 'success' ? '🛡️' : '⚠️'}</span>
            <div>
              <strong className={`font-bold block mb-0.5 text-sm ${feedbackType === 'success' ? 'text-emerald-300' : 'text-rose-300'}`}>
                {feedbackType === 'success' ? 'Despacho Diplomático Bem-Sucedido' : 'Falha na Negociação'}
              </strong>
              <p className="text-slate-200">{activeFeedback}</p>
            </div>
          </div>
        </div>
      )}

      {/* Global Mission Card - Styled like Main Menu "Novo Jogo" Card */}
      <div 
        style={{
          background: 'linear-gradient(180deg, #1d2720 0%, #0f1612 100%)',
          borderLeft: '1.5px solid rgba(212, 175, 55, 0.3)',
          borderRight: '1.5px solid rgba(212, 175, 55, 0.3)',
          borderBottom: '1.5px solid rgba(212, 175, 55, 0.3)',
          borderTop: '2px solid rgba(255, 255, 255, 0.12)',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 24px rgba(0,0,0,0.65)',
        }}
        className="p-5 md:p-6 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all"
      >
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono tracking-widest font-black px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-500/50 inline-block">
              Missão Global de Paz
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 font-serif">
            <Compass className="h-5 w-5 text-amber-400" />
            <span>Mediação de Crise / Voo Diplomático</span>
          </h3>
          <p className="text-xs text-emerald-100/70 leading-relaxed">
            Envie a comitiva do Itamaraty para mediar conflitos multilaterais. Fortalece o prestígio internacional do Brasil, elevando a aprovação do governo com todas as nações parceiras e melhorando o apoio popular.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1 font-mono">
            <span className="flex items-center gap-1 text-amber-300">⚡ <strong>Custo:</strong> 1 Ação</span>
            <span className="flex items-center gap-1 text-emerald-300">💸 <strong>Orçamento:</strong> R$ 1.0 Bi</span>
            <span className="text-amber-200 font-bold">🎁 +8 Relação com todos, +3% Aprovação</span>
          </div>
        </div>

        {/* Action button styled like Main Menu buttons */}
        <button
          onClick={handleMediate}
          disabled={(state.acoesRestantes || 0) < 1 || state.economia.orcamentoLivre < 1.0}
          style={{
            background: 'radial-gradient(circle at 50% 0%, #1a744b 0%, #063c23 100%)',
            border: '2px solid #d4af37',
            boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.4), 0 6px 14px rgba(12, 110, 71, 0.5), 0 4px 6px rgba(0,0,0,0.4)',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.9)'
          }}
          className="w-full md:w-auto px-6 py-2.5 rounded-full font-bold text-xs text-amber-100 uppercase tracking-wider hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer shrink-0 select-none"
        >
          Enviar Missão Diplomática
        </button>
      </div>

      {/* Bilateral Nations Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-amber-200/90 font-serif flex items-center gap-2 uppercase tracking-wider">
          <Activity className="h-4 w-4 text-amber-400" />
          <span>Nações Estrangeiras e Relações Bilaterais</span>
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {countriesList.map((c) => {
            const displayBalanceMi = c.balancaComercial * 5000;
            const isSurplus = displayBalanceMi >= 0;

            return (
              <div 
                key={c.id} 
                style={{
                  background: 'linear-gradient(180deg, #1b261f 0%, #0c150f 100%)',
                  borderLeft: '1.5px solid rgba(212, 175, 55, 0.25)',
                  borderRight: '1.5px solid rgba(212, 175, 55, 0.25)',
                  borderBottom: '1.5px solid rgba(212, 175, 55, 0.25)',
                  borderTop: '2px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 8px 20px rgba(0,0,0,0.6)',
                }}
                className="p-5 rounded-xl transition flex flex-col justify-between space-y-4"
              >
                {/* Header & Alignment */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl filter drop-shadow-md" role="img" aria-label={c.nome}>
                      {c.flagCode}
                    </span>
                    <div>
                      <h4 className="text-base font-bold text-slate-100 font-serif">{c.nome}</h4>
                      <span className="text-xs text-emerald-100/70">
                        Alinhamento: <strong className="text-amber-300">{getIdeologyLabel(c.alinhamentoIdeologico)}</strong>
                      </span>
                    </div>
                  </div>
                  {c.sancoesAtivas ? (
                    <span className="text-[9px] font-bold text-rose-300 bg-rose-950/60 px-2.5 py-1 rounded-md border border-rose-600/60 animate-pulse flex items-center gap-1 font-mono">
                      <ShieldAlert className="h-3 w-3" /> SANÇÕES ATIVAS
                    </span>
                  ) : (
                    <span className="text-[9px] font-semibold text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-600/40 font-mono">
                      Relações Ativas
                    </span>
                  )}
                </div>

                {/* Metrics */}
                <div 
                  style={{
                    background: 'linear-gradient(180deg, #131c16 0%, #080d09 100%)',
                    border: '1px solid rgba(212, 175, 55, 0.15)'
                  }}
                  className="grid grid-cols-2 gap-3 p-3 rounded-lg font-mono text-xs"
                >
                  {/* Diplomatic Relationship */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-emerald-100/60 block uppercase">Relação Diplomática</span>
                    <div className="flex items-center gap-1.5">
                      <strong className={`font-bold text-sm ${getRelationColor(c.relacaoDiplomatica)}`}>
                        {c.relacaoDiplomatica > 0 ? `+${c.relacaoDiplomatica}` : c.relacaoDiplomatica}
                      </strong>
                      <span className="text-[10px] text-slate-500">/ 100</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className={`h-full ${getRelationProgressColor(c.relacaoDiplomatica)} transition-all duration-500`} 
                        style={{ width: `${Math.max(0, Math.min(100, (c.relacaoDiplomatica + 100) / 2))}%` }}
                      />
                    </div>
                  </div>

                  {/* Trade Balance */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-emerald-100/60 block uppercase">Balança Comercial (LOA)</span>
                    <span className={`text-xs font-bold flex items-center gap-0.5 ${isSurplus ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isSurplus ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                      R$ {Math.abs(displayBalanceMi).toLocaleString('pt-BR')} Mi
                    </span>
                    <span className="text-[9px] text-slate-400 block">
                      {isSurplus ? 'Superávit comercial' : 'Déficit comercial'}
                    </span>
                  </div>
                </div>

                {/* Trade warning if relation is critically low */}
                {c.relacaoDiplomatica < 40 && (
                  <div className="flex items-start gap-2 p-2.5 bg-rose-950/40 rounded-lg border border-rose-800/50 text-[11px] text-rose-300">
                    <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Desgaste Diplomático:</strong> Relação abaixo de 40. {c.id === 'china' ? 'Exportações de commodities sofrendo entraves burocráticos.' : 'Instabilidade cambial prejudicando investimentos.'}
                    </span>
                  </div>
                )}

                {/* Bilateral Action Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => handleAction(() => signTradeAgreement(state, c.id))}
                    disabled={(state.acoesRestantes || 0) < 1 || state.economia.orcamentoLivre < 1.5}
                    style={{
                      background: 'radial-gradient(circle at 50% 0%, #1a744b 0%, #063c23 100%)',
                      border: '1.5px solid #d4af37',
                      boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.3), 0 4px 10px rgba(12, 110, 71, 0.4)',
                    }}
                    title="Custo: R$ 1.5 Bi livre. Melhora relação (+15) e Balança comercial (+R$ 1.2 Bi). Alavanca PIB."
                    className="py-2 px-3 rounded-lg text-amber-100 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer select-none"
                  >
                    <Handshake className="h-3.5 w-3.5 text-amber-300" />
                    <span>Firmar Acordo</span>
                  </button>

                  <button
                    onClick={() => handleAction(() => applyTariffRetaliation(state, c.id))}
                    disabled={(state.acoesRestantes || 0) < 1}
                    style={{
                      background: 'linear-gradient(180deg, #443224 0%, #20170f 100%)',
                      border: '1.5px solid rgba(212, 175, 55, 0.4)',
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 4px 8px rgba(0, 0, 0, 0.5)',
                    }}
                    title="Protege indústria nacional. Mas abala relação diplomática (-20) e sofre retaliação comercial (-R$ 2.0 Bi)."
                    className="py-2 px-3 rounded-lg text-amber-100 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer select-none"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                    <span>Tarifaço</span>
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
