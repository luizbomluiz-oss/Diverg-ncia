import React, { useState } from 'react';
import { MonthlyDecision, PlayerCargo, GameEventOption } from '../types';
import { sound } from '../utils/audio';
import { 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Flame, 
  Sparkles, 
  ShieldAlert,
  Building2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Scale,
  Users,
  X
} from 'lucide-react';

interface ExecutiveEventModalProps {
  decision: MonthlyDecision;
  onApplyDecision: (decisionId: string, optionId: string) => void;
  onClose?: () => void;
  cargo?: PlayerCargo;
}

export const ExecutiveEventModal: React.FC<ExecutiveEventModalProps> = ({
  decision,
  onApplyDecision,
  onClose,
  cargo = 'PRESIDENTE'
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    decision.opcoes && decision.opcoes.length > 0 ? decision.opcoes[0].id : ''
  );

  const getBorderColor = (urgencia?: string) => {
    if (urgencia === 'alta') return 'border-rose-500/80 shadow-[0_0_25px_rgba(244,63,94,0.25)]';
    if (urgencia === 'baixa') return 'border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.2)]';
    return 'border-amber-500/70 shadow-[0_0_20px_rgba(212,175,55,0.25)]';
  };

  const getBadgeColor = (urgencia?: string) => {
    if (urgencia === 'alta') return 'bg-rose-950 text-rose-300 border-rose-700';
    if (urgencia === 'baixa') return 'bg-emerald-950 text-emerald-300 border-emerald-700';
    return 'bg-amber-950 text-amber-300 border-amber-700';
  };

  const cargoLabel = cargo === 'PREFEITO' ? 'Despacho Municipal Urgente' :
                     cargo === 'GOVERNADOR' ? 'Despacho do Palácio dos Bandeirantes' :
                     'Gabinete de Crise & Despacho Presidencial';

  const handleConfirm = () => {
    if (!selectedOptionId) return;
    sound.playGavel();
    onApplyDecision(decision.id, selectedOptionId);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5 animate-fade-in select-none">
      <div 
        style={{
          background: 'radial-gradient(circle at 50% 10%, #16241b 0%, #0c1711 50%, #050b07 100%)',
          border: '2px solid #d4af37',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.2), 0 20px 50px rgba(0, 0, 0, 0.9)',
        }}
        className={`w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[92vh] ${getBorderColor(decision.urgencia)} animate-in fade-in zoom-in-95 duration-200`}
      >
        {/* Modal Top Header */}
        <div 
          style={{
            background: 'linear-gradient(180deg, #243528 0%, #121c15 100%)',
            borderBottom: '1.5px solid rgba(212, 175, 55, 0.35)',
          }}
          className="p-4 sm:p-5 flex items-start justify-between gap-3 shrink-0"
        >
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded border ${getBadgeColor(decision.urgencia)}`}>
                URGÊNCIA {decision.urgencia || 'ALTA'}
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-900/90 text-amber-300 border border-amber-500/30">
                {decision.categoria || 'DELIBERAÇÃO DE ESTADO'}
              </span>
              <span className="text-[11px] text-emerald-100/70 font-serif italic">
                Origem: {decision.origem || 'Planalto / Gabinete Civil'}
              </span>
            </div>
            
            <h2 className="text-lg sm:text-xl font-bold text-slate-100 font-serif tracking-wide leading-snug">
              {decision.titulo}
            </h2>
            
            {decision.subtitulo && (
              <p className="text-xs text-amber-300/90 font-medium">
                {decision.subtitulo}
              </p>
            )}
          </div>

          {onClose && (
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/60 transition cursor-pointer"
              title="Fechar (Adiar deliberação)"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Modal Body - Narrative Context & Options */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 scrollbar-thin flex-1 text-slate-200">
          
          {/* Narrative Text */}
          <div 
            style={{
              background: 'linear-gradient(180deg, #121b15 0%, #090e0b 100%)',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)'
            }}
            className="p-4 rounded-xl text-xs sm:text-sm leading-relaxed text-emerald-50/90"
          >
            <p>{decision.descricao}</p>
          </div>

          {/* Deliberation Options List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-amber-300/90 flex items-center gap-1.5">
              <span>⚖️ Deliberação Executiva Obrigatória</span>
              <span className="text-[10px] text-slate-400 lowercase font-normal">(escolha o direcionamento de governo)</span>
            </h3>

            <div className="space-y-2.5">
              {decision.opcoes.map((opcao: GameEventOption) => {
                const isSelected = selectedOptionId === opcao.id;

                return (
                  <div
                    key={opcao.id}
                    onClick={() => {
                      sound.playClick();
                      setSelectedOptionId(opcao.id);
                    }}
                    style={{
                      background: isSelected 
                        ? 'linear-gradient(180deg, #382c16 0%, #1a1408 100%)' 
                        : 'linear-gradient(180deg, #162019 0%, #0c130e 100%)',
                      border: isSelected 
                        ? '1.5px solid #d4af37' 
                        : '1px solid rgba(16, 185, 129, 0.2)',
                      boxShadow: isSelected 
                        ? 'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 4px 12px rgba(0, 0, 0, 0.6)' 
                        : 'none'
                    }}
                    className={`p-3.5 sm:p-4 rounded-xl cursor-pointer transition-all flex flex-col space-y-2 hover:brightness-110`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected 
                          ? 'border-amber-400 bg-amber-400 text-slate-950' 
                          : 'border-slate-600 bg-black/40'
                      }`}>
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                      </div>

                      <div className="flex-1">
                        <strong className={`text-xs sm:text-sm font-bold block ${
                          isSelected ? 'text-amber-200' : 'text-slate-200'
                        }`}>
                          {opcao.nome || opcao.texto}
                        </strong>

                        {opcao.efeitoDescricao && (
                          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                            {opcao.efeitoDescricao}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Efeitos numéricos / Badge tags */}
                    {opcao.efeitos && (
                      <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono pt-1.5 border-t border-white/5 pl-7">
                        {opcao.efeitos.popularidade !== undefined && (
                          <span className={`font-bold ${opcao.efeitos.popularidade >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            Popularidade: {opcao.efeitos.popularidade > 0 ? `+${opcao.efeitos.popularidade}%` : `${opcao.efeitos.popularidade}%`}
                          </span>
                        )}
                        {opcao.efeitos.orcamento !== undefined && (
                          <span className={`font-bold ${opcao.efeitos.orcamento >= 0 ? 'text-emerald-400' : 'text-amber-300'}`}>
                            Orçamento: {opcao.efeitos.orcamento > 0 ? `+R$ ${opcao.efeitos.orcamento} Bi` : `R$ ${opcao.efeitos.orcamento} Bi`}
                          </span>
                        )}
                        {opcao.efeitos.governabilidade !== undefined && (
                          <span className={`font-bold ${opcao.efeitos.governabilidade >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            Apoio Político: {opcao.efeitos.governabilidade > 0 ? `+${opcao.efeitos.governabilidade}` : opcao.efeitos.governabilidade}
                          </span>
                        )}
                        {opcao.efeitos.inflacao !== undefined && (
                          <span className={`font-bold ${opcao.efeitos.inflacao <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            IPCA: {opcao.efeitos.inflacao > 0 ? `+${opcao.efeitos.inflacao}%` : `${opcao.efeitos.inflacao}%`}
                          </span>
                        )}
                        {opcao.efeitos.pib !== undefined && (
                          <span className={`font-bold ${opcao.efeitos.pib >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            PIB: {opcao.efeitos.pib > 0 ? `+${opcao.efeitos.pib}%` : `${opcao.efeitos.pib}%`}
                          </span>
                        )}
                      </div>
                    )}

                    {opcao.disparaGatilhos && (
                      <div className="text-[10px] text-amber-300/90 font-mono flex items-center gap-1.5 pt-1 pl-7">
                        <Sparkles size={11} className="text-amber-400" />
                        <span>Desencadeia desdobramentos futuros em {opcao.disparaGatilhos.delayMeses || 2} meses</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer / Signature Action Button */}
        <div 
          style={{
            background: 'linear-gradient(180deg, #131d16 0%, #080d09 100%)',
            borderTop: '1.5px solid rgba(212, 175, 55, 0.35)',
          }}
          className="p-4 sm:p-5 flex items-center justify-between gap-3 shrink-0"
        >
          <span className="text-[11px] font-mono text-emerald-100/60 hidden sm:inline">
            A decisão terá efeito imediato e será arquivada nos autos do mandato.
          </span>

          <button
            disabled={!selectedOptionId}
            onClick={handleConfirm}
            style={{
              background: selectedOptionId 
                ? 'radial-gradient(circle at 50% 0%, #1a744b 0%, #063c23 100%)' 
                : '#1f2937',
              border: selectedOptionId ? '2px solid #d4af37' : '1px solid #374151',
              boxShadow: selectedOptionId 
                ? 'inset 0 1px 3px rgba(255,255,255,0.4), 0 6px 14px rgba(12, 110, 71, 0.5), 0 4px 6px rgba(0,0,0,0.4)' 
                : 'none',
              textShadow: selectedOptionId ? '0 1px 2px rgba(0, 0, 0, 0.9)' : 'none'
            }}
            className={`w-full sm:w-auto px-6 py-2.5 rounded-full font-sans font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all select-none ${
              selectedOptionId 
                ? 'text-amber-100 hover:brightness-110 active:scale-95 cursor-pointer shadow-lg' 
                : 'text-slate-500 cursor-not-allowed opacity-50'
            }`}
          >
            <CheckCircle2 size={15} className="text-amber-300" />
            <span>Publicar e Assinar Despacho</span>
          </button>
        </div>
      </div>
    </div>
  );
};
