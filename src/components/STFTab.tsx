import React, { useState } from 'react';
import { GameState, STFJustice, LawProject, Jurist } from '../types';
import { MinisterAudienceModal } from './MinisterAudienceModal';
import { JuristasDatabaseModal } from './JuristasDatabaseModal';
import { STFNominationModal } from './STFNominationModal';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { TITLE_IDS } from '../types/office';
import { JURISTAS_DATABASE } from '../data/juristasDatabase';
import { retireJusticeVoluntarily, ensureSTFJusticeTraits } from '../utils/stfLogic';
import { Avatar } from './Avatar';
import { DebugBadge } from './DebugBadge';
import { sound } from '../utils/audio';
import { 
  Scale, 
  ShieldCheck, 
  AlertCircle, 
  Gavel, 
  CheckCircle,
  Clock,
  Dices,
  MessageSquare,
  FileCheck,
  Building2,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  Users,
  BookOpen,
  UserPlus,
  Award,
  Vote,
  History
} from 'lucide-react';

interface STFTabProps {
  state: GameState;
  onHarmonizeSTF: () => void;
  onUpdateState?: (newState: GameState) => void;
  onJudicializeLaw?: (lawId: string) => void;
  autoOpenNomination?: boolean;
  onCloseAutoOpen?: () => void;
}

