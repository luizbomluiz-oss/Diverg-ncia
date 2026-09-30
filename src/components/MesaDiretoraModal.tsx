import React, { useState } from 'react';
import { GameState, LawProject } from '../types';
import { calculateMesaNegotiationCost, negotiateMesaDiretoraAction } from '../utils/simulation';
import { getOrSeedPoliticianCaixaPessoal } from '../utils/politicalWealthLogic';
import { sound } from '../utils/audio';
import { 
  Building2, 
  Lock, 
  Unlock, 
  Flame, 
  Gavel, 
  Handshake, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  HelpCircle,
  TrendingUp,
  Coins
} from 'lucide-react';

interface MesaDiretoraModalProps {
  state: GameState;
  onClose: () => void;
  onUpdateState: (newState: GameState) => void;
}

export const MesaDiretoraModal: React.FC<MesaDiretoraModalProps> = ({
  state,
  onClose,
  onUpdateState
}) => {
  const [selectedLaw, setSelectedLaw] = useState<LawProject | null>(null);
  const [actionType, setActionType] = useState<'engavetar' | 'pautar' | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const laws = state.leis || [];

  // Bills relevant for Mesa Diretora (finished committees or shelved or in plenary)
  const mesaLaws = laws.filter(l => 
    l.status === 'aguardando_pauta' || 
    l.status === 'pronta_votacao' || 
    l.status === 'engavetada'
  );

  const handleNegotiate = (law: LawProject, action: 'engavetar' | 'pautar' | 'liberar_engavetamento') => {
    sound.playClick();
    if (action === 'liberar_engavetamento') {
      const result = negotiateMesaDiretoraAction(law.id, 'liberar_engavetamento', state);
      if (result.success) {
        onUpdateState(result.state);
        setFeedbackMsg({ text: result.message, type: 'success' });
      } else {
        setFeedbackMsg({ text: result.message, type: 'error' });
      }
      return;
    }

    // Set selected law & action for confirmation prompt
    setSelectedLaw(law);
    setActionType(action);
  };

  const confirmAction = () => {
    if (!selectedLaw || !actionType) return;
    sound.playClick();

    const result = negotiateMesaDiretoraAction(selectedLaw.id, actionType, state);
    if (result.success) {
      onUpdateState(result.state);
      setFeedbackMsg({ text: result.message, type: 'success' });
      setSelectedLaw(null);
      setActionType(null);
    } else {
      setFeedbackMsg({ text: result.message, type: 'error' });
    }
  };

  const relacaoCamara = state.congresso.relacaoPresidenteCamara ?? 60;
  const relacaoSenado = state.congresso.relacaoPresidenteSenado ?? 60;

  const presCamaraNome = state.congresso.presidenteCamaraNome || 'Arthur Lira';
  const presCamaraObj = (state.deputados || []).find(d => d.nome === presCamaraNome || d.characterId === state.congresso.presidenteCamaraOccupantId) || { nome: presCamaraNome, partido: 'PP' };
  const presCamaraCaixa = getOrSeedPoliticianCaixaPessoal(presCamaraObj, state);

  const presSenadoNome = state.congresso.presidenteSenadoNome || 'Rodrigo Pacheco';
  const presSenadoObj = (state.senadores || []).find(s => s.nome === presSenadoNome || s.characterId === state.congresso.presidenteSenadoOccupantId) || { nome: presSenadoNome, partido: 'PSD' };
  const presSenadoCaixa = getOrSeedPoliticianCaixaPessoal(presSenadoObj, state);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 cursor-pointer transition-all"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-3 border-b border-slate-800 pb-4 pr-10">
          <div className="p-3 bg-amber-950/80 border border-amber-600/50 rounded-xl text-amber-400 shrink-0">
            <Building2 size={28} />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-amber-400 tracking-wider">
              Articulação com a Presidência da Casa (Câmara & Senado)
            </span>
            <h2 className="text-lg sm:text-xl font-black font-cinzel text-slate-100">
              Gabinete da Mesa Diretora & Presidência do Congresso
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Negocie diretamente com a Presidência para engavetar propostas indesejadas ou priorizar projetos do Governo em Plenário, sem precisar negociar partido a partido. O custo em emendas varia conforme a pressão exercida pelas bancadas e pela oposição sobre o Presidente da Casa.
            </p>
          </div>
        </div>

        {/* Feedback Message Banner */}
        {feedbackMsg && (
          <div className={`p-3.5 rounded-xl text-xs font-bold flex items-center justify-between border ${
            feedbackMsg.type === 'success' 
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60' 
              : 'bg-rose-950/80 text-rose-300 border-rose-700/60'
          }`}>
            <span>{feedbackMsg.text}</span>
            <button 
              onClick={() => setFeedbackMsg(null)}
              className="text-xs text-slate-400 hover:text-white underline cursor-pointer ml-2"
            >
              OK
            </button>
          </div>
        )}

        {/* Speaker Profile & Relationship Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Presidente da Câmara dos Deputados
            </span>
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-slate-200 truncate">{presCamaraNome}</strong>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${
                relacaoCamara >= 70 ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                relacaoCamara >= 45 ? 'bg-amber-950 text-amber-300 border-amber-800' : 'bg-rose-950 text-rose-300 border-rose-800'
              }`}>
                {relacaoCamara}% Aliado
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-slate-400">Caixa Pessoal:</span>
              <span className="font-mono font-bold text-amber-400">R$ {presCamaraCaixa.toFixed(1)} Mi</span>
            </div>
            <p className="text-[10px] text-slate-500">
              Comanda a Ordem do Dia do Plenário de 513 Deputados.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Presidente do Senado Federal
            </span>
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-slate-200 truncate">{presSenadoNome}</strong>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${
                relacaoSenado >= 70 ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                relacaoSenado >= 45 ? 'bg-amber-950 text-amber-300 border-amber-800' : 'bg-rose-950 text-rose-300 border-rose-800'
              }`}>
                {relacaoSenado}% Aliado
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-slate-400">Caixa Pessoal:</span>
              <span className="font-mono font-bold text-amber-400">R$ {presSenadoCaixa.toFixed(1)} Mi</span>
            </div>
            <p className="text-[10px] text-slate-500">
              Pauta revisões constitucionais e sabatinas do STF.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Orçamento de Emendas Livre
            </span>
            <div className="flex items-center justify-between">
              <strong className="text-base font-mono font-black text-amber-400">
                R$ {state.economia.orcamentoLivre} Bi
              </strong>
              <Coins size={18} className="text-amber-400" />
            </div>
            <p className="text-[11px] text-slate-400">
              Recursos disponíveis no Tesouro para liberação emendas.
            </p>
          </div>
        </div>

        {/* Laws Queue in Mesa Diretora */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="font-bold text-slate-200 text-sm font-cinzel flex items-center gap-2">
              <Gavel size={16} className="text-amber-400" />
              Pautas Aprovadas pelas Comissões Temáticas ({mesaLaws.length})
            </h3>
            <span className="text-[10px] font-mono text-slate-400">
              Aguardando Decisão da Mesa Diretora
            </span>
          </div>

          {mesaLaws.length === 0 ? (
            <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <Building2 className="mx-auto text-slate-600" size={32} />
              <p className="text-xs text-slate-400 italic">
                Não há projetos aguardando deliberação da Mesa Diretora no momento. As propostas ainda estão sendo debatidas nas Comissões Permanentes.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {mesaLaws.map(law => {
                const costEngavetar = calculateMesaNegotiationCost(law, state, 'engavetar');
                const costPautar = calculateMesaNegotiationCost(law, state, 'pautar');

                const isPronta = law.status === 'pronta_votacao';
                const isEngavetada = law.status === 'engavetada';

                return (
                  <div 
                    key={law.id} 
                    className={`p-4 rounded-xl border transition-all space-y-3 ${
                      isEngavetada 
                        ? 'bg-rose-950/20 border-rose-900/60' 
                        : isPronta 
                        ? 'bg-emerald-950/20 border-emerald-900/60' 
                        : 'bg-slate-950/80 border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          {isEngavetada && (
                            <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-mono text-[10px] font-bold border border-rose-800 flex items-center gap-1">
                              <Lock size={10} />
                              ENGAVETADA PELA MESA
                            </span>
                          )}
                          {isPronta && (
                            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-800 flex items-center gap-1">
                              <Gavel size={10} />
                              PAUTA ÚNICA DO MÊS
                            </span>
                          )}
                          {!isEngavetada && !isPronta && (
                            <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                              NA FILA DA MESA
                            </span>
                          )}
                          <span className="text-[10px] font-mono text-slate-400 font-bold">
                            {law.tipo} &bull; Origem: {law.origem ? law.origem.toUpperCase() : 'CONGRESSO'}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-100 text-sm sm:text-base mt-1">
                          {law.titulo}
                        </h4>
                        <p className="text-xs text-slate-300 line-clamp-2">
                          {law.descricao}
                        </p>
                      </div>
                    </div>

                    {/* Breakdown of Pressão das Bancadas for this law */}
                    <div className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Flame size={12} className="text-amber-400" />
                          Pressão dos Líderes Partidários:
                        </span>
                        <strong className="text-amber-300 font-bold">
                          Fator {costEngavetar.fatorPressaoBancadas}x
                        </strong>
                      </div>
                      <p className="text-[11px] text-slate-400 italic">
                        "{costEngavetar.pressaoDescricao}"
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
                      {!isEngavetada && (
                        <button
                          onClick={() => handleNegotiate(law, 'engavetar')}
                          className="px-3 py-1.5 rounded-lg bg-rose-900/80 hover:bg-rose-800 text-rose-100 font-bold text-xs shadow transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Lock size={13} />
                          <span>Engavetar com o Pres. da Câmara (R$ {costEngavetar.custoEmendasBi} Bi)</span>
                        </button>
                      )}

                      {isEngavetada && (
                        <button
                          onClick={() => handleNegotiate(law, 'liberar_engavetamento')}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Unlock size={13} />
                          <span>Desengavetar (Retornar à Fila)</span>
                        </button>
                      )}

                      {!isPronta && (
                        <button
                          onClick={() => handleNegotiate(law, 'pautar')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Gavel size={13} />
                          <span>Colocar em Pauta Prioritária (R$ {costPautar.custoEmendasBi} Bi)</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Confirmation Modal overlay when selecting action */}
        {selectedLaw && actionType && (
          <div className="p-4 bg-slate-950 rounded-xl border border-amber-500/60 space-y-3 animate-fadeIn">
            <h4 className="font-bold text-amber-300 text-sm font-cinzel flex items-center gap-2">
              <AlertTriangle size={16} />
              Confirmar Acordo Direto com a Presidência da Mesa
            </h4>
            <p className="text-xs text-slate-300">
              Você está negociando diretamente com o Presidente da Casa a ação de{' '}
              <strong className="text-white uppercase font-bold">{actionType}</strong> a pauta{' '}
              <strong className="text-amber-200">"{selectedLaw.titulo}"</strong>.
            </p>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs space-y-1">
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-400">Custo Acertado em Emendas:</span>
                <strong className="text-amber-400 font-bold text-sm">
                  R$ {calculateMesaNegotiationCost(selectedLaw, state, actionType).custoEmendasBi} Bi
                </strong>
              </div>
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-slate-400">Seu Orçamento Disponível:</span>
                <span className="text-slate-200 font-bold">R$ {state.economia.orcamentoLivre} Bi</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => {
                  setSelectedLaw(null);
                  setActionType(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={confirmAction}
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer shadow transition-all"
              >
                Confirmar & Liberar Emendas
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
