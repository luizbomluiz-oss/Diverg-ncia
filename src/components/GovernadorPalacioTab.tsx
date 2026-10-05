import React, { useState, useMemo } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { PoliticianPortrait } from './PoliticianPortrait';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { MonthlyDecisionsCard } from './MonthlyDecisionsCard';
import { DebugBadge } from './DebugBadge';
import { TITLE_IDS } from '../types/office';
import { getCharacterActiveTraits } from '../utils/traitEvaluator';
import { calcularTermometroPrefeitos } from '../utils/governorLogic';
import { formatMoedaBR } from '../utils/federativeFiscalLogic';
import { applyGameEventDecision } from '../utils/eventEngine';
import { consumePresidentialAction } from '../utils/actionLogic';
import { 
  Building2, 
  ShieldAlert, 
  DollarSign, 
  Users, 
  Handshake, 
  AlertTriangle, 
  Flame, 
  Award, 
  CheckCircle2, 
  Briefcase, 
  Zap,
  TrendingUp,
  FileText,
  Download
} from 'lucide-react';

interface GovernadorPalacioTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const GovernadorPalacioTab: React.FC<GovernadorPalacioTabProps> = ({
  state,
  onUpdateState,
  onNavigateToTab
}) => {
  const gov = state.jogadorGovernador;
  const termometro = calcularTermometroPrefeitos(state);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);

  const governorEvaluation = useMemo(() => {
    if (!gov) return { activeTraits: [], rawSkills: { articulacao: 50, gestao: 50, carisma: 50, estrategia: 50, integridade: 50, pragmatismo: 50 } };
    return getCharacterActiveTraits(
      gov.characterId || 6001,
      TITLE_IDS.TITLE_GOVERNOR,
      gov.traits || ['infraestruturista', 'technocrat'],
      state
    );
  }, [gov, state]);

  const handleApplyDecision = (decisionId: string, optionId: string) => {
    const consumed = consumePresidentialAction(state, 'Despacho do Governador');
    if (!consumed.success) {
      setFeedback(consumed.message);
      return;
    }
    const { state: updatedState, optionText, title } = applyGameEventDecision(consumed.state, decisionId, optionId);
    onUpdateState(updatedState);
    setFeedback(`Despacho publicado no Diário Oficial do Estado: ${(optionText || title).slice(0, 50)}...`);
  };

  if (!gov) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono">
        Governador não inicializado no estado da partida.
      </div>
    );
  }

  // Ações Rápidas Executivas do Governador
  const executarAcaoRapida = (tipo: 'operacao_policial' | 'mutirao_saude' | 'incentivo_icms' | 'pronunciamento') => {
    sound.playClick();
    const next = JSON.parse(JSON.stringify(state)) as GameState;
    const g = next.jogadorGovernador!;
    if (!next.caixaEstadual) next.caixaEstadual = {};
    const caixaBi = next.caixaEstadual[g.uf] ?? (g.caixaEstadualMi / 1000);

    if (tipo === 'operacao_policial') {
      if (caixaBi < 0.025) {
        setFeedback('Caixa estadual insuficiente (exige R$ 25 Mi).');
        return;
      }
      next.caixaEstadual[g.uf] = Number((caixaBi - 0.025).toFixed(3));
      g.caixaEstadualMi = Math.round(next.caixaEstadual[g.uf] * 1000);
      g.aprovacaoLocal = Math.min(100, g.aprovacaoLocal + 4);
      setFeedback('🚓 Operação Integrada da Polícia Militar e Civil deflagrada! Sensação de segurança ampliada (+4% de aprovação).');
    } else if (tipo === 'mutirao_saude') {
      if (caixaBi < 0.035) {
        setFeedback('Caixa estadual insuficiente (exige R$ 35 Mi).');
        return;
      }
      next.caixaEstadual[g.uf] = Number((caixaBi - 0.035).toFixed(3));
      g.caixaEstadualMi = Math.round(next.caixaEstadual[g.uf] * 1000);
      g.aprovacaoLocal = Math.min(100, g.aprovacaoLocal + 6);
      setFeedback('🏥 Mutirão Estadual de Cirurgias Eletivas e Especialidades iniciado (+6% de aprovação).');
    } else if (tipo === 'incentivo_icms') {
      g.aprovacaoLocal = Math.min(100, g.aprovacaoLocal + 3);
      setFeedback('💼 Decreto de incentivo fiscal e desburocratização de ICMS para atrair polos industriais ao estado.');
    } else if (tipo === 'pronunciamento') {
      g.aprovacaoLocal = Math.min(100, g.aprovacaoLocal + 2);
      setFeedback('📺 Pronunciamento oficial em cadeia estadual de rádio e TV prestando contas aos cidadãos.');
    }

    onUpdateState(next);
  };

  const sedeEstado: Record<string, string> = {
    SP: 'Palácio dos Bandeirantes',
    RJ: 'Palácio Guanabara',
    MG: 'Palácio Tiradentes / Cidade Administrativa',
    RS: 'Palácio Piratini',
    PR: 'Palácio Iguaçu',
    SC: 'Centro Administrativo do Governo',
    BA: 'Palácio de Ondina',
    PE: 'Palácio do Campo das Princesas',
    CE: 'Palácio da Abolição',
    GO: 'Palácio das Esmeraldas',
    DF: 'Palácio do Buriti'
  };

  const nomeSede = sedeEstado[gov.uf] || `Palácio do Governo de ${gov.estado}`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Banner de Alerta Crítico: Crise Política / Cassação */}
      {gov.emCrisePolitica && (
        <div className="bg-rose-950/70 border-2 border-rose-500/80 p-5 rounded-sm shadow-2xl animate-pulse flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-rose-900/80 rounded border border-rose-400/60 text-rose-200">
              <AlertTriangle size={26} />
            </div>
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-rose-300">
                ⚡ URGENTE: PROCESSO DE CASSAÇÃO EM ANDAMENTO NA ASSEMBLEIA
              </div>
              <h2 className="text-lg font-black font-serif text-white tracking-wide">
                Revolta Municipalista: Mais de 50% dos prefeitos da macrorregião romperam com o Estado!
              </h2>
              <p className="text-xs text-rose-200/90 mt-0.5">
                Restam apenas <strong className="text-amber-300 underline font-mono text-sm">{gov.mesesRestantesCrise ?? 4} mês(es)</strong> para recompor a base com os prefeitos antes da votação de perda do mandato.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onNavigateToTab?.('prefeitos');
            }}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-slate-950 font-mono font-bold uppercase tracking-wider text-xs rounded-sm shadow border border-rose-300 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            🤝 Articular com Prefeitos
          </button>
        </div>
      )}

      {/* Top Header Card: Gabinete do Governador (Modelo Idêntico ao Presidente) */}
      <div className="bg-[#0b0e17] rounded-sm border-2 border-[#d4af37]/40 p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex items-center gap-5">
          <div 
            className="relative group cursor-pointer" 
            onClick={() => { sound.playClick(); setIsDossierOpen(true); }}
            title="Clique para abrir o Dossiê Político Completo"
          >
            <PoliticianPortrait
              photoUrl={gov.foto} 
              name={`${gov.nome} ${gov.sobrenome || ''}`} 
              identifier={gov.id}
              partyId={gov.partido}
              dna={gov.dna}
              fallbackIcon="🏢" 
              className="w-16 h-16 rounded-md border-2 border-[#d4af37]/60 shadow-lg text-3xl shrink-0 hover:scale-105 transition-transform" 
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sound.playClick();
                setIsDossierOpen(true);
              }}
              className="absolute -bottom-1 -right-1 p-1.5 bg-[#d4af37] hover:bg-[#e5c158] text-[#060911] rounded-md shadow border border-[#d4af37] transition-all cursor-pointer hover:scale-110 active:scale-95"
              title="Abrir Dossiê & Foto Oficial do Mandato"
            >
              <Download size={12} />
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold font-serif tracking-wider uppercase text-slate-100">
                Gabinete do Governador {gov.nome} {gov.sobrenome || ''}
              </h1>
              {state.debugMode && <DebugBadge id={gov.characterId || gov.id || 6001} />}
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 uppercase tracking-wider font-serif">
                {nomeSede} - {gov.uf}
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-0.5 flex items-center gap-1 flex-wrap">
              {gov.idade ? `${gov.idade} anos • ` : ''}"{gov.slogan || `Pelo desenvolvimento e progresso de ${gov.estado}`}" &bull; Partido: <span className="text-slate-300 font-medium">{gov.partido}</span> &bull; <span className="text-emerald-400">{gov.reputacao || 'Pragmático'}</span>
              {state.debugMode && <DebugBadge id={`trait_${(gov.reputacao || 'pragmatico').toLowerCase().replace(/[^a-z0-9]/g, '_')}`} />}
            </p>

            {/* Linha de Cargo Institucional e Traços Condicionais Ativos */}
            <div className="flex items-center gap-2 mt-2 flex-wrap text-xs font-mono">
              <span className="font-bold px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                <span>👑 Cargo: Governador do Estado de {gov.estado} ({gov.uf})</span>
              </span>
              {state.debugMode && (
                <span className="font-bold px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-700">
                  [Title ID: #{TITLE_IDS.TITLE_GOVERNOR}]
                </span>
              )}
              <button
                onClick={() => {
                  sound.playClick();
                  setIsDossierOpen(true);
                }}
                className="px-2.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-600 transition-colors flex items-center gap-1 font-bold cursor-pointer"
                title="Abrir Dossiê Completo e Traços Condicionais"
              >
                <span>📋 Ver Dossiê & Traços</span>
              </button>
            </div>

            {/* Badges de Traços */}
            {governorEvaluation.activeTraits.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {governorEvaluation.activeTraits.map((t, idx) => (
                  <span
                    key={`gov-trait-${t.id || idx}-${idx}`}
                    onClick={() => {
                      sound.playClick();
                      setIsDossierOpen(true);
                    }}
                    className="text-xs font-mono px-2.5 py-1 rounded-md border flex items-center gap-1.5 cursor-pointer transition-all bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:scale-105"
                    title={t.description}
                  >
                    <span className="text-base sm:text-lg">{t.icone}</span>
                    <strong className="font-bold">{t.name}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Destaques de Caixa, Aprovação e Alinhamento */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-[#d4af37] text-center shadow-lg">
            <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Caixa Estadual</span>
            <strong className="text-[#d4af37] font-mono tabular-nums text-base">
              {formatMoedaBR(state.caixaEstadual?.[gov.uf] ?? (gov.caixaEstadualMi / 1000))}
            </strong>
          </div>
          <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-emerald-500/80 text-center shadow-lg">
            <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Aprovação Estadual</span>
            <strong className={`font-mono tabular-nums text-base ${gov.aprovacaoLocal >= 55 ? 'text-emerald-400' : gov.aprovacaoLocal >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
              {gov.aprovacaoLocal}%
            </strong>
          </div>
          <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-cyan-500/80 text-center shadow-lg">
            <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Alinhamento Planalto</span>
            <strong className="text-cyan-400 font-mono tabular-nums text-base">{gov.relacaoPresidente ?? 50}%</strong>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-500/40 text-cyan-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Bloco de Despachos Executivos / Crises do Estado */}
      {state.decisoesPendentes && state.decisoesPendentes.length > 0 && (
        <MonthlyDecisionsCard
          decisoes={state.decisoesPendentes}
          onApplyDecision={handleApplyDecision}
          cargo="GOVERNADOR"
        />
      )}

      {/* Grid de Pilares de Governança Estadual */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Pilar 1: Articulação Municipal & Prefeitos */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 uppercase font-bold text-amber-400">
                <Users size={14} /> Base Municipalista
              </span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                {termometro.climaGeral}
              </span>
            </div>
            <h3 className="text-base font-bold font-serif text-slate-200">
              Termômetro dos Prefeitos
            </h3>
            <p className="text-xs text-slate-400">
              Acompanhe a fidelidade das principais prefeituras do estado. Prefeitos insatisfeitos articulam denúncias e pedidos de impeachment na Assembleia.
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-850 text-xs font-mono">
              <span className="text-emerald-400 font-bold">{termometro.prefeitosAliados} Aliados</span>
              <span className="text-amber-400 font-bold">{termometro.prefeitosNeutros} Neutros</span>
              <span className="text-rose-400 font-bold">{termometro.prefeitosInimigos} Hostis</span>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onNavigateToTab?.('prefeitos');
            }}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-amber-300 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer"
          >
            Abrir Termômetro de Prefeitos →
          </button>
        </div>

        {/* Pilar 2: Relação com o Planalto & Obras Federais */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 uppercase font-bold text-cyan-400">
                <Handshake size={14} /> Pacto Federativo
              </span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">
                {gov.relacaoPresidente >= 70 ? 'Alinhado' : gov.relacaoPresidente >= 40 ? 'Institucional' : 'Distante'}
              </span>
            </div>
            <h3 className="text-base font-bold font-serif text-slate-200">
              Relação com o Presidente
            </h3>
            <p className="text-xs text-slate-400">
              Negocie repasses de emendas, convênios de ministérios e liberação de Grandes Obras Federais do PAC (BRs, ferrovias e hospitais).
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-850 text-xs font-mono">
              <span className="text-slate-400">Afinidade com Planalto:</span>
              <span className="font-bold text-cyan-400">{gov.relacaoPresidente}/100</span>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onNavigateToTab?.('planalto');
            }}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer"
          >
            Negociar com o Planalto →
          </button>
        </div>

        {/* Pilar 3: Assembleia Legislativa */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 uppercase font-bold text-purple-400">
                <Building2 size={14} /> Poder Legislativo
              </span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-purple-300">
                Assembleia Estadual
              </span>
            </div>
            <h3 className="text-base font-bold font-serif text-slate-200">
              Assembleia Legislativa
            </h3>
            <p className="text-xs text-slate-400">
              Aprove orçamentos do estado, alíquotas de ICMS e concessões. Mantenha os deputados estaduais alinhados liberando emendas do caixa estadual.
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-850 text-xs font-mono">
              <span className="text-slate-400">Deputados Estaduais:</span>
              <span className="font-bold text-purple-300">Base Ativa</span>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onNavigateToTab?.('assembleia');
            }}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-purple-500/30 text-purple-300 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer"
          >
            Abrir Assembleia Legislativa →
          </button>
        </div>
      </div>

      {/* Ações Rápidas Executivas do Governador */}
      <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Zap size={14} className="text-amber-400" /> Despachos Rápidos do Gabinete Executivo
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            Ações de execução imediata
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => executarAcaoRapida('operacao_policial')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-amber-300 flex items-center gap-1.5">
              <span>🚓</span> Operação Policial Integrada
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Mobiliza PM e Polícia Civil nas rodovias e periferias. Custa R$ 25 Mi.
            </p>
          </button>

          <button
            onClick={() => executarAcaoRapida('mutirao_saude')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-amber-300 flex items-center gap-1.5">
              <span>🏥</span> Mutirão Estadual de Saúde
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Zera filas de cirurgias eletivas em hospitais regionais. Custa R$ 35 Mi.
            </p>
          </button>

          <button
            onClick={() => executarAcaoRapida('incentivo_icms')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-amber-300 flex items-center gap-1.5">
              <span>💼</span> Decreto de Atração Fabril
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Reduz burocracia de ICMS para atrair novas indústrias para o interior.
            </p>
          </button>

          <button
            onClick={() => executarAcaoRapida('pronunciamento')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-amber-300 flex items-center gap-1.5">
              <span>📺</span> Rede Estadual de Rádio e TV
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Pronunciamento solene defendendo os projetos do governo aos cidadãos.
            </p>
          </button>
        </div>
      </div>

      {isDossierOpen && (
        <PoliticianDossierModal
          isOpen={isDossierOpen}
          onClose={() => setIsDossierOpen(false)}
          state={state}
          onUpdateState={onUpdateState}
          politician={{
            ...gov,
            id: gov.id,
            characterId: gov.characterId || 6001,
            titleId: TITLE_IDS.TITLE_GOVERNOR,
            nome: gov.nome,
            sobrenome: gov.sobrenome,
            partido: gov.partido,
            cargo: `Governador do Estado de ${gov.estado}`,
            funcao: `Chefia do Poder Executivo Estadual de ${gov.estado}, com foco em fazenda pública, saúde e segurança integrada.`,
            estado: gov.uf,
            foto: gov.foto,
            dna: gov.dna,
            traits: gov.traits || ['infraestruturista', 'technocrat'],
            idade: (gov as any).idade || 52,
            biografia: (gov as any).biografia || `Governador do Estado de ${gov.estado} (${gov.uf}). Mandato focado no desenvolvimento regional, equilíbrio fiscal, segurança pública e fortalecimento dos municípios.`,
            isPlayer: true
          }}
        />
      )}
    </div>
  );
};
