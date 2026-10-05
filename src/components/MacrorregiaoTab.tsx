import React, { useState } from 'react';
import { GameState, Prefeito } from '../types';
import { sound } from '../utils/audio';
import { PoliticianPortrait } from './PoliticianPortrait';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { TITLE_IDS } from '../types/office';
import { resolveEntityForOffice } from '../utils/entityResolver';
import { 
  CUSTO_PONTOS_PROMOVER, 
  CUSTO_PONTOS_SABOTAR, 
  CUSTO_PONTOS_ARTICULAR,
  executarPromoverPrefeito,
  executarSabotarPrefeito,
  executarArticularApoio,
  ensureMacrorregiaoState
} from '../utils/macrorregiaoLogic';
import { 
  Award, 
  Zap, 
  ShieldAlert, 
  Users, 
  Building2, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  History, 
  FileText,
  MapPin,
  TrendingUp,
  X,
  ChevronRight
} from 'lucide-react';

interface MacrorregiaoTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

export const MacrorregiaoTab: React.FC<MacrorregiaoTabProps> = ({
  state: rawState,
  onUpdateState
}) => {
  const state = ensureMacrorregiaoState(rawState);
  const [filter, setFilter] = useState<'todos' | 'aliados' | 'neutros' | 'adversarios'>('todos');
  const [selectedPrefeito, setSelectedPrefeito] = useState<Prefeito | null>(null);
  const [dossierPolitician, setDossierPolitician] = useState<any>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleOpenDossier = (pref: Prefeito) => {
    sound.playClick();
    const canonical = resolveEntityForOffice({
      cargo: 'PREFEITO',
      uf: pref.uf,
      municipioNome: pref.municipioNome,
      nome: pref.nome,
      id: pref.id,
      characterId: pref.characterId
    }, state);

    setDossierPolitician({
      ...canonical,
      id: canonical?.id || pref.id,
      characterId: canonical?.characterId || pref.characterId || 7500,
      nome: canonical?.nome || pref.nome,
      foto: canonical?.foto || pref.foto,
      partido: canonical?.partido || pref.partido,
      cargo: canonical?.cargo || `Prefeito(a) de ${pref.municipioNome}`,
      funcao: canonical?.funcao || `Chefia do Executivo Municipal de ${pref.municipioNome}, com foco em UBSs e infraestrutura urbana.`,
      estado: pref.uf,
      idade: canonical?.idade || (pref as any).idade || 48,
      biografia: canonical?.biografia || pref.biografia || `Prefeito de ${pref.municipioNome} (${pref.uf}). Alinhamento de ${pref.relacaoComJogador || 50}% e ${pref.pontosPoder || 40} pontos de poder regional.`,
      traits: (canonical?.traits && canonical.traits.length > 0) ? canonical.traits : pref.traits,
      titleId: TITLE_IDS.TITLE_MAYOR,
    });
    setIsDossierOpen(true);
  };

  const prefeitosList: Prefeito[] = Object.values(state.prefeitos || {});
  const pontosPoder = state.pontosPoder || 0;
  const jogador = state.jogadorPrefeito;

  const totalPrefeitos = prefeitosList.length + 1; // +1 do jogador
  const prefeitosApoiadores = prefeitosList.filter(p => p.apoiaJogador);
  const totalVotosJogador = prefeitosApoiadores.length + 1; // próprio voto
  const votosNecessarios = state.disputaMacrorregiao?.votosNecessarios || Math.floor(totalPrefeitos / 2) + 1;
  const quorumAtingido = totalVotosJogador >= votosNecessarios;

  // Filtragem
  const filteredList = prefeitosList.filter(p => {
    if (filter === 'aliados') return p.apoiaJogador || p.statusRegional === 'aliado';
    if (filter === 'adversarios') return p.statusRegional === 'adversario';
    if (filter === 'neutros') return !p.apoiaJogador && p.statusRegional !== 'adversario';
    return true;
  });

  const triggerFeedback = (message: string, type: 'success' | 'error') => {
    setActionFeedback({ message, type });
    setTimeout(() => {
      setActionFeedback(null);
    }, 4500);
  };

  const handlePromoverSelf = () => {
    sound.playStamp();
    const res = executarPromoverPrefeito(state, 'jogador_self');
    if (res.success) {
      sound.playSuccess();
      onUpdateState(res.state);
      triggerFeedback(res.message, 'success');
    } else {
      sound.playError();
      triggerFeedback(res.message, 'error');
    }
  };

  const handlePromoverPrefeito = (prefeitoId: string) => {
    sound.playStamp();
    const res = executarPromoverPrefeito(state, prefeitoId);
    if (res.success) {
      sound.playSuccess();
      onUpdateState(res.state);
      triggerFeedback(res.message, 'success');
      if (selectedPrefeito?.id === prefeitoId && res.state.prefeitos?.[prefeitoId]) {
        setSelectedPrefeito(res.state.prefeitos[prefeitoId]);
      }
    } else {
      sound.playError();
      triggerFeedback(res.message, 'error');
    }
  };

  const handleSabotarPrefeito = (prefeitoId: string) => {
    sound.playBargain();
    const res = executarSabotarPrefeito(state, prefeitoId);
    if (res.success) {
      sound.playClick();
      onUpdateState(res.state);
      triggerFeedback(res.message, 'success');
      if (selectedPrefeito?.id === prefeitoId && res.state.prefeitos?.[prefeitoId]) {
        setSelectedPrefeito(res.state.prefeitos[prefeitoId]);
      }
    } else {
      sound.playError();
      triggerFeedback(res.message, 'error');
    }
  };

  const handleArticularPrefeito = (prefeitoId: string) => {
    sound.playClick();
    const res = executarArticularApoio(state, prefeitoId);
    if (res.success) {
      sound.playSuccess();
      onUpdateState(res.state);
      triggerFeedback(res.message, 'success');
      if (selectedPrefeito?.id === prefeitoId && res.state.prefeitos?.[prefeitoId]) {
        setSelectedPrefeito(res.state.prefeitos[prefeitoId]);
      }
    } else {
      sound.playError();
      triggerFeedback(res.message, 'error');
    }
  };

  return (
    <div className="flex flex-col space-y-5 pb-12">
      {/* Toast Feedback */}
      {actionFeedback && (
        <div className={`p-3 rounded-sm border shadow-xl flex items-center gap-2 text-xs font-mono font-bold animate-in fade-in slide-in-from-top-2 duration-200 ${
          actionFeedback.type === 'success'
            ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200'
            : 'bg-rose-950/90 border-rose-500/60 text-rose-200'
        }`}>
          {actionFeedback.type === 'success' ? <CheckCircle2 size={16} className="text-emerald-400 shrink-0" /> : <AlertTriangle size={16} className="text-rose-400 shrink-0" />}
          <span>{actionFeedback.message}</span>
        </div>
      )}

      {/* Top Banner: Consórcio Intermunicipal & Disputa da Macrorregião */}
      <div className="bg-gradient-to-r from-[#0d1322] via-[#090d18] to-[#120f1a] border border-[#d4af37]/40 rounded-sm p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-44 h-44 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className="shrink-0 relative">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-sm bg-slate-950 p-1 border-2 border-[#d4af37]/60 shadow-xl overflow-hidden">
                <PoliticianPortrait
                  identifier={jogador?.id || 'pref-sp-sao-paulo'}
                  photoUrl={jogador?.foto}
                  name={jogador?.nome || 'Prefeito'}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-amber-950/95 border border-amber-500/50 text-amber-300 font-mono text-[7px] tracking-wider uppercase px-1.5 py-0.2 rounded-sm z-20 whitespace-nowrap">
                VOCÊ • TITULAR
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 text-[#d4af37] text-xs font-mono uppercase tracking-widest font-bold">
                <Building2 size={14} />
                <span>{jogador?.cargo || `Prefeito de ${jogador?.municipioNome || 'São Paulo'}`}</span>
                <span className="text-[10px] text-cyan-400 bg-cyan-950/50 border border-cyan-800/40 px-1.5 py-0.2 rounded-sm">
                  Macrorregião {state.disputaMacrorregiao?.macrorregiaoNome || jogador?.macrorregiaoNome || 'Sudeste'}
                </span>
                {state.debugMode && (
                  <span className="text-[9px] text-slate-400 font-normal">
                    ID: {jogador?.id} • Ref: #{jogador?.characterId}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-slate-100 tracking-tight mt-1 flex items-center gap-2">
                <span>{jogador?.nome} {jogador?.sobrenome || ''}</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                  {jogador?.partido}
                </span>
                {jogador?.eleitoLiderRegional ? (
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 flex items-center gap-1 shadow-md">
                    <Award size={12} /> Líder Eleito da Macrorregião
                  </span>
                ) : (
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-amber-500/30">
                    Em Disputa
                  </span>
                )}
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Lidere a representação regional e articule apoio com os prefeitos vizinhos. Reúna a maioria dos apoios para liderar os consórcios e repasses da macrorregião.
              </p>
              {jogador?.traits && jogador.traits.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {jogador.traits.map((t: string, idx: number) => (
                    <span key={`macro-trait-${t}_${idx}`} className="text-[9px] font-mono uppercase font-bold px-1.5 py-0.2 rounded bg-amber-950/40 border border-amber-600/30 text-amber-300">
                      ✦ {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Placar de Votos / Apoios */}
          <div className="flex items-center gap-3 bg-[#060911]/90 border border-slate-800 p-3 rounded-sm shrink-0">
            <div className="text-right">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Quórum de Representação
              </div>
              <div className="text-lg font-mono font-black tabular-nums text-slate-100">
                <span className={quorumAtingido ? 'text-emerald-400' : 'text-amber-400'}>{totalVotosJogador}</span>
                <span className="text-slate-500 text-sm"> / {totalPrefeitos} votos</span>
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                Necessário: <strong className="text-amber-300">{votosNecessarios}</strong> apoios
              </div>
            </div>

            <div className={`w-12 h-12 rounded-sm border flex items-center justify-center ${
              quorumAtingido 
                ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-400' 
                : 'bg-amber-950/40 border-amber-500/40 text-amber-400'
            }`}>
              <Award size={24} />
            </div>
          </div>
        </div>

        {/* Player Telemetry Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Pontos de Poder Recurso */}
          <div className="bg-[#060911]/80 border border-amber-500/40 p-2.5 rounded-sm flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
                <Zap size={11} className="text-amber-400 fill-amber-400" />
                <span>Pontos de Poder</span>
              </div>
              <div className="text-lg font-mono font-black text-amber-400 tabular-nums">
                {pontosPoder} <span className="text-[10px] font-sans font-normal text-slate-400">pts</span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/50">
              +{12 + Math.floor((jogador?.aprovacaoLocal || 50) / 15)}/mês
            </span>
          </div>

          {/* Reputação Regional */}
          <div className="bg-[#060911]/80 border border-slate-800 p-2.5 rounded-sm">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Reputação Regional
            </div>
            <div className="text-lg font-mono font-black text-slate-200 tabular-nums">
              {jogador?.reputacaoRegional || 60}%
            </div>
          </div>

          {/* Aprovação Municipal */}
          <div className="bg-[#060911]/80 border border-slate-800 p-2.5 rounded-sm">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Aprovação Local ({jogador?.municipioNome})
            </div>
            <div className="text-lg font-mono font-black text-emerald-400 tabular-nums">
              {jogador?.aprovacaoLocal || 58}%
            </div>
          </div>

          {/* Botão de Campanha Própria */}
          <button
            onClick={handlePromoverSelf}
            disabled={pontosPoder < CUSTO_PONTOS_PROMOVER}
            className={`flex items-center justify-center gap-2 p-2.5 rounded-sm font-mono font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border ${
              pontosPoder >= CUSTO_PONTOS_PROMOVER
                ? 'bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 border-amber-400/60 shadow-lg active:scale-95'
                : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
            }`}
            title={`Investir ${CUSTO_PONTOS_PROMOVER} Pontos de Poder na sua própria projeção`}
          >
            <TrendingUp size={13} />
            <span>Impulsionar Campanha (-{CUSTO_PONTOS_PROMOVER} pts)</span>
          </button>
        </div>
      </div>

      {/* Main Panel: Filter Tabs & Mayor Grid */}
      <div className="flex flex-col space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#d4af37]" />
            <span className="font-serif font-bold text-sm tracking-wide text-slate-200 uppercase">
              Painel de Prefeitos Vizinhos ({prefeitosList.length})
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-[#060911] p-1 rounded-sm border border-slate-800 text-[11px] font-mono">
            <button
              onClick={() => { sound.playClick(); setFilter('todos'); }}
              className={`px-3 py-1 rounded-sm transition-all ${
                filter === 'todos' ? 'bg-[#d4af37] text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos ({prefeitosList.length})
            </button>
            <button
              onClick={() => { sound.playClick(); setFilter('aliados'); }}
              className={`px-3 py-1 rounded-sm transition-all ${
                filter === 'aliados' ? 'bg-emerald-600 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-emerald-400'
              }`}
            >
              Aliados ({prefeitosList.filter(p => p.apoiaJogador || p.statusRegional === 'aliado').length})
            </button>
            <button
              onClick={() => { sound.playClick(); setFilter('neutros'); }}
              className={`px-3 py-1 rounded-sm transition-all ${
                filter === 'neutros' ? 'bg-amber-600 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-amber-400'
              }`}
            >
              Neutros ({prefeitosList.filter(p => !p.apoiaJogador && p.statusRegional !== 'adversario').length})
            </button>
            <button
              onClick={() => { sound.playClick(); setFilter('adversarios'); }}
              className={`px-3 py-1 rounded-sm transition-all ${
                filter === 'adversarios' ? 'bg-rose-600 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-rose-400'
              }`}
            >
              Adversários ({prefeitosList.filter(p => p.statusRegional === 'adversario').length})
            </button>
          </div>
        </div>

        {/* Mayors Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredList.map((prefeito) => {
            const isAlly = prefeito.apoiaJogador || prefeito.statusRegional === 'aliado';
            const isAdversary = prefeito.statusRegional === 'adversario';

            return (
              <div
                key={prefeito.id}
                id={`card-${prefeito.id}`}
                className={`bg-[#060911]/90 rounded-sm border transition-all duration-200 p-4 flex flex-col justify-between relative group hover:border-[#d4af37]/60 shadow-xl ${
                  isAlly
                    ? 'border-emerald-500/40 hover:bg-emerald-950/10'
                    : isAdversary
                    ? 'border-rose-500/40 hover:bg-rose-950/10'
                    : 'border-slate-800 hover:bg-slate-900/40'
                }`}
              >
                <div>
                  {/* Top Card Info */}
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 relative">
                      <PoliticianPortrait
                        name={prefeito.nome}
                        partyId={prefeito.partido}
                        identifier={prefeito.id}
                        politician={prefeito}
                        photoUrl={prefeito.foto}
                        size="md"
                        className="rounded-sm border border-slate-700 object-cover"
                      />
                      {prefeito.apoiaJogador && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 text-slate-950 rounded-full flex items-center justify-center border border-slate-950 shadow" title="Apoia seu nome">
                          <CheckCircle2 size={12} className="stroke-[3]" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono text-slate-400 font-semibold truncate">
                          {prefeito.municipioNome} - {prefeito.uf}
                        </span>
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          {prefeito.partido}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-sm text-slate-100 truncate mt-0.5">
                        {prefeito.nome}
                      </h3>
                      <div className="mt-1">
                        {isAlly ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-600/40">
                            <CheckCircle2 size={10} /> Apoia Sua Liderança
                          </span>
                        ) : isAdversary ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-600/40">
                            <ShieldAlert size={10} /> Adversário Regional
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-600/40">
                            <AlertTriangle size={10} /> Neutro / Em Negociação
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Telemetry Metrics */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                    <div className="bg-slate-900/60 p-1.5 rounded-sm border border-slate-800">
                      <span className="text-slate-400 block text-[8px] uppercase">Poder</span>
                      <strong className="text-amber-400 tabular-nums">{prefeito.pontosPoder || 40} pts</strong>
                    </div>
                    <div className="bg-slate-900/60 p-1.5 rounded-sm border border-slate-800">
                      <span className="text-slate-400 block text-[8px] uppercase">Relação</span>
                      <strong className={`tabular-nums ${
                        (prefeito.relacaoComJogador || 50) >= 60 ? 'text-emerald-400' : (prefeito.relacaoComJogador || 50) >= 40 ? 'text-amber-400' : 'text-rose-400'
                      }`}>
                        {prefeito.relacaoComJogador || 50}%
                      </strong>
                    </div>
                    <div className="bg-slate-900/60 p-1.5 rounded-sm border border-slate-800">
                      <span className="text-slate-400 block text-[8px] uppercase">Aprovação</span>
                      <strong className="text-slate-200 tabular-nums">{prefeito.aprovacaoLocal || 50}%</strong>
                    </div>
                  </div>
                </div>

                {/* Regional Action Triggers */}
                <div className="mt-3 pt-3 border-t border-slate-800 flex flex-col space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    {/* Botão Promover */}
                    <button
                      onClick={() => handlePromoverPrefeito(prefeito.id)}
                      disabled={pontosPoder < CUSTO_PONTOS_PROMOVER}
                      className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-sm text-[10px] font-mono font-bold tracking-wider uppercase border transition-all cursor-pointer ${
                        pontosPoder >= CUSTO_PONTOS_PROMOVER
                          ? 'bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border-emerald-600/50 active:scale-95'
                          : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                      }`}
                      title={`Gasta ${CUSTO_PONTOS_PROMOVER} Pontos de Poder para impulsionar o prestígio e a aliança com ${prefeito.nome}`}
                    >
                      <TrendingUp size={11} />
                      <span>Promover ({CUSTO_PONTOS_PROMOVER}p)</span>
                    </button>

                    {/* Botão Sabotar */}
                    <button
                      onClick={() => handleSabotarPrefeito(prefeito.id)}
                      disabled={pontosPoder < CUSTO_PONTOS_SABOTAR}
                      className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-sm text-[10px] font-mono font-bold tracking-wider uppercase border transition-all cursor-pointer ${
                        pontosPoder >= CUSTO_PONTOS_SABOTAR
                          ? 'bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border-rose-600/50 active:scale-95'
                          : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                      }`}
                      title={`Gasta ${CUSTO_PONTOS_SABOTAR} Pontos de Poder para desarticular a campanha e desgastar ${prefeito.nome}`}
                    >
                      <ShieldAlert size={11} />
                      <span>Sabotar ({CUSTO_PONTOS_SABOTAR}p)</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {/* Botão Articular */}
                    <button
                      onClick={() => handleArticularPrefeito(prefeito.id)}
                      disabled={pontosPoder < CUSTO_PONTOS_ARTICULAR || prefeito.apoiaJogador}
                      className={`flex items-center justify-center gap-1 py-1 px-2 rounded-sm text-[10px] font-mono font-bold tracking-wider uppercase border transition-all cursor-pointer ${
                        prefeito.apoiaJogador
                          ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-default'
                          : pontosPoder >= CUSTO_PONTOS_ARTICULAR
                          ? 'bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border-amber-600/40 active:scale-95'
                          : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                      }`}
                      title={prefeito.apoiaJogador ? 'Prefeito já apoia sua liderança' : `Negociar apoio por ${CUSTO_PONTOS_ARTICULAR} pontos`}
                    >
                      <Users size={11} />
                      <span>{prefeito.apoiaJogador ? 'Apoiador' : `Articular (${CUSTO_PONTOS_ARTICULAR}p)`}</span>
                    </button>

                    {/* Botão Dossiê */}
                    <button
                      onClick={() => handleOpenDossier(prefeito)}
                      className="flex items-center justify-center gap-1 py-1 px-2 rounded-sm text-[10px] font-mono font-bold tracking-wider uppercase bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-all cursor-pointer"
                      title="Ver Dossiê Político Completo"
                    >
                      <FileText size={11} />
                      <span>Dossiê</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Histórico de Ações da Macrorregião */}
      <div className="bg-[#060911]/80 border border-slate-800 rounded-sm p-4 mt-6">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
            <History size={14} className="text-[#d4af37]" />
            <span>Histórico de Operações & Manobras Regionais</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            {state.disputaMacrorregiao?.historicoAcoes?.length || 0} ações registradas
          </span>
        </div>

        {(!state.disputaMacrorregiao?.historicoAcoes || state.disputaMacrorregiao.historicoAcoes.length === 0) ? (
          <div className="text-center py-6 text-xs font-mono text-slate-500">
            Nenhuma ação regional executada até o momento. Utilize seus Pontos de Poder para impulsionar ou desarticular prefeitos na macrorregião.
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-2 scrollbar-thin">
            {state.disputaMacrorregiao.historicoAcoes.map((act) => (
              <div
                key={act.id}
                className="bg-[#0b0e17] border border-slate-800/80 p-2.5 rounded-sm flex items-start gap-3 text-xs"
              >
                <div className={`mt-0.5 shrink-0 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                  act.tipo === 'promover'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                    : act.tipo === 'sabotar'
                    ? 'bg-rose-950 text-rose-300 border border-rose-700/50'
                    : 'bg-amber-950 text-amber-300 border border-amber-700/50'
                }`}>
                  {act.tipo}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Mês {act.mes} • Alvo: <strong>{act.alvoNome}</strong></span>
                    <span className="text-amber-400 font-semibold">-{act.custoPontos} pts</span>
                  </div>
                  <p className="text-slate-200 mt-0.5 font-sans leading-relaxed">
                    {act.descricao}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PoliticianDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        state={state}
        onUpdateState={onUpdateState}
        politician={dossierPolitician}
      />
    </div>
  );
};
