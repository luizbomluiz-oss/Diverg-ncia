import React, { useState, useEffect } from 'react';
import { GameState, PGRCandidate, PGRNominationProcess } from '../types';
import { Avatar } from './Avatar';
import { sound } from '../utils/audio';
import { INITIAL_PGR_CANDIDATES } from '../data/pgrDatabase';
import {
  createPGRNomination,
  answerPGRSabatinaQuestion,
  concludePGRCCJ,
  applyPGRPoliticalArticulation,
  votePGRSenatePlenary
} from '../utils/pgrLogic';
import {
  ShieldAlert,
  Users,
  Award,
  BookOpen,
  CheckCircle2,
  XCircle,
  Gavel,
  Scale,
  Sparkles,
  FileCheck,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Flame,
  ThumbsUp,
  ThumbsDown,
  Info
} from 'lucide-react';

interface PGRNominationModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  showToast: (msg: string) => void;
}

export const PGRNominationModal: React.FC<PGRNominationModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState,
  showToast
}) => {
  const [selectedCandidate, setSelectedCandidate] = useState<PGRCandidate | null>(null);
  const [filterMode, setFilterMode] = useState<'todos' | 'lista_triplice' | 'fora_da_lista' | 'reconducao'>('todos');
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [emendasBi, setEmendasBi] = useState<number>(1);
  const [reuniaoLideres, setReuniaoLideres] = useState<boolean>(true);
  const [pronunciamento, setPronunciamento] = useState<boolean>(false);
  const [isVotingAnimation, setIsVotingAnimation] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  const processo = state.pgr.processoIndicacao;

  useEffect(() => {
    if (!processo && INITIAL_PGR_CANDIDATES.length > 0) {
      setSelectedCandidate(INITIAL_PGR_CANDIDATES[0]);
    }
  }, [processo]);

  if (!isOpen) return null;

  // Gerar lista de candidatos disponíveis incluindo opção de recondução do atual
  const candidatesList: PGRCandidate[] = [...INITIAL_PGR_CANDIDATES];
  
  // Opção de recondução do atual PGR se for diferente da lista
  if (state.pgr.nome && !candidatesList.some(c => c.nome.toLowerCase() === state.pgr.nome.toLowerCase())) {
    candidatesList.unshift({
      id: 'pgr_reconducao_atual',
      nome: state.pgr.nome,
      cargoCarreira: 'Procurador-Geral da República em Exercício',
      idade: state.pgr.idade || 62,
      tempoCarreiraMPF: state.pgr.tempoCarreiraMPF || 30,
      origem: 'reconducao',
      perfil: state.pgr.perfil,
      alinhamentoGoverno: state.pgr.alinhamentoGoverno,
      autonomia: state.pgr.autonomia,
      reputacaoMPF: state.pgr.reputacaoMPF || 85,
      traits: ['Atual PGR', 'Recondução (Art. 128, §1º)', 'Experiência Institucional'],
      biografia: state.pgr.biografia || 'Atual Procurador-Geral da República. O Presidente pode reconduzi-lo para um novo mandato bienal de 2 anos, submetendo o nome a nova sabatina do Senado.',
      foto: state.pgr.foto
    });
  }

  const filteredCandidates = candidatesList.filter(c => {
    if (filterMode === 'lista_triplice') return c.origem.startsWith('lista_triplice');
    if (filterMode === 'fora_da_lista') return c.origem === 'fora_da_lista';
    if (filterMode === 'reconducao') return c.origem === 'reconducao';
    return true;
  });

  // Handler para iniciar o processo de indicação
  const handleStartNomination = () => {
    if (!selectedCandidate) return;
    sound.playClick();

    const tipo = selectedCandidate.origem;
    const res = createPGRNomination(state, selectedCandidate, tipo);

    if (res.success) {
      onUpdateState(res.state);
      showToast(res.message);
      setFeedbackMsg({ tipo: 'sucesso', texto: res.message });
      setActiveQuestionIndex(0);
    } else {
      showToast(`⚠️ ${res.message}`);
      setFeedbackMsg({ tipo: 'erro', texto: res.message });
    }
  };

  // Handler para responder pergunta da sabatina
  const handleAnswerQuestion = (questionId: string, optionId: string) => {
    if (!processo) return;
    sound.playClick();

    const updated = answerPGRSabatinaQuestion(processo, questionId, optionId);
    onUpdateState({
      ...state,
      pgr: {
        ...state.pgr,
        processoIndicacao: updated
      }
    });

    if (activeQuestionIndex < (processo.perguntasSabatina.length - 1)) {
      setActiveQuestionIndex(prev => prev + 1);
    }
  };

  // Handler para concluir CCJ
  const handleConcludeCCJ = () => {
    if (!processo) return;
    sound.playClick();

    const updated = concludePGRCCJ(processo, state);
    onUpdateState({
      ...state,
      pgr: {
        ...state.pgr,
        processoIndicacao: updated
      }
    });

    if (updated.resultadoCCJ?.aprovado) {
      sound.playVictory();
      showToast(`🏛️ Parecer da CCJ Aprovado por ${updated.resultadoCCJ.votosSim} a ${updated.resultadoCCJ.votosNao}!`);
    } else {
      sound.playDefeat();
      showToast(`⚠️ Parecer da CCJ Desfavorável (${updated.resultadoCCJ?.votosNao} contra)!`);
    }
  };

  // Handler para aplicar articulação política
  const handleApplyArticulation = () => {
    if (!processo) return;
    sound.playClick();

    const res = applyPGRPoliticalArticulation(processo, { emendasBi, reuniaoLideres, pronunciamentoPublico: pronunciamento }, state);
    if (res.success) {
      onUpdateState(res.state);
      showToast(res.message);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  // Handler para votação no Plenário do Senado
  const handleVoteSenatePlenary = () => {
    if (!processo) return;
    sound.playClick();
    setIsVotingAnimation(true);

    setTimeout(() => {
      setIsVotingAnimation(false);
      const res = votePGRSenatePlenary(processo, state);
      onUpdateState(res.state);

      if (res.success) {
        sound.playVictory();
        showToast(res.message);
      } else {
        sound.playDefeat();
        showToast(res.message);
      }
    }, 1800);
  };

  // Handler para reiniciar ou fechar
  const handleFinish = () => {
    sound.playClick();
    onClose();
  };

  const currentStep = processo ? processo.etapaAtual : 'selecao';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full p-4 sm:p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[92vh] flex flex-col justify-between">
        
        {/* Header Constitucional */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
              <ShieldAlert size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800 font-bold">
                  Art. 128, § 1º da CF/88
                </span>
                <span className="text-xs text-slate-400 font-mono">Mandato Constitucional de 2 Anos</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-cinzel text-slate-100">
                Escolha e Sabatina do Procurador-Geral da República
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 font-mono text-sm px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
          >
            ✕ Fechar
          </button>
        </div>

        {/* Stepper de Fases Constitucionais */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono">
          <div className={`p-2 rounded-lg border transition-all ${
            currentStep === 'selecao' ? 'bg-indigo-950 border-indigo-500 text-indigo-200 font-bold' :
            'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}>
            <span className="block text-[10px] text-slate-400">1. Indicação</span>
            <span>Art. 128, §1º</span>
          </div>

          <div className={`p-2 rounded-lg border transition-all ${
            currentStep === 'sabatina_ccj' ? 'bg-indigo-950 border-indigo-500 text-indigo-200 font-bold' :
            (processo && (processo.resultadoCCJ || currentStep === 'articulacao_plenario' || currentStep === 'votacao_plenario' || currentStep === 'concluido')) ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' :
            'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}>
            <span className="block text-[10px] text-slate-400">2. Sabatina CCJ</span>
            <span>Art. 52, III, 'e'</span>
          </div>

          <div className={`p-2 rounded-lg border transition-all ${
            currentStep === 'articulacao_plenario' ? 'bg-indigo-950 border-indigo-500 text-indigo-200 font-bold' :
            (processo && (currentStep === 'votacao_plenario' || currentStep === 'concluido')) ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' :
            'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}>
            <span className="block text-[10px] text-slate-400">3. Articulação</span>
            <span>Lideranças</span>
          </div>

          <div className={`p-2 rounded-lg border transition-all ${
            currentStep === 'votacao_plenario' || currentStep === 'concluido' || currentStep === 'rejeitado' ? 'bg-indigo-950 border-indigo-500 text-indigo-200 font-bold' :
            'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}>
            <span className="block text-[10px] text-slate-400">4. Plenário</span>
            <span>Maioria Absoluta</span>
          </div>
        </div>

        {/* Content Area */}
        <div className="overflow-y-auto max-h-[58vh] pr-1 space-y-4">
          
          {/* FASE 1: SELEÇÃO DO CANDIDATO */}
          {currentStep === 'selecao' && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-start gap-3">
                  <Info className="text-indigo-400 shrink-0 mt-0.5" size={18} />
                  <p className="text-xs text-slate-300 leading-relaxed">
                    A Constituição de 1988 estabelece que o Procurador-Geral da República é nomeado pelo Presidente da República <strong>dentre integrantes da carreira do MPU maiores de 35 anos</strong>, para mandato de <strong>2 anos</strong> (permitida a recondução), após aprovação por <strong>maioria absoluta do Senado Federal (41 votos)</strong>.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() => setFilterMode('todos')}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                      filterMode === 'todos' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    Todos os Candidatos ({candidatesList.length})
                  </button>
                  <button
                    onClick={() => setFilterMode('lista_triplice')}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                      filterMode === 'lista_triplice' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    🗳️ Lista Tríplice da ANPR
                  </button>
                  <button
                    onClick={() => setFilterMode('fora_da_lista')}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                      filterMode === 'fora_da_lista' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    ⚖️ Fora da Lista (Prerrogativa CF/88)
                  </button>
                  <button
                    onClick={() => setFilterMode('reconducao')}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                      filterMode === 'reconducao' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    🔄 Recondução do Atual PGR
                  </button>
                </div>
              </div>

              {/* Grid de Candidatos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredCandidates.map(cand => {
                  const isSelected = selectedCandidate?.id === cand.id;
                  return (
                    <div
                      key={cand.id}
                      onClick={() => setSelectedCandidate(cand)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all space-y-3 ${
                        isSelected
                          ? 'bg-indigo-950/70 border-indigo-500 shadow-xl ring-2 ring-indigo-500/40'
                          : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar src={cand.foto} name={cand.nome} className="w-14 h-14 rounded-full text-base border-2 border-indigo-500/40 shrink-0" />
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="font-bold text-slate-100 text-sm truncate">{cand.nome}</h3>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              cand.origem === 'lista_triplice_1' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                              cand.origem.startsWith('lista_triplice') ? 'bg-indigo-950 text-indigo-300 border border-indigo-800' :
                              cand.origem === 'reconducao' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                              'bg-amber-950 text-amber-300 border border-amber-800'
                            }`}>
                              {cand.origem === 'lista_triplice_1' ? '1º Lista Tríplice' :
                               cand.origem === 'lista_triplice_2' ? '2º Lista Tríplice' :
                               cand.origem === 'lista_triplice_3' ? '3º Lista Tríplice' :
                               cand.origem === 'reconducao' ? 'Recondução' : 'Fora da Lista'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono truncate">{cand.cargoCarreira} &bull; {cand.idade} anos</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {cand.traits.map((t, idx) => (
                              <span key={`pgr-cand-trait-${t}-${idx}`} className="text-[9px] bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 italic line-clamp-2">
                        "{cand.biografia}"
                      </p>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono text-center">
                        <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                          <span className="text-slate-400 block text-[10px]">Alinhamento</span>
                          <strong className={cand.alinhamentoGoverno >= 70 ? 'text-emerald-400' : 'text-amber-400'}>
                            {cand.alinhamentoGoverno}%
                          </strong>
                        </div>
                        <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                          <span className="text-slate-400 block text-[10px]">Autonomia</span>
                          <strong className="text-indigo-400">{cand.autonomia}%</strong>
                        </div>
                        <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                          <span className="text-slate-400 block text-[10px]">Prestígio MPF</span>
                          <strong className="text-amber-300">{cand.reputacaoMPF}%</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* FASE 2: SABATINA NA CCJ DO SENADO */}
          {currentStep === 'sabatina_ccj' && processo && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar src={processo.candidato.foto} name={processo.candidato.nome} className="w-12 h-12 rounded-full border border-indigo-500/50" />
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">{processo.candidato.nome}</h3>
                    <p className="text-xs text-slate-400 font-mono">Arguição Pública na CCJ do Senado (27 Senadores)</p>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <span className="text-[11px] text-slate-400 block">Score da Sabatina</span>
                  <strong className="text-lg text-amber-400">{processo.scoreCCJ} / 100</strong>
                </div>
              </div>

              {/* Perguntas da Sabatina */}
              <div className="space-y-4">
                {processo.perguntasSabatina.map((pergunta, idx) => {
                  const isCurrent = idx === activeQuestionIndex;
                  const isAnswered = pergunta.respostaEscolhidaId !== undefined;

                  return (
                    <div
                      key={pergunta.id}
                      className={`p-4 rounded-xl border transition-all space-y-3 ${
                        isCurrent
                          ? 'bg-slate-900 border-indigo-500/80 shadow-md'
                          : isAnswered
                          ? 'bg-slate-950/60 border-slate-800 opacity-90'
                          : 'bg-slate-950/40 border-slate-900 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold uppercase">
                              Pergunta {idx + 1} de {processo.perguntasSabatina.length}
                            </span>
                            <span className="text-xs text-slate-400 font-semibold">{pergunta.tema}</span>
                          </div>
                          <p className="text-xs text-slate-300 font-mono mt-1">
                            {pergunta.senadorNome} ({pergunta.senadorPartido})
                          </p>
                        </div>

                        {isAnswered && (
                          <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 font-bold flex items-center gap-1">
                            <CheckCircle2 size={12} /> Respondida
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed font-serif italic bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        "{pergunta.pergunta}"
                      </p>

                      <div className="space-y-2 pt-1">
                        {pergunta.opcoesResposta.map(opt => {
                          const isChosen = pergunta.respostaEscolhidaId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              disabled={isAnswered}
                              onClick={() => handleAnswerQuestion(pergunta.id, opt.id)}
                              className={`w-full p-3 rounded-lg text-left transition-all border flex flex-col gap-1 cursor-pointer ${
                                isChosen
                                  ? 'bg-indigo-950/80 border-indigo-500 text-slate-100 ring-1 ring-indigo-500'
                                  : isAnswered
                                  ? 'bg-slate-950 border-slate-800/60 text-slate-400 cursor-not-allowed'
                                  : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs font-semibold">
                                <span>{opt.texto}</span>
                                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-bold ${
                                  opt.postura === 'institucional' ? 'bg-indigo-950 text-indigo-300' :
                                  opt.postura === 'garantista' ? 'bg-emerald-950 text-emerald-300' :
                                  opt.postura === 'operacionista' ? 'bg-amber-950 text-amber-300' :
                                  'bg-purple-950 text-purple-300'
                                }`}>
                                  {opt.postura}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 italic">{opt.descricao}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {processo.perguntasRespondidasCount >= processo.perguntasSabatina.length && (
                <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <strong className="text-slate-100 text-sm block">Arguição Pública Encerrada na CCJ</strong>
                    <p className="text-xs text-slate-400">Todos os senadores inquiriram o candidato. Pronto para votação do Parecer da CCJ.</p>
                  </div>
                  <button
                    onClick={handleConcludeCCJ}
                    className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer shrink-0"
                  >
                    Votar Parecer da CCJ (27 Senadores)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* FASE 3: ARTICULAÇÃO POLÍTICA NO SENADO */}
          {currentStep === 'articulacao_plenario' && processo && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gavel className="text-amber-400" size={20} />
                    <h3 className="font-bold text-slate-100 text-sm font-cinzel">
                      Parecer da CCJ Concluído & Articulação de Plenário
                    </h3>
                  </div>
                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded ${
                    processo.resultadoCCJ?.aprovado ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                  }`}>
                    {processo.resultadoCCJ?.votosSim} SIM x {processo.resultadoCCJ?.votosNao} NÃO na CCJ
                  </span>
                </div>
                <p className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-slate-800 italic">
                  "{processo.resultadoCCJ?.relato}"
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                  <Sparkles className="text-indigo-400" size={16} />
                  <span>Ações de Articulação com os 81 Senadores (Art. 128, § 1º)</span>
                </h4>
                <p className="text-xs text-slate-400">
                  Para ser nomeado PGR, o candidato necessita de <strong>Maioria Absoluta (mínimo de 41 votos SIM de 81 senadores)</strong> em votação secreta no Plenário do Senado Federal.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">Reunião de Emergência com Líderes Partidários</span>
                      <span className="text-[11px] text-slate-400">Garante fidelidade da base aliada e conquista senadores moderados do Centrão.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={reuniaoLideres}
                      onChange={e => setReuniaoLideres(e.target.checked)}
                      className="w-5 h-5 accent-indigo-500 rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">Pronunciamento em Cadeia Nacional de Rádio e TV</span>
                      <span className="text-[11px] text-slate-400">Defende publicamente o notável saber jurídico e a autonomia institucional do MPF.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={pronunciamento}
                      onChange={e => setPronunciamento(e.target.checked)}
                      className="w-5 h-5 accent-indigo-500 rounded cursor-pointer"
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-200">Liberação de Emendas Parlamentares Estratégicas</span>
                      <strong className="font-mono text-amber-400">R$ {emendasBi} Bilhões</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="3"
                      step="1"
                      value={emendasBi}
                      onChange={e => setEmendasBi(Number(e.target.value))}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>R$ 0 Bi (Sem emendas)</span>
                      <span>R$ 1 Bi (+6% Centrão)</span>
                      <span>R$ 2 Bi (+12% Centrão)</span>
                      <span>R$ 3 Bi (+18% Centrão)</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleApplyArticulation}
                  className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <span>Concluir Articulação e Chamar Votação Secreta em Plenário</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* FASE 4: VOTAÇÃO NO PLENÁRIO DO SENADO */}
          {(currentStep === 'votacao_plenario' || currentStep === 'concluido' || currentStep === 'rejeitado') && processo && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 text-center space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800 font-bold">
                    Art. 128, § 1º & Art. 52, III, 'e' da CF/88
                  </span>
                  <h3 className="text-base sm:text-lg font-bold font-cinzel text-slate-100">
                    Painel Eletrônico de Votação Secreta no Plenário do Senado
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Quórum Obrigatório: Maioria Absoluta (41 votos SIM de 81 senadores)
                  </p>
                </div>

                {isVotingAnimation ? (
                  <div className="p-8 space-y-3">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-mono text-indigo-300 animate-pulse">
                      Apurando votos secretos dos 81 senadores da República...
                    </p>
                  </div>
                ) : processo.resultadoPlenario ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                      <div className={`p-4 rounded-xl border text-center ${
                        processo.resultadoPlenario.aprovado ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}>
                        <span className="text-xs font-mono block">Votos SIM</span>
                        <strong className="text-3xl font-bold font-mono">{processo.resultadoPlenario.votosSim}</strong>
                        <span className="text-[10px] block mt-1">Min. 41 necessários</span>
                      </div>

                      <div className={`p-4 rounded-xl border text-center ${
                        !processo.resultadoPlenario.aprovado ? 'bg-rose-950/60 border-rose-500 text-rose-300' : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}>
                        <span className="text-xs font-mono block">Votos NÃO</span>
                        <strong className="text-3xl font-bold font-mono">{processo.resultadoPlenario.votosNao}</strong>
                        <span className="text-[10px] block mt-1">Rejeição</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 bg-slate-900/80 p-4 rounded-xl border border-slate-800 italic max-w-xl mx-auto">
                      "{processo.resultadoPlenario.relato}"
                    </p>

                    {processo.resultadoPlenario.aprovado ? (
                      <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs space-y-1">
                        <strong className="block text-sm font-cinzel">📜 Decreto Presidencial de Nomeação Promulgado!</strong>
                        <p>O novo Procurador-Geral da República assume o comando do MPU para o mandato constitucional de 2 anos (24 meses).</p>
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-200 text-xs space-y-1">
                        <strong className="block text-sm font-cinzel">❌ Indicação Rejeitada pelo Senado</strong>
                        <p>O Poder Executivo deverá indicar um novo nome dentre os integrantes da carreira do Ministério Público da União.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 space-y-4">
                    <p className="text-xs text-slate-300 max-w-md mx-auto">
                      A deliberação dos 81 senadores está pronta para ser aberta pela Mesa Diretora do Senado Federal.
                    </p>
                    <button
                      onClick={handleVoteSenatePlenary}
                      className="px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xl transition-all cursor-pointer"
                    >
                      Abrir Votação Secreta em Plenário
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <div className="text-xs font-mono text-slate-400">
            {selectedCandidate && currentStep === 'selecao' && (
              <span>Indicado: <strong className="text-slate-200">{selectedCandidate.nome}</strong> ({selectedCandidate.cargoCarreira})</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancelar
            </button>

            {currentStep === 'selecao' && (
              <button
                disabled={!selectedCandidate}
                onClick={handleStartNomination}
                className={`px-5 py-2 rounded-lg font-bold text-xs shadow transition-all flex items-center gap-1.5 ${
                  selectedCandidate
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>Enviar Mensagem Presidencial ao Senado</span>
                <ChevronRight size={14} />
              </button>
            )}

            {(currentStep === 'concluido' || currentStep === 'rejeitado') && (
              <button
                onClick={handleFinish}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow cursor-pointer"
              >
                Fechar e Retornar ao Gabinete
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
