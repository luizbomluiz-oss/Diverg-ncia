import React, { useState } from 'react';
import { GameState, Jurist, STFNominationProcess } from '../types';
import { JURISTAS_DATABASE } from '../data/juristasDatabase';
import {
  startSTFNomination,
  answerSabatinaQuestion,
  concludeSabatinaCCJ,
  executeSenadoPlenaryVote
} from '../utils/stfLogic';
import { Avatar } from './Avatar';
import {
  Scale,
  Award,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Send,
  Building,
  FileText,
  UserCheck,
  TrendingUp,
  Briefcase,
  ChevronRight,
  HelpCircle,
  Sparkles,
  Users,
  Vote,
  ShieldCheck,
  Coins,
  Radio,
  BookOpen
} from 'lucide-react';

interface STFNominationModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  preSelectedJurist?: Jurist | null;
}

export const STFNominationModal: React.FC<STFNominationModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState,
  preSelectedJurist
}) => {
  const [selectedJurist, setSelectedJurist] = useState<Jurist | null>(preSelectedJurist || null);
  const [filtroPerfil, setFiltroPerfil] = useState<string>('todos');
  const [buscaTexto, setBuscaTexto] = useState<string>('');
  const [activeStep, setActiveStep] = useState<'selecao' | 'sabatina' | 'articulacao' | 'plenario'>('selecao');

  // Articulação states
  const [emendasBi, setEmendasBi] = useState<number>(0.5);
  const [reuniaoLideres, setReuniaoLideres] = useState<boolean>(true);
  const [pronunciamentoPublico, setPronunciamentoPublico] = useState<boolean>(false);
  const [isVotingAnimation, setIsVotingAnimation] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  const processo = state.stf.processoIndicacao;
  const vagas = state.stf.vagasAbertas ?? Math.max(0, 11 - state.stf.ministros.length);

  // Sincroniza passo ativo com o processo caso exista
  React.useEffect(() => {
    if (processo) {
      if (processo.etapaAtual === 'sabatina_ccj') {
        setActiveStep('sabatina');
        setSelectedJurist(processo.jurista);
      } else if (processo.etapaAtual === 'articulacao_plenario') {
        setActiveStep('articulacao');
        setSelectedJurist(processo.jurista);
      } else if (processo.etapaAtual === 'votacao_plenario' || processo.etapaAtual === 'concluido' || processo.etapaAtual === 'rejeitado') {
        setActiveStep('plenario');
        setSelectedJurist(processo.jurista);
      }
    } else if (preSelectedJurist) {
      setSelectedJurist(preSelectedJurist);
      setActiveStep('selecao');
    }
  }, [processo, preSelectedJurist]);

  if (!isOpen) return null;

  // Lista de juristas filtrada
  const sourceJuristas = (state.bancoJuristas && state.bancoJuristas.length > 0) ? state.bancoJuristas : JURISTAS_DATABASE;
  const juristasFiltrados = sourceJuristas.filter(j => {
    // Não mostrar quem já é ministro ativo do STF
    const isAlreadyMinister = state.stf.ministros.some(m => m.nome.toLowerCase() === j.nome.toLowerCase());
    if (isAlreadyMinister) return false;

    if (filtroPerfil !== 'todos' && j.perfil !== filtroPerfil) return false;
    if (buscaTexto.trim() !== '') {
      const q = buscaTexto.toLowerCase();
      return (
        j.nome.toLowerCase().includes(q) ||
        j.cargoAtual.toLowerCase().includes(q) ||
        j.traits.some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleIniciarIndicacao = (juristaParaIndicar: Jurist) => {
    setFeedbackMsg(null);
    const res = startSTFNomination(state, juristaParaIndicar);
    if (res.success) {
      onUpdateState(res.state);
      setActiveStep('sabatina');
      setSelectedJurist(juristaParaIndicar);
    } else {
      setFeedbackMsg({ tipo: 'erro', texto: res.message });
    }
  };

  const handleResponderSabatina = (perguntaId: string, opcaoId: string) => {
    const res = answerSabatinaQuestion(state, perguntaId, opcaoId);
    onUpdateState(res.state);
  };

  const handleConcluirSabatinaCCJ = () => {
    const res = concludeSabatinaCCJ(state);
    onUpdateState(res.state);
    setActiveStep('articulacao');
  };

  const handleExecutarVotacaoPlenario = () => {
    setIsVotingAnimation(true);
    setTimeout(() => {
      const res = executeSenadoPlenaryVote(state, {
        emendasBi: emendasBi,
        reuniaoLideres: reuniaoLideres,
        pronunciamentoPublico: pronunciamentoPublico
      });
      onUpdateState(res.state);
      setIsVotingAnimation(false);
      setActiveStep('plenario');
    }, 1800);
  };

  const handleReiniciarProcesso = () => {
    const next = JSON.parse(JSON.stringify(state)) as GameState;
    next.stf.processoIndicacao = undefined;
    onUpdateState(next);
    setSelectedJurist(null);
    setActiveStep('selecao');
    setFeedbackMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 md:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/40 w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden text-slate-100">
        
        {/* Header Constitucional */}
        <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border-b border-amber-500/30 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#060911] border border-[#d4af37]/50 rounded-md text-[#d4af37]">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="stamp-official">🏛️ SABATINA CONSTITUCIONAL DE MINISTRO DO STF</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <h2 className="text-xl font-bold font-serif tracking-wider uppercase text-[#d4af37]">
                  Indicação do Supremo Tribunal Federal
                </h2>
                <span className="badge-executive">
                  Art. 101 da CRFB/88
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Competência privativa do Presidente da República com aprovação por maioria absoluta do Senado Federal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Barra de Progresso do Rito Constitucional */}
        <div className="bg-slate-950/80 border-b border-slate-800 px-6 py-3">
          <div className="flex items-center justify-between max-w-3xl mx-auto text-xs font-medium">
            <div className={`flex items-center gap-2 ${activeStep === 'selecao' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${activeStep === 'selecao' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800'}`}>1</div>
              <span>Indicação Presidencial</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600" />

            <div className={`flex items-center gap-2 ${activeStep === 'sabatina' ? 'text-amber-400 font-bold' : (processo?.resultadoCCJ ? 'text-emerald-400' : 'text-slate-500')}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${activeStep === 'sabatina' ? 'bg-amber-500 text-slate-950 font-bold' : (processo?.resultadoCCJ ? 'bg-emerald-600 text-white' : 'bg-slate-800')}`}>2</div>
              <span>Sabatina na CCJ</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600" />

            <div className={`flex items-center gap-2 ${activeStep === 'articulacao' ? 'text-amber-400 font-bold' : (processo?.resultadoPlenario ? 'text-emerald-400' : 'text-slate-500')}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${activeStep === 'articulacao' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800'}`}>3</div>
              <span>Articulação Política</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600" />

            <div className={`flex items-center gap-2 ${activeStep === 'plenario' ? 'text-amber-400 font-bold' : 'text-slate-500'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${activeStep === 'plenario' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800'}`}>4</div>
              <span>Plenário do Senado</span>
            </div>
          </div>
        </div>

        {/* Mensagens de Feedback */}
        {feedbackMsg && (
          <div className={`mx-6 mt-4 p-3 rounded-xl border flex items-center gap-3 text-sm ${feedbackMsg.tipo === 'erro' ? 'bg-rose-950/60 border-rose-500/40 text-rose-200' : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'}`}>
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{feedbackMsg.texto}</span>
          </div>
        )}

        {/* Conteúdo Principal */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* PASSO 1: SELEÇÃO DO JURISTA */}
          {activeStep === 'selecao' && (
            <div className="space-y-6">
              {/* Status de Vagas */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-500/10 rounded-lg text-amber-400 border border-amber-500/20">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-200">
                      Vagas Constitucionais Abertas no STF: <span className="text-amber-400 font-bold text-lg">{vagas}</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Composição do Pleno: {state.stf.ministros.length}/11 Ministros ativos
                    </p>
                  </div>
                </div>

                <div className="text-xs bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg text-slate-300">
                  ⚖️ Requisitos (Art. 101 CF/88): <strong>35 a 69 anos</strong>, Notável Saber Jurídico e Reputação Ilibada
                </div>
              </div>

              {/* Barra de Filtros e Busca */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <input
                  type="text"
                  placeholder="Buscar jurista por nome, cargo ou especialidade..."
                  value={buscaTexto}
                  onChange={e => setBuscaTexto(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 flex-1"
                />

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['todos', 'garantista', 'punibilista', 'corporativista', 'conservador', 'progressista', 'tecnico', 'governista'].map(p => (
                    <button
                      key={p}
                      onClick={() => setFiltroPerfil(p)}
                      className={`text-xs px-3 py-1.5 rounded-lg border capitalize whitespace-nowrap transition-colors ${filtroPerfil === p ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid de Candidatos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {juristasFiltrados.map(jurista => {
                  const isElegivelIdade = jurista.idade >= 35 && jurista.idade < 70;
                  const isSelected = selectedJurist?.id === jurista.id;

                  return (
                    <div
                      key={jurista.id}
                      onClick={() => setSelectedJurist(jurista)}
                      className={`cursor-pointer bg-slate-950/70 border rounded-xl p-4 transition-all hover:border-amber-500/50 flex flex-col justify-between ${isSelected ? 'border-amber-500 bg-amber-950/20 shadow-lg shadow-amber-950/30 ring-1 ring-amber-500/50' : 'border-slate-800'}`}
                    >
                      <div>
                        <div className="flex items-start gap-3">
                          <Avatar
                            src={jurista.foto}
                            alt={jurista.nome}
                            name={jurista.nome}
                            size="lg"
                            className="border-2 border-amber-500/40 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-bold text-slate-100 truncate">{jurista.nome}</h4>
                              <span className={`text-xs px-2 py-0.5 rounded font-mono ${isElegivelIdade ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30' : 'bg-rose-950/80 text-rose-400 border border-rose-500/30'}`}>
                                {jurista.idade} anos
                              </span>
                            </div>
                            <p className="text-xs text-amber-300/80 truncate font-medium">{jurista.cargoAtual}</p>
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded capitalize">
                                {jurista.perfil}
                              </span>
                              <span className="text-[11px] bg-indigo-950/60 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded">
                                Reputação: {jurista.reputacao}%
                              </span>
                              <span className="text-[11px] bg-emerald-950/60 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded">
                                Notório Saber: {jurista.competencia}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 mt-3 line-clamp-2 italic">
                          "{jurista.biografia}"
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="text-xs text-slate-500">
                          {isElegivelIdade ? (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> Requisitos CF/88 Atendidos
                            </span>
                          ) : (
                            <span className="text-rose-400 flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Inelegível ({jurista.idade < 35 ? '< 35 anos' : '≥ 70 anos'})
                            </span>
                          )}
                        </div>

                        <button
                          disabled={!isElegivelIdade || vagas <= 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleIniciarIndicacao(jurista);
                          }}
                          className={`text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${isElegivelIdade && vagas > 0 ? 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 shadow-md shadow-amber-950/40' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          Indicar ao STF
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PASSO 2: SABATINA NA CCJ DO SENADO */}
          {activeStep === 'sabatina' && processo && (
            <div className="space-y-6">
              {/* Cabeçalho do Jurista em Sabatina */}
              <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <Avatar
                    src={processo.jurista.foto}
                    alt={processo.jurista.nome}
                    name={processo.jurista.nome}
                    size="xl"
                    className="border-2 border-amber-400"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-500/30">
                        Indicado(a) Presidencial
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{processo.jurista.idade} anos</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-100">{processo.jurista.nome}</h3>
                    <p className="text-xs text-amber-300/90">{processo.jurista.cargoAtual}</p>
                    <p className="text-xs text-slate-400 mt-1">Perfil: <strong className="capitalize text-slate-200">{processo.jurista.perfil}</strong> | Reputação: {processo.jurista.reputacao}% | Saber Jurídico: {processo.jurista.competencia}%</p>
                  </div>
                </div>

                {/* Score da CCJ */}
                <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3.5 text-center min-w-[200px]">
                  <span className="text-xs text-slate-400 block mb-1">Apoio na CCJ (27 Senadores)</span>
                  <div className="text-2xl font-bold text-amber-400">
                    {processo.scoreCCJ}/100
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${processo.scoreCCJ}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Perguntas Respondidas: {processo.perguntasRespondidasCount}/{processo.perguntasSabatina.length}
                  </span>
                </div>
              </div>

              {/* Lista de Perguntas Constitucionais da CCJ */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Inquirição dos Senadores da Comissão de Constituição e Justiça
                </h4>

                {processo.perguntasSabatina.map((pergunta, idx) => {
                  const respondida = !!pergunta.respostaEscolhidaId;

                  return (
                    <div
                      key={pergunta.id}
                      className={`bg-slate-950/70 border rounded-xl p-5 space-y-3 transition-all ${respondida ? 'border-slate-700/70 bg-slate-900/30' : 'border-amber-500/40 bg-slate-900/70 shadow-md'}`}
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center justify-center border border-amber-500/30">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-bold text-slate-200">{pergunta.senadorNome}</span>
                          <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                            {pergunta.senadorPartido}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-amber-400/90">{pergunta.tema}</span>
                      </div>

                      <p className="text-sm text-slate-300 italic font-serif leading-relaxed">
                        "{pergunta.pergunta}"
                      </p>

                      {/* Opções de Resposta */}
                      <div className="space-y-2 pt-2">
                        <span className="text-xs text-slate-400 font-semibold block">Selecione a fundamentação do Indicado:</span>
                        {pergunta.opcoesResposta.map(opcao => {
                          const isSelected = pergunta.respostaEscolhidaId === opcao.id;

                          return (
                            <button
                              key={opcao.id}
                              onClick={() => handleResponderSabatina(pergunta.id, opcao.id)}
                              className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex flex-col gap-1 ${isSelected ? 'bg-amber-500/20 border-amber-500 text-amber-100 font-medium' : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-800/80'}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-slate-200">
                                  {isSelected && '✓ '} {opcao.texto}
                                </span>
                                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                                  {opcao.postura}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-400">{opcao.descricao}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Botão de Encerramento da CCJ */}
              <div className="pt-4 flex justify-end">
                <button
                  disabled={processo.perguntasRespondidasCount < processo.perguntasSabatina.length}
                  onClick={handleConcluirSabatinaCCJ}
                  className={`px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all ${processo.perguntasRespondidasCount >= processo.perguntasSabatina.length ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-950/50' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
                >
                  <Vote className="w-4 h-4" />
                  Proceder à Votação do Parecer da CCJ (27 Senadores)
                </button>
              </div>
            </div>
          )}

          {/* PASSO 3: ARTICULAÇÃO POLÍTICA ANTES DO PLENÁRIO */}
          {activeStep === 'articulacao' && processo && (
            <div className="space-y-6">
              {/* Resultado da CCJ */}
              <div className={`p-4 rounded-xl border flex items-center gap-4 ${processo.resultadoCCJ?.aprovado ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200' : 'bg-rose-950/60 border-rose-500/50 text-rose-200'}`}>
                {processo.resultadoCCJ?.aprovado ? (
                  <CheckCircle className="w-8 h-8 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-rose-400 shrink-0" />
                )}
                <div>
                  <h4 className="font-bold text-base">
                    Resultado da CCJ: {processo.resultadoCCJ?.votosSim} votos SIM vs {processo.resultadoCCJ?.votosNao} NÃO
                  </h4>
                  <p className="text-xs opacity-90">{processo.resultadoCCJ?.relato}</p>
                </div>
              </div>

              {/* Alerta Constitucional do Plenário */}
              <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-200 space-y-1">
                  <p className="font-bold">Quórum Constitucional no Plenário do Senado Federal (Art. 101, parágrafo único):</p>
                  <p className="text-slate-300">
                    A indicação exige <strong>MAIORIA ABSOLUTA</strong> do Senado Federal — ou seja, no mínimo <strong>41 votos favoráveis</strong> entre os 81 senadores da República.
                  </p>
                  <p className="text-slate-400">
                    Sua base no Senado atualmente conta com <strong>{state.congresso.senadoresBase} senadores</strong>. Articule para garantir o quórum!
                  </p>
                </div>
              </div>

              {/* Opções de Articulação */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-5">
                <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-400" />
                  Estratégias de Articulação do Palácio do Planalto
                </h4>

                {/* 1. Emendas Orçamentárias */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Coins className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-slate-200">Liberação de Emendas Parlamentares Extras ao Senado</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-amber-400">
                      R$ {emendasBi.toFixed(1)} Bi
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="2.5"
                    step="0.5"
                    value={emendasBi}
                    onChange={e => setEmendasBi(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Sem emendas adicionais</span>
                    <span>R$ 2.5 Bi (Atrai votos indecisos do Centrão)</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Saldo Livre do Tesouro: R$ {state.economia.orcamentoLivre.toFixed(1)} Bi
                  </p>
                </div>

                {/* 2. Reunião de Líderes */}
                <label className="flex items-center justify-between p-3.5 bg-slate-900/80 border border-slate-800 rounded-lg cursor-pointer hover:border-slate-700">
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">
                        Reunião Presidencial de Emergência com Líderes Partidários do Senado
                      </span>
                      <span className="text-[11px] text-slate-400">
                        O Presidente recebe as bancadas para firmar compromissos institucionais (+6 votos potenciais).
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={reuniaoLideres}
                    onChange={e => setReuniaoLideres(e.target.checked)}
                    className="w-4 h-4 accent-amber-500"
                  />
                </label>

                {/* 3. Pronunciamento Público */}
                <label className="flex items-center justify-between p-3.5 bg-slate-900/80 border border-slate-800 rounded-lg cursor-pointer hover:border-slate-700">
                  <div className="flex items-center gap-3">
                    <Radio className="w-4 h-4 text-emerald-400" />
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">
                        Cadeia Nacional de Rádio e TV defendendo o Indicado
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Usa o capital político do Presidente para pressionar senadores da oposição (+5 votos se popularidade alta).
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={pronunciamentoPublico}
                    onChange={e => setPronunciamentoPublico(e.target.checked)}
                    className="w-4 h-4 accent-amber-500"
                  />
                </label>
              </div>

              {/* Botão de Votação do Plenário */}
              <div className="pt-2 flex justify-end">
                <button
                  disabled={isVotingAnimation}
                  onClick={handleExecutarVotacaoPlenario}
                  className="px-8 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-xl shadow-amber-950/50 flex items-center gap-2 transition-all"
                >
                  <Vote className="w-5 h-5" />
                  {isVotingAnimation ? 'Apurando Votação Secreta no Plenário...' : 'Iniciar Votação Secreta no Plenário do Senado (81 Senadores)'}
                </button>
              </div>
            </div>
          )}

          {/* PASSO 4: RESULTADO DO PLENÁRIO & POSSE SOLENE */}
          {activeStep === 'plenario' && processo?.resultadoPlenario && (
            <div className="space-y-6">
              {/* Placar Eletrônico do Senado */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-center space-y-4">
                <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-widest text-slate-400 font-mono">
                  <Building className="w-4 h-4 text-amber-400" />
                  Painel Eletrônico de Votação do Senado Federal
                </div>

                <div className="flex items-center justify-center gap-8 py-4">
                  <div className="text-center">
                    <span className="text-xs font-bold text-emerald-400 block uppercase">Sim (Favoráveis)</span>
                    <span className="text-5xl font-black text-emerald-400 font-mono">
                      {processo.resultadoPlenario.votosSim}
                    </span>
                  </div>

                  <div className="text-slate-600 text-3xl font-light">/</div>

                  <div className="text-center">
                    <span className="text-xs font-bold text-rose-400 block uppercase">Não (Contrários)</span>
                    <span className="text-5xl font-black text-rose-400 font-mono">
                      {processo.resultadoPlenario.votosNao}
                    </span>
                  </div>

                  <div className="text-slate-600 text-3xl font-light">/</div>

                  <div className="text-center">
                    <span className="text-xs font-bold text-slate-400 block uppercase">Abstenções</span>
                    <span className="text-3xl font-bold text-slate-400 font-mono">
                      {processo.resultadoPlenario.votosAbsten}
                    </span>
                  </div>
                </div>

                <div className="text-xs font-mono text-slate-400 border-t border-slate-800/80 pt-3">
                  Quórum Mínimo Constitucional: <strong>41 Votos SIM</strong> (Maioria Absoluta de 81 senadores)
                </div>
              </div>

              {/* Solenidade de Posse ou Notícia de Rejeição */}
              {processo.resultadoPlenario.aprovado ? (
                <div className="bg-gradient-to-b from-amber-950/40 to-slate-950 border border-amber-500/50 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
                  <div className="w-16 h-16 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full flex items-center justify-center mx-auto">
                    <Sparkles className="w-8 h-8" />
                  </div>

                  <div>
                    <span className="text-xs uppercase tracking-widest text-amber-400 font-bold font-mono">
                      Decreto Presidencial de Nomeação Homologado
                    </span>
                    <h3 className="text-2xl font-black text-amber-200 mt-1">
                      Solenidade de Posse do Novo Ministro do STF!
                    </h3>
                  </div>

                  <div className="flex items-center justify-center gap-4 py-2">
                    <Avatar
                      src={processo.jurista.foto}
                      alt={processo.jurista.nome}
                      name={processo.jurista.nome}
                      size="xl"
                      className="border-4 border-amber-400 shadow-xl"
                    />
                    <div className="text-left">
                      <h4 className="font-bold text-lg text-slate-100">{processo.jurista.nome}</h4>
                      <p className="text-xs text-amber-300 font-medium">Ministro do Supremo Tribunal Federal</p>
                      <p className="text-xs text-slate-400">Indicado por: {state.presidente.nome} {state.presidente.sobrenome}</p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 max-w-xl mx-auto italic font-serif bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                    "Prometo bem e fielmente cumprir os deveres do cargo de Ministro do Supremo Tribunal Federal, em conformidade com a Constituição e as leis da República."
                  </p>

                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={() => {
                        handleReiniciarProcesso();
                        onClose();
                      }}
                      className="px-6 py-3 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg transition-all"
                    >
                      Concluir e Visualizar o Novo Pleno do STF
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-rose-950/30 border border-rose-500/40 rounded-2xl p-6 text-center space-y-4">
                  <div className="w-16 h-16 bg-rose-500/20 text-rose-400 border border-rose-500/40 rounded-full flex items-center justify-center mx-auto">
                    <XCircle className="w-8 h-8" />
                  </div>

                  <h3 className="text-2xl font-bold text-rose-200">
                    Indicação Rejeitada pelo Plenário do Senado Federal
                  </h3>

                  <p className="text-sm text-slate-300 max-w-lg mx-auto">
                    A indicação de {processo.jurista.nome} obteve {processo.resultadoPlenario.votosSim} votos favoráveis, insuficiente para os 41 votos de maioria absoluta exigidos pelo Art. 101 da CRFB/88.
                  </p>

                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={handleReiniciarProcesso}
                      className="px-6 py-3 rounded-xl font-bold text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
                    >
                      Escolher Novo Jurista para Indicação
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-950 border-t border-slate-800 px-6 py-3 flex items-center justify-between text-xs text-slate-500">
          <span>Supremo Tribunal Federal & Senado Federal - República Federativa do Brasil</span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            Fechar Janela
          </button>
        </div>

      </div>
    </div>
  );
};
