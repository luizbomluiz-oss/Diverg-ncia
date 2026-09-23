import React, { useState, useMemo } from 'react';
import { GameState, MonthlyDecision, LawProject } from '../types';
import { sound } from '../utils/audio';
import { Avatar } from './Avatar';
import { MonthlyDecisionsCard } from './MonthlyDecisionsCard';
import { MandateStatisticsModal } from './MandateStatisticsModal';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { DebugBadge } from './DebugBadge';
import { TITLE_IDS } from '../types/office';
import { getCharacterActiveTraits } from '../utils/traitEvaluator';
import { evaluatePromise } from '../utils/promisesLogic';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Flame, 
  Award, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  Stamp,
  PenTool,
  Scale,
  Download,
  Share2,
  BarChart2
} from 'lucide-react';

interface GabineteTabProps {
  state: GameState;
  onApplyDecision: (decisionId: string, optionId: string) => void;
  onOpenVotingModal: (lawId: string) => void;
  onOpenSancaoModal: (lawId: string) => void;
}

export const GabineteTab: React.FC<GabineteTabProps> = ({
  state,
  onApplyDecision,
  onOpenVotingModal,
  onOpenSancaoModal
}) => {
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);

  const presidentEvaluation = useMemo(() => {
    return getCharacterActiveTraits(
      state.presidente.characterId || 1001,
      TITLE_IDS.TITLE_PRESIDENT,
      state.presidente.traits || ['orador_populista', 'lider'],
      state
    );
  }, [state.presidente, state]);

  const handleExportFoto = async () => {
    const svgEl = document.querySelector('#president-avatar-container svg');
    if (svgEl) {
      const svgData = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const a = document.createElement('a');
      a.href = svgUrl;
      const sanitizedName = (state.presidente.nome || 'presidente').toLowerCase().replace(/\s+/g, '-');
      a.download = `foto-oficial-${sanitizedName}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(svgUrl);
      return;
    }

    const fotoUrl = state.presidente.foto;
    if (!fotoUrl) {
      return;
    }
    try {
      const response = await fetch(fotoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const isSvg = fotoUrl.includes('/svg') || blob.type.includes('svg');
      a.download = `foto-oficial-${state.presidente.nome.toLowerCase().replace(/\s+/g, '-')}.${isSvg ? 'svg' : 'png'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      window.open(fotoUrl, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      {/* Presidential Overview Banner */}
      <div className="bg-[#0c101d]/90 rounded-lg p-5 border border-slate-800/80 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div id="president-avatar-container" className="relative group shrink-0">
              <Avatar 
                src={state.presidente.foto} 
                name={`${state.presidente.nome} ${state.presidente.sobrenome}`} 
                identifier={state.presidente.id}
                gender={state.presidente.genero}
                partyId={state.presidente.partido}
                dna={state.presidente.dna}
                fallbackIcon="🏛️" 
                className="w-16 h-16 rounded-md border-2 border-[#d4af37]/60 shadow-lg text-3xl shrink-0" 
              />
              <button
                type="button"
                onClick={handleExportFoto}
                className="absolute -bottom-1 -right-1 p-1.5 bg-[#d4af37] hover:bg-[#e5c158] text-[#060911] rounded-md shadow border border-[#d4af37] transition-all cursor-pointer hover:scale-110 active:scale-95"
                title="Exportar Foto / Retrato Oficial do Mandato"
              >
                <Download size={12} />
              </button>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold font-serif tracking-wider uppercase text-slate-100">
                  Gabinete d{state.presidente.genero === 'feminino' ? 'a Presidenta' : 'o Presidente'} {state.presidente.nome} {state.presidente.sobrenome}
                </h1>
                {state.debugMode && <DebugBadge id={state.presidente.characterId || state.presidente.id || 1001} />}
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 uppercase tracking-wider font-serif">
                  3º Andar - Planalto
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-0.5 flex items-center gap-1 flex-wrap">
                {state.presidente.idade ? `${state.presidente.idade} anos • ` : ''}"{state.presidente.slogan}" &bull; Partido: <span className="text-slate-300 font-medium">{state.presidente.partido}</span> &bull; <span className="text-emerald-400">{state.presidente.reputacao}</span>
                {state.debugMode && <DebugBadge id={`trait_${(state.presidente.reputacao || 'pragmatico').toLowerCase().replace(/[^a-z0-9]/g, '_')}`} />}
              </p>

              {/* Linha de Cargo Institucional e Traços Condicionais Ativos */}
              <div className="flex items-center gap-2 mt-2 flex-wrap text-xs font-mono">
                <span className="font-bold px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                  <span>👑 Cargo: {state.presidente.genero === 'feminino' ? 'Presidenta da República' : 'Presidente da República'}</span>
                </span>
                {state.debugMode && (
                  <span className="font-bold px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-700">
                    [Title ID: #{TITLE_IDS.TITLE_PRESIDENT}]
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
              {presidentEvaluation.activeTraits.length > 0 && (
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {presidentEvaluation.activeTraits.map((t, idx) => (
                    <span
                      key={`pres-trait-${t.id || idx}-${idx}`}
                      onClick={() => {
                        sound.playClick();
                        setIsDossierOpen(true);
                      }}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md border flex items-center gap-1 cursor-pointer transition-all bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500"
                      title={t.description}
                    >
                      <span>{t.icone}</span>
                      <strong className="font-bold">{t.name}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setShowStatsModal(true);
              }}
              className="px-3.5 py-2.5 rounded-md bg-[#d4af37] hover:bg-[#e5c158] text-[#060911] font-bold text-xs flex items-center gap-1.5 shadow transition-all cursor-pointer active:scale-95"
              title="Ver Balanço do Mandato, Gráficos e Exportar Card"
            >
              <BarChart2 size={15} />
              <span className="font-serif tracking-wider uppercase">📊 Balanço & Exportar Card</span>
            </button>
            <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-[#d4af37] text-center shadow-lg">
              <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Orçamento Livre</span>
              <strong className="text-[#d4af37] font-mono tabular-nums text-base">R$ {state.economia.orcamentoLivre} Bi</strong>
            </div>
            <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-amber-500/80 text-center shadow-lg">
              <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Dívida / PIB</span>
              <strong className="text-slate-100 font-mono tabular-nums text-base">{state.economia.dividaPib}%</strong>
            </div>
            <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-rose-500/80 text-center shadow-lg">
              <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Despachos Pendentes</span>
              <strong className="text-rose-400 font-mono tabular-nums text-base">{state.decisoesPendentes.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Bloco de Despachos Executivos / Crises Pendentes */}
      {state.decisoesPendentes && state.decisoesPendentes.length > 0 && (
        <MonthlyDecisionsCard
          decisoes={state.decisoesPendentes}
          onApplyDecision={onApplyDecision}
          cargo="PRESIDENTE"
        />
      )}

      {/* Main Grid: Government Plan (Left) & Laws / Quick Acts (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Col: Plano de Governo: 3 Promessas Ativas */}
        <div className="space-y-4">
          {/* Plano de Governo: 3 Promessas Ativas */}
          {state.promessas && state.promessas.length > 0 && (
            <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 shadow-md space-y-3.5">
              <div className="flex items-center gap-2 text-emerald-400">
                <Award size={18} />
                <h3 className="font-bold text-xs uppercase tracking-wide text-slate-100">
                  Plano de Governo (Promessas Ativas)
                </h3>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                As suas ações de governo impactam diretamente o andamento dessas metas. Cumpri-las até o final do mandato (Mês 48) trará aprovação histórica!
              </p>

              <div className="space-y-3">
                {(state.promessas || []).map((p) => {
                  const evaluation = evaluatePromise(p, state);
                  const isMet = evaluation.isMet;
                  const progressPct = Math.max(0, Math.min(100, Math.round(evaluation.progress * 100)));

                  return (
                    <div key={p.id} className="p-3 bg-slate-950/65 rounded-lg border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          {p.icone && <span>{p.icone}</span>}
                          <strong className="text-xs text-slate-200">{p.titulo}</strong>
                        </div>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          isMet ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {isMet ? 'Meta Atingida!' : 'Em Progresso'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">{p.descricao}</p>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-500 font-mono">Progresso</span>
                          <span className="font-mono font-bold text-slate-300">{evaluation.displayValue}</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${isMet ? 'bg-emerald-500' : 'bg-sky-500'}`} 
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="text-[9px] bg-slate-900/40 p-1.5 rounded text-amber-400/90 font-mono leading-tight border border-slate-800/30">
                        ⚡ Efeito Ativo: {evaluation.ongoingEffect}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Autógrafos de Lei & Pautas no Congresso */}
        <div className="space-y-4">
          {/* Autógrafos de Lei Aguardando Sanção do Presidente */}
          {state.leis.some(l => l.status === 'aguardando_sancao') && (
            <div className="bg-gradient-to-br from-amber-950/80 via-slate-900 to-amber-950/80 rounded-xl p-4 border-2 border-amber-500/60 shadow-lg space-y-3">
              <div className="flex items-center gap-2 text-amber-300">
                <PenTool size={18} />
                <h3 className="font-bold text-sm font-cinzel">
                  Autógrafos para Sanção Presidencial
                </h3>
              </div>
              <p className="text-[11px] text-amber-200/80">
                O Congresso remeteu autógrafos de lei aprovados para a sua deliberação de sanção ou veto (Art. 66 CF/88).
              </p>

              <div className="space-y-2">
                {state.leis.filter(l => l.status === 'aguardando_sancao').map(lei => (
                  <div key={lei.id} className="bg-slate-950 p-3 rounded-lg border border-amber-500/40 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                        {lei.tipo} Aprovado
                      </span>
                      <span className="text-[11px] text-emerald-400 font-mono font-bold">
                        {lei.votosRegistradosSim || lei.votosNecessariosCamara} Votos
                      </span>
                    </div>
                    <strong className="text-xs text-slate-100 block">{lei.titulo}</strong>
                    <button
                      onClick={() => {
                        sound.playClick();
                        onOpenSancaoModal(lei.id);
                      }}
                      className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
                    >
                      <PenTool size={13} />
                      <span>Despacho: Sancionar / Vetar</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="text-emerald-400" size={18} />
              <h2 className="font-bold text-slate-100 text-base">
                Pautas no Congresso
              </h2>
            </div>
            <span className="text-xs text-slate-400">Tramitação</span>
          </div>

          <div className="space-y-3">
            {state.leis.map((lei) => (
              <div 
                key={lei.id}
                className="bg-slate-900 rounded-xl p-3.5 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded font-mono ${
                      lei.tipo === 'PEC' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                      lei.tipo === 'MP' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      'bg-blue-950 text-blue-300 border border-blue-800'
                    }`}>
                      {lei.tipo}
                    </span>
                    <h4 className="font-bold text-slate-200 text-xs sm:text-sm mt-1">
                      {lei.titulo}
                    </h4>
                  </div>

                  <span className={`text-[10px] px-2 py-0.5 rounded font-semibold shrink-0 ${
                    lei.status === 'aprovada' ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' :
                    lei.status === 'aguardando_sancao' ? 'bg-amber-950 text-amber-300 border border-amber-700 animate-pulse' :
                    lei.status === 'vetada' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                    lei.status === 'rejeitada' ? 'bg-rose-950 text-rose-300 border border-rose-700' :
                    lei.status === 'aguardando_pauta' ? 'bg-cyan-950 text-cyan-300 border border-cyan-700' :
                    lei.status === 'em_comissao' ? 'bg-slate-800 text-slate-400' :
                    'bg-indigo-950 text-indigo-300 border border-indigo-800'
                  }`}>
                    {lei.status === 'aprovada' ? 'Sancionada' : 
                     lei.status === 'aguardando_sancao' ? 'Aguardando Sanção' :
                     lei.status === 'vetada' ? 'Vetada' :
                     lei.status === 'rejeitada' ? 'Rejeitada' : 
                     lei.status === 'aguardando_pauta' ? 'Fila do Plenário' :
                     lei.status === 'em_comissao' ? `Em Comissão (${lei.comissaoAtual || 'CCJC'})` : 'Pauta do Mês'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2">
                  {lei.descricao}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>Exige: <strong className="text-slate-200 font-mono">{lei.votosNecessariosCamara} votos</strong></span>
                  {(lei.status === 'pronta_votacao' || lei.status === 'disponivel') ? (
                    <button
                      onClick={() => {
                        sound.playGavel();
                        onOpenVotingModal(lei.id);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-all cursor-pointer"
                    >
                      <span>Votar no Plenário</span>
                      <ArrowRight size={12} />
                    </button>
                  ) : lei.status === 'aguardando_sancao' ? (
                    <button
                      onClick={() => {
                        sound.playClick();
                        onOpenSancaoModal(lei.id);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow transition-all cursor-pointer"
                    >
                      <PenTool size={12} />
                      <span>Despachar</span>
                    </button>
                  ) : lei.status === 'aguardando_pauta' ? (
                    <span className="text-[11px] text-cyan-400 italic">
                      Apto para a Ordem do Dia
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 italic">
                      {lei.status === 'em_comissao' ? `Em debate na ${lei.comissaoAtual || 'CCJC'}` : 'Votação concluída'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showStatsModal && (
        <MandateStatisticsModal
          state={state}
          onClose={() => setShowStatsModal(false)}
        />
      )}

      {isDossierOpen && (
        <PoliticianDossierModal
          isOpen={isDossierOpen}
          onClose={() => setIsDossierOpen(false)}
          state={state}
          politician={{
            characterId: state.presidente.characterId || 1001,
            titleId: TITLE_IDS.TITLE_PRESIDENT,
            nome: state.presidente.nome,
            sobrenome: state.presidente.sobrenome,
            partido: state.presidente.partido,
            cargo: state.presidente.genero === 'feminino' ? 'Presidenta da República' : 'Presidente da República',
            foto: state.presidente.foto,
            dna: state.presidente.dna,
            traits: state.presidente.traits || ['orador_populista', 'lider'],
            idade: state.presidente.idade
          }}
        />
      )}
    </div>
  );
};
