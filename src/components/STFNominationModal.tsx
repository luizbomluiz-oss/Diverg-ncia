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
import { sound } from '../utils/audio';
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
    const isAlreadyMinister = state.stf.ministros.some(m => (m.nome || '').toLowerCase() === (j.nome || '').toLowerCase());
    if (isAlreadyMinister) return false;

    if (filtroPerfil !== 'todos' && j.perfil !== filtroPerfil) return false;
    if (buscaTexto.trim() !== '') {
      const q = buscaTexto.toLowerCase();
      const jNome = (j.nome || '').toLowerCase();
      const jCargo = (j.cargoAtual || '').toLowerCase();
      const matchTraits = (j.traits || []).some(t => t && t.toLowerCase().includes(q));
      return (
        jNome.includes(q) ||
        jCargo.includes(q) ||
        matchTraits
      );
    }
    return true;
  });

  const handleIniciarIndicacao = (jurista: Jurist) => {
    sound.playClick();
    if (jurista.idade < 35 || jurista.idade >= 70) {
      setFeedbackMsg({
        tipo: 'erro',
        texto: `Inelegível! O Art. 101 da Constituição exige idade entre 35 e 69 anos (O jurista possui ${jurista.idade} anos).`
      });
      return;
    }

    if (vagas <= 0) {
      setFeedbackMsg({
        tipo: 'erro',
        texto: 'Não há vagas abertas no STF no momento.'
      });
      return;
    }

    const res = startSTFNomination(state, jurista);
    if (res.success && res.state) {
      onUpdateState(res.state);
      setActiveStep('sabatina');
      setSelectedJurist(jurista);
      setFeedbackMsg({ tipo: 'sucesso', texto: res.message });
    } else {
      setFeedbackMsg({ tipo: 'erro', texto: res.message });
    }
  };

  const handleResponderSabatina = (perguntaId: string, opcaoId: string) => {
    sound.playClick();
    const res = answerSabatinaQuestion(state, perguntaId, opcaoId);
    if (res.state) {
      onUpdateState(res.state);
      setFeedbackMsg({ tipo: 'sucesso', texto: res.relato });
    }
  };

  const handleConcluirSabatinaCCJ = () => {
    sound.playClick();
    const res = concludeSabatinaCCJ(state);
    if (res.state) {
      onUpdateState(res.state);
      setActiveStep('articulacao');
      setFeedbackMsg({ tipo: res.aprovado ? 'sucesso' : 'erro', texto: res.relato });
    }
  };

  const handleExecutarVotacaoPlenario = () => {
    sound.playClick();
    setIsVotingAnimation(true);
    setTimeout(() => {
      const res = executeSenadoPlenaryVote(state, {
        emendasBi,
        reuniaoLideres,
        pronunciamentoPublico
      });
      setIsVotingAnimation(false);
      if (res.state) {
        onUpdateState(res.state);
        setActiveStep('plenario');
        setFeedbackMsg({ tipo: res.aprovado ? 'sucesso' : 'erro', texto: res.relato });
      }
    }, 1200);
  };

  const handleReiniciarProcesso = () => {
    sound.playClick();
    onUpdateState({
      ...state,
      stf: {
        ...state.stf,
        processoIndicacao: undefined
      }
    });
    setActiveStep('selecao');
    setSelectedJurist(null);
    setFeedbackMsg(null);
  };

  const cardStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #2a160b 0%, #170c06 100%)',
    border: '1.5px solid rgba(212, 175, 55, 0.35)',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.75)'
  };

  const subCardStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #201007 0%, #120703 100%)',
    border: '1px solid rgba(212, 175, 55, 0.3)'
  };

  const btnWoodGoldStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)',
    border: '1.5px solid #d4af37',
    borderTop: '2px solid rgba(255, 235, 160, 0.55)',
    borderBottom: '2.5px solid rgba(0, 0, 0, 0.95)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 3px 8px rgba(0, 0, 0, 0.7)',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 md:p-6 overflow-y-auto select-none">
      <div 
        style={{
          background: 'linear-gradient(180deg, #2b170c 0%, #160a04 100%)',
          border: '2px solid #d4af37',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.95)'
        }}
        className="w-full max-w-5xl rounded-2xl flex flex-col max-h-[92vh] overflow-hidden text-amber-100 animate-in fade-in zoom-in-95 duration-200"
      >
        
        {/* Header Constitucional */}
        <div 
          style={{
            background: 'linear-gradient(180deg, #381e0f 0%, #1e0d05 100%)',
            borderBottom: '1.5px solid #d4af37'
          }}
          className="px-6 py-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div 
              style={{
                background: 'linear-gradient(180deg, #522c15 0%, #291307 100%)',
                border: '1px solid #d4af37'
              }}
              className="p-2.5 rounded-xl text-amber-300 shadow"
            >
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span 
                  style={{
                    background: '#1a0d06',
                    border: '1px solid rgba(212, 175, 55, 0.45)'
                  }}
                  className="text-[10px] text-amber-300 font-serif font-black uppercase px-2 py-0.5 rounded"
                >
                  🏛️ SABATINA CONSTITUCIONAL DE MINISTRO DO STF
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <h2 className="text-base sm:text-lg font-bold font-serif tracking-wider uppercase text-amber-100">
                  Indicação do Supremo Tribunal Federal
                </h2>
                <span className="text-xs text-amber-300/80 font-mono">
                  Art. 101 da CRFB/88
                </span>
              </div>
              <p className="text-xs text-amber-300/70 font-serif mt-0.5">
                Competência privativa do Presidente da República com aprovação por maioria absoluta do Senado Federal (41 votos).
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            style={{
              background: '#1c0d06',
              border: '1px solid rgba(212, 175, 55, 0.4)'
            }}
            className="px-3 py-1.5 rounded-lg text-amber-300 hover:text-amber-100 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            ✕ Fechar
          </button>
        </div>

        {/* Barra de Progresso do Rito Constitucional */}
        <div 
          style={{
            background: '#1a0d06',
            borderBottom: '1px solid rgba(212, 175, 55, 0.3)'
          }}
          className="px-6 py-3"
        >
          <div className="flex items-center justify-between max-w-3xl mx-auto text-xs font-serif font-bold">
            <div className={`flex items-center gap-2 ${activeStep === 'selecao' ? 'text-amber-300' : 'text-amber-300/60'}`}>
              <div 
                style={{
                  background: activeStep === 'selecao' ? '#d4af37' : '#2b160b',
                  color: activeStep === 'selecao' ? '#100602' : '#fef3c7',
                  border: '1px solid rgba(212, 175, 55, 0.5)'
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono"
              >
                1
              </div>
              <span>Indicação Presidencial</span>
            </div>
            <ChevronRight className="w-4 h-4 text-amber-700/60" />

            <div className={`flex items-center gap-2 ${activeStep === 'sabatina' ? 'text-amber-300' : (processo?.resultadoCCJ ? 'text-amber-200' : 'text-amber-300/50')}`}>
              <div 
                style={{
                  background: activeStep === 'sabatina' ? '#d4af37' : (processo?.resultadoCCJ ? '#2e592b' : '#2b160b'),
                  color: activeStep === 'sabatina' ? '#100602' : '#fef3c7',
                  border: '1px solid rgba(212, 175, 55, 0.5)'
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono"
              >
                2
              </div>
              <span>Sabatina na CCJ</span>
            </div>
            <ChevronRight className="w-4 h-4 text-amber-700/60" />

            <div className={`flex items-center gap-2 ${activeStep === 'articulacao' ? 'text-amber-300' : (processo?.resultadoPlenario ? 'text-amber-200' : 'text-amber-300/50')}`}>
              <div 
                style={{
                  background: activeStep === 'articulacao' ? '#d4af37' : (processo?.resultadoPlenario ? '#2e592b' : '#2b160b'),
                  color: activeStep === 'articulacao' ? '#100602' : '#fef3c7',
                  border: '1px solid rgba(212, 175, 55, 0.5)'
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono"
              >
                3
              </div>
              <span>Articulação Política</span>
            </div>
            <ChevronRight className="w-4 h-4 text-amber-700/60" />

            <div className={`flex items-center gap-2 ${activeStep === 'plenario' ? 'text-amber-300' : 'text-amber-300/50'}`}>
              <div 
                style={{
                  background: activeStep === 'plenario' ? '#d4af37' : '#2b160b',
                  color: activeStep === 'plenario' ? '#100602' : '#fef3c7',
                  border: '1px solid rgba(212, 175, 55, 0.5)'
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono"
              >
                4
              </div>
              <span>Plenário do Senado</span>
            </div>
          </div>
        </div>

        {/* Mensagens de Feedback */}
        {feedbackMsg && (
          <div 
            style={{
              background: feedbackMsg.tipo === 'erro' ? '#2e1014' : '#1e1107',
              border: feedbackMsg.tipo === 'erro' ? '1px solid #78262a' : '1px solid #d4af37',
              color: feedbackMsg.tipo === 'erro' ? '#fca5a5' : '#fef3c7'
            }}
            className="mx-6 mt-4 p-3 rounded-xl flex items-center gap-3 text-xs font-serif font-bold"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
            <span>{feedbackMsg.texto}</span>
          </div>
        )}

        {/* Conteúdo Principal */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 scrollbar-thin">

          {/* PASSO 1: SELEÇÃO DO JURISTA */}
          {activeStep === 'selecao' && (
            <div className="space-y-6">
              {/* Status de Vagas */}
              <div 
                style={cardStyle}
                className="rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div 
                    style={{
                      background: '#1d0e06',
                      border: '1px solid #d4af37'
                    }}
                    className="p-2.5 rounded-lg text-amber-300"
                  >
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-amber-100">
                      Vagas Constitucionais Abertas no STF: <span className="text-amber-300 font-bold text-lg">{vagas}</span>
                    </h3>
                    <p className="text-xs text-amber-200/70 font-serif">
                      Composição do Pleno: {state.stf.ministros.length}/11 Ministros ativos
                    </p>
                  </div>
                </div>

                <div 
                  style={subCardStyle}
                  className="text-xs px-3 py-2 rounded-lg text-amber-200 font-serif"
                >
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
                  style={{
                    background: '#251208',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    color: '#fef3c7'
                  }}
                  className="rounded-xl px-4 py-2.5 text-xs placeholder-amber-400/50 focus:outline-none focus:border-amber-400 flex-1 font-serif"
                />

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['todos', 'garantista', 'punibilista', 'corporativista', 'conservador', 'progressista', 'tecnico', 'governista'].map(p => (
                    <button
                      key={p}
                      onClick={() => {
                        sound.playClick();
                        setFiltroPerfil(p);
                      }}
                      style={{
                        background: filtroPerfil === p ? 'linear-gradient(180deg, #5c351b 0%, #2f1709 100%)' : '#1d0e06',
                        border: filtroPerfil === p ? '1.5px solid #d4af37' : '1px solid rgba(212, 175, 55, 0.3)',
                        color: filtroPerfil === p ? '#fef3c7' : '#d4af37'
                      }}
                      className="text-xs px-3 py-1.5 rounded-lg capitalize whitespace-nowrap transition-colors font-serif font-bold cursor-pointer"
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
                      onClick={() => {
                        sound.playClick();
                        setSelectedJurist(jurista);
                      }}
                      style={{
                        background: isSelected ? 'linear-gradient(180deg, #3d2010 0%, #200f06 100%)' : '#200f07',
                        border: isSelected ? '1.5px solid #d4af37' : '1px solid rgba(212, 175, 55, 0.25)'
                      }}
                      className="cursor-pointer rounded-xl p-4 transition-all hover:border-amber-400 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start gap-3">
                          <Avatar
                            src={jurista.foto}
                            name={jurista.nome}
                            className="w-14 h-14 rounded-full border border-amber-700/60 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-serif font-bold text-amber-100 text-xs sm:text-sm truncate">{jurista.nome}</h4>
                              <span 
                                style={{
                                  background: isElegivelIdade ? '#182b18' : '#331014',
                                  border: isElegivelIdade ? '1px solid #365e34' : '1px solid #78262a',
                                  color: isElegivelIdade ? '#86efac' : '#fca5a5'
                                }}
                                className="text-[10px] px-2 py-0.5 rounded font-mono font-bold"
                              >
                                {jurista.idade} anos
                              </span>
                            </div>
                            <p className="text-xs text-amber-300/80 truncate font-serif mt-0.5">{jurista.cargoAtual}</p>
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <span 
                                style={{
                                  background: '#160b05',
                                  border: '1px solid rgba(212, 175, 55, 0.3)'
                                }}
                                className="text-[10px] text-amber-200 px-2 py-0.5 rounded capitalize font-mono"
                              >
                                {jurista.perfil}
                              </span>
                              <span 
                                style={{
                                  background: '#160b05',
                                  border: '1px solid rgba(212, 175, 55, 0.3)'
                                }}
                                className="text-[10px] text-amber-300 px-2 py-0.5 rounded font-mono"
                              >
                                Reputação: {jurista.reputacao}%
                              </span>
                              <span 
                                style={{
                                  background: '#160b05',
                                  border: '1px solid rgba(212, 175, 55, 0.3)'
                                }}
                                className="text-[10px] text-amber-300 px-2 py-0.5 rounded font-mono"
                              >
                                Saber: {jurista.competencia}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <p 
                          style={{
                            background: '#160b05',
                            border: '1px solid rgba(212, 175, 55, 0.2)'
                          }}
                          className="text-xs text-amber-200/80 p-2.5 rounded mt-3 line-clamp-2 italic font-serif"
                        >
                          "{jurista.biografia}"
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-amber-900/40 flex items-center justify-between">
                        <div className="text-xs font-serif">
                          {isElegivelIdade ? (
                            <span className="text-amber-200 font-bold flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5 text-amber-400" /> Requisitos CF/88 Atendidos
                            </span>
                          ) : (
                            <span className="text-rose-300 font-bold flex items-center gap-1">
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
                          style={isElegivelIdade && vagas > 0 ? btnWoodGoldStyle : { background: '#251208', color: '#78350f' }}
                          className="text-xs px-3.5 py-1.5 rounded-lg font-serif font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer hover:brightness-115 active:scale-95 text-amber-100"
                        >
                          <Send className="w-3.5 h-3.5 text-amber-300" />
                          <span>Indicar ao STF</span>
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
              <div 
                style={cardStyle}
                className="rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-5"
              >
                <div className="flex items-center gap-4">
                  <Avatar
                    src={processo.jurista.foto}
                    name={processo.jurista.nome}
                    className="w-20 h-20 rounded-2xl border-2 border-amber-500/60 shadow"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span 
                        style={{
                          background: '#1d0e06',
                          border: '1px solid #d4af37'
                        }}
                        className="text-xs text-amber-300 font-serif font-bold px-2 py-0.5 rounded"
                      >
                        Indicado(a) Presidencial
                      </span>
                      <span className="text-xs text-amber-300/80 font-mono">{processo.jurista.idade} anos</span>
                    </div>
                    <h3 className="text-lg font-serif font-black text-amber-100 mt-1">{processo.jurista.nome}</h3>
                    <p className="text-xs text-amber-300 font-serif">{processo.jurista.cargoAtual}</p>
                    <p className="text-xs text-amber-200/70 font-serif mt-1">Perfil: <strong className="capitalize text-amber-100">{processo.jurista.perfil}</strong> | Reputação: {processo.jurista.reputacao}% | Saber: {processo.jurista.competencia}%</p>
                  </div>
                </div>

                {/* Score da CCJ */}
                <div 
                  style={subCardStyle}
                  className="rounded-xl p-3.5 text-center min-w-[200px]"
                >
                  <span className="text-xs text-amber-300/80 block mb-1 font-serif">Apoio na CCJ (27 Senadores)</span>
                  <div className="text-2xl font-mono font-black text-amber-300">
                    {processo.scoreCCJ}/100
                  </div>
                  <div className="w-full bg-[#100602] h-2 rounded-full mt-2 overflow-hidden border border-amber-900/40">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${processo.scoreCCJ}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-amber-300/60 mt-1 block font-mono">
                    Perguntas: {processo.perguntasRespondidasCount}/{processo.perguntasSabatina.length}
                  </span>
                </div>
              </div>

              {/* Lista de Perguntas Constitucionais da CCJ */}
              <div className="space-y-4">
                <h4 className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Inquirição dos Senadores da Comissão de Constituição e Justiça
                </h4>

                {processo.perguntasSabatina.map((pergunta, idx) => {
                  const respondida = !!pergunta.respostaEscolhidaId;

                  return (
                    <div
                      key={pergunta.id}
                      style={{
                        background: respondida ? '#1a0d06' : '#221107',
                        border: respondida ? '1px solid rgba(212, 175, 55, 0.25)' : '1.5px solid #d4af37'
                      }}
                      className="rounded-xl p-5 space-y-3 transition-all"
                    >
                      <div className="flex items-center justify-between border-b border-amber-900/40 pb-2">
                        <div className="flex items-center gap-2">
                          <span 
                            style={{
                              background: '#160b05',
                              border: '1px solid #d4af37'
                            }}
                            className="w-6 h-6 rounded-full text-amber-300 text-xs font-mono font-bold flex items-center justify-center"
                          >
                            {idx + 1}
                          </span>
                          <span className="text-xs font-serif font-bold text-amber-100">{pergunta.senadorNome}</span>
                          <span 
                            style={{
                              background: '#160b05',
                              border: '1px solid rgba(212, 175, 55, 0.3)'
                            }}
                            className="text-[10px] text-amber-300/80 px-1.5 py-0.5 rounded font-mono"
                          >
                            {pergunta.senadorPartido}
                          </span>
                        </div>
                        <span className="text-xs font-serif font-bold text-amber-300">{pergunta.tema}</span>
                      </div>

                      <p className="text-xs text-amber-200/90 italic font-serif leading-relaxed">
                        "{pergunta.pergunta}"
                      </p>

                      {/* Opções de Resposta */}
                      <div className="space-y-2 pt-2">
                        <span className="text-xs text-amber-300/80 font-serif font-bold block">Selecione a fundamentação do Indicado:</span>
                        {pergunta.opcoesResposta.map(opcao => {
                          const isSelected = pergunta.respostaEscolhidaId === opcao.id;

                          return (
                            <button
                              key={opcao.id}
                              onClick={() => handleResponderSabatina(pergunta.id, opcao.id)}
                              style={{
                                background: isSelected ? 'linear-gradient(180deg, #4d2812 0%, #291408 100%)' : '#180c05',
                                border: isSelected ? '1.5px solid #ffd700' : '1px solid rgba(212, 175, 55, 0.25)'
                              }}
                              className="w-full text-left p-3 rounded-lg text-xs transition-all flex flex-col gap-1 cursor-pointer hover:border-amber-400"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-serif font-bold text-amber-100">
                                  {isSelected && '✓ '} {opcao.texto}
                                </span>
                                <span 
                                  style={{
                                    background: '#120703',
                                    border: '1px solid rgba(212, 175, 55, 0.3)'
                                  }}
                                  className="text-[10px] uppercase font-mono px-2 py-0.5 rounded text-amber-300"
                                >
                                  {opcao.postura}
                                </span>
                              </div>
                              <span className="text-[11px] text-amber-200/75 font-serif">{opcao.descricao}</span>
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
                  style={processo.perguntasRespondidasCount >= processo.perguntasSabatina.length ? btnWoodGoldStyle : { background: '#251208', color: '#78350f' }}
                  className="px-6 py-3 rounded-xl font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all cursor-pointer hover:brightness-115 active:scale-95 text-amber-100"
                >
                  <Vote className="w-4 h-4 text-amber-300" />
                  <span>Proceder à Votação do Parecer da CCJ (27 Senadores)</span>
                </button>
              </div>
            </div>
          )}

          {/* PASSO 3: ARTICULAÇÃO POLÍTICA ANTES DO PLENÁRIO */}
          {activeStep === 'articulacao' && processo && (
            <div className="space-y-6">
              {/* Resultado da CCJ */}
              <div 
                style={{
                  background: processo.resultadoCCJ?.aprovado ? '#182b18' : '#331014',
                  border: processo.resultadoCCJ?.aprovado ? '1.5px solid #365e34' : '1.5px solid #78262a',
                  color: processo.resultadoCCJ?.aprovado ? '#d1fae5' : '#fee2e2'
                }}
                className="p-4 rounded-xl flex items-center gap-4"
              >
                {processo.resultadoCCJ?.aprovado ? (
                  <CheckCircle className="w-8 h-8 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-rose-400 shrink-0" />
                )}
                <div>
                  <h4 className="font-serif font-bold text-sm sm:text-base">
                    Resultado da CCJ: {processo.resultadoCCJ?.votosSim} votos SIM vs {processo.resultadoCCJ?.votosNao} NÃO
                  </h4>
                  <p className="text-xs opacity-90 font-serif mt-0.5">{processo.resultadoCCJ?.relato}</p>
                </div>
              </div>

              {/* Alerta Constitucional do Plenário */}
              <div 
                style={cardStyle}
                className="rounded-xl p-4 flex items-start gap-3"
              >
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-200 space-y-1 font-serif">
                  <p className="font-bold text-amber-100">Quórum Constitucional no Plenário do Senado Federal (Art. 101, parágrafo único):</p>
                  <p>
                    A indicação exige <strong>MAIORIA ABSOLUTA</strong> do Senado Federal — ou seja, no mínimo <strong>41 votos favoráveis</strong> entre os 81 senadores da República.
                  </p>
                  <p className="text-amber-300/80 font-mono">
                    Sua base no Senado atualmente conta com <strong>{state.congresso.senadoresBase} senadores</strong>. Articule para garantir o quórum!
                  </p>
                </div>
              </div>

              {/* Opções de Articulação */}
              <div 
                style={cardStyle}
                className="rounded-xl p-5 space-y-5"
              >
                <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Estratégias de Articulação do Palácio do Planalto
                </h4>

                {/* 1. Emendas Orçamentárias */}
                <div 
                  style={subCardStyle}
                  className="rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Coins className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-serif font-bold text-amber-100">Liberação de Emendas Parlamentares Extras ao Senado</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-amber-300">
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
                  <div className="flex justify-between text-[11px] text-amber-300/70 font-serif">
                    <span>Sem emendas adicionais</span>
                    <span>R$ 2.5 Bi (Atrai votos indecisos do Centrão)</span>
                  </div>
                  <p className="text-[11px] text-amber-400/80 font-mono">
                    Saldo Livre do Tesouro: R$ {state.economia.orcamentoLivre.toFixed(1)} Bi
                  </p>
                </div>

                {/* 2. Reunião de Líderes */}
                <label 
                  style={subCardStyle}
                  className="flex items-center justify-between p-3.5 rounded-lg cursor-pointer hover:border-amber-400"
                >
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-4 h-4 text-amber-400" />
                    <div>
                      <span className="text-xs font-serif font-bold text-amber-100 block">
                        Reunião Presidencial de Emergência com Líderes Partidários do Senado
                      </span>
                      <span className="text-[11px] text-amber-200/70 font-serif">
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
                <label 
                  style={subCardStyle}
                  className="flex items-center justify-between p-3.5 rounded-lg cursor-pointer hover:border-amber-400"
                >
                  <div className="flex items-center gap-3">
                    <Radio className="w-4 h-4 text-amber-400" />
                    <div>
                      <span className="text-xs font-serif font-bold text-amber-100 block">
                        Cadeia Nacional de Rádio e TV defendendo o Indicado
                      </span>
                      <span className="text-[11px] text-amber-200/70 font-serif">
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
                  style={btnWoodGoldStyle}
                  className="px-8 py-3.5 rounded-xl font-serif font-bold text-xs uppercase tracking-wider text-amber-100 flex items-center gap-2 shadow-xl transition-all cursor-pointer hover:brightness-115 active:scale-95"
                >
                  <Vote className="w-5 h-5 text-amber-300" />
                  <span>{isVotingAnimation ? 'Apurando Votação Secreta no Plenário...' : 'Iniciar Votação Secreta no Plenário do Senado (81 Senadores)'}</span>
                </button>
              </div>
            </div>
          )}

          {/* PASSO 4: RESULTADO DO PLENÁRIO & POSSE SOLENE */}
          {activeStep === 'plenario' && processo?.resultadoPlenario && (
            <div className="space-y-6">
              {/* Placar Eletrônico do Senado */}
              <div 
                style={cardStyle}
                className="rounded-2xl p-6 text-center space-y-4"
              >
                <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-widest text-amber-300 font-serif font-bold">
                  <Building className="w-4 h-4 text-amber-400" />
                  Painel Eletrônico de Votação do Senado Federal
                </div>

                <div className="flex items-center justify-center gap-8 py-4">
                  <div className="text-center">
                    <span className="text-xs font-serif font-bold text-amber-200 block uppercase">Sim (Favoráveis)</span>
                    <span className="text-5xl font-black text-amber-300 font-mono">
                      {processo.resultadoPlenario.votosSim}
                    </span>
                  </div>

                  <div className="text-amber-700 text-3xl font-light">/</div>

                  <div className="text-center">
                    <span className="text-xs font-serif font-bold text-rose-300 block uppercase">Não (Contrários)</span>
                    <span className="text-5xl font-black text-rose-400 font-mono">
                      {processo.resultadoPlenario.votosNao}
                    </span>
                  </div>

                  <div className="text-amber-700 text-3xl font-light">/</div>

                  <div className="text-center">
                    <span className="text-xs font-serif font-bold text-amber-200/70 block uppercase">Abstenções</span>
                    <span className="text-3xl font-bold text-amber-200/80 font-mono">
                      {processo.resultadoPlenario.votosAbsten}
                    </span>
                  </div>
                </div>

                <div className="text-xs font-mono text-amber-300/80 border-t border-amber-900/40 pt-3">
                  Quórum Mínimo Constitucional: <strong>41 Votos SIM</strong> (Maioria Absoluta de 81 senadores)
                </div>
              </div>

              {/* Solenidade de Posse ou Notícia de Rejeição */}
              {processo.resultadoPlenario.aprovado ? (
                <div 
                  style={{
                    background: 'linear-gradient(180deg, #331c0f 0%, #170c06 100%)',
                    border: '2px solid #ffd700',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.9)'
                  }}
                  className="rounded-2xl p-6 text-center space-y-4 shadow-2xl"
                >
                  <div 
                    style={{
                      background: '#1f0e06',
                      border: '1.5px solid #d4af37'
                    }}
                    className="w-16 h-16 text-amber-300 rounded-full flex items-center justify-center mx-auto shadow"
                  >
                    <Sparkles className="w-8 h-8" />
                  </div>

                  <div>
                    <span className="text-xs uppercase tracking-widest text-amber-300 font-bold font-serif">
                      Decreto Presidencial de Nomeação Homologado
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black font-serif text-amber-100 mt-1">
                      Solenidade de Posse do Novo Ministro do STF!
                    </h3>
                  </div>

                  <div className="flex items-center justify-center gap-4 py-2">
                    <Avatar
                      src={processo.jurista.foto}
                      name={processo.jurista.nome}
                      className="w-20 h-20 rounded-2xl border-2 border-amber-400 shadow-xl"
                    />
                    <div className="text-left">
                      <h4 className="font-serif font-bold text-base sm:text-lg text-amber-100">{processo.jurista.nome}</h4>
                      <p className="text-xs text-amber-300 font-serif">Ministro do Supremo Tribunal Federal</p>
                      <p className="text-xs text-amber-200/70 font-serif">Indicado por: {state.presidente.nome} {state.presidente.sobrenome}</p>
                    </div>
                  </div>

                  <p 
                    style={{
                      background: '#160b05',
                      border: '1px solid rgba(212, 175, 55, 0.25)'
                    }}
                    className="text-xs text-amber-200/85 max-w-xl mx-auto italic font-serif p-4 rounded-xl"
                  >
                    "Prometo bem e fielmente cumprir os deveres do cargo de Ministro do Supremo Tribunal Federal, em conformidade com a Constituição e as leis da República."
                  </p>

                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={() => {
                        handleReiniciarProcesso();
                        onClose();
                      }}
                      style={btnWoodGoldStyle}
                      className="px-6 py-3 rounded-xl font-serif font-bold text-xs uppercase tracking-wider text-amber-100 shadow-lg transition-all cursor-pointer hover:brightness-115 active:scale-95"
                    >
                      Concluir e Visualizar o Novo Pleno do STF
                    </button>
                  </div>
                </div>
              ) : (
                <div 
                  style={{
                    background: '#2b1014',
                    border: '1.5px solid #78262a'
                  }}
                  className="rounded-2xl p-6 text-center space-y-4"
                >
                  <div className="w-16 h-16 bg-rose-950/80 text-rose-300 border border-rose-800 rounded-full flex items-center justify-center mx-auto">
                    <XCircle className="w-8 h-8" />
                  </div>

                  <h3 className="text-lg sm:text-xl font-serif font-bold text-rose-200">
                    Indicação Rejeitada pelo Plenário do Senado Federal
                  </h3>

                  <p className="text-xs text-rose-100/80 max-w-lg mx-auto font-serif">
                    A indicação de {processo.jurista.nome} obteve {processo.resultadoPlenario.votosSim} votos favoráveis, insuficiente para os 41 votos de maioria absoluta exigidos pelo Art. 101 da CRFB/88.
                  </p>

                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={handleReiniciarProcesso}
                      style={btnWoodGoldStyle}
                      className="px-6 py-3 rounded-xl font-serif font-bold text-xs uppercase tracking-wider text-amber-100 transition-all cursor-pointer hover:brightness-115 active:scale-95"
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
        <div 
          style={{
            background: 'linear-gradient(180deg, #1e0d05 0%, #120703 100%)',
            borderTop: '1px solid rgba(212, 175, 55, 0.35)'
          }}
          className="px-6 py-3 flex items-center justify-between text-xs text-amber-300/80 font-serif"
        >
          <span>Supremo Tribunal Federal & Senado Federal - República Federativa do Brasil</span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            style={btnWoodGoldStyle}
            className="px-4 py-1.5 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider cursor-pointer hover:brightness-115 active:scale-95"
          >
            Fechar Janela
          </button>
        </div>

      </div>
    </div>
  );
};
