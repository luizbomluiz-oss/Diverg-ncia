import React, { useState } from 'react';
import { GameState } from '../types';
import { motion } from 'motion/react';
import { Check, X, Info, Award, Target, Vote, ArrowRight, RefreshCw } from 'lucide-react';
import { isPromiseMet } from '../utils/promisesLogic';
import { DebugBadge } from './DebugBadge';
import { resolveNumericCharacterId } from '../utils/politicianGenerator';
import { executarRenovacaoMandatoDeputados } from '../data/bancoSuplentes';
import { gerarBancoDeputados } from '../data/deputados';

interface ReelectionModalProps {
  state: GameState;
  onComplete: (win: boolean, newState: GameState) => void;
}

export function ReelectionModal({ state, onComplete }: ReelectionModalProps) {
  const [stage, setStage] = useState<'intro' | 'results'>('intro');
  const [win, setWin] = useState(false);
  const [rollResult, setRollResult] = useState(0);
  const [finalState, setFinalState] = useState<GameState>(state);
  const [renovacaoInfo, setRenovacaoInfo] = useState<{
    totalRenovados: number;
    substituicoes: Array<{
      deputadoAntigo: { nome: string; partidoId: string; estado: string };
      suplenteEmpossado: { nome: string; partidoId: string; estado: string; ordem: number };
    }>;
  } | null>(null);
  
  const oponente = state.reeleicaoAdversario;
  
  const congressoRate = Math.round(state.congresso.governabilidade);
  const popRate = Math.round(state.popularidade?.geral ?? 50);
  
  // Avaliação das Promessas de Campanha do 1º Mandato
  const promessas = state.promessas || [];
  const promessasAvaliadas = promessas.map(p => ({
    ...p,
    cumpridaEfetiva: isPromiseMet(p, state)
  }));
  const totalCumpridas = promessasAvaliadas.filter(p => p.cumpridaEfetiva).length;
  const bonusPromessas = (totalCumpridas * 5) - ((promessas.length - totalCumpridas) * 3);

  // Base eleitoral do presidente
  const baseForcaPresidente = Math.max(10, Math.min(100, Math.round((popRate * 0.55) + (congressoRate * 0.35) + bonusPromessas)));
  const baseForcaOponente = oponente ? oponente.forcaEleitoral : 40;

  const handleRun = () => {
    // 1d20 para variância da eleição
    const d20 = Math.floor(Math.random() * 20) + 1;
    // Bônus/Penalidade
    const diff = baseForcaPresidente - baseForcaOponente;
    
    // Sucesso base = 10. Modifica com a diferença das forças
    const target = 10 - Math.floor(diff / 5);
    const result = d20 >= target || baseForcaPresidente > 75; // Auto-win if very popular
    
    // Penaliza derrota automática se d20 = 1, vitória se 20
    let finalWin = result;
    if (d20 === 1 && baseForcaPresidente < 80) finalWin = false;
    if (d20 === 20) finalWin = true;

    setRollResult(d20);
    setWin(finalWin);

    if (finalWin) {
      // Executa a renovação dinâmica de 20% das cadeiras legislativas
      const deputadosAtuais = state.deputados && state.deputados.length > 0 ? state.deputados : gerarBancoDeputados();
      const { updatedDeputados, updatedBancoSuplentes, substituicoes, totalRenovados } = executarRenovacaoMandatoDeputados(
        deputadosAtuais,
        state.bancoSuplentes || [],
        state.mes,
        state.ano,
        state.mandatoAtual || 1,
        0.20
      );

      const updated: GameState = {
        ...state,
        deputados: updatedDeputados,
        bancoSuplentes: updatedBancoSuplentes,
        noticiasRecentes: [
          {
            manchete: `🏛️ RENOVAÇÃO DO CONGRESSO NACIONAL: Na virada para o 2º Mandato, 20% da Câmara dos Deputados (${totalRenovados} cadeiras) foram renovadas por suplentes diplomados do TSE! Os ex-parlamentares titulares retornaram ao banco de suplentes oficial.`,
            jornal: 'Agência Câmara',
            tipo: 'boa'
          },
          ...(state.noticiasRecentes || [])
        ]
      };

      setFinalState(updated);
      setRenovacaoInfo({
        totalRenovados,
        substituicoes: substituicoes.slice(0, 6).map(s => ({
          deputadoAntigo: { nome: s.deputadoAntigo.nome, partidoId: s.deputadoAntigo.partidoId, estado: s.deputadoAntigo.estado },
          suplenteEmpossado: { nome: s.suplenteEmpossado.nome, partidoId: s.suplenteEmpossado.partidoId, estado: s.suplenteEmpossado.estado, ordem: s.suplenteEmpossado.ordem }
        }))
      });
    } else {
      setFinalState(state);
    }

    setStage('results');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900 rounded-2xl border border-emerald-500/30 p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative"
      >
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl border-2 border-emerald-500/50 flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg">
            🗳️
          </div>
          <h2 className="text-2xl font-bold text-slate-100 font-cinzel">Eleições Presidenciais</h2>
          <p className="text-slate-400 mt-2 text-sm">
            Chegou ao fim o seu 1º Mandato. É hora de enfrentar as urnas e decidir se a população confia em você para mais 4 anos.
          </p>
        </div>

        {stage === 'intro' && oponente && (
          <div className="space-y-6">
            
            {/* Mensagem Personalizada do Jogo para o Jogador */}
            <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700/50 italic text-sm text-slate-300 text-center shadow-inner">
              {baseForcaPresidente >= 70 ? (
                "« Parabéns por chegar até aqui! Seu governo foi um verdadeiro sucesso. O país prosperou sob sua liderança e as ruas aclamam o seu nome. A reeleição parece garantida, mas no jogo político, até o último voto ser contado, tudo pode acontecer. Vamos às urnas! »"
              ) : baseForcaPresidente >= 45 ? (
                "« 4 anos de muito suor, crises e negociações intensas. Sobreviver no Presidencialismo de Coalizão não é para qualquer um! O país está dividido e a eleição será decidida voto a voto. Confie na sua base aliada e boa sorte nas urnas! »"
              ) : (
                "« Tempos difíceis. A oposição capitalizou sobre as turbulências do seu governo e a sua rejeição bateu recordes. Vai ser preciso um verdadeiro milagre eleitoral para não entregar a faixa presidencial hoje. Prepare-se. »"
              )}
            </div>

            {/* Mensagem do Desenvolvedor e QR Code */}
            <div className="bg-slate-800/50 p-5 rounded-xl border border-amber-500/30 text-center space-y-4">
              <p className="text-sm text-slate-300">
                Olá, obrigado por escolher o Divergência! Espero que esteja gostando. Há muito que ainda quero implementar no jogo e a sua ajuda é essencial para manter esse projeto vivo. Caso queira ajudar e dar sugestões, pode fazer uma doação no QR Code abaixo:
              </p>
              <div className="flex justify-center">
                <img src="/PIX.png" alt="QR Code para Doação PIX" className="w-56 h-56 sm:w-64 sm:h-64 rounded-xl border-2 border-slate-700 shadow-lg object-contain bg-white p-3" />
              </div>
            </div>

            {/* Avaliação do Plano de Governo */}
            {promessasAvaliadas.length > 0 && (
              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2.5 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wide">
                    <Award size={14} className="text-amber-400" />
                    Balanço do Plano de Governo ({totalCumpridas}/{promessasAvaliadas.length} Cumpridas)
                  </span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    bonusPromessas >= 0 
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' 
                      : 'bg-rose-950 text-rose-300 border border-rose-800'
                  }`}>
                    Impacto Eleitoral: {bonusPromessas >= 0 ? `+${bonusPromessas}` : bonusPromessas} pts
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {promessasAvaliadas.map((p) => (
                    <div 
                      key={p.id}
                      className={`p-2 rounded-lg border text-xs flex flex-col justify-between space-y-1 ${
                        p.cumpridaEfetiva 
                          ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200' 
                          : 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold truncate text-[11px]">{p.titulo}</span>
                        {p.cumpridaEfetiva ? (
                          <span className="text-emerald-400 text-[10px] font-bold flex items-center gap-0.5 shrink-0">
                            <Check size={12} strokeWidth={3} /> Cumprida
                          </span>
                        ) : (
                          <span className="text-rose-400 text-[10px] font-bold flex items-center gap-0.5 shrink-0">
                            <X size={12} strokeWidth={3} /> Falhou
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] opacity-75">
                        Meta: {p.alvoFormatado || p.alvo}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 text-center">
                <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold block mb-2">Sua Chapa</span>
                <div className="text-lg font-bold text-white flex items-center justify-center gap-1.5 flex-wrap">
                  <span>{state.presidente.nome} {state.presidente.sobrenome}</span>
                  {state.debugMode && <DebugBadge id={state.presidente.characterId || state.presidente.id || 1001} />}
                </div>
                <div className="text-xs text-slate-400">{state.presidente.partido}</div>
                <div className="mt-3 text-sm text-slate-300">
                  Força Eleitoral: <strong className="text-emerald-300">{baseForcaPresidente}</strong>
                </div>
                <div className="mt-1 text-[10px] text-slate-500 flex items-center justify-center gap-1 flex-wrap">
                  <span>Popularidade: {popRate}% | Congresso: {congressoRate}%</span>
                  {state.debugMode && <DebugBadge id={`trait_${(state.presidente.reputacao || 'pragmatico').toLowerCase().replace(/[^a-z0-9]/g, '_')}`} />}
                </div>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 text-center">
                <span className="text-xs uppercase tracking-widest text-rose-400 font-bold block mb-2">Adversário</span>
                <div className="text-lg font-bold text-white flex items-center justify-center gap-1.5 flex-wrap">
                  <span>{oponente.nome} {oponente.sobrenome}</span>
                  {state.debugMode && <DebugBadge id={oponente.characterId || resolveNumericCharacterId(oponente, oponente.nome)} />}
                </div>
                <div className="text-xs text-slate-400">{oponente.partido}</div>
                <div className="mt-3 text-sm text-slate-300">
                  Força Eleitoral: <strong className="text-rose-300">{baseForcaOponente}</strong>
                </div>
                <div className="mt-1 text-[10px] text-slate-500 flex items-center justify-center gap-1 flex-wrap">
                  <span>Reputação: {oponente.reputacao || 'Pragmático'}</span>
                  {state.debugMode && <DebugBadge id={`trait_${(oponente.reputacao || 'pragmatico').toLowerCase().replace(/[^a-z0-9]/g, '_')}`} />}
                </div>
              </div>
            </div>

            <button
              onClick={handleRun}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-6 rounded-xl transition-colors text-lg"
            >
              Concorrer à Reeleição
            </button>
          </div>
        )}

        {stage === 'results' && (
          <div className="space-y-5 text-center">
            <div className={`p-5 sm:p-6 rounded-xl border ${win ? 'bg-emerald-950/50 border-emerald-500/50' : 'bg-rose-950/50 border-rose-500/50'}`}>
              <div className="text-4xl mb-3">{win ? '🎊' : '❌'}</div>
              <h3 className={`text-2xl font-bold mb-2 ${win ? 'text-emerald-400' : 'text-rose-400'}`}>
                {win ? 'Reeleito no 2º Turno!' : 'Derrotado nas Urnas!'}
              </h3>
              <p className="text-slate-300 text-sm">
                {win 
                  ? 'A maioria da população decidiu renovar o seu mandato. O país confia na sua liderança para os próximos 4 anos.' 
                  : 'A insatisfação falou mais alto. O candidato da oposição venceu e assumirá o Palácio do Planalto.'}
              </p>
            </div>

            {/* Banner de Renovação Legislativa de 20% das Cadeiras */}
            {win && renovacaoInfo && (
              <div className="bg-slate-950/80 border border-cyan-800/60 rounded-xl p-4 text-left space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center">
                      <RefreshCw size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-cyan-200">
                        Renovação de 20% da Câmara dos Deputados
                      </h4>
                      <p className="text-xs text-slate-400">
                        {renovacaoInfo.totalRenovados} deputados federais substituídos por suplentes diplomados do TSE.
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 text-xs font-mono border border-cyan-800">
                    Ciclo Fechado
                  </span>
                </div>

                <p className="text-xs text-slate-300">
                  Os parlamentares que deixaram a Câmara foram incorporados ao <strong>Banco de Suplentes Oficial</strong> com status disponível para futuras convocações, enquanto os novos suplentes assumem mandato com plenos direitos de voto.
                </p>

                {renovacaoInfo.substituicoes.length > 0 && (
                  <div className="bg-slate-900/90 rounded-lg p-2.5 border border-slate-800 space-y-1.5 text-xs">
                    <span className="text-[11px] font-bold text-slate-400 uppercase block">
                      Amostra de Substituições Parlamentares:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-[11px]">
                      {renovacaoInfo.substituicoes.map((sub, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-slate-950 px-2 py-1 rounded border border-slate-800/80">
                          <span className="text-slate-400 truncate max-w-[110px]" title={sub.deputadoAntigo.nome}>
                            {sub.deputadoAntigo.nome} ({sub.deputadoAntigo.partidoId.toUpperCase()})
                          </span>
                          <ArrowRight size={12} className="text-cyan-400 shrink-0 mx-1" />
                          <span className="text-cyan-300 truncate max-w-[130px] font-semibold" title={sub.suplenteEmpossado.nome}>
                            {sub.suplenteEmpossado.nome}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => onComplete(win, finalState)}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-6 rounded-xl transition-colors cursor-pointer text-base shadow-lg"
            >
              {win ? 'Iniciar 2º Mandato (Presidência & Novo Congresso)' : 'Finalizar Jogo'}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
