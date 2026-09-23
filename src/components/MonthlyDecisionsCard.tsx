import React, { useState } from 'react';
import { MonthlyDecision, PlayerCargo, GameEventOption } from '../types';
import { sound } from '../utils/audio';
import { 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Flame, 
  ArrowRight, 
  Sparkles, 
  Clock, 
  ShieldAlert,
  Building2,
  TrendingUp,
  TrendingDown,
  DollarSign
} from 'lucide-react';

interface MonthlyDecisionsCardProps {
  decisoes: MonthlyDecision[];
  onApplyDecision: (decisionId: string, optionId: string) => void;
  cargo?: PlayerCargo;
}

export const MonthlyDecisionsCard: React.FC<MonthlyDecisionsCardProps> = ({
  decisoes,
  onApplyDecision,
  cargo = 'PRESIDENTE'
}) => {
  const [selectedOptionByDecision, setSelectedOptionByDecision] = useState<Record<string, string>>({});

  if (!decisoes || decisoes.length === 0) {
    return null;
  }

  const getBorderColor = (urgencia?: string) => {
    if (urgencia === 'alta') return 'border-rose-500/60 bg-rose-950/20';
    if (urgencia === 'baixa') return 'border-emerald-500/50 bg-emerald-950/20';
    return 'border-amber-500/50 bg-amber-950/20';
  };

  const getBadgeColor = (urgencia?: string) => {
    if (urgencia === 'alta') return 'bg-rose-950 text-rose-300 border-rose-800';
    if (urgencia === 'baixa') return 'bg-emerald-950 text-emerald-300 border-emerald-800';
    return 'bg-amber-950 text-amber-300 border-amber-800';
  };

  const cargoLabel = cargo === 'PREFEITO' ? 'Mesa de Despachos do Prefeito' :
                     cargo === 'GOVERNADOR' ? 'Mesa de Despachos do Governador' :
                     'Mesa de Despachos Presidenciais';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-400">
          <FileText size={18} />
          <h2 className="font-bold text-sm uppercase tracking-wider text-slate-100 font-serif">
            {cargoLabel} ({decisoes.length})
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Requer assinatura executiva (Consome 1 Ação)
        </span>
      </div>

      <div className="space-y-4">
        {decisoes.map((dec) => {
          const selectedOptionId = selectedOptionByDecision[dec.id];

          return (
            <div 
              key={dec.id}
              className={`rounded-xl border p-4.5 shadow-xl transition-all space-y-3.5 bg-[#0a0d16] ${getBorderColor(dec.urgencia)}`}
            >
              {/* Header do Evento / Despacho */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded font-mono border ${getBadgeColor(dec.urgencia)}`}>
                      Urgência {dec.urgencia || 'Média'}
                    </span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {dec.categoria || 'POLÍTICA'}
                    </span>
                    <span className="text-[11px] text-slate-400 italic">
                      Origem: {dec.origem || 'Gabinete Executivo'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100 mt-1 font-serif tracking-wide">
                    {dec.titulo}
                  </h3>
                  {dec.subtitulo && (
                    <p className="text-xs text-amber-300/80 mt-0.5 font-medium">
                      {dec.subtitulo}
                    </p>
                  )}
                </div>
              </div>

              {/* Descrição Narrativa do Evento */}
              <p className="text-xs text-slate-300 leading-relaxed">
                {dec.descricao}
              </p>

              {/* Opções de Escolha / Resolução */}
              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                  Deliberação Executiva:
                </span>

                <div className="grid grid-cols-1 gap-2.5">
                  {dec.opcoes.map((opcao: GameEventOption) => {
                    const isSelected = selectedOptionId === opcao.id;

                    return (
                      <div
                        key={opcao.id}
                        onClick={() => {
                          sound.playClick();
                          setSelectedOptionByDecision(prev => ({ ...prev, [dec.id]: opcao.id }));
                        }}
                        className={`p-3 rounded-lg border text-left cursor-pointer transition-all flex flex-col justify-between gap-2 ${
                          isSelected 
                            ? 'bg-amber-950/40 border-amber-400 shadow-md ring-1 ring-amber-400/50' 
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2">
                            <input 
                              type="radio"
                              name={`decision_${dec.id}`}
                              checked={isSelected}
                              onChange={() => setSelectedOptionByDecision(prev => ({ ...prev, [dec.id]: opcao.id }))}
                              className="mt-0.5 accent-amber-500 cursor-pointer"
                            />
                            <div>
                              <strong className="text-xs text-slate-100 block font-medium">
                                {opcao.texto || opcao.nome}
                              </strong>
                              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                                {opcao.efeitoDescricao}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Gatilho Encadeado ou Consequência Futura (se houver) */}
                        {opcao.disparaGatilhos?.eventoId && (
                          <div className="text-[10px] text-amber-400/90 font-mono flex items-center gap-1.5 pt-1 border-t border-slate-800/40">
                            <Sparkles size={11} className="text-amber-400" />
                            <span>Desencadeia desdobramentos futuros em {opcao.disparaGatilhos.delayMeses || 2} meses</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Botão de Assinatura e Despacho */}
              <div className="pt-2 flex justify-end">
                <button
                  disabled={!selectedOptionId}
                  onClick={() => {
                    if (selectedOptionId) {
                      sound.playGavel();
                      onApplyDecision(dec.id, selectedOptionId);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 shadow transition-all uppercase tracking-wider font-mono ${
                    selectedOptionId 
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 cursor-pointer active:scale-95 shadow-amber-900/20' 
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  }`}
                >
                  <CheckCircle2 size={14} />
                  <span>Publicar e Assinar Despacho</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