export const STFTab: React.FC<STFTabProps> = ({
  state,
  onHarmonizeSTF,
  onUpdateState,
  onJudicializeLaw,
  autoOpenNomination,
  onCloseAutoOpen
}) => {
  const [selectedJusticeForAudience, setSelectedJusticeForAudience] = useState<STFJustice | null>(null);
  const [isJuristasModalOpen, setIsJuristasModalOpen] = useState(false);
  const [isNominationModalOpen, setIsNominationModalOpen] = useState(false);
  const [selectedJuristForNomination, setSelectedJuristForNomination] = useState<Jurist | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [expandedLawId, setExpandedLawId] = useState<string | null>(null);

  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [dossierPolitician, setDossierPolitician] = useState<any>(null);

  const openDossier = (just: STFJustice) => {
    sound.playClick();
    
    // Garante que o ministro do STF tenha seus traços polidos atualizados
    const currentTraits = ensureSTFJusticeTraits(just, !!just.aposentado);
    
    // Hash do id para gerar um characterId numérico único se ausente
    const charId = just.characterId || Math.abs(String(just.id).split('').reduce((acc, char) => {
      acc = ((acc << 5) - acc) + char.charCodeAt(0);
      return acc & acc;
    }, 0)) % 10000 + 4000;

    setDossierPolitician({
      characterId: charId,
      nome: just.nome,
      foto: just.foto,
      partido: 'STF',
      cargo: just.aposentado ? `Ministro Aposentado do STF` : `Ministro do STF (Indicado por ${just.indicadoPor})`,
      idade: just.idade,
      biografia: just.biografia || `Ministro do Supremo Tribunal Federal de perfil ${just.perfil}.`,
      traits: currentTraits,
      titleId: TITLE_IDS.TITLE_STF_JUSTICE,
    });
    setIsDossierOpen(true);
  };

  React.useEffect(() => {
    if (autoOpenNomination) {
      setIsNominationModalOpen(true);
    }
  }, [autoOpenNomination]);

  const judicializedLaws = (state.leis || []).filter(
    l => l.status === 'judicializada_stf' || (l.judicializada && (l.mesesRestantesSTF || 0) > 0)
  );

  const judgedLaws = (state.leis || []).filter(l => l.plenarioVotacaoSTF !== undefined);

  const eligibleForJudicialization = (state.leis || []).filter(
    l => (l.status === 'vetada' || l.status === 'aprovada' || l.status === 'aguardando_sancao') && !l.judicializada
  );

  const vagasAbertas = state.stf.vagasAbertas ?? Math.max(0, 11 - state.stf.ministros.length);
  const processoEmAndamento = state.stf.processoIndicacao;
  const aposentados = state.stf.ministrosAposentados || [];

  const handleRetireVoluntarily = (just: STFJustice) => {
    sound.playClick();
    const res = retireJusticeVoluntarily(state, just.id);
    if (res.success && onUpdateState) {
      onUpdateState(res.state);
      setFeedbackMessage(res.message);
      setTimeout(() => setFeedbackMessage(null), 5000);
    } else {
      setFeedbackMessage(res.message);
      setTimeout(() => setFeedbackMessage(null), 5000);
    }
  };

  const handleOpenNominationWithJurist = (jurist: Jurist) => {
    setSelectedJuristForNomination(jurist);
    setIsNominationModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="text-amber-400" size={24} />
            <h1 className="text-xl font-bold font-cinzel text-slate-100">
              Supremo Tribunal Federal & Judicialização Constitucional
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Guardião da Constituição de 1988 (Art. 101 e 102). O Presidente indica os Ministros com aprovação por maioria absoluta do Senado Federal (41 votos) após sabatina na CCJ. Aposentadoria compulsória automática aos 75 anos (Art. 40 da CF/88).
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-slate-950 px-4 py-2 rounded-lg border border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 block font-mono">Clima Institucional</span>
            <strong className={`font-mono text-base ${
              state.stf.climaHarmonia >= 70 ? 'text-emerald-400' :
              state.stf.climaHarmonia >= 45 ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {state.stf.climaHarmonia}%
            </strong>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsJuristasModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-all cursor-pointer flex items-center gap-1.5"
          >
            <BookOpen size={14} />
            <span>Banco de Juristas ({(state.bancoJuristas || JURISTAS_DATABASE).length})</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onHarmonizeSTF();
            }}
            className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles size={14} />
            <span>Jantar Institucional (+15%)</span>
          </button>
        </div>
      </div>

      {/* Mensagem de Feedback */}
      {feedbackMessage && (
        <div className="p-4 bg-amber-950/60 border border-amber-500/50 rounded-xl text-amber-200 text-xs flex items-center gap-3 shadow-md">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* BANNER DE VAGA ABERTA OU PROCESSO DE INDICAÇÃO EM ANDAMENTO */}
      {(vagasAbertas > 0 || processoEmAndamento) && (
        <div className="bg-gradient-to-r from-amber-950/90 via-slate-900 to-amber-950/90 border-2 border-amber-500/60 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-amber-500/20 border border-amber-500/40 rounded-2xl text-amber-400 shadow-inner">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-amber-500/30 text-amber-300 font-mono font-bold px-2 py-0.5 rounded border border-amber-500/40">
                  {processoEmAndamento ? 'RITO CONSTITUCIONAL EM ANDAMENTO' : 'VAGA ABERTA NO STF'}
                </span>
                <span className="text-xs text-slate-400">Art. 101 da CRFB/88</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-100 mt-1">
                {processoEmAndamento
                  ? `Indicação de ${processoEmAndamento.jurista.nome} em tramitação no Senado Federal`
                  : `Há ${vagasAbertas} vaga(s) constitucional(is) aberta(s) no Supremo Tribunal Federal!`}
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                {processoEmAndamento
                  ? `Etapa Atual: ${processoEmAndamento.etapaAtual === 'sabatina_ccj' ? 'Sabatina na CCJ' : processoEmAndamento.etapaAtual === 'articulacao_plenario' ? 'Articulação Política' : 'Votação no Plenário'}`
                  : 'O Presidente da República deve indicar um jurista de notável saber e reputação ilibada para sabatina no Senado.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsNominationModalOpen(true);
            }}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-xl shadow-amber-950/60 flex items-center gap-2 transition-all cursor-pointer shrink-0 active:scale-95"
          >
            <UserPlus size={16} />
            <span>{processoEmAndamento ? 'Continuar Processo de Indicação' : 'Iniciar Indicação & Sabatina'}</span>
          </button>
        </div>
      )}

      {/* SEÇÃO 1: Fila de Processos Judicializados no STF (Tramitação do D20) */}
      <div className="bg-slate-900 rounded-xl p-5 border border-indigo-500/30 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Dices className="text-indigo-400" size={20} />
            <h2 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
              Ações em Tramitação no STF (Contagem do D20)
            </h2>
          </div>
          <span className="bg-indigo-950 text-indigo-300 text-xs px-2.5 py-1 rounded-full border border-indigo-800 font-mono font-bold">
            {judicializedLaws.length} Processo(s) Ativo(s)
          </span>
        </div>

        {judicializedLaws.length === 0 ? (
          <div className="p-6 bg-slate-950/60 rounded-xl text-center space-y-2 border border-slate-800">
            <Scale className="mx-auto text-slate-600" size={32} />
            <p className="text-xs text-slate-400">
              Nenhuma pauta está judicializada no STF no momento. Você pode judicializar projetos de lei vetados ou aprovados através das opções abaixo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {judicializedLaws.map(law => {
              const autor = law.autorJudicializacao;
              const isOposicao = autor?.lado === 'oposicao';
              const isBase = autor?.lado === 'base';

              return (
                <div
                  key={law.id}
                  className="bg-slate-950 p-4 rounded-xl border border-indigo-500/40 space-y-3 relative overflow-hidden shadow"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold">
                          {autor?.tipoAcao || 'ADI'} &bull; Art. 102, I, 'a' CF/88
                        </span>
                        {autor ? (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold font-mono ${
                            isOposicao
                              ? 'bg-rose-950 text-rose-300 border border-rose-800'
                              : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          }`}>
                            Autor: {autor.partidoSigla} ({isOposicao ? 'Oposição' : 'Base Aliada'})
                          </span>
                        ) : (
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-bold font-mono bg-blue-950 text-blue-300 border border-blue-800">
                            Autor: Advocacia-Geral da União (AGU)
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-slate-100 text-sm mt-1">{law.titulo}</h3>
                    </div>

                    <div className="p-2 bg-indigo-950 border border-indigo-500/60 rounded-xl text-center shrink-0">
                      <span className="text-[9px] text-indigo-300 block font-mono font-bold">DADO D20</span>
                      <strong className="text-amber-400 font-mono text-base">{law.d20Rolado}</strong>
                    </div>
                  </div>

                  {/* Alerta de Liminar Suspensa */}
                  {law.liminarConcedida && (
                    <div className="bg-amber-950/50 border border-amber-500/40 p-2 rounded text-[11px] text-amber-200 flex items-start gap-1.5">
                      <Scale size={14} className="text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Medida Cautelar Deferida:</strong> Eficácia suspensa monocraticamente pelo Relator até a deliberação do Plenário de 11 Ministros.
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Clock size={14} className="text-indigo-400" />
                      <span>Tempo Restante:</span>
                    </div>
                    <strong className="font-mono text-amber-300 font-bold">
                      {law.mesesRestantesSTF} mês(es)
                    </strong>
                  </div>

                  <p className="text-[11px] text-slate-300 bg-slate-900 p-2.5 rounded border border-slate-800">
                    <strong className="text-slate-400 block text-[10px] uppercase font-mono mb-0.5">Tese Constitucional Alegada:</strong>
                    {autor?.motivo || law.motivoVeto || 'Aguardando pauta do Relator para deliberação do Plenário de 11 Ministros.'}
                  </p>

                  <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                    <span>
                      {isOposicao
                        ? '⚡ Risco: 6+ votos SIM anulam a lei e impõem revés ao Planalto.'
                        : (isBase
                          ? '🛡️ Defesa: 6+ votos SIM anulam imposição do Congresso.'
                          : '⚖️ Julgamento de constitucionalidade da matéria.')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Option to Judicialize eligible bills */}
        {eligibleForJudicialization.length > 0 && onJudicializeLaw && (
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <span className="text-xs text-slate-400 font-bold block">
              Judicializar Outras Pautas Vetadas/Aprovadas no STF:
            </span>
            <div className="flex flex-wrap gap-2">
              {eligibleForJudicialization.map(law => (
                <button
                  key={law.id}
                  onClick={() => {
                    sound.playClick();
                    onJudicializeLaw(law.id);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                >
                  <Scale size={13} />
                  <span>Judicializar "{law.titulo.substring(0, 30)}..."</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SEÇÃO ESPECIAL: Denúncias Criminais da PGR em Julgamento no STF */}
      {(() => {
        const denunciasSTF = [
          ...(state.inqueritosMPF || []),
          ...(state.historicoInqueritosMPF || [])
        ].filter(inq => 
          inq.status === 'denuncia_enviada_stf' ||
          inq.status === 'julgado_condenado' ||
          inq.status === 'julgado_absolvido'
        ).reduce((acc, current) => {
          const x = acc.find(item => item.id === current.id);
          if (!x) return acc.concat([current]);
          return acc;
        }, [] as typeof state.inqueritosMPF);

        if (!denunciasSTF || denunciasSTF.length === 0) return null;

        return (
          <div className="bg-slate-900 rounded-xl p-5 border border-rose-500/40 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Gavel className="text-rose-400" size={22} />
                <div>
                  <h2 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
                    Denúncias Criminais da PGR Remetidas ao Plenário do STF
                  </h2>
                  <p className="text-xs text-slate-400">
                    Ações penais contra autoridades com foro por prerrogativa de função. Processos remetidos pela PGR após a conclusão dos inquéritos.
                  </p>
                </div>
              </div>
              <span className="bg-rose-950 text-rose-300 text-xs px-2.5 py-1 rounded-full border border-rose-800 font-mono font-bold">
                {denunciasSTF.length} Ação(ões) no STF
              </span>
            </div>

            <div className="space-y-3">
              {denunciasSTF.map(inq => (
                <div 
                  key={inq.id}
                  className={`p-4 rounded-xl border space-y-3 ${
                    inq.status === 'denuncia_enviada_stf'
                      ? 'bg-rose-950/40 border-rose-600 shadow-lg animate-pulse'
                      : inq.status === 'julgado_condenado'
                      ? 'bg-red-950/50 border-red-700'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                        inq.status === 'denuncia_enviada_stf' ? 'bg-rose-950 text-rose-300 border border-rose-700' :
                        inq.status === 'julgado_condenado' ? 'bg-red-900 text-red-100 border border-red-700' :
                        'bg-blue-950 text-blue-300 border border-blue-800'
                      }`}>
                        {inq.status === 'denuncia_enviada_stf' ? '⚖️ Em Pauta no Plenário' :
                         inq.status === 'julgado_condenado' ? '🚨 Condenado & Cassado' : '⚠️ Absolvido'}
                      </span>
                      <strong className="text-slate-100 text-sm">
                        {inq.ministroNome} ({inq.ministerioNome})
                      </strong>
                      {inq.partidoSigla && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono">
                          {inq.partidoSigla}
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] font-mono text-slate-400">
                      Montante sob Suspeita: <strong className="text-amber-400">R$ {inq.valorTotalDesviadoMi} Mi</strong>
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-serif">{inq.faseDescricao}</p>

                  {/* Beneficiários Descobertos */}
                  {inq.nomesDeputadosBeneficiados && inq.nomesDeputadosBeneficiados.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/60">
                      <span className="text-[11px] text-rose-400 font-bold block mb-1">
                        Parlamentares Envolvidos na Denúncia:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {inq.nomesDeputadosBeneficiados.map((dep, dIdx) => (
                          <span
                            key={dIdx}
                            className="text-[10px] px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800 font-mono"
                          >
                            ⚠️ {dep}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Plenário do STF: Votação dos 11 Ministros */}
                  {inq.votosSTF && (
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                        <span className="font-bold text-slate-200 flex items-center gap-1.5">
                          <Vote size={14} className="text-amber-400" /> Votação do Plenário de 11 Ministros
                        </span>
                        <span className="font-mono font-bold text-slate-300">
                          {inq.votosSTF.condena} Condenações &bull; {inq.votosSTF.absolve} Absolvições
                        </span>
                      </div>
                      
                      <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                        {inq.votosSTF.detalhes.map((v, vIdx) => (
                          <div key={vIdx} className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-300">{v.ministroNome}:</span>
                            <span className={`font-mono font-bold ${v.voto === 'condena' ? 'text-rose-400' : 'text-cyan-400'}`}>
                              {v.voto === 'condena' ? '🔴 CONDENA' : '🔵 ABSOLVE'}
                            </span>
                          </div>
                        ))}
                      </div>

                      {inq.status === 'julgado_condenado' ? (
                        <div className="text-[11px] text-red-400 font-bold pt-1 border-t border-slate-800">
                          🚨 VEREDITO DO SUPREMO: Formada maioria de {inq.votosSTF.condena} votos pela condenação (mínimo de 6). Perda sumária do cargo público e cassação de mandatos determinada!
                        </div>
                      ) : inq.status === 'julgado_absolvido' ? (
                        <div className="text-[11px] text-amber-400 font-bold pt-1 border-t border-slate-800">
                          ⚠️ VEREDITO DO SUPREMO: Absolvido por não atingir a maioria de 6 votos ({inq.votosSTF.condena} Condenações x {inq.votosSTF.absolve} Absolvições). Recebem a marca de [Acusado de Roubo].
                        </div>
                      ) : (
                        <div className="text-[11px] text-rose-300 font-bold pt-1 border-t border-slate-800">
                          ⚖️ EM JULGAMENTO NO PLENÁRIO: Processo em votação pelos 11 Ministros (Exige maioria de 6 votos para cassação).
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* SEÇÃO 2: Os 11 Ministros do STF & Audiências Individuais no Planalto */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-100 text-base font-cinzel flex items-center gap-2">
              <Users size={20} className="text-amber-400" />
              Plenário do STF: {state.stf.ministros.length}/11 Ministros Ativos
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cada Ministro vota conforme seu perfil e alinhamento com o Governo. Aposentadoria compulsória aos 75 anos (PEC da Bengala).
            </p>
          </div>

          {vagasAbertas > 0 && (
            <button
              onClick={() => {
                sound.playClick();
                setIsNominationModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow cursor-pointer transition-all"
            >
              <UserPlus size={14} />
              <span>Preencher {vagasAbertas} Vaga(s)</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.stf.ministros.map((just) => {
            const anosAte75 = 75 - just.idade;
            const isQuaseAposentando = anosAte75 <= 5;
            const isElegivelVoluntaria = just.idade >= 65;

            return (
              <div
                key={just.id}
                className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3 shadow hover:border-indigo-500/50 hover:bg-slate-900/95 transition-all duration-200 flex flex-col justify-between group"
              >
                <div 
                  onClick={() => openDossier(just)}
                  className="space-y-3 cursor-pointer"
                  title="Clique para abrir o Dossiê do Ministro"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar src={just.foto} name={just.nome} className="w-12 h-12 rounded-xl border border-slate-700 group-hover:scale-105 transition-transform duration-200" />
                      <div>
                        <h3 className="font-bold text-slate-100 text-xs sm:text-sm flex items-center gap-1 flex-wrap">
                          <span>{just.nome}</span>
                          {state.debugMode && <DebugBadge id={just.characterId || just.id} />}
                        </h3>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {just.idade} anos &bull; Indicado por {just.indicadoPor}
                        </span>
                      </div>
                    </div>

                    <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border font-bold ${
                      just.perfil === 'progressista' ? 'bg-indigo-950 text-indigo-300 border-indigo-800' :
                      just.perfil === 'garantista' ? 'bg-cyan-950 text-cyan-300 border-cyan-800' :
                      just.perfil === 'conservador' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                      just.perfil === 'punibilista' ? 'bg-rose-950 text-rose-300 border-rose-800' :
                      just.perfil === 'tecnico' ? 'bg-blue-950 text-blue-300 border-blue-800' :
                      'bg-emerald-950 text-emerald-300 border-emerald-800'
                    }`}>
                      {just.perfil}
                    </span>
                  </div>

                  {/* Indicador de Aposentadoria Compulsória aos 75 anos */}
                  <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Aposentadoria Compulsória:</span>
                      <span className={`font-mono font-bold ${isQuaseAposentando ? 'text-amber-400' : 'text-slate-300'}`}>
                        {anosAte75 > 0 ? `Em ${anosAte75} ano(s) (aos 75)` : 'Imediata'}
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${just.idade >= 73 ? 'bg-rose-500' : just.idade >= 70 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                        style={{ width: `${Math.min(100, ((just.idade - 35) / 40) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Opinião / Alinhamento:</span>
                    <strong className={`font-mono text-sm font-black ${
                      just.alinhamento >= 70 ? 'text-emerald-400' :
                      just.alinhamento >= 45 ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {just.alinhamento}%
                    </strong>
                  </div>
                </div>

                <div className="space-y-2 mt-2">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setSelectedJusticeForAudience(just);
                    }}
                    className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-slate-700 shadow cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <MessageSquare size={13} />
                    <span>Agendar Audiência no Planalto</span>
                  </button>

                  {isElegivelVoluntaria && (
                    <button
                      onClick={() => handleRetireVoluntarily(just)}
                      className="w-full py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[11px] border border-slate-800 transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Negociar Aposentadoria Voluntária ({just.idade} anos)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SEÇÃO 3: Galeria de Ministros Aposentados do STF */}
      {aposentados.length > 0 && (
        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <History className="text-slate-400" size={20} />
            <div>
              <h2 className="font-bold text-slate-100 text-base font-cinzel">
                Galeria de Ministros Aposentados do STF
              </h2>
              <p className="text-xs text-slate-400">
                Histórico de magistrados que cumpriram seu dever constitucional e deixaram o Pleno da Corte.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {aposentados.map((ap, idx) => (
              <div 
                key={idx} 
                onClick={() => openDossier(ap)}
                className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3 cursor-pointer hover:border-indigo-500/50 hover:bg-slate-950/90 transition-all duration-200 group"
                title="Clique para abrir o Dossiê do Ministro Aposentado"
              >
                <Avatar src={ap.foto} name={ap.nome} className="w-10 h-10 rounded-xl opacity-75 grayscale group-hover:scale-105 transition-transform duration-200" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-200 text-xs truncate">{ap.nome}</h4>
                  <span className="text-[10px] text-slate-400 block font-mono">
                    Aposentadoria: {ap.dataAposentadoria?.motivo === 'compulsoria_75' ? 'Compulsória (75 anos)' : 'Voluntária'}
                  </span>
                  <span className="text-[10px] text-amber-400/80 font-mono block">
                    Mês {ap.dataAposentadoria?.mes}, Ano {ap.dataAposentadoria?.ano}
                  </span>
                  {ap.retornouAoBanco ? (
                    <span className="inline-flex items-center gap-1 text-[9px] font-mono text-emerald-400 font-bold mt-1 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/60">
                      🔄 No Banco de Juristas (50 anos)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[9px] font-mono text-cyan-400 mt-1 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/60">
                      ⏳ Volta ao Banco no Ano Seguinte
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEÇÃO 4: Histórico de Sentenças do Plenário do STF (11 Votos) */}
      {judgedLaws.length > 0 && (
        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Gavel className="text-amber-400" size={20} />
            <h2 className="font-bold text-slate-100 text-base font-cinzel">
              Histórico de Sentenças do Plenário (11 Votos)
            </h2>
          </div>

          <div className="space-y-3">
            {judgedLaws.map(law => {
              const res = law.plenarioVotacaoSTF!;
              const autor = law.autorJudicializacao;
              const isOposicao = autor?.lado === 'oposicao';
              const isBase = autor?.lado === 'base';

              let badgeText = '';
              let badgeStyle = '';

              if (isOposicao) {
                if (res.resultado === 'procedente') {
                  badgeText = 'PROCEDENTE (Lei Anulada / Derrota do Planalto)';
                  badgeStyle = 'bg-rose-950 text-rose-300 border border-rose-800';
                } else {
                  badgeText = 'IMPROCEDENTE (Lei Declarada Constitucional / Vitória do Planalto)';
                  badgeStyle = 'bg-emerald-950 text-emerald-300 border border-emerald-800';
                }
              } else if (isBase) {
                if (res.resultado === 'procedente') {
                  badgeText = 'PROCEDENTE (Promulgação do Congresso Anulada / Vitória do Planalto)';
                  badgeStyle = 'bg-emerald-950 text-emerald-300 border border-emerald-800';
                } else {
                  badgeText = 'IMPROCEDENTE (Lei do Congresso Mantida / Derrota do Planalto)';
                  badgeStyle = 'bg-rose-950 text-rose-300 border border-rose-800';
                }
              } else {
                if (res.resultado === 'procedente') {
                  badgeText = 'PROCEDENTE (Vitória do Planalto)';
                  badgeStyle = 'bg-emerald-950 text-emerald-300 border border-emerald-800';
                } else {
                  badgeText = 'IMPROCEDENTE (Mantido Congresso)';
                  badgeStyle = 'bg-rose-950 text-rose-300 border border-rose-800';
                }
              }

              const isExpanded = expandedLawId === law.id;

              return (
                <div key={law.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs transition-all">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                        <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">
                          {autor?.tipoAcao || 'ADI'}
                        </span>
                        {autor && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-semibold">
                            Autor: {autor.partidoSigla} ({isOposicao ? 'Oposição' : 'Base'})
                          </span>
                        )}
                      </div>
                      <strong className="text-slate-200 font-bold text-sm">{law.titulo}</strong>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${badgeStyle}`}>
                      {badgeText}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-slate-400 font-mono flex-wrap border-t border-slate-900 pt-2">
                    <span>Placar Final: <strong className="text-slate-100">{res.placarSim} SIM</strong> x <strong className="text-slate-100">{res.placarNao} NÃO</strong> &bull; Julgado no Mês {res.mesJulgamento}, Ano {res.anoJulgamento}</span>

                    <button
                      onClick={() => {
                        sound.playClick();
                        setExpandedLawId(isExpanded ? null : law.id);
                      }}
                      className="text-amber-400 hover:text-amber-300 font-bold font-sans text-xs underline cursor-pointer flex items-center gap-1"
                    >
                      <Vote size={13} />
                      <span>{isExpanded ? 'Ocultar Votos dos 11 Ministros' : 'Ver Acórdão & Votos dos 11 Ministros'}</span>
                    </button>
                  </div>

                  {/* Detalhes dos 11 Votos do Plenário */}
                  {isExpanded && res.detalhesVotos && (
                    <div className="pt-2 border-t border-slate-800 space-y-2 bg-slate-900/60 p-3 rounded-lg mt-2">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 text-[11px] text-slate-400 font-bold">
                        <span>Fundamentação Constitucional & Voto Individual (3 Pilares: Aprovação, Relação e Ideologia)</span>
                        <span className="font-mono">{res.detalhesVotos.length} Ministros</span>
                      </div>

                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {res.detalhesVotos.map((v, vIdx) => {
                          const isSim = v.voto === 'sim';
                          return (
                            <div key={vIdx} className="bg-slate-950 p-2.5 rounded border border-slate-800 space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-slate-200">{v.ministroNome}</span>
                                <span className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${
                                  isSim ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                                }`}>
                                  {isSim ? '🟢 Voto SIM (Procedência)' : '🔵 Voto NÃO (Improcedência)'}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 font-serif leading-relaxed">
                                {v.justificativa}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal de Audiência com Ministro */}
      {selectedJusticeForAudience && (
        <MinisterAudienceModal
          just={selectedJusticeForAudience}
          state={state}
          onClose={() => setSelectedJusticeForAudience(null)}
          onUpdateState={(newState) => {
            if (onUpdateState) {
              onUpdateState(newState);
            }
          }}
        />
      )}

      {/* Modal do Banco de Juristas */}
      <JuristasDatabaseModal
        isOpen={isJuristasModalOpen}
        onClose={() => setIsJuristasModalOpen(false)}
        onSelectForSTF={handleOpenNominationWithJurist}
        vagasSTF={vagasAbertas}
        juristasList={state.bancoJuristas || JURISTAS_DATABASE}
      />

      {/* Modal de Indicação e Sabatina do STF */}
      <STFNominationModal
        isOpen={isNominationModalOpen}
        onClose={() => {
          setIsNominationModalOpen(false);
          setSelectedJuristForNomination(null);
          if (onCloseAutoOpen) onCloseAutoOpen();
        }}
        state={state}
        onUpdateState={(newState) => {
          if (onUpdateState) {
            onUpdateState(newState);
          }
        }}
        preSelectedJurist={selectedJuristForNomination}
      />

      <PoliticianDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        state={state}
        politician={dossierPolitician}
      />
    </div>
  );
};
