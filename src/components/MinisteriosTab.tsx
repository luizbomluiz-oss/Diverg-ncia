import React, { useState, useMemo } from 'react';
import { GameState, Minister } from '../types';
import { CANDIDATE_MINISTERS_POOL } from '../data/ministers';
import { sound } from '../utils/audio';
import { getMinisterEffect } from '../utils/ministerEffects';
import { isCompatible } from '../utils/compatibility';
import { Avatar } from './Avatar';
import { 
  Briefcase, 
  UserCheck, 
  AlertTriangle, 
  ShieldCheck, 
  UserMinus, 
  UserPlus, 
  Sparkles,
  Award,
  Zap,
  Handshake
} from 'lucide-react';

interface MinisteriosTabProps {
  state: GameState;
  onReplaceMinister: (pastaId: string, newMinister: Minister) => void;
  onFireMinister: (pastaId: string) => void;
  onExecuteMinisterProject: (pastaId: string) => void;
  onOpenMinisterialManagement: () => void;
}

export const MinisteriosTab: React.FC<MinisteriosTabProps> = ({
  state,
  onReplaceMinister,
  onFireMinister,
  onExecuteMinisterProject,
  onOpenMinisterialManagement
}) => {
  const [selectedPasta, setSelectedPasta] = useState<string | null>(null);

  const candidatePool = useMemo(() => {
    if (!selectedPasta) return [];
    
    // Obter o nome da pasta para passar para o gerador
    const pastaName = state.ministros.find(m => m.id === selectedPasta)?.pasta || 'Geral';
    
    // Converter deputados para ministros candidatos
    const deputadosPool = state.deputados
      .filter(dep => isCompatible(dep, pastaName))
      .map(dep => {
        const partyObj = state.partidos.find(p => p.id === dep.partidoId);
        const isPartyDep = dep.partidoId && dep.partidoId !== 'SEM PARTIDO';
        return {
          id: `dep_${dep.id}`,
          pasta: '',
          nome: dep.nome,
          partidoId: dep.partidoId,
          partidoSigla: partyObj ? partyObj.sigla : dep.partidoId,
          perfil: isPartyDep ? 'politico_centrao' : (dep.traits.includes('tecnico') ? 'tecnico' : 'politico_centrao'),
          competencia: dep.competencia,
          forcaPolitica: dep.cadeirasControle * 5,
          lealdade: isPartyDep ? 25 : 75, // Deputados partidários têm baixa lealdade com o Presidente
          integridade: isPartyDep ? 25 : 80, // Deputados partidários têm baixa integridade (foco em desvios)
          foto: dep.foto || '🏛️',
          biografia: `Deputado(a) indicado(a) pelo partido ${partyObj ? partyObj.sigla : 'Político'}.`,
          salario: 41650,
          traits: dep.traits
        } as Minister;
      });
    
    return [
      ...CANDIDATE_MINISTERS_POOL.filter(m => isCompatible(m as any, pastaName)),
      ...deputadosPool
    ];
  }, [selectedPasta, state.ministros, state.deputados]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="text-amber-400" size={24} />
            <h1 className="text-xl font-bold font-cinzel text-slate-100">
              Esplanada dos Ministérios - Gabinete Presidencial
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Nomeie quadros técnicos para elevar a eficiência pública ou ceda ministérios ao Centrão para garantir votos no Congresso.
          </p>
        </div>

        <div className="bg-slate-950 px-4 py-2 rounded-lg border border-slate-800">
          <span className="text-[11px] text-slate-400 block">Votos Garantidos pelos Ministros</span>
          <strong className="text-indigo-400 font-mono text-base">
            +{state.ministros.reduce((acc, m) => acc + Math.floor(m.forcaPolitica * (m.lealdade / 100)), 0)} Deputados
          </strong>
        </div>
        <button 
          onClick={onOpenMinisterialManagement}
          className="bg-amber-600 hover:bg-amber-500 text-slate-950 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2"
        >
          <Handshake size={16} />
          Negociar Ministérios
        </button>
      </div>

      {/* Grid of 10 Ministers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.ministros.map((m) => (
          <div
            key={m.id}
            className="bg-slate-900 rounded-xl p-4 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <Avatar src={m.foto} name={m.nome} fallbackIcon="🏛️" className="w-11 h-11 rounded-xl" />
                  <div>
                    <h3 className="font-bold text-slate-200 text-sm flex items-center gap-1.5 flex-wrap">
                      <span>{m.nome}</span>
                      {m.partidoSigla && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono font-bold">
                          {m.partidoSigla}
                        </span>
                      )}
                    </h3>
                    <span className="text-[11px] text-amber-400 font-medium block">{m.pasta}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded font-mono ${
                    m.perfil === 'tecnico' ? 'bg-blue-950 text-blue-300 border border-blue-800' :
                    m.perfil === 'politico_centrao' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                    m.perfil === 'empresarial' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                    'bg-purple-950 text-purple-300 border border-purple-800'
                  }`}>
                    {m.perfil.replace('_', ' ')}
                  </span>

                  {m.sobInvestigacaoMPF && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-700 animate-pulse">
                      🚨 Inquérito MPF {m.mesesSobEscandalo ? `(${m.mesesSobEscandalo}º mês)` : ''}
                    </span>
                  )}
                  {m.tagAcusadoRoubo && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700">
                      ⚠️ Acusado de Roubo
                    </span>
                  )}
                  {m.partidoSigla && (m.orcamentoMinisterioMi || 0) < 3000 && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-700/80 animate-pulse">
                      ⚡ Pasta de Fachada
                    </span>
                  )}
                </div>
              </div>

              {m.orcamentoMinisterioMi !== undefined && (
                <>
                  <div className={`mt-2 text-[10px] px-2 py-1 rounded border flex items-center justify-between ${
                    m.partidoSigla && m.orcamentoMinisterioMi < 3000
                      ? 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300'
                  }`}>
                    <span className="text-slate-400">🏛️ Orçamento da Pasta:</span>
                    <strong className={`font-mono ${m.partidoSigla && m.orcamentoMinisterioMi < 3000 ? 'text-rose-400 font-bold' : 'text-emerald-400'}`}>
                      R$ {m.orcamentoMinisterioMi.toLocaleString('pt-BR')} Mi
                    </strong>
                  </div>
                  <div className="mt-1 text-[10px] px-2 py-1 rounded bg-slate-950/80 border border-slate-800/60 text-slate-300 flex items-center justify-between">
                    <span className="text-slate-400">⚡ Teto de Desempenho:</span>
                    <strong className={`font-mono ${
                      (m.orcamentoMinisterioMi || 5000) >= 10000 
                        ? 'text-emerald-400 font-bold' 
                        : (m.orcamentoMinisterioMi || 5000) >= 5000 
                          ? 'text-amber-400' 
                          : 'text-rose-400'
                    }`}>
                      {Math.min(100, Math.round(((m.orcamentoMinisterioMi || 5000) / 10000) * 100))}% de capacidade
                    </strong>
                  </div>
                </>
              )}

              {m.partidoSigla && (m.orcamentoMinisterioMi || 0) < 3000 && (
                <div className="mt-1.5 text-[10px] px-2 py-1 rounded bg-rose-950/50 border border-rose-800/50 text-rose-300 font-medium">
                  ⚡ <strong>Ciúme Orçamentário:</strong> Orçamento irrisório (&lt; R$ 3,0 Bi) gera revolta na bancada do {m.partidoSigla}, que considera a pasta pura fachada!
                </div>
              )}

              {m.sobInvestigacaoMPF && (
                <div className="mt-1 text-[10px] px-2 py-1 rounded bg-rose-950/40 border border-rose-800/50 text-rose-300 flex items-center justify-between">
                  <span>📉 Desgaste Popular:</span>
                  <span className="font-mono font-bold text-rose-400">
                    -{((m.mesesSobEscandalo ? Math.min(5.0, 1.0 + (m.mesesSobEscandalo - 1) * 0.5) : 1.0) * (
                      (state.deputados.find(d => d.nome === m.nome)?.partidoId?.toLowerCase() === state.presidente.partido?.toLowerCase() ||
                       state.partidos.find(p => p.id.toLowerCase() === state.deputados.find(d => d.nome === m.nome)?.partidoId?.toLowerCase())?.sigla?.toLowerCase() === state.presidente.partido?.toLowerCase()) ? 2.0 : 1.0
                    )).toFixed(1)}%/mês
                  </span>
                </div>
              )}

              {m.caixaPessoal && m.caixaPessoal > 0 ? (
                <div className="mt-2 text-[10px] px-2 py-1 rounded bg-slate-950/80 border border-amber-800/40 text-amber-300 flex items-center justify-between">
                  <span>💰 Caixa Pessoal / Desvios:</span>
                  <strong className="font-mono text-amber-400">R$ {m.caixaPessoal} Mi</strong>
                </div>
              ) : null}

              <p className="text-[11px] text-slate-400 mt-2.5 line-clamp-2">
                {m.biografia}
              </p>

              {/* Minister Metrics */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80 text-center">
                <div className="bg-slate-950/60 p-1.5 rounded border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">Competência</span>
                  <strong className="text-xs font-mono text-emerald-400">{m.competencia}%</strong>
                </div>
                <div className="bg-slate-950/60 p-1.5 rounded border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">Bancada</span>
                  <strong className="text-xs font-mono text-indigo-400">+{m.forcaPolitica}</strong>
                </div>
                <div className="bg-slate-950/60 p-1.5 rounded border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">Lealdade</span>
                  <strong className="text-xs font-mono text-amber-400">{m.lealdade}%</strong>
                </div>
              </div>
            </div>

            {/* Minister Effect */}
            <div className="mt-3 bg-slate-950/40 p-2 rounded border border-slate-800/60 text-[10px] text-slate-400">
               {(() => {
                  const { value: effect, percentage, isBuff } = getMinisterEffect(m.competencia);
                 const ceiling = Math.min(100, Math.round(((m.orcamentoMinisterioMi || 5000) / 10000) * 100));
                 const scaledPercentage = isBuff ? (parseFloat(percentage) * (ceiling / 100)).toFixed(1) : percentage;
                 const pasta = m.pasta.toLowerCase();
                 
                 let desc = '';
                 if (pasta.includes('fazenda')) desc = isBuff ? `Inflação ↓, PIB ↑ (${scaledPercentage}%)` : `Inflação ↑, PIB ↓ (${percentage}%)`;
                 else if (pasta.includes('casa civil') || pasta.includes('infraestrutura') || pasta.includes('cidades')) desc = isBuff ? `PIB ↑ (${scaledPercentage}%)` : `PIB ↓ (${percentage}%)`;
                 else if (pasta.includes('saúde') || pasta.includes('educação')) desc = isBuff ? `Popularidade ↑ (${scaledPercentage}%)` : `Popularidade ↓ (${percentage}%)`;
                 else if (pasta.includes('justiça')) desc = isBuff ? `Popularidade ↑ (${scaledPercentage}%)` : `Popularidade ↓ (${percentage}%)`;
                 else if (pasta.includes('meio ambiente') || pasta.includes('agricultura')) desc = isBuff ? `Reservas ↑ (${scaledPercentage}%)` : `Reservas ↓ (${percentage}%)`;
                 else desc = "Sem impacto direto";
                 
                 return (
                   <span className={isBuff ? "text-emerald-400" : "text-rose-400"}>
                     {isBuff ? "▲ " : "▼ "} {desc}
                   </span>
                 );
               })()}
             </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  sound.playClick();
                  setSelectedPasta(m.id);
                }}
                className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <UserPlus size={13} />
                <span>Substituir</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Replacement Modal / Candidate Pool */}
      {selectedPasta && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-amber-500/40 p-6 max-w-2xl w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold font-cinzel text-lg text-slate-100">
                  Nomeação para o Ministério
                </h3>
                <p className="text-xs text-slate-400">
                  Selecione o novo titular para a pasta ministerial.
                </p>
              </div>
              <button
                onClick={() => setSelectedPasta(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {candidatePool.map((cand) => (
                <div
                  key={cand.id}
                  className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-amber-500/50 transition-all flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={cand.foto} name={cand.nome} fallbackIcon="🏛️" className="w-12 h-12 rounded-xl" />
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-slate-100">{cand.nome}</strong>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          {cand.perfil.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{cand.biografia}</p>
                      <div className="flex items-center gap-4 text-xs font-mono mt-1 text-slate-300">
                        <span>Comp: <strong className="text-emerald-400">{cand.competencia}%</strong></span>
                        <span>Bancada: <strong className="text-indigo-400">+{cand.forcaPolitica} votos</strong></span>
                        <span>Lealdade: <strong className="text-amber-400">{cand.lealdade}%</strong></span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      sound.playStamp();
                      const currentPasta = state.ministros.find(m => m.id === selectedPasta)?.pasta || '';
                      onReplaceMinister(selectedPasta, { ...cand, id: selectedPasta, pasta: currentPasta });
                      setSelectedPasta(null);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 cursor-pointer shadow"
                  >
                    Nomear
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
