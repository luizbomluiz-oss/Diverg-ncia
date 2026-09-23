import React, { useState } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  Landmark, 
  Users, 
  DollarSign, 
  Vote, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Coins, 
  ArrowRight,
  ShieldAlert,
  Flame,
  Scale
} from 'lucide-react';

interface AssembleiaLegislativaTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

interface ProjetoLeiEstadual {
  id: string;
  titulo: string;
  ementa: string;
  categoria: 'fazenda' | 'seguranca' | 'infraestrutura' | 'social';
  votosBase: number;
  votosNecessarios: number;
  status: 'em_tramitacao' | 'aprovado' | 'rejeitado';
  impactoAprovacao: number;
  impactoCaixaMi: number;
}

export const AssembleiaLegislativaTab: React.FC<AssembleiaLegislativaTabProps> = ({
  state,
  onUpdateState
}) => {
  const gov = state.jogadorGovernador;
  const [feedback, setFeedback] = useState<string | null>(null);

  // Total de deputados estaduais proporcional ao estado (ex: SP=94, MG=77, RJ=70, BA=63, RS=55, outros=24 a 40)
  const totalDeputadosPorUf: Record<string, number> = {
    SP: 94,
    MG: 77,
    RJ: 70,
    BA: 63,
    RS: 55,
    PR: 54,
    PE: 49,
    CE: 46,
    PA: 41,
    SC: 40,
    GO: 41,
    MA: 42
  };

  const totalDeputados = (gov && totalDeputadosPorUf[gov.uf]) || 40;
  const votosMaioriaSimples = Math.floor(totalDeputados / 2) + 1;

  // Estado local das leis estaduais
  const [projetosEstaduais, setProjetosEstaduais] = useState<ProjetoLeiEstadual[]>([
    {
      id: 'ple_icms',
      titulo: 'Modernização da Alíquota Básica do ICMS & Isenções',
      ementa: 'Fixa a alíquota padrão modal de ICMS em 19,5% com isenção total para cesta básica e medicamentos.',
      categoria: 'fazenda',
      votosBase: Math.floor(totalDeputados * 0.52),
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 4,
      impactoCaixaMi: 120
    },
    {
      id: 'ple_seguranca',
      titulo: 'Fundo Estadual de Reequipamento da Polícia Militar e Civil',
      ementa: 'Institui fundo especial para aquisição de viaturas blindadas, inteligência cibernética e armamento moderno.',
      categoria: 'seguranca',
      votosBase: Math.floor(totalDeputados * 0.65),
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 6,
      impactoCaixaMi: -50
    },
    {
      id: 'ple_concessoes',
      titulo: 'Marco Estadual de Concessões de Rodovias e Hidrovias',
      ementa: 'Autoriza licitação internacional para duplicação e manutenção de 1.200 km de rodovias estaduais.',
      categoria: 'infraestrutura',
      votosBase: Math.floor(totalDeputados * 0.48),
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 5,
      impactoCaixaMi: 80
    },
    {
      id: 'ple_professores',
      titulo: 'Plano de Carreira e Piso Salarial do Magistério Estadual',
      ementa: 'Concede abono salarial e plano de bonificação por metas pedagógicas nas escolas estaduais.',
      categoria: 'social',
      votosBase: Math.floor(totalDeputados * 0.70),
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 8,
      impactoCaixaMi: -60
    }
  ]);

  if (!gov) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono">
        Governador não inicializado.
      </div>
    );
  }

  // Liberação de emendas parlamentares aos deputados estaduais
  const liberarEmendasEstaduais = (valorMi: number) => {
    sound.playClick();
    const saldoBi = state.caixaEstadual?.[gov.uf] ?? (gov.caixaEstadualMi / 1000);
    const custoBi = valorMi / 1000;
    if (saldoBi < custoBi) {
      setFeedback(`Caixa estadual insuficiente para liberar R$ ${valorMi} Mi em emendas.`);
      return;
    }

    const next = JSON.parse(JSON.stringify(state)) as GameState;
    if (!next.caixaEstadual) next.caixaEstadual = {};
    next.caixaEstadual[gov.uf] = Number((saldoBi - custoBi).toFixed(3));
    next.jogadorGovernador!.caixaEstadualMi = Math.round(next.caixaEstadual[gov.uf] * 1000);

    // Aumenta os votos da base em todos os projetos em tramitação
    setProjetosEstaduais(prev => prev.map(p => {
      if (p.status === 'em_tramitacao') {
        return {
          ...p,
          votosBase: Math.min(totalDeputados, p.votosBase + Math.floor(valorMi / 10))
        };
      }
      return p;
    }));

    setFeedback(`💰 R$ ${valorMi} Mi em emendas parlamentares estaduais empenhadas! Os deputados estaduais reforçaram a base governista nas votações.`);
    onUpdateState(next);
  };

  // Votar projeto estadual
  const votarProjeto = (projetoId: string) => {
    sound.playClick();
    const proj = projetosEstaduais.find(p => p.id === projetoId);
    if (!proj || proj.status !== 'em_tramitacao') return;

    // Roll d20 para flutuação de plenário
    const d20 = Math.floor(Math.random() * 5) - 2; // -2 a +2 votos
    const votosFinais = Math.max(0, Math.min(totalDeputados, proj.votosBase + d20));
    const aprovado = votosFinais >= proj.votosNecessarios;

    const next = JSON.parse(JSON.stringify(state)) as GameState;
    const g = next.jogadorGovernador!;
    if (!next.caixaEstadual) next.caixaEstadual = {};
    const saldoBi = next.caixaEstadual[gov.uf] ?? (g.caixaEstadualMi / 1000);

    if (aprovado) {
      g.aprovacaoLocal = Math.min(100, g.aprovacaoLocal + proj.impactoAprovacao);
      const novoSaldoBi = Number((saldoBi + (proj.impactoCaixaMi / 1000)).toFixed(3));
      next.caixaEstadual[gov.uf] = novoSaldoBi;
      g.caixaEstadualMi = Math.round(novoSaldoBi * 1000);
      setFeedback(`🎉 PROJETO APROVADO! '${proj.titulo}' recebeu ${votosFinais} votos favoráveis de ${totalDeputados} (necessários: ${proj.votosNecessarios}). Impacto aplicado com sucesso!`);
    } else {
      g.aprovacaoLocal = Math.max(10, g.aprovacaoLocal - 3);
      setFeedback(`❌ PROJETO REJEITADO NO PLENÁRIO! '${proj.titulo}' obteve apenas ${votosFinais} votos e foi arquivado.`);
    }

    setProjetosEstaduais(prev => prev.map(p => {
      if (p.id === projetoId) {
        return { ...p, status: aprovado ? 'aprovado' : 'rejeitado', votosBase: votosFinais };
      }
      return p;
    }));

    onUpdateState(next);
  };

  const siglaAssembleia = `AL${gov.uf}`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header: Assembleia Legislativa do Estado */}
      <div className="bg-[#0c101d] border border-purple-500/30 p-6 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-purple-950/60 border border-purple-500/40 text-purple-300 rounded-sm">
            <Landmark size={28} />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
              Poder Legislativo Estadual • {siglaAssembleia}
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-serif text-slate-100">
              Assembleia Legislativa do Estado de {gov.estado}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Plenário estadual composto por {totalDeputados} deputados estaduais eleitos. Quórum de maioria simples: {votosMaioriaSimples} votos.
            </p>
          </div>
        </div>

        {/* Status da Base Governista */}
        <div className="bg-[#060911] border border-slate-800 p-4 rounded-sm min-w-[200px] space-y-1 text-xs font-mono shrink-0">
          <div className="flex items-center justify-between text-slate-400">
            <span>Bancada Governista:</span>
            <strong className="text-emerald-400">{Math.round(totalDeputados * 0.58)} dep.</strong>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Independentes:</span>
            <strong className="text-amber-400">{Math.round(totalDeputados * 0.22)} dep.</strong>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Oposição:</span>
            <strong className="text-rose-400">{Math.round(totalDeputados * 0.20)} dep.</strong>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-purple-950/50 border border-purple-500/40 text-purple-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Caixa de Emendas Parlamentares Estaduais */}
      <div className="bg-[#0c101d] border border-slate-800 p-5 rounded-sm shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Coins size={14} className="text-amber-400" /> Liberação de Emendas Parlamentares Estaduais
          </span>
          <p className="text-xs text-slate-400 mt-0.5">
            Destine recursos do Tesouro Estadual para emendas individuais dos deputados estaduais, garantindo fidelidade nas votações dos projetos do governo.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => liberarEmendasEstaduais(20)}
            className="px-3 py-2 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-xs font-mono text-amber-300 rounded transition-all cursor-pointer"
          >
            Liberar R$ 20 Mi (+2 votos)
          </button>
          <button
            onClick={() => liberarEmendasEstaduais(50)}
            className="px-3 py-2 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-xs font-mono text-amber-300 rounded transition-all cursor-pointer"
          >
            Liberar R$ 50 Mi (+5 votos)
          </button>
        </div>
      </div>

      {/* Projetos de Lei Estaduais em Pauta */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <FileText size={14} className="text-cyan-400" /> Projetos de Lei Ordinária e Complementar Estadual (PLE)
          </span>
          <span className="text-xs font-mono text-slate-500">
            {projetosEstaduais.filter(p => p.status === 'em_tramitacao').length} em tramitação
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projetosEstaduais.map(proj => {
            const percVotos = Math.min(100, Math.round((proj.votosBase / totalDeputados) * 100));
            const temMaioria = proj.votosBase >= proj.votosNecessarios;

            return (
              <div 
                key={proj.id}
                className={`bg-[#0c101d] rounded-sm border ${
                  proj.status === 'aprovado' ? 'border-emerald-500/40' : proj.status === 'rejeitado' ? 'border-rose-500/40' : 'border-slate-800'
                } p-5 space-y-4 shadow flex flex-col justify-between`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-100 flex-1">
                      {proj.titulo}
                    </span>
                    {proj.status === 'aprovado' ? (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold uppercase shrink-0">
                        Aprovado
                      </span>
                    ) : proj.status === 'rejeitado' ? (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500 text-slate-950 font-bold uppercase shrink-0">
                        Rejeitado
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40 font-bold uppercase shrink-0">
                        Em Pauta
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {proj.ementa}
                  </p>

                  {/* Votos Estimados */}
                  <div className="space-y-1 pt-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">Votos Favoráveis Mapeados:</span>
                      <strong className={temMaioria ? 'text-emerald-400' : 'text-amber-400'}>
                        {proj.votosBase} de {totalDeputados} ({temMaioria ? 'Maioria Garantida' : 'Risco de Derrota'})
                      </strong>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${temMaioria ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${percVotos}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-slate-850">
                    <span className="text-slate-400">
                      Impacto Caixa: <strong className={proj.impactoCaixaMi >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {proj.impactoCaixaMi >= 0 ? `+ R$ ${proj.impactoCaixaMi} Mi` : `- R$ ${Math.abs(proj.impactoCaixaMi)} Mi`}
                      </strong>
                    </span>
                    <span className="text-slate-400">
                      Popularidade: <strong className="text-amber-400">+{proj.impactoAprovacao}%</strong>
                    </span>
                  </div>
                </div>

                {proj.status === 'em_tramitacao' && (
                  <button
                    onClick={() => votarProjeto(proj.id)}
                    className="w-full py-2 bg-gradient-to-r from-purple-700 via-purple-600 to-purple-700 hover:from-purple-600 hover:to-purple-500 text-slate-100 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer shadow active:scale-95"
                  >
                    🗳️ Pautar Votação no Plenário da Assembleia
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
