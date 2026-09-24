import React, { useState, useMemo } from 'react';
import { GameState, LawProject } from '../types';
import { sound } from '../utils/audio';
import { Avatar } from './Avatar';
import { MandateStatisticsModal } from './MandateStatisticsModal';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { DebugBadge } from './DebugBadge';
import { TITLE_IDS } from '../types/office';
import { getCharacterActiveTraits } from '../utils/traitEvaluator';
import { evaluatePromise } from '../utils/promisesLogic';
import { 
  Award, 
  Download, 
  BarChart2,
  PenTool,
  ArrowRight,
  ShieldAlert,
  Sparkles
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
      {/* Presidential Overview Banner (Antique Jacarandá & Gold Frame) */}
      <div 
        style={{
          background: 'linear-gradient(180deg, #26150b 0%, #170c06 60%, #0c0502 100%)',
          border: '2px solid #d4af37',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 235, 160, 0.2)'
        }}
        className="rounded-xl p-5 backdrop-blur-md"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Presidential Portrait with Direct Dossier & Trait Inspection Trigger */}
            <div 
              id="president-avatar-container" 
              className="relative group shrink-0 cursor-pointer"
              onClick={() => {
                sound.playClick();
                setIsDossierOpen(true);
              }}
              title="Clique no Retrato Oficial para abrir Dossiê, Biografia e Traços"
            >
              <div className="relative">
                <Avatar 
                  src={state.presidente.foto} 
                  name={`${state.presidente.nome} ${state.presidente.sobrenome}`} 
                  identifier={state.presidente.id}
                  gender={state.presidente.genero}
                  partyId={state.presidente.partido}
                  dna={state.presidente.dna}
                  fallbackIcon="🏛️" 
                  className="w-18 h-18 rounded-lg border-2 border-[#ffd700] shadow-2xl text-3xl shrink-0 group-hover:brightness-110 group-hover:scale-105 transition-all" 
                />
                {/* Subtle dossier indicator plaque attached to portrait bottom */}
                <div 
                  style={{
                    background: 'linear-gradient(180deg, #5c351b 0%, #291509 100%)',
                    border: '1px solid #d4af37',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.8)',
                    textShadow: '0 1px 2px rgba(0,0,0,0.95)'
                  }}
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded text-[9px] font-serif font-black uppercase text-amber-200 tracking-wider flex items-center gap-1 whitespace-nowrap group-hover:border-amber-300 group-hover:text-white transition-all shadow-md"
                >
                  <span>📋 Dossiê</span>
                </div>
              </div>

              {/* Export Portrait Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleExportFoto();
                }}
                style={{
                  background: 'linear-gradient(180deg, #5c351b 0%, #301708 100%)',
                  border: '1px solid #d4af37',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.7)'
                }}
                className="absolute -top-1.5 -right-1.5 p-1.5 text-amber-200 rounded-md transition-all cursor-pointer hover:scale-110 active:scale-95 z-10"
                title="Exportar Foto / Retrato Oficial do Mandato"
              >
                <Download size={11} />
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold font-serif tracking-wider uppercase text-amber-100" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}>
                  Gabinete d{state.presidente.genero === 'feminino' ? 'a Presidenta' : 'o Presidente'} {state.presidente.nome} {state.presidente.sobrenome}
                </h1>
                {state.debugMode && <DebugBadge id={state.presidente.characterId || state.presidente.id || 1001} />}
                <span 
                  style={{
                    background: 'linear-gradient(180deg, #442614 0%, #201006 100%)',
                    border: '1px solid #d4af37'
                  }}
                  className="px-2.5 py-0.5 rounded-md text-[11px] font-bold text-amber-200 uppercase tracking-wider font-serif shadow-sm"
                >
                  3º Andar - Planalto
                </span>
              </div>
              <p className="text-sm text-amber-200/75 mt-0.5 flex items-center gap-1 flex-wrap font-serif">
                {state.presidente.idade ? `${state.presidente.idade} anos • ` : ''}"{state.presidente.slogan}" &bull; Partido: <span className="text-amber-100 font-bold">{state.presidente.partido}</span> &bull; <span className="text-amber-300 font-semibold">{state.presidente.reputacao}</span>
                {state.debugMode && <DebugBadge id={`trait_${(state.presidente.reputacao || 'pragmatico').toLowerCase().replace(/[^a-z0-9]/g, '_')}`} />}
              </p>

              {/* Cargo Institucional */}
              <div className="flex items-center gap-2 mt-2 flex-wrap text-xs font-mono">
                <span 
                  style={{
                    background: 'linear-gradient(180deg, #4a2813 0%, #251307 100%)',
                    border: '1.5px solid #d4af37'
                  }}
                  className="font-bold px-2.5 py-1 rounded-md text-amber-200 flex items-center gap-1.5 shadow-sm"
                >
                  <span>👑 Cargo: {state.presidente.genero === 'feminino' ? 'Presidenta da República' : 'Presidente da República'}</span>
                </span>
                {state.debugMode && (
                  <span className="font-bold px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-700">
                    [Title ID: #{TITLE_IDS.TITLE_PRESIDENT}]
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div 
              style={{
                background: 'linear-gradient(180deg, #382010 0%, #1a0d06 100%)',
                borderLeft: '1.5px solid #d4af37',
                borderRight: '1.5px solid #d4af37',
                borderBottom: '1.5px solid #d4af37',
                borderTop: '2.5px solid rgba(255, 235, 160, 0.5)'
              }}
              className="px-3.5 py-2 rounded-lg text-center shadow-lg"
            >
              <span className="text-[10px] text-amber-300/80 block uppercase tracking-widest font-serif font-bold">Orçamento Livre</span>
              <strong className="text-amber-200 font-mono tabular-nums text-base">R$ {state.economia.orcamentoLivre} Bi</strong>
            </div>
            <div 
              style={{
                background: 'linear-gradient(180deg, #382010 0%, #1a0d06 100%)',
                borderLeft: '1.5px solid #d4af37',
                borderRight: '1.5px solid #d4af37',
                borderBottom: '1.5px solid #d4af37',
                borderTop: '2.5px solid rgba(255, 235, 160, 0.5)'
              }}
              className="px-3.5 py-2 rounded-lg text-center shadow-lg"
            >
              <span className="text-[10px] text-amber-300/80 block uppercase tracking-widest font-serif font-bold">Dívida / PIB</span>
              <strong className="text-amber-100 font-mono tabular-nums text-base">{state.economia.dividaPib}%</strong>
            </div>
            <div 
              style={{
                background: 'linear-gradient(180deg, #382010 0%, #1a0d06 100%)',
                borderLeft: '1.5px solid #d4af37',
                borderRight: '1.5px solid #d4af37',
                borderBottom: '1.5px solid #d4af37',
                borderTop: '2.5px solid rgba(255, 235, 160, 0.5)'
              }}
              className="px-3.5 py-2 rounded-lg text-center shadow-lg"
            >
              <span className="text-[10px] text-amber-300/80 block uppercase tracking-widest font-serif font-bold">Despachos Pendentes</span>
              <strong className="text-amber-200 font-mono tabular-nums text-base">{state.decisoesPendentes.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Government Plan (Promessas) & Executive Sanctions */}
      <div className="space-y-6">
        {/* Autógrafos de Lei Aguardando Sanção do Presidente (Despacho Executivo) */}
        {state.leis.some(l => l.status === 'aguardando_sancao') && (
          <div 
            style={{
              background: 'linear-gradient(180deg, #3d2212 0%, #201006 100%)',
              border: '2px solid #ffd700',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.8)'
            }}
            className="rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-300">
                <PenTool size={18} />
                <h3 className="font-bold text-sm font-serif uppercase tracking-wider text-amber-100">
                  Autógrafos para Sanção Presidencial
                </h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/60 text-amber-300 font-bold uppercase">
                Urgência Executiva (Art. 66 CF/88)
              </span>
            </div>
            <p className="text-[11px] text-amber-200/90 font-serif">
              O Congresso Nacional remeteu autógrafos de matérias aprovadas pelo Parlamento para deliberação do Chefe do Executivo. Sancione ou vete os projetos.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {state.leis.filter(l => l.status === 'aguardando_sancao').map(lei => (
                <div 
                  key={lei.id} 
                  style={{
                    background: 'linear-gradient(180deg, #2b160a 0%, #150903 100%)',
                    border: '1.5px solid rgba(212, 175, 55, 0.5)'
                  }}
                  className="p-3 rounded-lg space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-[#4a2612] text-amber-200 border border-amber-400">
                        {lei.tipo} Aprovado
                      </span>
                      <span className="text-[11px] text-amber-300 font-mono font-bold">
                        {lei.votosRegistradosSim || lei.votosNecessariosCamara} Votos
                      </span>
                    </div>
                    <strong className="text-xs text-amber-100 block font-serif">{lei.titulo}</strong>
                    <p className="text-[10px] text-amber-200/70 font-serif line-clamp-2">{lei.descricao}</p>
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      onOpenSancaoModal(lei.id);
                    }}
                    style={{
                      background: 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)',
                      borderLeft: '1.5px solid #d4af37',
                      borderRight: '1.5px solid #d4af37',
                      borderTop: '2px solid rgba(255, 235, 160, 0.6)',
                      borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)'
                    }}
                    className="w-full py-2 rounded-lg text-amber-100 font-serif font-bold text-xs shadow flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 hover:brightness-115"
                  >
                    <PenTool size={13} className="text-amber-300" />
                    <span>Despacho: Sancionar / Vetar</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Plano de Governo: 3 Promessas Ativas */}
        {state.promessas && state.promessas.length > 0 && (
          <div 
            style={{
              background: 'linear-gradient(180deg, #26150b 0%, #160c06 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.4)',
              boxShadow: '0 6px 18px rgba(0, 0, 0, 0.75)'
            }}
            className="rounded-xl p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-300">
                <Award size={20} />
                <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-amber-100">
                  Plano de Governo & Metas do Mandato
                </h3>
              </div>
              <span className="text-[10px] font-mono text-amber-400/80 uppercase">Horizonte: 48 Meses</span>
            </div>
            <p className="text-xs text-amber-200/80 leading-relaxed font-serif">
              As decisões políticas e econômicas no Palácio impactam diretamente o andamento dessas diretrizes. Cumpri-las até o final do mandato consolidará um legado histórico!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {(state.promessas || []).map((p) => {
                const evaluation = evaluatePromise(p, state);
                const isMet = evaluation.isMet;
                const progressPct = Math.max(0, Math.min(100, Math.round(evaluation.progress * 100)));

                return (
                  <div 
                    key={p.id} 
                    style={{
                      background: 'linear-gradient(180deg, #381f10 0%, #1d0d05 100%)',
                      border: '1px solid rgba(212, 175, 55, 0.35)'
                    }}
                    className="p-3.5 rounded-lg space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {p.icone && <span className="shrink-0">{p.icone}</span>}
                          <strong className="text-xs text-amber-100 font-serif truncate">{p.titulo}</strong>
                        </div>
                        <span 
                          style={{
                            background: isMet ? 'linear-gradient(180deg, #4d3314 0%, #281907 100%)' : 'linear-gradient(180deg, #2c170a 0%, #150903 100%)',
                            border: isMet ? '1px solid #ffd700' : '1px solid rgba(212, 175, 55, 0.3)'
                          }}
                          className={`text-[9px] font-bold px-2 py-0.5 rounded font-mono shrink-0 ${
                            isMet ? 'text-amber-200' : 'text-amber-200/60'
                          }`}
                        >
                          {isMet ? 'Meta Atingida!' : 'Em Progresso'}
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-200/80 font-serif leading-relaxed">{p.descricao}</p>
                    </div>
                    
                    <div className="space-y-2 pt-1">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-amber-400/70 font-mono">Progresso</span>
                          <span className="font-mono font-bold text-amber-200">{evaluation.displayValue}</span>
                        </div>
                        <div className="w-full bg-[#140803] rounded-full h-2 overflow-hidden border border-amber-900/50">
                          <div 
                            className={`h-full transition-all duration-500 ${isMet ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]' : 'bg-amber-600'}`} 
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      <div 
                        style={{
                          background: '#1a0d06',
                          border: '1px solid rgba(212, 175, 55, 0.25)'
                        }}
                        className="text-[9px] p-2 rounded text-amber-300 font-mono leading-tight"
                      >
                        ⚡ Efeito Ativo: {evaluation.ongoingEffect}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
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
