import React, { useState } from 'react';
import { LawProject, GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Scissors, 
  AlertTriangle, 
  ShieldCheck, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Building2, 
  Users, 
  PenTool, 
  BookOpen,
  Scale,
  Dices
} from 'lucide-react';

interface SancaoVetoModalProps {
  law: LawProject;
  state: GameState;
  onClose: () => void;
  onSancionar: (lawId: string) => void;
  onVetarTotal: (lawId: string, motivo: string) => void;
  onVetarParcial: (lawId: string, motivo: string) => void;
  onJudicializarSTF?: (lawId: string, motivo: string) => void;
}

export const SancaoVetoModal: React.FC<SancaoVetoModalProps> = ({
  law,
  state,
  onClose,
  onSancionar,
  onVetarTotal,
  onVetarParcial,
  onJudicializarSTF
}) => {
  const [selectedAction, setSelectedAction] = useState<'none' | 'sancionar' | 'veto_total' | 'veto_parcial' | 'veto_judicializar'>('none');
  const [customReason, setCustomReason] = useState('');

  const handleConfirmAction = () => {
    if (selectedAction === 'sancionar') {
      sound.playStamp();
      onSancionar(law.id);
    } else if (selectedAction === 'veto_total') {
      sound.playGavel();
      onVetarTotal(law.id, customReason || 'Contrariedade ao interesse público e grave desequilíbrio fiscal das contas públicas da União.');
    } else if (selectedAction === 'veto_parcial') {
      sound.playStamp();
      onVetarParcial(law.id, customReason || 'Veto pontual aos artigos de maior onerosidade orçamentária para preservar a responsabilidade fiscal.');
    } else if (selectedAction === 'veto_judicializar' && onJudicializarSTF) {
      sound.playGavel();
      onJudicializarSTF(law.id, customReason || 'Arguição de Inconstitucionalidade Material e Formal com pedido de cautelar.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0c101d] rounded-lg border-2 border-[#d4af37]/30 p-5 sm:p-7 max-w-3xl w-full shadow-2xl space-y-6 my-auto max-h-[94vh] overflow-y-auto">
        {/* Header Oficial da Presidência */}
        <div className="text-center space-y-2 border-b border-slate-800 pb-4">
          <div className="inline-block">
            <span className="stamp-official">✍️ DESPACHO PRESIDENCIAL DO PLANALTO</span>
          </div>
          <div className="w-14 h-14 rounded-md bg-[#060911] border border-[#d4af37]/50 text-[#d4af37] flex items-center justify-center mx-auto text-2xl shadow-lg">
            <PenTool size={26} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[11px] uppercase tracking-widest font-mono text-amber-400 font-bold block">
              Palácio do Planalto &bull; Mesa de Despacho Presidencial
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Autógrafo de Lei nº {law.id.slice(0, 8).toUpperCase()} / {state.ano + 2026} &bull; Aguardando Deliberação do Chefe do Executivo
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold font-serif tracking-wider uppercase text-slate-100 pt-1">
            {law.titulo}
          </h2>
        </div>

        {/* Autógrafo de Lei & Descrição Oficial */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
            <span className="flex items-center gap-1.5 font-bold text-slate-200">
              <BookOpen size={14} className="text-amber-400" />
              Texto Aprovado pelo Congresso Nacional
            </span>
            <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">
              Origem: {law.autor}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
            "{law.descricao}"
          </p>
        </div>

        {/* Pareceres Técnicos: Fazenda, AGU e Impactos */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {/* Parecer Fiscal */}
          <div className={`p-3 rounded-xl border ${
            law.impactoFiscal >= 0 
              ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-300' 
              : 'bg-rose-950/30 border-rose-800/60 text-rose-300'
          }`}>
            <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">
              Impacto Fiscal / Orçamento
            </span>
            <div className="text-lg font-black font-mono mt-0.5">
              {law.impactoFiscal >= 0 ? `+ R$ ${law.impactoFiscal} Bi` : `- R$ ${Math.abs(law.impactoFiscal)} Bi`}
            </div>
            <span className="text-[11px] opacity-80 mt-1 block">
              {law.impactoFiscal >= 0 ? 'Aumenta arrecadação líquida' : 'Aumenta despesas obrigatórias'}
            </span>
          </div>

          {/* Impacto Econômico */}
          <div className="bg-indigo-950/30 p-3 rounded-xl border border-indigo-800/60 text-indigo-300">
            <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">
              Crescimento do PIB
            </span>
            <div className="text-lg font-black font-mono mt-0.5">
              {law.impactoPIB >= 0 ? `+${law.impactoPIB}%` : `${law.impactoPIB}%`}
            </div>
            <span className="text-[11px] opacity-80 mt-1 block">
              Efeito projetado na atividade real
            </span>
          </div>

          {/* Impacto Popularidade */}
          <div className="bg-amber-950/30 p-3 rounded-xl border border-amber-800/60 text-amber-300">
            <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">
              Aprovação Popular
            </span>
            <div className="text-lg font-black font-mono mt-0.5">
              {law.impactoPopularidade >= 0 ? `+${law.impactoPopularidade}%` : `${law.impactoPopularidade}%`}
            </div>
            <span className="text-[11px] opacity-80 mt-1 block">
              Repercussão na opinião pública
            </span>
          </div>
        </div>

        {/* Art. 66 da CF/88 - Prerrogativas Presidenciais */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-amber-400" />
            Escolha a Decisão Constitucional do Presidente:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Opção 1: Sancionar */}
            <button
              onClick={() => setSelectedAction('sancionar')}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all space-y-1.5 ${
                selectedAction === 'sancionar'
                  ? 'bg-emerald-950 border-emerald-400 ring-2 ring-emerald-500/50 text-emerald-200'
                  : 'bg-slate-950/80 border-slate-800 hover:border-emerald-700/60 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-emerald-400">
                <CheckCircle2 size={16} />
                <span>Sancionar</span>
              </div>
              <p className="text-[10px] opacity-80 leading-relaxed">
                Assina o autógrafo e publica no DOU. Aplica todos os efeitos fiscais.
              </p>
            </button>

            {/* Opção 2: Veto Parcial */}
            <button
              onClick={() => setSelectedAction('veto_parcial')}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all space-y-1.5 ${
                selectedAction === 'veto_parcial'
                  ? 'bg-amber-950 border-amber-400 ring-2 ring-amber-500/50 text-amber-200'
                  : 'bg-slate-950/80 border-slate-800 hover:border-amber-700/60 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-amber-400">
                <Scissors size={16} />
                <span>Veto Parcial</span>
              </div>
              <p className="text-[10px] opacity-80 leading-relaxed">
                Veta artigos caros. Promulga texto atenuando 30% os custos fiscais.
              </p>
            </button>

            {/* Opção 3: Veto Total */}
            <button
              onClick={() => setSelectedAction('veto_total')}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all space-y-1.5 ${
                selectedAction === 'veto_total'
                  ? 'bg-rose-950 border-rose-400 ring-2 ring-rose-500/50 text-rose-200'
                  : 'bg-slate-950/80 border-slate-800 hover:border-rose-700/60 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-rose-400">
                <XCircle size={16} />
                <span>Veto Total</span>
              </div>
              <p className="text-[10px] opacity-80 leading-relaxed">
                Veta integralmente. Gera desgaste com o Congresso e devolve a pauta para Sessão de Apreciação de Veto (Art. 66 da CF).
              </p>
            </button>

            {/* Opção 4: Vetar & Judicializar no STF */}
            {onJudicializarSTF && (
              <button
                onClick={() => setSelectedAction('veto_judicializar')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all space-y-1.5 ${
                  selectedAction === 'veto_judicializar'
                    ? 'bg-indigo-950 border-indigo-400 ring-2 ring-indigo-500/50 text-indigo-200'
                    : 'bg-slate-950/80 border-slate-800 hover:border-indigo-700/60 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-indigo-400">
                  <Scale size={16} />
                  <span>Judicializar no STF</span>
                </div>
                <p className="text-[10px] opacity-80 leading-relaxed">
                  Veta e aciona o STF (ADI com Dado D20: 1 a 20 meses até a sentença).
                </p>
              </button>
            )}
          </div>
        </div>

        {/* Motivo do Veto (se for veto) */}
        {(selectedAction === 'veto_total' || selectedAction === 'veto_parcial' || selectedAction === 'veto_judicializar') && (
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
            <label className="text-xs font-bold text-slate-300 block">
              Mensagem de Veto Presidencial & Petição ao STF:
            </label>
            <input
              type="text"
              value={customReason}
              onChange={e => setCustomReason(e.target.value)}
              placeholder={
                selectedAction === 'veto_judicializar'
                  ? 'Ex: Arguição de inconstitucionalidade material por afronta ao Art. 167 da CF/88.'
                  : selectedAction === 'veto_total'
                  ? 'Ex: Contrariedade ao interesse público e risco iminente de déficit primário descontrolado.'
                  : 'Ex: Veto aos artigos que criam despesas sem fonte compensatória de custeio.'
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        )}

        {/* Rodapé de Ações */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-sm bg-[#060911]/80 hover:bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 text-xs font-semibold uppercase tracking-wider cursor-pointer transition-all"
          >
            Decidir Mais Tarde
          </button>

          <button
            disabled={selectedAction === 'none'}
            onClick={handleConfirmAction}
            className={`px-6 py-2.5 rounded-sm font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all cursor-pointer ${
              selectedAction === 'sancionar'
                ? 'bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 border border-amber-400/40'
                : selectedAction === 'veto_parcial'
                ? 'bg-amber-700 hover:bg-amber-600 text-slate-950 border border-amber-400/40'
                : selectedAction === 'veto_total'
                ? 'bg-rose-700 hover:bg-rose-600 text-white border border-rose-500/40'
                : selectedAction === 'veto_judicializar'
                ? 'bg-indigo-700 hover:bg-indigo-600 text-white border border-indigo-400/40'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/40'
            }`}
          >
            <PenTool size={16} />
            <span>
              {selectedAction === 'sancionar'
                ? 'Assinar Sanção Presidencial'
                : selectedAction === 'veto_parcial'
                ? 'Promulgar com Veto Parcial'
                : selectedAction === 'veto_total'
                ? 'Encaminhar Mensagem de Veto Total'
                : selectedAction === 'veto_judicializar'
                ? 'Vetar & Protocolar Ação no STF (D20)'
                : 'Selecione uma Decisão'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
