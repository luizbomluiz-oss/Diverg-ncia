import React from 'react';
import { GameState, LawProject } from '../types';
import { 
  Calendar, 
  Gavel, 
  MessageSquare, 
  Layers, 
  AlertCircle,
  FileText,
  Clock,
  ChevronRight,
  Archive
} from 'lucide-react';
import { sound } from '../utils/audio';

interface AgendaCongressoBannerProps {
  state: GameState;
  onOpenVotingModal?: (law: LawProject) => void;
  compact?: boolean;
}

export const AgendaCongressoBanner: React.FC<AgendaCongressoBannerProps> = ({
  state,
  onOpenVotingModal,
  compact = false
}) => {
  const laws = state.leis || [];

  // 1. Law ready for plenary voting this month
  const lawPronta = laws.find(l => l.status === 'pronta_votacao');

  // 2. Laws currently being debated in committees
  const lawsEmComissao = laws.filter(l => l.status === 'em_comissao');

  // 3. Laws awaiting plenary schedule
  const lawsAguardandoPauta = laws.filter(l => l.status === 'aguardando_pauta');

  // 4. Laws archived this year
  const lawsArquivadas = laws.filter(l => l.status === 'arquivada');

  return (
    <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 rounded-2xl border border-indigo-500/40 p-4 sm:p-5 shadow-xl space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-indigo-500/30 pb-2.5">
        <div className="flex items-center gap-2">
          <Calendar className="text-indigo-400" size={20} />
          <h3 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
            Aviso da Pauta & Agenda Legislativa do Mês ({state.mes}/48)
          </h3>
        </div>
        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
          Ordem do Dia do Congresso
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Plenary Agenda Item (Votação Principal do Mês) */}
        <div className="bg-slate-950/80 rounded-xl p-3.5 border border-indigo-500/50 flex flex-col justify-between space-y-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                <Gavel size={12} className="text-emerald-400" />
                Votação em Plenário do Mês
              </span>
              {lawPronta && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold">
                  {lawPronta.tipo}
                </span>
              )}
            </div>

            {lawPronta ? (
              <div className="space-y-1">
                <h4 className="font-bold text-slate-100 text-sm line-clamp-1">
                  {lawPronta.titulo}
                </h4>
                <p className="text-xs text-slate-300 line-clamp-2">
                  {lawPronta.descricao}
                </p>
                <div className="text-[11px] text-indigo-300 font-mono pt-1">
                  Quórum Mínimo: <strong>{lawPronta.votosNecessariosCamara} votos SIM</strong> na Câmara
                </div>
              </div>
            ) : (
              <div className="py-2 text-xs text-slate-400 italic">
                Nenhum projeto pautado para votação imediata neste mês. O Congresso está focado nas Comissões Temáticas.
              </div>
            )}
          </div>

          {lawPronta && onOpenVotingModal && (
            <button
              onClick={() => {
                sound.playClick();
                onOpenVotingModal(lawPronta);
              }}
              className="mt-2 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Gavel size={14} />
              <span>Iniciar Votação Nominal em Plenário</span>
            </button>
          )}
        </div>

        {/* Committee Debates & Active Discussions */}
        <div className="bg-slate-950/80 rounded-xl p-3.5 border border-slate-800 flex flex-col justify-between space-y-2">
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-400 flex items-center gap-1 mb-1">
              <MessageSquare size={12} className="text-amber-400" />
              Em Debate nas Comissões Temáticas Este Mês ({lawsEmComissao.length})
            </span>

            {lawsEmComissao.length > 0 ? (
              <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
                {lawsEmComissao.slice(0, 3).map(law => (
                  <div key={law.id} className="p-1.5 bg-slate-900 rounded border border-slate-800 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-200">
                      <span className="truncate pr-2">{law.titulo}</span>
                      <span className="text-[10px] font-mono text-amber-300 px-1 rounded bg-amber-950 border border-amber-800 shrink-0">
                        {law.comissaoAtual || 'CCJC'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {law.descricao}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-2 text-xs text-slate-400 italic">
                Não há projetos novos em tramitação nas comissões no momento.
              </div>
            )}
          </div>

          {lawsAguardandoPauta.length > 0 && (
            <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800 flex items-center justify-between">
              <span>Aguardando Ordem do Dia:</span>
              <strong className="text-indigo-300 font-mono font-bold">
                {lawsAguardandoPauta.length} projetos prontos
              </strong>
            </div>
          )}

          {lawsArquivadas.length > 0 && (
            <div className="text-[11px] text-rose-400 pt-0.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Archive size={11} />
                Arquivadas no Ano (Art. 67 CF):
              </span>
              <strong className="font-mono font-bold">{lawsArquivadas.length} projetos</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
