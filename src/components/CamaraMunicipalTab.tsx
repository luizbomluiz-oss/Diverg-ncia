import React, { useState } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  getMunicipalityCashBi, 
  addMunicipalityCash, 
  formatMoedaBR 
} from '../utils/federativeFiscalLogic';
import { 
  Landmark, 
  Users, 
  DollarSign, 
  Vote, 
  FileText, 
  Coins, 
  CheckCircle2, 
  AlertCircle,
  Zap,
  MapPin
} from 'lucide-react';

interface CamaraMunicipalTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

interface ProjetoLeiMunicipal {
  id: string;
  titulo: string;
  ementa: string;
  categoria: 'fazenda' | 'urbanismo' | 'servicos' | 'social';
  votosBase: number;
  votosNecessarios: number;
  status: 'em_tramitacao' | 'aprovado' | 'rejeitado';
  impactoAprovacao: number;
  impactoCaixaMi: number;
  ganhoPontosPoder: number;
}

export const CamaraMunicipalTab: React.FC<CamaraMunicipalTabProps> = ({
  state,
  onUpdateState
}) => {
  const pref = state.jogadorPrefeito;
  const [feedback, setFeedback] = useState<string | null>(null);

  // Total de vereadores da câmara municipal (normalmente de 11 a 33 dependendo do porte)
  const totalVereadores = 21;
  const votosMaioriaSimples = 11;

  const [projetosMunicipais, setProjetosMunicipais] = useState<ProjetoLeiMunicipal[]>([
    {
      id: 'plm_iptu',
      titulo: 'Planta Genérica de Valores do IPTU com Isenção Social',
      ementa: 'Concede isenção integral de IPTU para imóveis de até R$ 180 mil e ajusta tributação de grandes terrenos vagos.',
      categoria: 'fazenda',
      votosBase: 12,
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 5,
      impactoCaixaMi: 18,
      ganhoPontosPoder: 8
    },
    {
      id: 'plm_plano_diretor',
      titulo: 'Novo Plano Diretor Municipal & Outorga Onerosa',
      ementa: 'Define zonas de adensamento urbano ao longo dos corredores de transporte público e incentiva habitação no centro.',
      categoria: 'urbanismo',
      votosBase: 10,
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 4,
      impactoCaixaMi: 12,
      ganhoPontosPoder: 10
    },
    {
      id: 'plm_ppp_iluminacao',
      titulo: 'Concessão dos Serviços de Iluminação Pública (LED)',
      ementa: 'Parceria Público-Privada para modernizar 100% dos postes com luminárias inteligentes de LED e telegestão.',
      categoria: 'servicos',
      votosBase: 14,
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 6,
      impactoCaixaMi: -5,
      ganhoPontosPoder: 6
    },
    {
      id: 'plm_drenagem',
      titulo: 'Fundo Municipal de Drenagem e Prevenção de Enchentes',
      ementa: 'Cria fundo orçamentário vinculado para desassoreamento de córregos, piscinões e contenção de encostas.',
      categoria: 'social',
      votosBase: 15,
      votosNecessarios: votosMaioriaSimples,
      status: 'em_tramitacao',
      impactoAprovacao: 7,
      impactoCaixaMi: -10,
      ganhoPontosPoder: 7
    }
  ]);

  if (!pref) {
    return <div className="p-8 text-center text-slate-400 font-mono">Prefeito não inicializado.</div>;
  }

  const caixaBi = getMunicipalityCashBi(state, pref.municipioId, pref.uf);

  const liberarEmendasVereadores = (valorMi: number) => {
    sound.playClick();
    const custoBi = valorMi / 1000;
    if (caixaBi < custoBi) {
      setFeedback(`Caixa municipal insuficiente para liberar R$ ${valorMi} Mi em emendas (Saldo atual: ${formatMoedaBR(caixaBi)}).`);
      return;
    }

    const next = JSON.parse(JSON.stringify(state)) as GameState;
    addMunicipalityCash(next, pref.municipioId, -custoBi, pref.uf);

    setProjetosMunicipais(prev => prev.map(p => {
      if (p.status === 'em_tramitacao') {
        return {
          ...p,
          votosBase: Math.min(totalVereadores, p.votosBase + Math.floor(valorMi / 2))
        };
      }
      return p;
    }));

    setFeedback(`🏛️ R$ ${valorMi} Mi em emendas impositivas empenhadas aos vereadores! A base governista foi fortalecida no plenário.`);
    onUpdateState(next);
  };

  const votarProjeto = (projetoId: string) => {
    sound.playClick();
    const proj = projetosMunicipais.find(p => p.id === projetoId);
    if (!proj || proj.status !== 'em_tramitacao') return;

    const d6 = Math.floor(Math.random() * 3) - 1; // -1 a +1
    const votosFinais = Math.max(0, Math.min(totalVereadores, proj.votosBase + d6));
    const aprovado = votosFinais >= proj.votosNecessarios;

    const next = JSON.parse(JSON.stringify(state)) as GameState;
    const p = next.jogadorPrefeito!;

    if (aprovado) {
      p.aprovacaoLocal = Math.min(100, p.aprovacaoLocal + proj.impactoAprovacao);
      addMunicipalityCash(next, pref.municipioId, proj.impactoCaixaMi / 1000, pref.uf);
      next.pontosPoder = (next.pontosPoder || 0) + proj.ganhoPontosPoder;
      setFeedback(`🎉 LEI MUNICIPAL APROVADA! '${proj.titulo}' recebeu ${votosFinais} votos de ${totalVereadores} e entra em vigor! (+${proj.ganhoPontosPoder} ⚡ Pts).`);
    } else {
      p.aprovacaoLocal = Math.max(10, p.aprovacaoLocal - 3);
      setFeedback(`❌ PROJETO REJEITADO! '${proj.titulo}' teve apenas ${votosFinais} votos e foi arquivado pela Câmara.`);
    }

    setProjetosMunicipais(prev => prev.map(pr => {
      if (pr.id === projetoId) {
        return { ...pr, status: aprovado ? 'aprovado' : 'rejeitado', votosBase: votosFinais };
      }
      return pr;
    }));

    onUpdateState(next);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="bg-[#0c101d] border border-amber-500/30 p-6 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 rounded-sm">
            <Landmark size={28} />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
              Poder Legislativo Municipal • Câmara de Vereadores
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-serif text-slate-100">
              Câmara Municipal de {pref.municipioNome} - {pref.uf}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Plenário municipal com {totalVereadores} vereadores eleitos. Maioria absoluta: {votosMaioriaSimples} votos.
            </p>
          </div>
        </div>

        <div className="bg-[#060911] border border-slate-800 p-4 rounded-sm min-w-[200px] space-y-1 text-xs font-mono shrink-0">
          <div className="flex items-center justify-between text-slate-400">
            <span>Bancada da Situação:</span>
            <strong className="text-emerald-400">12 vereadores</strong>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Independentes:</span>
            <strong className="text-amber-400">5 vereadores</strong>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Oposição:</span>
            <strong className="text-rose-400">4 vereadores</strong>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-500/40 text-cyan-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Liberação de Emendas Impositivas */}
      <div className="bg-[#0c101d] border border-slate-800 p-5 rounded-sm shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Coins size={14} className="text-emerald-400" /> Emendas Impositivas dos Vereadores
          </span>
          <p className="text-xs text-slate-400 mt-0.5">
            Liberar verbas para pequenas praças, reformas de quadras e asfalto de ruas indicadas pelos vereadores garante votos no plenário.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => liberarEmendasVereadores(4)}
            className="px-3 py-2 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-xs font-mono text-amber-300 rounded transition-all cursor-pointer"
          >
            Liberar R$ 4 Mi (+2 votos)
          </button>
          <button
            onClick={() => liberarEmendasVereadores(8)}
            className="px-3 py-2 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-xs font-mono text-amber-300 rounded transition-all cursor-pointer"
          >
            Liberar R$ 8 Mi (+4 votos)
          </button>
        </div>
      </div>

      {/* Projetos de Lei em Pauta */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <FileText size={14} className="text-cyan-400" /> Projetos de Lei Municipal em Pauta
          </span>
          <span className="text-xs font-mono text-slate-500">
            {projetosMunicipais.filter(p => p.status === 'em_tramitacao').length} em tramitação
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projetosMunicipais.map(proj => {
            const temMaioria = proj.votosBase >= proj.votosNecessarios;
            const percVotos = Math.min(100, Math.round((proj.votosBase / totalVereadores) * 100));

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

                  {/* Votos mapeados */}
                  <div className="space-y-1 pt-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">Votos Estimados:</span>
                      <strong className={temMaioria ? 'text-emerald-400' : 'text-amber-400'}>
                        {proj.votosBase} de {totalVereadores} ({temMaioria ? 'Maioria Segura' : 'Risco de Derrota'})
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
                      Caixa da Cidade: <strong className={proj.impactoCaixaMi >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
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
                    className="w-full py-2 bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:to-emerald-500 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer shadow active:scale-95"
                  >
                    🗳️ Votar no Plenário da Câmara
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
