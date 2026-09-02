import React, { useState } from 'react';
import { GameState, STFJustice } from '../types';
import { holdPresidentialAudience } from '../utils/stfLogic';
import { Avatar } from './Avatar';
import { sound } from '../utils/audio';
import { Scale, Users, MessageSquare, ShieldCheck, CheckCircle2, X, Sparkles, Award } from 'lucide-react';

interface MinisterAudienceModalProps {
  just: STFJustice;
  state: GameState;
  onClose: () => void;
  onUpdateState: (newState: GameState) => void;
}

export const MinisterAudienceModal: React.FC<MinisterAudienceModalProps> = ({
  just,
  state,
  onClose,
  onUpdateState
}) => {
  const [selectedStrategy, setSelectedStrategy] = useState<
    'dialogo_institucional' | 'direitos_fundamentais' | 'responsabilidade_fiscal' | 'seguranca_juridica'
  >('dialogo_institucional');

  const [feedback, setFeedback] = useState<string | null>(null);

  const handleHoldAudience = () => {
    sound.playClick();
    const result = holdPresidentialAudience(just.id, selectedStrategy, state);

    if (result.success) {
      sound.playStamp();
      onUpdateState(result.state);
      setFeedback(result.message);
    }
  };

  const getProfileDescription = (perfil: string) => {
    switch (perfil) {
      case 'progressista':
        return 'Valoriza pautas de direitos humanos, inclusão social e interpretação evolutiva da Constituição.';
      case 'garantista':
        return 'Foco intransigente na ampla defesa, devido processo legal e limitação aos excessos do Estado.';
      case 'conservador':
        return 'Prioriza valores tradicionais, interpretação originalista do texto constitucional e ordem social.';
      case 'punibilista':
        return 'Defende o rigor penal, combate ostensivo à corrupção e fortalecimento das instituições de segurança.';
      case 'corporativista':
        return 'Foco na estabilidade institucional, segurança jurídica dos negócios e prerrogativas das carreiras de Estado.';
      default:
        return 'Atuação pautada pela análise técnica da Carta Magna.';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl p-5 sm:p-6 space-y-5 shadow-2xl relative">
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
          <Avatar src={just.foto} name={just.nome} className="w-14 h-14 rounded-2xl text-lg shadow-lg" />

          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800 uppercase">
                Perfil: {just.perfil}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                Indicado por {just.indicadoPor}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-cinzel text-slate-100 mt-0.5">
              Audiência Presidencial: Ministro {just.nome}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {getProfileDescription(just.perfil)}
            </p>
          </div>
        </div>

        {/* Current Alignment indicator */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-400 font-mono">Alinhamento Atual com o Governo:</span>
            <div className="flex items-center gap-2">
              <strong className={`text-base font-mono font-black ${
                just.alinhamento >= 70 ? 'text-emerald-400' :
                just.alinhamento >= 45 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {just.alinhamento}%
              </strong>
              <span className="text-[11px] text-slate-400">
                ({just.audienciasRealizadas || 0} audiência(s) realizada(s))
              </span>
            </div>
          </div>
          <Scale className="text-amber-400" size={24} />
        </div>

        {/* Strategy Selection */}
        {!feedback ? (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
              <MessageSquare size={14} className="text-amber-400" />
              Selecione a Estratégia de Diálogo Presidencial:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setSelectedStrategy('dialogo_institucional')}
                className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                  selectedStrategy === 'dialogo_institucional'
                    ? 'bg-amber-950/40 border-amber-500/80 ring-1 ring-amber-500'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <strong className="text-xs font-bold text-amber-300 block">
                  📜 Diálogo Institucional Padrão
                </strong>
                <p className="text-[11px] text-slate-400 mt-1">
                  Enfatiza o respeito à independência dos Poderes e o compromisso ético do Planalto (+12% Alinhamento).
                </p>
              </button>

              <button
                onClick={() => setSelectedStrategy('direitos_fundamentais')}
                className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                  selectedStrategy === 'direitos_fundamentais'
                    ? 'bg-amber-950/40 border-amber-500/80 ring-1 ring-amber-500'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <strong className="text-xs font-bold text-amber-300 block">
                  🕊️ Direitos Fundamentais & Inclusão
                </strong>
                <p className="text-[11px] text-slate-400 mt-1">
                  Foco em cláusulas pétreas e inclusão social (+18% com Progressistas e Garantistas).
                </p>
              </button>

              <button
                onClick={() => setSelectedStrategy('responsabilidade_fiscal')}
                className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                  selectedStrategy === 'responsabilidade_fiscal'
                    ? 'bg-amber-950/40 border-amber-500/80 ring-1 ring-amber-500'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <strong className="text-xs font-bold text-amber-300 block">
                  ⚖️ Rigor Fiscal & Estabilidade
                </strong>
                <p className="text-[11px] text-slate-400 mt-1">
                  Foco na sustentabilidade orçamentária e ambiente de negócios (+18% com Corporativistas e Conservadores).
                </p>
              </button>

              <button
                onClick={() => setSelectedStrategy('seguranca_juridica')}
                className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                  selectedStrategy === 'seguranca_juridica'
                    ? 'bg-amber-950/40 border-amber-500/80 ring-1 ring-amber-500'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <strong className="text-xs font-bold text-amber-300 block">
                  🛡️ Segurança Jurídica & Estado
                </strong>
                <p className="text-[11px] text-slate-400 mt-1">
                  Foco na previsibilidade das regras e enfrentamento da ilicitude (+16% com Punibilistas e Garantistas).
                </p>
              </button>
            </div>

            <button
              onClick={handleHoldAudience}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wide cursor-pointer shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Sparkles size={16} />
              <span>Realizar Reunião Privada no Palácio do Planalto</span>
            </button>
          </div>
        ) : (
          <div className="p-4 bg-emerald-950/40 border border-emerald-700/60 rounded-xl space-y-3">
            <div className="flex items-center gap-2 font-bold text-emerald-300 text-xs">
              <CheckCircle2 size={18} />
              Audiência Concluída no Palácio do Planalto!
            </div>
            <p className="text-xs text-slate-200">
              {feedback}
            </p>
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer shadow"
            >
              Concluir & Retornar ao Gabinete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
