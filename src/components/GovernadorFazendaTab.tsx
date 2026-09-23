import React, { useState } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  DollarSign, 
  TrendingUp, 
  PieChart, 
  Landmark, 
  Scale, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

interface GovernadorFazendaTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

export const GovernadorFazendaTab: React.FC<GovernadorFazendaTabProps> = ({
  state,
  onUpdateState
}) => {
  const gov = state.jogadorGovernador;
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!gov) {
    return <div className="p-8 text-center text-slate-400 font-mono">Governador não inicializado.</div>;
  }

  // Métricas financeiras do estado
  const arrecadacaoICMSMi = Math.round(gov.caixaEstadualMi * 1.8 + 450);
  const arrecadacaoIPVAMi = Math.round(gov.caixaEstadualMi * 0.4 + 120);
  const repasseFPEMi = Math.round(gov.caixaEstadualMi * 0.3 + 90);
  const gastoPessoalPercentual = 48.5; // LRF teto de alerta é 49%, limite máximo 60%

  const realizarAjusteFiscal = (tipo: 'refis' | 'corte_cargos' | 'concessao_folha') => {
    sound.playClick();
    const next = JSON.parse(JSON.stringify(state)) as GameState;
    const g = next.jogadorGovernador!;

    if (tipo === 'refis') {
      g.caixaEstadualMi += 85;
      g.aprovacaoLocal = Math.min(100, g.aprovacaoLocal + 2);
      setFeedback('💰 Programa Especial de Recuperação Fiscal (Refis) arrecadou R$ 85 Mi em dívida ativa com quitação à vista.');
    } else if (tipo === 'corte_cargos') {
      g.caixaEstadualMi += 40;
      g.aprovacaoLocal = Math.max(10, g.aprovacaoLocal - 2);
      setFeedback('✂️ Extinção de 300 cargos comissionados reduziu despesas correntes (+R$ 40 Mi ao caixa).');
    } else if (tipo === 'concessao_folha') {
      g.caixaEstadualMi += 150;
      g.aprovacaoLocal = Math.min(100, g.aprovacaoLocal + 1);
      setFeedback('🏦 Licitação da folha de pagamento dos servidores estaduais gerou bônus de outorga de R$ 150 Mi ao tesouro.');
    }

    onUpdateState(next);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Header */}
      <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-sm">
            <DollarSign size={28} />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              Secretaria da Fazenda & Planejamento • Gestão Fiscal
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-serif text-slate-100">
              Finanças & Economia do Estado de {gov.estado}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Administre as receitas tributárias de ICMS e IPVA, cumpra a Lei de Responsabilidade Fiscal e garanta recursos para investimentos.
            </p>
          </div>
        </div>

        <div className="bg-[#060911] border border-slate-800 px-4 py-2.5 rounded text-xs font-mono">
          <span className="text-slate-400">Saldo em Caixa:</span>
          <span className="font-bold text-[#d4af37] text-base ml-2">R$ {gov.caixaEstadualMi} Mi</span>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-500/40 text-cyan-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Grid de Balanço Orçamentário */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Arrecadação de ICMS</div>
          <div className="text-xl font-black font-mono text-emerald-400 mt-1">R$ {arrecadacaoICMSMi} Mi</div>
          <div className="text-[10px] font-mono text-slate-500 mt-1">Principal fonte de receita própria</div>
        </div>

        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Arrecadação de IPVA</div>
          <div className="text-xl font-black font-mono text-cyan-400 mt-1">R$ {arrecadacaoIPVAMi} Mi</div>
          <div className="text-[10px] font-mono text-slate-500 mt-1">50% transferido aos municípios</div>
        </div>

        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Repasses Federais (FPE)</div>
          <div className="text-xl font-black font-mono text-amber-400 mt-1">R$ {repasseFPEMi} Mi</div>
          <div className="text-[10px] font-mono text-slate-500 mt-1">Fundo de Participação dos Estados</div>
        </div>

        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Gastos com Folha (LRF)</div>
          <div className="text-xl font-black font-mono text-slate-100 mt-1">{gastoPessoalPercentual}%</div>
          <div className="text-[10px] font-mono text-emerald-400 mt-1">Abaixo do teto máximo (60%)</div>
        </div>
      </div>

      {/* Ações de Otimização Fiscal */}
      <div className="bg-[#0c101d] border border-slate-800 p-5 rounded-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Zap size={14} className="text-amber-400" /> Ações Extraordinárias de Fazenda & Caixa
          </span>
          <span className="text-xs font-mono text-slate-500">
            Medidas de alívio fiscal imediato
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-[#060911] border border-slate-800 rounded space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-200">💰 Refis Estadual (Dívida Ativa)</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Descontos de até 70% em multas e juros de ICMS para recolher caixa imediato de empresas inadimplentes.
              </p>
            </div>
            <button
              onClick={() => realizarAjusteFiscal('refis')}
              className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-600 text-slate-950 font-mono font-bold text-xs uppercase rounded transition-all cursor-pointer"
            >
              Arrecadar R$ 85 Mi
            </button>
          </div>

          <div className="p-4 bg-[#060911] border border-slate-800 rounded space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-200">✂️ Enxugamento de Cargos Comissionados</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Extinção por decreto de cargos de confiança para reduzir gastos permanentes com a folha estadual.
              </p>
            </div>
            <button
              onClick={() => realizarAjusteFiscal('corte_cargos')}
              className="w-full py-1.5 bg-amber-700 hover:bg-amber-600 text-slate-950 font-mono font-bold text-xs uppercase rounded transition-all cursor-pointer"
            >
              Economizar R$ 40 Mi
            </button>
          </div>

          <div className="p-4 bg-[#060911] border border-slate-800 rounded space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-200">🏦 Leilão da Folha dos Servidores</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Concessão bancária exclusiva da conta dos funcionários públicos por 5 anos em troca de outorga milionária.
              </p>
            </div>
            <button
              onClick={() => realizarAjusteFiscal('concessao_folha')}
              className="w-full py-1.5 bg-cyan-700 hover:bg-cyan-600 text-slate-950 font-mono font-bold text-xs uppercase rounded transition-all cursor-pointer"
            >
              Receber R$ 150 Mi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
