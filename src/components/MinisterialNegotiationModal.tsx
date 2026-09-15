import React, { useState, useMemo } from 'react';
import { GameState, Minister } from '../types';
import { Handshake, UserCheck, ChevronLeft } from 'lucide-react';
import { isCompatible } from '../utils/compatibility';
import { Avatar } from './Avatar';

interface MinisterialNegotiationModalProps {
  state: GameState;
  onNegotiationComplete: (newState: GameState) => void;
  onReplaceMinister: (pastaId: string, newMinister: Minister) => void;
}

export const MinisterialNegotiationModal: React.FC<MinisterialNegotiationModalProps> = ({ state, onNegotiationComplete, onReplaceMinister }) => {
  const [mode, setMode] = useState<'demand' | 'deputy'>('demand');
  const [sortOrder, setSortOrder] = useState<'competencia' | 'votos'>('votos');
  const [selectedDemand, setSelectedDemand] = useState<any>(null);

  const demands = useMemo(() => [
    { pastaId: state.ministros.find(m => m.pasta.toLowerCase().includes('fazenda'))?.id || '', partySigla: 'PP', ministerio: 'Ministério da Fazenda', impacto: 'economico' },
    { pastaId: state.ministros.find(m => m.pasta.toLowerCase().includes('justiça'))?.id || '', partySigla: 'PL', ministerio: 'Ministério da Justiça', impacto: 'politico' }
  ], [state.ministros]);

  const deputyPool = useMemo(() => {
    if (!selectedDemand) return [];
    
    const pastaName = selectedDemand.ministerio;
    // Filter by party if not 3rd way
    const pool = selectedDemand.partySigla === '3rd' 
      ? state.deputados.filter(d => !state.ministros.some(m => m.nome === d.nome)) 
      : state.deputados.filter(dep => state.partidos.find(p => p.id === dep.partidoId)?.sigla === selectedDemand.partySigla && !state.ministros.some(m => m.nome === dep.nome));
    
    
    
  const getRealInfluence = (dep, partidoId, state) => {
    let power = dep.cadeirasControle;
    if (dep.traits.includes('lider')) {
      power += 8;
      const p = state.partidos.find(x => x.id === partidoId);
      if (p && p.posicaoAtual === 'centrao') power += 7;
    }
    if (dep.traits.includes('popular')) power += 5;
    if (dep.traits.includes('impopular')) power = Math.max(1, power - 3);
    return power;
  };

    const getAreaCompetence = (dep, pasta) => {
      let comp = dep.competencia;
      if (!pasta) return comp;
      const p = pasta.toLowerCase();
      let bonus = 0;
      if (dep.traits.includes('tecnico')) bonus += 8;
      if (dep.traits.includes('desenvolvimentista') && (p.includes('fazenda') || p.includes('infraestrutura') || p.includes('cidades') || p.includes('minas'))) bonus += 8;
      if (dep.traits.includes('ruralista') && p.includes('agricultura')) bonus += 10;
      if (dep.traits.includes('evangelico') && (p.includes('família') || p.includes('cidadania') || p.includes('direitos') || p.includes('mulher'))) bonus += 8;
      if (dep.traits.includes('seguranca') && (p.includes('justiça') || p.includes('segurança') || p.includes('defesa'))) bonus += 10;
      if (dep.traits.includes('progressista') && (p.includes('direitos') || p.includes('cultura') || p.includes('educação') || p.includes('meio ambiente') || p.includes('saúde'))) bonus += 8;
      if (dep.traits.includes('sindicalista') && (p.includes('trabalho') || p.includes('previdência'))) bonus += 10;
      if (dep.traits.includes('liberall') && (p.includes('fazenda') || p.includes('economia') || p.includes('planejamento'))) bonus += 10;
      return Math.min(99, comp + bonus);
    };

    if (sortOrder === 'competencia') {
      pool.sort((a,b) => getAreaCompetence(b, selectedDemand.ministerio) - getAreaCompetence(a, selectedDemand.ministerio));
    } else {
      pool.sort((a,b) => getRealInfluence(b, b.partidoId, state) - getRealInfluence(a, a.partidoId, state));
    }
    return pool.map(dep => {
      const partyObj = state.partidos.find(p => p.id === dep.partidoId);
      const partySigla = partyObj ? partyObj.sigla : dep.partidoId;
      return {
        id: `dep_${dep.id}`,
        politicianId: dep.id,
        pasta: selectedDemand.pastaId,
        nome: dep.nome,
        partidoId: dep.partidoId,
        partidoSigla: partySigla,
        perfil: 'politico_centrao',
        competencia: getAreaCompetence(dep, selectedDemand.ministerio),
        forcaPolitica: getRealInfluence(dep, dep.partidoId, state) * 5,
        lealdade: 25, // Baixa lealdade com o Presidente (leal ao Partido)
        integridade: 25, // Baixa integridade (favorece caixa paralelo do partido)
        foto: dep.foto,
        biografia: `Indicado do ${partySigla} em negociação política. Leal ao partido, possui baixa lealdade ao Planalto (25%) e foco na captação de fundos.`,
        salario: 41650,
        traits: dep.traits
      } as Minister;
    });
  }, [selectedDemand, state.deputados, state.partidos, sortOrder]);

  const handleSelectDemand = (demand: any) => {
    setSelectedDemand(demand);
    setMode('deputy');
  };

  const handleAppoint = (dep: Minister) => {
    onReplaceMinister(selectedDemand.pastaId, dep);
    // Move to next demand or finish
    const nextDemands = demands.filter(d => d.pastaId !== selectedDemand.pastaId);
    if (nextDemands.length === 0) {
      onNegotiationComplete({ ...state, isNegotiatingMinisterios: false });
    } else {
      setSelectedDemand(null);
      setMode('demand');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl">
        {mode === 'demand' ? (
          <>
            <h2 className="text-2xl font-bold text-amber-400 flex items-center gap-2 mb-6">
              <Handshake className="text-amber-500" />
              Negociação Ministerial
            </h2>
            <div className="space-y-4">
              {demands.map((demand, index) => (
                <button 
                  key={index} 
                  onClick={() => handleSelectDemand(demand)}
                  className="w-full bg-slate-800 p-4 rounded-lg border border-slate-700 text-left hover:border-amber-500 transition-all"
                >
                  <p className="font-bold text-slate-100">{demand.partySigla} exige {demand.ministerio}</p>
                </button>
              ))}
              <button 
                onClick={() => handleSelectDemand({ pastaId: demands[0].pastaId, partySigla: '3rd', ministerio: 'Ministério (Terceira via)' })}
                className="w-full bg-slate-800 p-4 rounded-lg border border-slate-700 text-left hover:border-emerald-500 transition-all"
              >
                <p className="font-bold text-slate-100">Indicar Terceira Via (Qualquer nome)</p>
              </button>
            </div>
          </>
        ) : (
          <>
            <button onClick={() => setMode('demand')} className="flex items-center text-slate-400 mb-4"><ChevronLeft/> Voltar</button>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-amber-400">Escolha o titular para {selectedDemand.ministerio}</h2>
              <select 
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="votos">Mais Votados (Influência)</option>
                <option value="competencia">Mais Técnicos (Competência)</option>
              </select>
            </div>
            <div className="max-h-[400px] overflow-y-auto space-y-2">
              {deputyPool.map(dep => (
                <button 
                  key={dep.id} 
                  onClick={() => handleAppoint(dep)} 
                  className="w-full bg-slate-800 p-3 rounded-xl flex justify-between items-center hover:bg-slate-750 hover:border hover:border-amber-500/50 transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={dep.foto} name={dep.nome} fallbackIcon="🏛️" className="w-10 h-10 rounded-full shrink-0 group-hover:scale-105 transition-transform" />
                    <div>
                      <span className="text-slate-100 font-bold text-sm block">{dep.nome}</span>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span>Comp: <strong className="text-emerald-400">{dep.competencia}%</strong></span>
                        <span>•</span>
                        <span>Votos: <strong className="text-indigo-400">+{dep.forcaPolitica}</strong></span>
                      </div>
                    </div>
                  </div>
                  <UserCheck className="text-emerald-500 shrink-0"/>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
