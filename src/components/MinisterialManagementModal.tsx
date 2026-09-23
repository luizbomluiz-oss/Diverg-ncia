import React, { useMemo, useState } from 'react';
import { GameState, Minister, Deputado } from '../types';
import { sound } from '../utils/audio';
import { Avatar } from './Avatar';
import { Users, Handshake, CheckCircle2, ChevronLeft, Search, Sparkles, Award } from 'lucide-react';

interface MinisterialManagementModalProps {
  state: GameState;
  onAppoint: (pastaId: string, deputy: Deputado) => void;
  onClose: () => void;
}

export const MinisterialManagementModal: React.FC<MinisterialManagementModalProps> = ({ state, onAppoint, onClose }) => {
  const [selectedPasta, setSelectedPasta] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'competencia' | 'votos'>('competencia');
  
  const ministrosComDemandas = useMemo(() => {
    return state.ministros.map(m => {
      const demanda = state.partidos.find(p => m.pasta.toLowerCase().includes(p.exigenciaMinisterio?.toLowerCase() || '')) || null;
      return { ...m, demanda };
    });
  }, [state.ministros, state.partidos]);

  
  
  const getRealInfluence = (dep, partidoId) => {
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

  const handleQuickComposition = (strategy: 'aliada' | 'competencia' | 'cadeiras') => {
    sound.playClick();
    let availableDeps = [...state.deputados].filter(d => !state.ministros.some(m => m.nome === d.nome && m.nome !== 'A Definir'));

    state.ministros.forEach(m => {
      if (m.nome !== 'A Definir') return;

      let candidates = [...availableDeps];

      if (strategy === 'aliada') {
        const basePartidos = state.partidos.filter(p => p.posicaoAtual === 'base' || p.posicaoAtual === 'aliado').map(p => p.id);
        const baseCandidates = candidates.filter(d => basePartidos.includes(d.partidoId));
        if (baseCandidates.length > 0) {
          candidates = baseCandidates;
        }
      }

      if (strategy === 'competencia') {
        candidates.sort((a, b) => getAreaCompetence(b, m.pasta) - getAreaCompetence(a, m.pasta));
      } else if (strategy === 'cadeiras') {
        candidates.sort((a, b) => getRealInfluence(b, b.partidoId) - getRealInfluence(a, a.partidoId));
      } else {
        candidates.sort((a, b) => getAreaCompetence(b, m.pasta) - getAreaCompetence(a, m.pasta));
      }

      if (candidates.length > 0) {
        const chosen = candidates[0];
        availableDeps = availableDeps.filter(d => d.id !== chosen.id);
        onAppoint(m.pasta, { ...chosen, competenciaCalculada: getAreaCompetence(chosen, m.pasta) } as any);
      }
    });
  };

  const filteredDeputados = useMemo(() => {
    let deps = state.deputados.filter(d => !state.ministros.some(m => m.nome === d.nome && m.nome !== 'A Definir'));
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      deps = deps.filter(d => 
        d.nome.toLowerCase().includes(lower) || 
        d.partidoId.toLowerCase().includes(lower) ||
        d.estado.toLowerCase().includes(lower)
      );
    }
    // Sort by competence and influence
    if (sortOrder === 'competencia') {
      return deps.sort((a, b) => getAreaCompetence(b, selectedPasta) - getAreaCompetence(a, selectedPasta));
    } else {
      return deps.sort((a, b) => getRealInfluence(b, b.partidoId) - getRealInfluence(a, a.partidoId));
    }
  }, [state.deputados, searchTerm, selectedPasta, sortOrder]);

  return (
    <div className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4">
      <div className="bg-[#0c101d] border-2 border-[#d4af37]/30 rounded-lg max-w-4xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 px-3 py-1.5 rounded-sm bg-[#060911]/80 text-[#d4af37] border border-[#d4af37]/30 hover:bg-[#d4af37]/10 transition cursor-pointer z-10 text-xs font-mono font-bold"
          title="Fechar"
        >
          Fechar [X]
        </button>

        {!selectedPasta ? (
          <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pr-20">
              <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
                <Users className="text-amber-500" />
                {state.cargoJogavel === 'GOVERNADOR' 
                  ? 'Secretarias de Estado' 
                  : state.cargoJogavel === 'PREFEITO' 
                    ? 'Secretarias Municipais' 
                    : 'Composição Ministerial'}
              </h2>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => {
                    const emptyPasta = state.ministros.find(m => m.nome === 'A Definir');
                    if (emptyPasta) setSelectedPasta(emptyPasta.pasta);
                    else {
                       // if none empty, select first
                       setSelectedPasta(state.ministros[0].pasta);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white font-bold text-xs shadow transition-colors flex items-center gap-1 cursor-pointer"
                  title="Escolha manualmente o ministro para cada pasta"
                >
                  <Users size={14} />
                  <span>Escolher Manualmente</span>
                </button>

                <button
                  onClick={() => handleQuickComposition('aliada')}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-colors flex items-center gap-1 cursor-pointer"
                  title="Preenche ministérios vazios usando apenas deputados da base aliada"
                >
                  <Sparkles size={14} />
                  <span>Composição Aliada (Base)</span>
                </button>

                <button
                  onClick={() => handleQuickComposition('competencia')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-colors flex items-center gap-1 cursor-pointer"
                  title="Preenche ministérios vazios com os deputados mais competentes"
                >
                  <Award size={14} />
                  <span>Por Competência</span>
                </button>

                <button
                  onClick={() => handleQuickComposition('cadeiras')}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow transition-colors flex items-center gap-1 cursor-pointer"
                  title="Preenche ministérios vazios priorizando deputados com maior influência política"
                >
                  <Handshake size={14} />
                  <span>Por Cadeiras (Centrão)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
              {ministrosComDemandas.map(m => (
                <div key={m.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-100">{m.pasta}</h3>
                    {m.demanda && (
                      <span className="text-xs bg-amber-900 text-amber-200 px-2 py-1 rounded">
                        Exigido por {m.demanda.sigla}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-400 mb-4">Atual: <span className={m.nome === 'A Definir' ? 'text-amber-400' : 'text-slate-200'}>{m.nome}</span></p>
                  
                  <button 
                    onClick={() => setSelectedPasta(m.pasta)}
                    className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                      m.nome === 'A Definir'
                        ? 'bg-amber-600 hover:bg-amber-500 text-slate-900 font-bold'
                        : 'bg-slate-700 hover:bg-slate-600 text-white'
                    }`}
                  >
                    {m.nome === 'A Definir' ? 'Escolher Manualmente' : 'Substituir Titular'}
                  </button>
                </div>
              ))}
            </div>

            <button 
              onClick={() => {
                const allSet = state.ministros.every(m => m.nome !== 'A Definir');
                if (allSet) {
                    onClose();
                } else {
                    onClose(); // Allow closing anyway to avoid blockages
                }
              }}
              className="mt-6 w-full bg-gradient-to-r from-emerald-850 to-emerald-750 hover:from-emerald-750 hover:to-emerald-650 text-white font-bold p-3.5 rounded border border-emerald-500/30 cursor-pointer active:scale-95 transition-all text-xs uppercase tracking-wider flex-shrink-0"
            >
              {state.cargoJogavel === 'GOVERNADOR' 
                ? 'Confirmar Secretarias de Estado' 
                : state.cargoJogavel === 'PREFEITO' 
                  ? 'Confirmar Secretarias Municipais' 
                  : 'Confirmar Composição Ministerial'}
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-6">
              <button 
                onClick={() => setSelectedPasta(null)}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-xl font-bold text-slate-100">
                Nomear para: <span className="text-amber-500">{selectedPasta}</span>
              </h2>
            </div>
            
            <div className="flex gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Buscar por nome, partido ou estado..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
              <select 
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="competencia">Técnicos (Maior Competência)</option>
                <option value="votos">Políticos (Maior Influência/Votos)</option>
              </select>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-2">
              {/* Option to name a technical minister from CANDIDATE_MINISTERS_POOL */}
              <div 
                onClick={() => {
                  const technicalDeputy = {
                    id: 'cand_tecnico_1',
                    politicianId: 'cand_tecnico_1',
                    nome: 'Dra. Helena de Harvard',
                    partidoId: 'SEM PARTIDO',
                    estado: 'BR',
                    idade: 55,
                    competencia: 96,
                    cadeirasControle: 0,
                    custoApoio: 0,
                    experiencia: 20,
                    traits: ['tecnico'],
                    foto: '🎓'
                  };
                  onAppoint(selectedPasta, { ...technicalDeputy, competenciaCalculada: getAreaCompetence(technicalDeputy as any, selectedPasta) } as any);
                  setSelectedPasta(null);
                }}
                className="bg-indigo-900/40 border border-indigo-700 hover:bg-indigo-800/60 p-4 rounded-xl cursor-pointer flex justify-between items-center transition-colors"
              >
                <div>
                  <h4 className="font-bold text-indigo-200">Especialista Independente (Terceira Via)</h4>
                  <p className="text-sm text-indigo-300/80 mt-1">Alta competência técnica, sem vínculo partidário (Não gera apoio no Congresso).</p>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="bg-indigo-950 text-indigo-300 px-2 py-1 rounded">Competência: 96%</span>
                </div>
              </div>

              {filteredDeputados.map(dep => (
                <div 
                  key={dep.id} 
                  onClick={() => {
                    const partyObj = state.partidos.find(p => p.id === dep.partidoId);
                    const isPartyDep = dep.partidoId && dep.partidoId !== 'SEM PARTIDO';
                    const ministerObj = {
                      ...dep,
                      id: dep.id,
                      politicianId: dep.id,
                      pasta: selectedPasta,
                      nome: dep.nome,
                      partidoId: dep.partidoId,
                      partidoSigla: partyObj ? partyObj.sigla : dep.partidoId,
                      perfil: isPartyDep ? 'politico_centrao' : (dep.traits.includes('tecnico') ? 'tecnico' : 'politico_centrao'),
                      competencia: getAreaCompetence(dep, selectedPasta),
                      forcaPolitica: dep.cadeirasControle * 5,
                      lealdade: isPartyDep ? 25 : 75,
                      integridade: isPartyDep ? 25 : 80,
                      foto: dep.foto || '🏛️',
                      biografia: `Deputado(a) indicado(a) pelo partido ${partyObj ? partyObj.sigla : 'Político'}.`,
                      salario: 41650,
                      traits: dep.traits
                    };
                    onAppoint(selectedPasta, ministerObj as any);
                    setSelectedPasta(null);
                  }}
                  className="bg-slate-800 border border-slate-700 hover:border-amber-500 p-4 rounded-xl cursor-pointer flex justify-between items-center transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <Avatar src={dep.foto} name={dep.nome} fallbackIcon="🏛️" className="w-12 h-12 rounded-full shrink-0 group-hover:scale-105 transition-transform" />
                    <div>
                      <h4 className="font-bold text-slate-200 flex items-center gap-2 flex-wrap">
                        {dep.nome}
                        {dep.traits.includes('conservador') && <span className="text-[10px] bg-blue-900/50 text-blue-300 px-1.5 py-0.5 rounded uppercase tracking-wider">Conservador</span>}
                        {dep.traits.includes('progressista') && <span className="text-[10px] bg-red-900/50 text-red-300 px-1.5 py-0.5 rounded uppercase tracking-wider">Progressista</span>}
                        {dep.traits.includes('centrao') && <span className="text-[10px] bg-amber-900/50 text-amber-300 px-1.5 py-0.5 rounded uppercase tracking-wider">Centrão</span>}
                        {dep.traits.includes('liberall') && <span className="text-[10px] bg-orange-900/50 text-orange-300 px-1.5 py-0.5 rounded uppercase tracking-wider">Liberal</span>}
                        {dep.traits.includes('tecnico') && <span className="text-[10px] bg-emerald-900/50 text-emerald-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Técnico</span>}
                        {dep.traits.includes('evangelico') && <span className="text-[10px] bg-cyan-900/50 text-cyan-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Evangélico</span>}
                        {dep.traits.includes('ruralista') && <span className="text-[10px] bg-green-900/50 text-green-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Banc. Boi</span>}
                        {dep.traits.includes('seguranca') && <span className="text-[10px] bg-slate-700/50 text-slate-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Banc. Bala</span>}
                        {dep.traits.includes('sindicalista') && <span className="text-[10px] bg-rose-900/50 text-rose-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Sindicalista</span>}
                        {dep.traits.includes('desenvolvimentista') && <span className="text-[10px] bg-indigo-900/50 text-indigo-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Desenv.</span>}
                        {dep.traits.includes('lider') && <span className="text-[10px] bg-purple-900/50 text-purple-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Líder</span>}
                        {dep.traits.includes('popular') && <span className="text-[10px] bg-pink-900/50 text-pink-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Popular</span>}
                        {dep.traits.includes('impopular') && <span className="text-[10px] bg-stone-900/50 text-stone-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Impopular</span>}
                      </h4>
                      <p className="text-sm text-slate-400 mt-1">
                        Partido: <span className="text-slate-300">{state.partidos.find(p => p.id === dep.partidoId)?.sigla || dep.partidoId.toUpperCase()}</span> • 
                        Estado: <span className="text-slate-300">{dep.estado || 'DF'}</span> •
                        Idade: {dep.idade || 45}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 items-end text-xs">
                    <span className="bg-slate-900 px-2 py-1 rounded text-slate-300 border border-slate-700">Competência: {getAreaCompetence(dep, selectedPasta)}%</span>
                    <span className="bg-slate-900 px-2 py-1 rounded text-slate-300 border border-slate-700 flex items-center gap-1">
                      <Users size={12} className="text-amber-500"/> Influência: {getRealInfluence(dep, dep.partidoId)} votos/dep.
                    </span>
                  </div>
                </div>
              ))}
              
              {filteredDeputados.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  Nenhum candidato encontrado com este termo.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
