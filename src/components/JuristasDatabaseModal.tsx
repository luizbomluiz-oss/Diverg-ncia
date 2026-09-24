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

  const btnWoodGoldStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)',
    border: '1.5px solid #d4af37',
    borderTop: '2px solid rgba(255, 235, 160, 0.55)',
    borderBottom: '2.5px solid rgba(0, 0, 0, 0.95)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 3px 8px rgba(0, 0, 0, 0.7)',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div 
        style={{
          background: 'linear-gradient(180deg, #2b170c 0%, #160a04 100%)',
          border: '2px solid #d4af37',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.95)'
        }}
        className="rounded-2xl max-w-5xl w-full h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div 
          style={{
            background: 'linear-gradient(180deg, #381e0f 0%, #1e0d05 100%)',
            borderBottom: '1.5px solid #d4af37'
          }}
          className="p-4 sm:p-5 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div 
              style={{
                background: 'linear-gradient(180deg, #522c15 0%, #291307 100%)',
                border: '1px solid #d4af37'
              }}
              className="w-10 h-10 rounded-xl text-amber-300 flex items-center justify-center shadow"
            >
              <BookOpen size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-black uppercase tracking-wider text-amber-100 flex items-center gap-2">
                Banco Nacional de Juristas
                <span 
                  style={{
                    background: '#1a0d06',
                    border: '1px solid rgba(212, 175, 55, 0.45)'
                  }}
                  className="text-xs font-mono px-2 py-0.5 rounded-full text-amber-300"
                >
                  {JURISTAS_DATABASE.length} Nomes Cadastrados
                </span>
              </h2>
              <p className="text-xs font-serif text-amber-200/75">
                Repositório oficial para futuras nomeações do STF, PGR, Tribunais Superiores e Conselhos da República.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            style={{
              background: '#1c0d06',
              border: '1px solid rgba(212, 175, 55, 0.4)'
            }}
            className="px-3 py-1.5 rounded-lg text-amber-300 hover:text-amber-100 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            ✕ Fechar
          </button>
        </div>

        {/* Filters & Search Toolbar */}
        <div 
          style={{
            background: '#1a0d06',
            borderBottom: '1px solid rgba(212, 175, 55, 0.3)'
          }}
          className="p-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400/60" size={16} />
            <input
              type="text"
              placeholder="Pesquisar por nome, cargo ou característica..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                background: '#251208',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                color: '#fef3c7'
              }}
              className="w-full rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-amber-400 transition-colors font-serif"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedPapel}
              onChange={e => setSelectedPapel(e.target.value)}
              style={{
                background: '#251208',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                color: '#fef3c7'
              }}
              className="rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 font-serif"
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
              style={{
                background: '#251208',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                color: '#fef3c7'
              }}
              className="rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400 font-serif"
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
          <div 
            style={{
              background: '#180c05',
              borderRight: '1px solid rgba(212, 175, 55, 0.25)'
            }}
            className="md:col-span-5 overflow-y-auto p-3 space-y-2 scrollbar-thin"
          >
            {filteredJuristas.length === 0 ? (
              <div className="text-center py-12 text-amber-200/50 text-xs font-serif">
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
                  style={{
                    background: selectedJurist?.id === jur.id
                      ? 'linear-gradient(180deg, #3d2010 0%, #200f06 100%)'
                      : '#200f07',
                    border: selectedJurist?.id === jur.id
                      ? '1.5px solid #d4af37'
                      : '1px solid rgba(212, 175, 55, 0.25)'
                  }}
                  className="p-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 hover:border-amber-400"
                >
                  <Avatar src={jur.foto} name={jur.nome} className="w-12 h-12 rounded-full border border-amber-700/60" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-serif font-bold text-amber-100 text-xs truncate">{jur.nome}</h4>
                      <span 
                        style={{
                          background: '#140803',
                          border: '1px solid rgba(212, 175, 55, 0.35)'
                        }}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded text-amber-300 uppercase shrink-0"
                      >
                        {jur.papel}
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-200/75 font-serif truncate mt-0.5">{jur.cargoAtual}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] font-mono text-amber-400">
                      <span>{jur.idade} anos</span>
                      <span>&bull; Rep: {jur.reputacao}</span>
                      <span>Comp: {jur.competencia}</span>
                      {jur.traits.includes('Ex-Ministro do STF') && (
                        <span 
                          style={{
                            background: '#1d2e1b',
                            border: '1px solid #36633b',
                            color: '#86efac'
                          }}
                          className="px-1 rounded text-[9px] font-bold"
                        >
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
          <div 
            style={{
              background: '#221108'
            }}
            className="md:col-span-7 overflow-y-auto p-6 space-y-6 scrollbar-thin"
          >
            {selectedJurist ? (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-6 border-b border-amber-900/40 text-center sm:text-left">
                  <Avatar src={selectedJurist.foto} name={selectedJurist.nome} className="w-24 h-24 rounded-2xl border-2 border-amber-500/60 shadow-lg text-xl" />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <span 
                        style={{
                          background: '#180c05',
                          border: '1px solid #d4af37'
                        }}
                        className="text-xs font-mono px-2.5 py-0.5 rounded-full text-amber-300 uppercase font-bold"
                      >
                        {selectedJurist.papel}
                      </span>
                      <span 
                        style={{
                          background: '#180c05',
                          border: '1px solid rgba(212, 175, 55, 0.4)'
                        }}
                        className="text-xs font-mono px-2.5 py-0.5 rounded-full text-amber-200 uppercase font-bold"
                      >
                        {selectedJurist.perfil}
                      </span>
                      <span className="text-xs font-mono text-amber-300/80">
                        {selectedJurist.idade} anos
                      </span>
                    </div>
                    <h3 className="text-xl font-serif font-black text-amber-100">{selectedJurist.nome}</h3>
                    <p className="text-xs text-amber-300 font-serif">{selectedJurist.cargoAtual}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-amber-300/80">
                    Atributos Institucionais & Técnicos
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div 
                      style={{
                        background: '#180c05',
                        border: '1px solid rgba(212, 175, 55, 0.3)'
                      }}
                      className="p-3 rounded-xl text-center"
                    >
                      <span className="text-[10px] text-amber-300/70 block font-serif">Reputação</span>
                      <strong className="text-amber-300 font-mono text-base">{selectedJurist.reputacao}</strong>
                    </div>
                    <div 
                      style={{
                        background: '#180c05',
                        border: '1px solid rgba(212, 175, 55, 0.3)'
                      }}
                      className="p-3 rounded-xl text-center"
                    >
                      <span className="text-[10px] text-amber-300/70 block font-serif">Competência</span>
                      <strong className="text-emerald-300 font-mono text-base">{selectedJurist.competencia}</strong>
                    </div>
                    <div 
                      style={{
                        background: '#180c05',
                        border: '1px solid rgba(212, 175, 55, 0.3)'
                      }}
                      className="p-3 rounded-xl text-center"
                    >
                      <span className="text-[10px] text-amber-300/70 block font-serif">Independência</span>
                      <strong className="text-amber-200 font-mono text-base">{selectedJurist.independencia}</strong>
                    </div>
                    <div 
                      style={{
                        background: '#180c05',
                        border: '1px solid rgba(212, 175, 55, 0.3)'
                      }}
                      className="p-3 rounded-xl text-center"
                    >
                      <span className="text-[10px] text-amber-300/70 block font-serif">Alinhamento Gov.</span>
                      <strong className="text-amber-300 font-mono text-base">{selectedJurist.alinhamentoGoverno}%</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-amber-300/80">
                    Traços & Características
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJurist.traits.map((trait, idx) => (
                      <span
                        key={`jurist-trait-${trait}-${idx}`}
                        style={{
                          background: '#1b0d06',
                          border: '1px solid rgba(212, 175, 55, 0.35)',
                          color: '#fde68a'
                        }}
                        className="px-3 py-1 rounded-lg text-xs font-serif font-bold flex items-center gap-1.5"
                      >
                        <Sparkles size={12} className="text-amber-400" />
                        <span>{trait}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-amber-300/80">
                    Biografia & Histórico Profissional
                  </h4>
                  <p 
                    style={{
                      background: '#180c05',
                      border: '1px solid rgba(212, 175, 55, 0.25)'
                    }}
                    className="text-xs text-amber-200/85 p-4 rounded-xl leading-relaxed italic font-serif"
                  >
                    "{selectedJurist.biografia}"
                  </p>
                </div>

                {onSelectForSTF && (
                  <div className="pt-2 border-t border-amber-900/40 flex items-center justify-between">
                    <div className="text-xs font-serif">
                      {selectedJurist.idade >= 35 && selectedJurist.idade < 70 ? (
                        <span className="text-emerald-300 font-bold">✓ Elegível para o STF (Art. 101 CF/88)</span>
                      ) : (
                        <span className="text-rose-300 font-bold">✕ Inelegível para o STF ({selectedJurist.idade} anos)</span>
                      )}
                    </div>

                    <button
                      disabled={selectedJurist.idade < 35 || selectedJurist.idade >= 70}
                      onClick={() => {
                        sound.playClick();
                        onSelectForSTF(selectedJurist);
                        onClose();
                      }}
                      style={selectedJurist.idade >= 35 && selectedJurist.idade < 70 ? btnWoodGoldStyle : { background: '#251208', color: '#78350f' }}
                      className="px-4 py-2 rounded-xl text-xs font-serif font-black uppercase tracking-wider flex items-center gap-2 shadow transition-all cursor-pointer hover:brightness-115 active:scale-95"
                    >
                      <Scale size={14} className="text-amber-300" />
                      <span>Indicar para Vaga no STF</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-amber-200/50 text-xs font-serif">
                Selecione um jurista na lista ao lado para inspecionar os detalhes.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div 
          style={{
            background: 'linear-gradient(180deg, #1e0d05 0%, #120703 100%)',
            borderTop: '1px solid rgba(212, 175, 55, 0.35)'
          }}
          className="p-3.5 flex items-center justify-between text-xs text-amber-300/80 font-serif"
        >
          <span>Banco de dados pronto para integração com sabatinas do STF e PGR.</span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            style={btnWoodGoldStyle}
            className="px-4 py-1.5 rounded-lg text-amber-100 font-serif font-black text-xs uppercase tracking-wider cursor-pointer hover:brightness-115 active:scale-95"
          >
            Concluir Análise
          </button>
        </div>

      </div>
    </div>
  );
};
