import React, { useState } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  calcularRepasseFederalCiclo, 
  executarArticulacaoPlanalto 
} from '../utils/governorLogic';
import { 
  Handshake, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Award, 
  Zap, 
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface GovernadorPlanaltoTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

export const GovernadorPlanaltoTab: React.FC<GovernadorPlanaltoTabProps> = ({
  state,
  onUpdateState
}) => {
  const gov = state.jogadorGovernador;
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!gov) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono">
        Governador não inicializado.
      </div>
    );
  }

  const relacao = gov.relacaoPresidente ?? 50;
  const repasseSimulado = calcularRepasseFederalCiclo(relacao);
  const obrasAtivas = gov.obrasFederaisAtivas || [];

  const handleArticular = (tipo: 'audiencia_presidencial' | 'apoio_projeto_federal' | 'pacto_fiscal') => {
    sound.playClick();
    const result = executarArticulacaoPlanalto(state, tipo);
    if (result.success) {
      setFeedback(`✅ ${result.message}`);
      onUpdateState(result.state);
    } else {
      setFeedback(`❌ ${result.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner: Pacto Federativo com a Presidência da República */}
      <div className="bg-[#0c101d] border border-cyan-500/30 p-6 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 rounded-sm">
            <Handshake size={28} />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Pacto Federativo • Relações Institucionais com a União
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-serif text-slate-100">
              Alinhamento com o Palácio do Planalto & Presidente da República
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Quanto maior a proximidade política com o Presidente, maiores os repasses mensais extraordinários e a liberação de Grandes Obras Federais (PAC).
            </p>
          </div>
        </div>

        {/* Termômetro de Afinidade */}
        <div className="bg-[#060911] border border-slate-800 p-4 rounded-sm min-w-[200px] space-y-2 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 uppercase">Afinidade:</span>
            <strong className={`text-base font-black ${
              relacao >= 70 ? 'text-emerald-400' : relacao >= 40 ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {relacao}/100
            </strong>
          </div>
          <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${
                relacao >= 70 ? 'bg-emerald-500' : relacao >= 40 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${relacao}%` }}
            />
          </div>
          <div className="text-[10px] font-mono text-slate-500 text-center">
            {relacao >= 75 ? '⭐ Aliança Estratégica' : relacao >= 45 ? '🟢 Relação Institucional' : '🔴 Retaliação Política'}
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-500/40 text-cyan-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Grid: Repasse Financeiro Mensal & Ações Bilaterais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Painel do Repasse Federal Mensal */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-4 shadow">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <DollarSign size={14} className="text-emerald-400" /> Repasse Federal da União para o Estado
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
              Ciclo Mensal
            </span>
          </div>

          <div className="p-3 bg-[#060911] rounded border border-slate-850 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Piso Constitucional (FPE):</span>
              <span className="text-slate-200 font-bold">R$ {repasseSimulado.valorBaseMi} Mi</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Bônus / Ajuste de Alinhamento:</span>
              <span className={`font-bold ${repasseSimulado.bonusAlinhamentoMi >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {repasseSimulado.bonusAlinhamentoMi >= 0 ? `+ R$ ${repasseSimulado.bonusAlinhamentoMi} Mi` : `- R$ ${Math.abs(repasseSimulado.bonusAlinhamentoMi)} Mi`}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-sm">
              <span className="text-amber-400 font-bold">Total Creditado Mensalmente:</span>
              <span className="text-emerald-400 font-black text-base">R$ {repasseSimulado.repasseTotalMi} Mi</span>
            </div>
          </div>

          <div className="text-[11px] font-mono text-cyan-300 bg-cyan-950/30 p-2.5 rounded border border-cyan-900/40">
            {repasseSimulado.statusPolitico}
          </div>

          <div className="text-xs text-slate-400">
            Total acumulado de repasses federais recebidos durante o mandato: <strong className="text-slate-200 font-mono">R$ {gov.historicoRepassesFederaisMi || 0} Mi</strong>.
          </div>
        </div>

        {/* Ações Bilaterais com o Planalto */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-4 shadow flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Zap size={14} className="text-amber-400" /> Ações de Articulação com o Planalto
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                Gasta 1 ação de governo
              </span>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => handleArticular('audiencia_presidencial')}
                className="w-full p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded text-left flex items-center justify-between transition-all cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                    🏛️ Audiência Bilateral no Palácio do Planalto
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Despacho no 3º andar para destravar convênios estaduais.
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 shrink-0 ml-2">+12 Afinidade</span>
              </button>

              <button
                onClick={() => handleArticular('apoio_projeto_federal')}
                className="w-full p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded text-left flex items-center justify-between transition-all cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                    🗳️ Orientar Bancada Federal a Apoiar o Planalto
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Pede votos dos deputados federais do estado em pautas do governo.
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 shrink-0 ml-2">+20 Afinidade</span>
              </button>

              <button
                onClick={() => handleArticular('pacto_fiscal')}
                className="w-full p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded text-left flex items-center justify-between transition-all cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                    📜 Pacto de Ajuste Fiscal com o Tesouro Nacional
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Compromisso de responsabilidade fiscal para aval da União em empréstimos.
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 shrink-0 ml-2">+15 Afinidade</span>
              </button>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 italic">
            * Dica: Manter afinidade &ge; 70 permite ao estado receber Grandes Obras do PAC automaticamente a cada ciclo.
          </div>
        </div>
      </div>

      {/* Grandes Obras Federais do PAC no Estado */}
      <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-4 shadow">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <Building2 size={14} className="text-amber-400" /> Grandes Obras Federais do PAC em Execução no Estado
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Obras financiadas integralmente pelo Governo Federal no território estadual. Ao serem entregues, geram grande bônus de aprovação popular para o Governador.
            </p>
          </div>
          <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
            {obrasAtivas.filter(o => !o.concluida).length} em andamento
          </span>
        </div>

        {obrasAtivas.length === 0 ? (
          <div className="p-8 text-center bg-[#060911] border border-slate-850 rounded text-xs font-mono text-slate-500 space-y-2">
            <div>Nenhuma grande obra federal do PAC ativa no momento.</div>
            <div className="text-slate-400">
              Aumente a afinidade com o Presidente para &ge; 45 para que o Planalto anuncie rodovias, ferrovias e hospitais no seu estado.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {obrasAtivas.map(obra => {
              const perc = Math.min(100, Math.round((obra.progressoMeses / obra.duracaoMeses) * 100));

              return (
                <div 
                  key={obra.id}
                  className={`p-4 rounded-sm border ${
                    obra.concluida ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-[#060911] border-slate-800'
                  } space-y-3`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                        <span>{obra.nome}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{obra.descricao}</p>
                    </div>
                    {obra.concluida ? (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold uppercase shrink-0">
                        Concluída
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase shrink-0">
                        {perc}%
                      </span>
                    )}
                  </div>

                  {/* Barra de Progresso */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Progresso da Construção:</span>
                      <span>{obra.progressoMeses} / {obra.duracaoMeses} meses</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${obra.concluida ? 'bg-emerald-500' : 'bg-cyan-500'}`}
                        style={{ width: `${perc}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-slate-850">
                    <span className="text-slate-400">Verba Federal: <strong className="text-emerald-400">R$ {obra.valorMi} Mi</strong></span>
                    <span className="text-slate-400">Bônus: <strong className="text-amber-400">+{obra.bonusAprovacao}% aprovação</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
