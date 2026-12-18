import React, { useState, useMemo } from 'react';
import { Suplente, PoliticalParty, Trait } from '../types';
import { BANCO_SUPLENTES_DATABASE } from '../data/bancoSuplentes';
import { Avatar } from './Avatar';
import { sound } from '../utils/audio';
import { 
  Users, 
  Search, 
  Filter, 
  Award, 
  ShieldCheck, 
  Briefcase, 
  Gavel, 
  Sparkles,
  ChevronRight,
  BookOpen,
  Vote,
  MapPin,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X
} from 'lucide-react';

interface SuplentesDatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  bancoSuplentes?: Suplente[];
  parties: PoliticalParty[];
}

export const SuplentesDatabaseModal: React.FC<SuplentesDatabaseModalProps> = ({
  isOpen,
  onClose,
  bancoSuplentes,
  parties
}) => {
  const sourceList = useMemo(() => {
    if (bancoSuplentes && bancoSuplentes.length > 0) return bancoSuplentes;
    return BANCO_SUPLENTES_DATABASE;
  }, [bancoSuplentes]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedParty, setSelectedParty] = useState<string>('todos');
  const [selectedEstado, setSelectedEstado] = useState<string>('todos');
  const [selectedStatus, setSelectedStatus] = useState<'todos' | 'disponivel' | 'empossado' | 'ex_titulares'>('todos');
  const [selectedOrdem, setSelectedOrdem] = useState<string>('todos');
  const [selectedTrait, setSelectedTrait] = useState<string>('todos');
  const [sortBy, setSortBy] = useState<'ordem' | 'competencia' | 'votos' | 'experiencia' | 'nome'>('ordem');
  const [selectedSuplente, setSelectedSuplente] = useState<Suplente | null>(sourceList[0] || null);

  // Lista única de estados disponíveis
  const estadosDisponiveis = useMemo(() => {
    const set = new Set(sourceList.map(s => s.estado).filter(Boolean));
    return Array.from(set).sort();
  }, [sourceList]);

  // Contagens rápidas
  const totalSuplentes = sourceList.length;
  const disponiveisCount = sourceList.filter(s => s.status === 'disponivel').length;
  const empossadosCount = sourceList.filter(s => s.status === 'empossado').length;
  const exTitularesCount = sourceList.filter(s => s.id.startsWith('sup_exdep') || (s.biografia && s.biografia.includes('Ex-deputado'))).length;

  const filteredSuplentes = useMemo(() => {
    return sourceList
      .filter(s => {
        const sTerm = (searchTerm || '').toLowerCase();
        const sNome = (s.nome || '').toLowerCase();
        const sEstado = (s.estado || s.uf || '').toLowerCase();
        const sBio = (s.biografia || '').toLowerCase();
        const sHist = (s.historicoPosse?.deputadoCassadoNome || '').toLowerCase();

        const matchesSearch = !sTerm || 
          sNome.includes(sTerm) ||
          sEstado.includes(sTerm) ||
          sBio.includes(sTerm) ||
          sHist.includes(sTerm);

        const matchesParty = selectedParty === 'todos' || 
          (s.partidoId || '').toLowerCase() === selectedParty.toLowerCase() ||
          (s.partido || '').toLowerCase() === selectedParty.toLowerCase();
        const matchesEstado = selectedEstado === 'todos' || s.estado === selectedEstado || s.uf === selectedEstado;
        const isExTitular = s.id.startsWith('sup_exdep') || (s.biografia && s.biografia.includes('Ex-deputado'));
        const sStatus = s.status || 'disponivel';
        const matchesStatus = 
          selectedStatus === 'todos' || 
          (selectedStatus === 'ex_titulares' ? isExTitular : sStatus === selectedStatus);
        const matchesOrdem = selectedOrdem === 'todos' || 
          (selectedOrdem === '1' && s.ordem === 1) ||
          (selectedOrdem === '2' && s.ordem === 2) ||
          (selectedOrdem === '3plus' && s.ordem >= 3);
        const matchesTrait = selectedTrait === 'todos' || (s.traits && s.traits.includes(selectedTrait as Trait));

        return matchesSearch && matchesParty && matchesEstado && matchesStatus && matchesOrdem && matchesTrait;
      })
      .sort((a, b) => {
        if (sortBy === 'ordem') {
          if (a.partidoId !== b.partidoId) return a.partidoId.localeCompare(b.partidoId);
          return a.ordem - b.ordem;
        }
        if (sortBy === 'competencia') return b.competencia - a.competencia;
        if (sortBy === 'votos') return (b.votosEleicao || 0) - (a.votosEleicao || 0);
        if (sortBy === 'experiencia') return b.experiencia - a.experiencia;
        return a.nome.localeCompare(b.nome);
      });
  }, [sourceList, searchTerm, selectedParty, selectedEstado, selectedStatus, selectedOrdem, selectedTrait, sortBy]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-6xl w-full h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Vote size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold font-cinzel text-slate-100 flex items-center gap-2">
                <span>Banco de Dados de Suplentes Diplomados</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
                  TSE &bull; Câmara dos Deputados
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Registro oficial dos suplentes por partido e UF para convocação e posse imediata em caso de cassação de titulares pelo STF.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Stats Badges */}
        <div className="px-4 py-2.5 bg-slate-950/90 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
              Total: <strong>{totalSuplentes}</strong> suplentes
            </span>
            <span className="px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 flex items-center gap-1">
              <CheckCircle2 size={12} />
              <span>Disponíveis na Fila: <strong>{disponiveisCount}</strong></span>
            </span>
            <span className="px-2.5 py-1 rounded bg-cyan-950/60 border border-cyan-800/60 text-cyan-300 flex items-center gap-1">
              <Clock size={12} />
              <span>Empossados na Câmara: <strong>{empossadosCount}</strong></span>
            </span>
            {exTitularesCount > 0 && (
              <span className="px-2.5 py-1 rounded bg-amber-950/60 border border-amber-800/60 text-amber-300 flex items-center gap-1">
                <Gavel size={12} />
                <span>Ex-Titulares Rotacionados: <strong>{exTitularesCount}</strong></span>
              </span>
            )}
          </div>

          <span className="text-[11px] text-slate-400">
            Regra Constitucional: <em>Art. 56 da CF/88 &bull; Convocação do 1º Suplente da Coligação/Partido</em>
          </span>
        </div>

        {/* Filter Bar */}
        <div className="p-3 sm:p-4 bg-slate-950/60 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {/* Search text */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <input
              type="text"
              placeholder="Buscar suplente por nome, UF ou cassado..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Party Filter */}
          <div>
            <select
              value={selectedParty}
              onChange={e => setSelectedParty(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="todos">Todos os Partidos</option>
              {parties.map(p => (
                <option key={p.id} value={p.id}>{p.sigla}</option>
              ))}
            </select>
          </div>

          {/* Estado Filter */}
          <div>
            <select
              value={selectedEstado}
              onChange={e => setSelectedEstado(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="todos">Todas as UFs</option>
              {estadosDisponiveis.map(uf => (
                <option key={uf} value={uf}>UF: {uf}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-semibold"
            >
              <option value="todos">Status: Todos</option>
              <option value="disponivel">🟢 Disponíveis na Fila</option>
              <option value="empossado">🔵 Em Exercício (Empossados)</option>
              <option value="ex_titulares">🏛️ Ex-Titulares (Rotacionados)</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="ordem">Ordem de Suplência</option>
              <option value="competencia">Maior Competência</option>
              <option value="votos">Mais Votados (TSE)</option>
              <option value="experiencia">Mais Experientes</option>
              <option value="nome">Nome (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Content Area: Left list & Right detail panel */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left: Suplentes List */}
          <div className="w-full md:w-3/5 lg:w-7/12 border-b md:border-b-0 md:border-r border-slate-800 overflow-y-auto p-3 space-y-2 max-h-[50vh] md:max-h-full">
            {filteredSuplentes.length === 0 ? (
              <div className="text-center py-16 text-slate-500 space-y-2">
                <Users size={36} className="mx-auto text-slate-600" />
                <p className="text-sm font-semibold">Nenhum suplente encontrado com os filtros selecionados.</p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedParty('todos');
                    setSelectedEstado('todos');
                    setSelectedStatus('todos');
                    setSelectedTrait('todos');
                  }}
                  className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors cursor-pointer"
                >
                  Limpar Filtros
                </button>
              </div>
            ) : (
              filteredSuplentes.map(suplente => {
                const isSelected = selectedSuplente?.id === suplente.id;
                const party = parties.find(p => 
                  p.id.toLowerCase() === (suplente.partidoId || '').toLowerCase() ||
                  p.sigla.toLowerCase() === (suplente.partido || suplente.partidoId || '').toLowerCase()
                );

                return (
                  <div
                    key={suplente.id}
                    onClick={() => {
                      sound.playClick();
                      setSelectedSuplente(suplente);
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-800/90 border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                        : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <Avatar
                          src={suplente.foto}
                          name={suplente.nome}
                          partyId={suplente.partidoId}
                          dna={suplente.dna}
                          fallbackIcon="🏛️"
                          className="w-11 h-11 rounded-lg border border-slate-700"
                        />
                        <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                          suplente.status === 'empossado' ? 'bg-cyan-500 animate-pulse' : 'bg-emerald-500'
                        }`} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-100 truncate">{suplente.nome}</h4>
                          <span 
                            className="px-1.5 py-0.2 rounded text-[10px] font-bold font-mono text-white shadow-xs"
                            style={{ backgroundColor: party?.cor || '#3b82f6' }}
                          >
                            {party?.sigla || suplente.partidoId.toUpperCase()}
                          </span>
                          <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {suplente.estado}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                          <span className="font-semibold text-cyan-400">
                            {suplente.ordem}º Suplente
                          </span>
                          <span>&bull;</span>
                          <span>Comp: <strong className="text-slate-200">{suplente.competencia}</strong></span>
                          <span>&bull;</span>
                          {suplente.votosEleicao && (
                            <span className="font-mono text-[10px]">
                              {(suplente.votosEleicao).toLocaleString('pt-BR')} votos
                            </span>
                          )}
                        </div>

                        {/* Status tag */}
                        {suplente.status === 'empossado' && (
                          <div className="mt-1 text-[10px] font-semibold text-cyan-300 flex items-center gap-1 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/80 w-fit">
                            <Clock size={10} />
                            <span>Empossado &bull; Substituiu {suplente.historicoPosse?.deputadoCassadoNome}</span>
                          </div>
                        )}
                        {(suplente.id.startsWith('sup_exdep') || (suplente.biografia && suplente.biografia.includes('Ex-deputado'))) && (
                          <div className="mt-1 text-[10px] font-semibold text-amber-300 flex items-center gap-1 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800/80 w-fit">
                            <Gavel size={10} />
                            <span>Ex-Deputado Titular (Retornou ao Banco na Renovação)</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <ChevronRight size={16} className={`shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-600'}`} />
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Selected Suplente Profile Details */}
          <div className="w-full md:w-2/5 lg:w-5/12 bg-slate-950/40 p-4 sm:p-5 overflow-y-auto flex flex-col justify-between">
            {selectedSuplente ? (
              <div className="space-y-4">
                {/* Header of selected profile */}
                <div className="flex items-start gap-3.5 pb-4 border-b border-slate-800">
                  <Avatar
                    src={selectedSuplente.foto}
                    name={selectedSuplente.nome}
                    partyId={selectedSuplente.partidoId}
                    dna={selectedSuplente.dna}
                    fallbackIcon="🏛️"
                    className="w-16 h-16 rounded-xl border border-slate-700 shrink-0 shadow-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span 
                        className="px-2 py-0.5 rounded text-[11px] font-bold font-mono text-white shadow-xs"
                        style={{ backgroundColor: parties.find(p => p.id === selectedSuplente.partidoId)?.cor || '#3b82f6' }}
                      >
                        {parties.find(p => p.id === selectedSuplente.partidoId)?.sigla || selectedSuplente.partidoId.toUpperCase()}
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        UF: {selectedSuplente.estado}
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
                        {selectedSuplente.ordem}º Suplente
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-100 mt-1 font-cinzel">
                      {selectedSuplente.nome}
                    </h3>
                    
                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        selectedSuplente.status === 'empossado'
                          ? 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                      }`}>
                        {selectedSuplente.status === 'empossado' ? '🔵 Em Exercício na Câmara' : '🟢 1ª Linha de Sucessão'}
                      </span>
                      {(selectedSuplente.id.startsWith('sup_exdep') || (selectedSuplente.biografia && selectedSuplente.biografia.includes('Ex-deputado'))) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950 text-amber-300 border border-amber-700">
                          🏛️ Ex-Titular Rotacionado
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status Notice if Empossado */}
                {selectedSuplente.status === 'empossado' && selectedSuplente.historicoPosse && (
                  <div className="bg-cyan-950/50 border border-cyan-800/80 rounded-xl p-3 text-xs text-cyan-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-cyan-300">
                      <Gavel size={14} />
                      <span>Convocado e Empossado no Plenário</span>
                    </div>
                    <p className="text-slate-300 text-xs">
                      Assumiu o mandato no <strong>Mês {selectedSuplente.historicoPosse.mes} (Ano {selectedSuplente.historicoPosse.ano})</strong> após a cassação do deputado <strong>{selectedSuplente.historicoPosse.deputadoCassadoNome}</strong> pelo Plenário do STF.
                    </p>
                  </div>
                )}

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Competência Técnica</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                        <div 
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full" 
                          style={{ width: `${selectedSuplente.competencia}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold font-mono text-slate-200">{selectedSuplente.competencia}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Idade &bull; Experiência</span>
                    <div className="text-xs font-bold font-mono text-slate-200 mt-1">
                      {selectedSuplente.idade} anos &bull; {selectedSuplente.experiencia} anos pol.
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Votação Oficial (TSE)</span>
                    <div className="text-xs font-bold font-mono text-amber-400 mt-1">
                      {(selectedSuplente.votosEleicao || 65000).toLocaleString('pt-BR')} votos
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Custo de Articulação</span>
                    <div className="text-xs font-bold font-mono text-slate-200 mt-1">
                      R$ {selectedSuplente.custoApoio} Mi / ano
                    </div>
                  </div>
                </div>

                {/* Traits */}
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Perfil & Traços Políticos</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSuplente.traits?.map((trait, idx) => (
                      <span 
                        key={`suplente-trait-${trait}-${idx}`} 
                        className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300 text-xs font-medium capitalize"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Biography */}
                {selectedSuplente.biografia && (
                  <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Trajetória e Biografia</span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedSuplente.biografia}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                Selecione um suplente na lista ao lado para inspecionar.
              </div>
            )}

            {/* Footer action */}
            <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Busca e chamada automatizada em caso de cassações</span>
              <button
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
