import React, { useState } from 'react';
import { Jurist } from '../types';
import { JURISTAS_DATABASE } from '../data/juristasDatabase';
import { Avatar } from './Avatar';
import { sound } from '../utils/audio';
import { 
  Users, 
  Search, 
  Filter, 
  Award, 
  Scale, 
  ShieldCheck, 
  Briefcase, 
  Gavel, 
  Sparkles,
  ChevronRight,
  BookOpen
} from 'lucide-react';

interface JuristasDatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectForSTF?: (jurist: Jurist) => void;
  vagasSTF?: number;
  juristasList?: Jurist[];
}

export const JuristasDatabaseModal: React.FC<JuristasDatabaseModalProps> = ({
  isOpen,
  onClose,
  onSelectForSTF,
  vagasSTF = 0,
  juristasList
}) => {
  const sourceList = juristasList && juristasList.length > 0 ? juristasList : JURISTAS_DATABASE;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPapel, setSelectedPapel] = useState<string>('todos');
  const [selectedPerfil, setSelectedPerfil] = useState<string>('todos');
  const [selectedJurist, setSelectedJurist] = useState<Jurist | null>(sourceList[0]);

  if (!isOpen) return null;

  const filteredJuristas = sourceList.filter(j => {
    const matchesSearch = j.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          j.cargoAtual.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          j.traits.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPapel = selectedPapel === 'todos' || j.papel === selectedPapel;
    const matchesPerfil = selectedPerfil === 'todos' || j.perfil === selectedPerfil;
    return matchesSearch && matchesPapel && matchesPerfil;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <BookOpen size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold font-cinzel text-slate-100 flex items-center gap-2">
                Banco Nacional de Juristas
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                  {JURISTAS_DATABASE.length} Nomes Cadastrados
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Repositório oficial para futuras nomeações do STF, PGR, Tribunais Superiores e Conselhos da República.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            ✕ Fechar
          </button>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Pesquisar por nome, cargo ou trait..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedPapel}
              onChange={e => setSelectedPapel(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="todos">Todos os Papéis ({sourceList.length})</option>
              <option value="desembargador">Desembargadores</option>
              <option value="juiz">Juízes Federais</option>
              <option value="promotor">Promotores / Procuradores</option>
              <option value="advogado">Advogados</option>
            </select>

            <select
              value={selectedPerfil}
              onChange={e => setSelectedPerfil(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="todos">Todos os Perfis</option>
              <option value="garantista">Garantista</option>
              <option value="punibilista">Punibilista</option>
              <option value="corporativista">Corporativista</option>
              <option value="conservador">Conservador</option>
              <option value="progressista">Progressista</option>
              <option value="tecnico">Técnico</option>
              <option value="governista">Governista</option>
              <option value="ativista">Ativista</option>
            </select>
          </div>
        </div>

        {/* Content Split: List & Details */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* List (cols 5) */}
          <div className="md:col-span-5 border-r border-slate-800 overflow-y-auto p-3 space-y-2 bg-slate-950/40">
            {filteredJuristas.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                Nenhum jurista encontrado com os filtros selecionados.
              </div>
            ) : (
              filteredJuristas.map(jur => (
                <div
                  key={jur.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedJurist(jur);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                    selectedJurist?.id === jur.id
                      ? 'bg-amber-950/40 border-amber-500/80 shadow-md ring-1 ring-amber-500/30'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <Avatar src={jur.foto} name={jur.nome} className="w-12 h-12 rounded-full" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-bold text-slate-100 text-xs truncate">{jur.nome}</h4>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 uppercase shrink-0">
                        {jur.papel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{jur.cargoAtual}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] font-mono text-amber-400">
                      <span>{jur.idade} anos</span>
                      <span>&bull; Rep: {jur.reputacao}</span>
                      <span>Comp: {jur.competencia}</span>
                      {jur.traits.includes('Ex-Ministro do STF') && (
                        <span className="bg-amber-500/20 text-amber-300 px-1 rounded text-[9px] font-bold">
                          Ex-STF
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Details (cols 7) */}
          <div className="md:col-span-7 overflow-y-auto p-6 space-y-6 bg-slate-900">
            {selectedJurist ? (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-6 border-b border-slate-800 text-center sm:text-left">
                  <Avatar src={selectedJurist.foto} name={selectedJurist.nome} className="w-24 h-24 rounded-2xl text-xl" />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 uppercase font-bold">
                        {selectedJurist.papel}
                      </span>
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase font-bold">
                        {selectedJurist.perfil}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {selectedJurist.idade} anos
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-cinzel text-slate-100">{selectedJurist.nome}</h3>
                    <p className="text-xs text-amber-400 font-mono">{selectedJurist.cargoAtual}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                    Atributos Institucionais & Técnicos
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block font-mono">Reputação</span>
                      <strong className="text-amber-400 font-mono text-base">{selectedJurist.reputacao}</strong>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block font-mono">Competência</span>
                      <strong className="text-emerald-400 font-mono text-base">{selectedJurist.competencia}</strong>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block font-mono">Independência</span>
                      <strong className="text-indigo-400 font-mono text-base">{selectedJurist.independencia}</strong>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block font-mono">Alinhamento Gov.</span>
                      <strong className="text-cyan-400 font-mono text-base">{selectedJurist.alinhamentoGoverno}%</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                    Traits & Características Únicas
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJurist.traits.map((trait, idx) => (
                      <span
                        key={`jurist-trait-${trait}-${idx}`}
                        className="px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5"
                      >
                        <Sparkles size={12} />
                        <span>{trait}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                    Biografia & Histórico Profissional
                  </h4>
                  <p className="text-xs text-slate-300 bg-slate-950/60 p-4 rounded-xl border border-slate-800 leading-relaxed italic">
                    "{selectedJurist.biografia}"
                  </p>
                </div>

                {onSelectForSTF && (
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="text-xs text-slate-400">
                      {selectedJurist.idade >= 35 && selectedJurist.idade < 70 ? (
                        <span className="text-emerald-400 font-medium">✓ Elegível para o STF (Art. 101 CF/88)</span>
                      ) : (
                        <span className="text-rose-400 font-medium">✕ Inelegível para o STF ({selectedJurist.idade} anos)</span>
                      )}
                    </div>

                    <button
                      disabled={selectedJurist.idade < 35 || selectedJurist.idade >= 70}
                      onClick={() => {
                        sound.playClick();
                        onSelectForSTF(selectedJurist);
                        onClose();
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow transition-all ${selectedJurist.idade >= 35 && selectedJurist.idade < 70 ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
                    >
                      <Scale size={14} />
                      <span>Indicar para Vaga no STF</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                Selecione um jurista na lista ao lado para inspecionar os detalhes.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Banco de dados pronto para integração com futuras sabatinas do STF e PGR.</span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
          >
            Concluir Análise
          </button>
        </div>

      </div>
    </div>
  );
};
