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

  const cargoLabel = cargo === 'PREFEITO' ? 'Mesa de Despachos do Prefeito' :
                     cargo === 'GOVERNADOR' ? 'Mesa de Despachos do Governador' :
                     'Mesa de Despachos Presidenciais';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-300">
          <FileText size={18} />
          <h2 className="font-bold text-sm uppercase tracking-wider text-amber-100 font-serif">
            {cargoLabel} ({decisoes.length})
          </h2>
        </div>
        <span className="text-[11px] font-mono text-amber-300/70">
          Requer assinatura executiva (Consome 1 Ação)
        </span>
      </div>

      <div className="space-y-4">
        {decisoes.map((dec) => {
          const selectedOptionId = selectedOptionByDecision[dec.id];

          return (
            <div 
              key={dec.id}
              style={{
                background: 'linear-gradient(180deg, #2a160c 0%, #170c06 100%)',
                border: '1.5px solid #d4af37',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.85)'
              }}
              className="rounded-xl p-4.5 space-y-3.5"
            >
              {/* Header do Evento / Despacho */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span 
                      style={{
                        background: '#3d1d0e',
                        border: '1px solid rgba(212, 175, 55, 0.4)'
                      }}
                      className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded font-mono text-amber-200"
                    >
                      Urgência {dec.urgencia || 'Média'}
                    </span>
                    <span 
                      style={{
                        background: '#241208',
                        border: '1px solid rgba(212, 175, 55, 0.25)'
                      }}
                      className="text-[10px] uppercase font-mono px-2 py-0.5 rounded text-amber-300/80"
                    >
                      {dec.categoria || 'POLÍTICA'}
                    </span>
                    <span className="text-[11px] text-amber-200/60 font-serif italic">
                      Origem: {dec.origem || 'Gabinete Executivo'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-amber-100 mt-1 font-serif tracking-wide">
                    {dec.titulo}
                  </h3>
                  {dec.subtitulo && (
                    <p className="text-xs text-amber-300 mt-0.5 font-medium font-serif">
                      {dec.subtitulo}
                    </p>
                  )}
                </div>
              </div>

              {/* Descrição Narrativa do Evento */}
              <p className="text-xs text-amber-100/90 leading-relaxed font-serif">
                {dec.descricao}
              </p>

              {/* Opções de Escolha / Resolução */}
              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block font-serif">
                  Deliberação Executiva:
                </span>

                <div className="grid grid-cols-1 gap-2">
                  {dec.opcoes.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedOptionByDecision(prev => ({
                            ...prev,
                            [dec.id]: opt.id
                          }));
                        }}
                        style={{
                          background: isSelected 
                            ? 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #200e05 100%)' 
                            : 'linear-gradient(180deg, #381f10 0%, #201007 100%)',
                          borderLeft: isSelected ? '2px solid #ffd700' : '1.5px solid rgba(212, 175, 55, 0.35)',
                          borderRight: isSelected ? '2px solid #ffd700' : '1.5px solid rgba(212, 175, 55, 0.35)',
                          borderTop: isSelected ? '2.5px solid rgba(255, 235, 160, 0.7)' : '2px solid rgba(255, 235, 160, 0.25)',
                          borderBottom: '2.5px solid rgba(0, 0, 0, 0.9)',
                          boxShadow: isSelected ? 'inset 0 1px 2px rgba(255,255,255,0.25), 0 4px 10px rgba(0,0,0,0.7)' : undefined
                        }}
                        className={`text-left p-3 rounded-lg transition-all cursor-pointer flex flex-col gap-1.5 ${
                          isSelected ? 'text-white' : 'text-amber-200 hover:brightness-115'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <strong className="text-xs font-serif font-bold text-amber-100">
                            {opt.texto}
                          </strong>
                          {isSelected && (
                            <span className="text-[10px] font-mono font-bold text-amber-300">
                              ✓ Selecionado
                            </span>
                          )}
                        </div>

                        {opt.impactoNarrativo && (
                          <p className="text-[11px] text-amber-200/80 font-serif">
                            {opt.impactoNarrativo}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Botão de Assinar e Executar Despacho */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  disabled={!selectedOptionId}
                  onClick={() => {
                    if (selectedOptionId) {
                      sound.playGavel();
                      onApplyDecision(dec.id, selectedOptionId);
                    }
                  }}
                  style={{
                    background: selectedOptionId 
                      ? 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)' 
                      : 'linear-gradient(180deg, #2a180f 0%, #150a05 100%)',
                    borderLeft: selectedOptionId ? '2px solid #ffd700' : '1.5px solid rgba(212, 175, 55, 0.2)',
                    borderRight: selectedOptionId ? '2px solid #ffd700' : '1.5px solid rgba(212, 175, 55, 0.2)',
                    borderTop: selectedOptionId ? '2.5px solid rgba(255, 235, 160, 0.7)' : '1.5px solid rgba(212, 175, 55, 0.2)',
                    borderBottom: '3px solid rgba(0, 0, 0, 0.9)',
                    boxShadow: selectedOptionId ? 'inset 0 1px 2px rgba(255,255,255,0.3), 0 4px 12px rgba(0,0,0,0.8)' : undefined,
                    textShadow: selectedOptionId ? '0 1px 2px rgba(0,0,0,0.95)' : undefined
                  }}
                  className={`px-4 py-2 rounded-lg font-serif font-bold text-xs flex items-center gap-2 transition-all ${
                    selectedOptionId 
                      ? 'text-amber-100 cursor-pointer hover:brightness-115 active:scale-95' 
                      : 'text-amber-200/40 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 size={14} className={selectedOptionId ? 'text-amber-300' : 'text-amber-200/40'} />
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
