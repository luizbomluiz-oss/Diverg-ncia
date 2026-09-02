import React, { useState } from 'react';
import { GameState } from '../types';
import { motion } from 'motion/react';
import { Check, X, Info } from 'lucide-react';

interface ReelectionModalProps {
  state: GameState;
  onComplete: (win: boolean, newState: GameState) => void;
}

export function ReelectionModal({ state, onComplete }: ReelectionModalProps) {
  const [stage, setStage] = useState<'intro' | 'results'>('intro');
  const [win, setWin] = useState(false);
  const [rollResult, setRollResult] = useState(0);
  
  const oponente = state.reeleicaoAdversario;
  
  const congressoRate = Math.round(state.congresso.governabilidade);
  const popRate = Math.round(state.popularidade.geral);
  
  // Base eleitoral do presidente
  const baseForcaPresidente = Math.round((popRate * 0.6) + (congressoRate * 0.4));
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

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 text-center">
                <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold block mb-2">Sua Chapa</span>
                <div className="text-lg font-bold text-white">{state.presidente.nome} {state.presidente.sobrenome}</div>
                <div className="text-xs text-slate-400">{state.presidente.partido}</div>
                <div className="mt-3 text-sm text-slate-300">
                  Força Eleitoral: <strong className="text-emerald-300">{baseForcaPresidente}</strong>
                </div>
                <div className="mt-1 text-[10px] text-slate-500">Popularidade: {popRate}% | Congresso: {congressoRate}%</div>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 text-center">
                <span className="text-xs uppercase tracking-widest text-rose-400 font-bold block mb-2">Adversário</span>
                <div className="text-lg font-bold text-white">{oponente.nome} {oponente.sobrenome}</div>
                <div className="text-xs text-slate-400">{oponente.partido}</div>
                <div className="mt-3 text-sm text-slate-300">
                  Força Eleitoral: <strong className="text-rose-300">{baseForcaOponente}</strong>
                </div>
                <div className="mt-1 text-[10px] text-slate-500">Reputação: {oponente.reputacao}</div>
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
          <div className="space-y-6 text-center">
            <div className={`p-6 rounded-xl border ${win ? 'bg-emerald-950/50 border-emerald-500/50' : 'bg-rose-950/50 border-rose-500/50'}`}>
              <div className="text-4xl mb-4">{win ? '🎊' : '❌'}</div>
              <h3 className={`text-2xl font-bold mb-2 ${win ? 'text-emerald-400' : 'text-rose-400'}`}>
                {win ? 'Reeleito no 2º Turno!' : 'Derrotado nas Urnas!'}
              </h3>
              <p className="text-slate-300">
                {win 
                  ? 'A maioria da população decidiu renovar o seu mandato. O país confia na sua liderança para os próximos 4 anos.' 
                  : 'A insatisfação falou mais alto. O candidato da oposição venceu e assumirá o Palácio do Planalto.'}
              </p>
            </div>

            <button
              onClick={() => onComplete(win, state)}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-6 rounded-xl transition-colors"
            >
              {win ? 'Iniciar 2º Mandato' : 'Finalizar Jogo'}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
