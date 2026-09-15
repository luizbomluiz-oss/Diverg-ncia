import React from 'react';
import { Coins, ArrowUpRight, ArrowDownLeft, ShieldCheck, HardHat, Receipt, Building2, Landmark, Scale } from 'lucide-react';
import { FederativeEntity, GameState } from '../types';
import { getFederativeEntity } from '../utils/federativeFiscalLogic';
import { formatMoedaBR } from './PainelDetalhesRegiao';

interface BalanceteOrcamentarioCardProps {
  state: GameState;
  entityId: string;
  esfera: 'municipio' | 'estado' | 'uniao';
  uf?: string;
  nomePlaceholder?: string;
  className?: string;
}

export const BalanceteOrcamentarioCard: React.FC<BalanceteOrcamentarioCardProps> = ({
  state,
  entityId,
  esfera,
  uf,
  nomePlaceholder,
  className = ''
}) => {
  const entity: FederativeEntity = getFederativeEntity(state, entityId, esfera, uf, nomePlaceholder);

  const arrecadacaoBrutaTotal = entity.arrecadacaoPropria + entity.repassesRecebidos;
  const retencao70 = arrecadacaoBrutaTotal * 0.70;
  const repasse30 = entity.repassesEnviados;

  const esferaColor = 
    esfera === 'uniao' 
      ? 'from-blue-600/20 to-indigo-900/30 border-blue-500/40 text-blue-300' 
      : esfera === 'estado' 
      ? 'from-emerald-600/20 to-teal-900/30 border-emerald-500/40 text-emerald-300' 
      : 'from-amber-600/20 to-orange-900/30 border-amber-500/40 text-amber-300';

  const esferaBadge = 
    esfera === 'uniao' ? 'Governo Federal' : esfera === 'estado' ? 'Governo Estadual' : 'Prefeitura Municipal';

  return (
    <div className={`bg-gradient-to-b ${esferaColor} backdrop-blur-md rounded-xl p-4 border shadow-xl space-y-3 font-sans ${className}`}>
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-emerald-400">
            <Landmark size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-black uppercase tracking-wide text-slate-200">
                Balancete Orçamentário & Cascata Tributária
              </h4>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">
              {entity.nome} ({entity.uf || 'União'})
            </p>
          </div>
        </div>
        <span className="text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-slate-950 border border-slate-700/80 text-slate-300">
          {esferaBadge}
        </span>
      </div>

      {/* Primary Balance Header */}
      <div className="bg-slate-950/90 rounded-lg p-3 border border-slate-800/90 flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Saldo Final em Caixa ({entity.esfera.toUpperCase()})
          </span>
          <div className="text-xl font-mono font-black text-emerald-400 flex items-center gap-1.5 mt-0.5">
            <Coins size={18} className="text-emerald-400" />
            {formatMoedaBR(entity.caixaDisponivel)}
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Capacidade Livre p/ Obras/PAC
          </span>
          <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/60 px-2 py-1 rounded border border-cyan-800/60 inline-block mt-0.5">
            {formatMoedaBR(entity.capacidadeInvestimento)}
          </span>
        </div>
      </div>

      {/* Cascade Flux breakdown */}
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        {/* Entrance: Arrecadação Bruta */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase">
            <span className="flex items-center gap-1 text-slate-300">
              <Receipt size={12} className="text-blue-400" />
              Arrecadação Bruta
            </span>
          </div>
          <div className="text-sm font-mono font-bold text-slate-100">
            {formatMoedaBR(arrecadacaoBrutaTotal)}/mês
          </div>
          <div className="text-[9px] text-slate-400 flex justify-between pt-1 border-t border-slate-800">
            <span>Impostos Próprios:</span>
            <strong className="text-slate-300">{formatMoedaBR(entity.arrecadacaoPropria)}</strong>
          </div>
        </div>

        {/* Repasses Recebidos */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase">
            <span className="flex items-center gap-1 text-emerald-400">
              <ArrowDownLeft size={12} className="text-emerald-400" />
              Repasses Recebidos
            </span>
          </div>
          <div className="text-sm font-mono font-bold text-emerald-300">
            +{formatMoedaBR(entity.repassesRecebidos)}/mês
          </div>
          <div className="text-[9px] text-slate-400 flex justify-between pt-1 border-t border-slate-800">
            <span>Esfera {esfera === 'uniao' ? 'Estadual' : 'Superior/Inferior'}:</span>
            <strong className="text-emerald-400">30% Constitucional</strong>
          </div>
        </div>

        {/* Retenção 70% */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase">
            <span className="flex items-center gap-1 text-amber-400">
              <ShieldCheck size={12} className="text-amber-400" />
              Retenção Própria (70%)
            </span>
          </div>
          <div className="text-sm font-mono font-bold text-amber-300">
            {formatMoedaBR(retencao70)}/mês
          </div>
          <p className="text-[9px] text-slate-400 leading-tight">
            Custeio local, investimentos e folha
          </p>
        </div>

        {/* Repasse 30% Enviado */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase">
            <span className="flex items-center gap-1 text-rose-400">
              <ArrowUpRight size={12} className="text-rose-400" />
              Repasse Enviado (30%)
            </span>
          </div>
          <div className="text-sm font-mono font-bold text-rose-300">
            -{formatMoedaBR(repasse30)}/mês
          </div>
          <p className="text-[9px] text-slate-400 leading-tight">
            Para a {esfera === 'municipio' ? 'Unidade Estadual' : esfera === 'estado' ? 'União Federal' : 'Fundos Constitucionais'}
          </p>
        </div>
      </div>

      {/* Explanatory Footer */}
      <div className="p-2 rounded bg-slate-950/80 border border-slate-800/60 text-[9.5px] text-slate-400 flex items-center justify-between leading-tight font-sans">
        <span className="flex items-center gap-1.5">
          <Scale size={13} className="text-amber-400 shrink-0" />
          Despesas Obrigatórias Estimadas: <strong className="text-slate-200 font-mono">{formatMoedaBR(entity.despesasObrigatorias || 0.01)}/mês</strong>
        </span>
        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-mono">
          Regra Tributária 70%/30%
        </span>
      </div>
    </div>
  );
};
