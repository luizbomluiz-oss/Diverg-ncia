import React, { useState } from 'react';
import { GameState } from '../types';
import { Avatar } from './Avatar';
import { sound } from '../utils/audio';
import { proposePGRDestitution } from '../utils/pgrLogic';
import { ShieldAlert, AlertTriangle, Scale, Gavel, X } from 'lucide-react';

interface PGRDestitutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  showToast: (msg: string) => void;
}

export const PGRDestitutionModal: React.FC<PGRDestitutionModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState,
  showToast
}) => {
  const [motivo, setMotivo] = useState<string>('Perda irreparável da harmonia institucional e quebra do dever de discrição funcional.');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  if (!isOpen) return null;

  const pgr = state.pgr;

  const handleProposeDestitution = () => {
    sound.playClick();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      const res = proposePGRDestitution(state, motivo);
      onUpdateState(res.state);

      if (res.aprovada) {
        sound.playVictory();
        showToast(`⚖️ ${res.message}`);
        onClose();
      } else {
        sound.playDefeat();
        showToast(`❌ ${res.message}`);
        onClose();
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-rose-900/60 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-rose-400">
            <AlertTriangle size={22} />
            <h3 className="text-lg font-bold font-cinzel text-slate-100">
              Proposta de Destituição do PGR (Art. 128, § 2º da CF/88)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 font-mono text-sm"
          >
            <X size={18} />
          </button>
        </div>

        <div className="bg-rose-950/30 border border-rose-900/50 p-4 rounded-xl space-y-2 text-xs text-rose-200">
          <strong className="block font-semibold">Regra Constitucional Estrita:</strong>
          <p>
            <em>"A destituição do Procurador-Geral da República, por iniciativa do Presidente da República, deverá ser precedida de autorização da maioria absoluta do Senado Federal."</em> (Art. 128, § 2º da CF/88).
          </p>
          <p className="text-[11px] text-rose-300/80">
            A medida exige <strong>41 votos favoráveis</strong> no Senado. Se aprovada, o cargo torna-se vago imediatamente. Se rejeitada, o governo sofre severo desgaste político perante o Parlamento.
          </p>
        </div>

        {/* Current PGR Info */}
        <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
          <Avatar src={pgr.foto} name={pgr.nome} className="w-14 h-14 rounded-full border border-rose-500/50" />
          <div className="space-y-0.5">
            <h4 className="font-bold text-slate-100 text-sm">{pgr.nome}</h4>
            <p className="text-xs text-slate-400 font-mono">{pgr.cargo}</p>
            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 pt-1">
              <span>Alinhamento: <strong className="text-amber-400">{pgr.alinhamentoGoverno}%</strong></span>
              <span>Autonomia: <strong className="text-indigo-400">{pgr.autonomia}%</strong></span>
              <span>Inquéritos: <strong className="text-rose-400">{pgr.investigacoesAtivas.length}</strong></span>
            </div>
          </div>
        </div>

        {/* Justification Selector */}
        <div className="space-y-2 text-xs">
          <label className="font-semibold text-slate-200 block">
            Fundamentação da Mensagem Presidencial ao Senado:
          </label>
          <select
            value={motivo}
            onChange={e => setMotivo(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
          >
            <option value="Perda irreparável da harmonia institucional e quebra do dever de discrição funcional.">
              Quebra da Harmonia Institucional e Discrição Funcional
            </option>
            <option value="Perseguição política comprovada e abertura abusiva de inquéritos sem justa causa.">
              Abuso de Poder e Inquéritos Sem Justa Causa
            </option>
            <option value="Inércia reiterada na defesa dos interesses constitucionais da União e da ordem jurídica.">
              Inércia e Prevaricação na Defesa da Ordem Jurídica
            </option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-bold"
          >
            Cancelar
          </button>

          <button
            disabled={isProcessing}
            onClick={handleProposeDestitution}
            className={`px-5 py-2 rounded-lg font-bold text-xs shadow-lg transition-all flex items-center gap-2 ${
              isProcessing
                ? 'bg-rose-900/60 text-rose-300 cursor-wait'
                : 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer'
            }`}
          >
            <Gavel size={14} />
            <span>{isProcessing ? 'Votando no Senado...' : 'Submeter Destituição ao Senado (41 Votos)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
