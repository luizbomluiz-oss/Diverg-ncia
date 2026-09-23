import React, { useState } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { PoliticianPortrait } from './PoliticianPortrait';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { TITLE_IDS } from '../types/office';
import { resolveEntityForOffice } from '../utils/entityResolver';
import { 
  calcularTermometroPrefeitos, 
  executarArticulacaoPrefeito, 
  LIMIAR_INIMIZADE_PREFEITO, 
  LIMIAR_ALIANCA_PREFEITO 
} from '../utils/governorLogic';
import { 
  Users, 
  ShieldAlert, 
  DollarSign, 
  Handshake, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Building2, 
  HeartHandshake,
  TrendingUp,
  MapPin,
  FileText
} from 'lucide-react';

interface GovernadorPrefeitosTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

export const GovernadorPrefeitosTab: React.FC<GovernadorPrefeitosTabProps> = ({
  state,
  onUpdateState
}) => {
  const gov = state.jogadorGovernador;
  const termometro = calcularTermometroPrefeitos(state);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'todos' | 'aliado' | 'neutro' | 'inimigo'>('todos');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dossierPolitician, setDossierPolitician] = useState<any>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);

  if (!gov) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono">
        Governador não inicializado.
      </div>
    );
  }

  const handleOpenDossier = (pref: any) => {
    sound.playClick();
    const canonical = resolveEntityForOffice({
      cargo: 'PREFEITO',
      uf: pref.uf,
      municipioNome: pref.municipioNome,
      nome: pref.nome,
      id: pref.id,
      characterId: pref.characterId
    }, state);

    setDossierPolitician({
      ...canonical,
      id: canonical?.id || pref.id,
      characterId: canonical?.characterId || pref.characterId || 7000,
      nome: canonical?.nome || pref.nome,
      foto: canonical?.foto || pref.foto,
      partido: canonical?.partido || pref.partido,
      cargo: canonical?.cargo || `Prefeito(a) de ${pref.municipioNome}`,
      estado: pref.uf,
      idade: canonical?.idade || pref.idade || 50,
      biografia: canonical?.biografia || pref.biografia || `Prefeito de ${pref.municipioNome} (${pref.uf}). Partido ${pref.partido}. Relação com o Governador: ${pref.relacao}/100.`,
      traits: (canonical?.traits && canonical.traits.length > 0) ? canonical.traits : pref.traits,
      titleId: TITLE_IDS.TITLE_MAYOR,
    });
    setIsDossierOpen(true);
  };

  const handleArticular = (prefeitoId: string, tipo: 'convenio_obras' | 'emenda_saude' | 'dialogo_politico') => {
    sound.playClick();
    const result = executarArticulacaoPrefeito(state, prefeitoId, tipo);
    if (result.success) {
      setFeedback(`✅ ${result.message}`);
      onUpdateState(result.state);
    } else {
      setFeedback(`❌ ${result.message}`);
    }
  };

  const prefeitosFiltrados = termometro.prefeitosDetalhados.filter(p => {
    const matchSearch = p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.municipioNome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.partido.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'todos' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner de Crise Política / Cassação */}
      {termometro.maioriaOdeia ? (
        <div className="bg-rose-950/80 border-2 border-rose-500/80 p-5 rounded-sm shadow-2xl animate-pulse space-y-2">
          <div className="flex items-center gap-3 text-rose-300">
            <AlertTriangle size={24} className="text-rose-400 shrink-0" />
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400">
                ⚡ ALERTA DE QUEDA DE MANDATO (CRISE MUNICIPALISTA)
              </div>
              <div className="text-base font-bold font-serif text-white">
                {Math.round(termometro.percentualInimigos * 100)}% dos prefeitos da macrorregião romperam com o Palácio!
              </div>
            </div>
          </div>
          <p className="text-xs text-rose-200">
            Você precisa realizar audiências e liberar convênios de obras ou emendas para reduzir a hostilidade abaixo de 50%, ou a Assembleia Legislativa acolherá o pedido conjunto de cassação.
          </p>
        </div>
      ) : (
        <div className="bg-[#0c101d] border border-slate-800 p-5 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded bg-amber-500/10 border border-amber-500/30 text-[#d4af37]">
              <Users size={24} />
            </div>
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                Articulação Federativa com os Municípios
              </div>
              <h2 className="text-xl font-bold font-serif text-slate-100">
                Termômetro Municipalista da Macrorregião {termometro.macrorregiaoNome}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Mantenha a base de prefeitos satisfeita para garantir estabilidade política e sustentação eleitoral.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#060911] border border-slate-800 px-4 py-2 rounded text-xs font-mono">
            <span className="text-slate-400">Caixa Estadual para Convênios:</span>
            <span className="font-bold text-[#d4af37] text-sm">R$ {gov.caixaEstadualMi} Mi</span>
          </div>
        </div>
      )}

      {/* Cards de Métricas do Termômetro */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Total de Prefeitos</div>
          <div className="text-2xl font-black font-mono text-slate-100 mt-1">{termometro.totalPrefeitos}</div>
          <div className="text-[10px] font-mono text-slate-500 mt-1">Cidades monitoradas</div>
        </div>

        <div className="bg-[#0c101d] border border-emerald-950 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">Prefeitos Aliados</div>
          <div className="text-2xl font-black font-mono text-emerald-400 mt-1">{termometro.prefeitosAliados}</div>
          <div className="text-[10px] font-mono text-emerald-500/70 mt-1">Relação ≥ {LIMIAR_ALIANCA_PREFEITO} pts</div>
        </div>

        <div className="bg-[#0c101d] border border-amber-950 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">Prefeitos Neutros</div>
          <div className="text-2xl font-black font-mono text-amber-400 mt-1">{termometro.prefeitosNeutros}</div>
          <div className="text-[10px] font-mono text-amber-500/70 mt-1">{LIMIAR_INIMIZADE_PREFEITO} a {LIMIAR_ALIANCA_PREFEITO - 1} pts</div>
        </div>

        <div className={`p-4 rounded-sm border ${
          termometro.prefeitosInimigos > 0 ? 'bg-rose-950/20 border-rose-900/60' : 'bg-[#0c101d] border-slate-800'
        }`}>
          <div className="text-[10px] font-mono uppercase tracking-wider text-rose-400">Prefeitos Hostis</div>
          <div className="text-2xl font-black font-mono text-rose-400 mt-1">{termometro.prefeitosInimigos}</div>
          <div className="text-[10px] font-mono text-rose-500/70 mt-1">Relação &lt; {LIMIAR_INIMIZADE_PREFEITO} pts</div>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-500/40 text-cyan-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Barra de Filtro e Busca */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#0c101d] p-3 rounded-sm border border-slate-800">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar prefeito por nome, cidade ou partido..."
            className="w-full bg-[#060911] border border-slate-800 rounded px-3 py-1.5 pl-9 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(['todos', 'aliado', 'neutro', 'inimigo'] as const).map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider rounded border transition-all cursor-pointer ${
                filterStatus === st 
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold' 
                  : 'bg-[#060911] text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Grade de Prefeitos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prefeitosFiltrados.map((pref) => {
          const statusColors = {
            aliado: 'border-emerald-500/40 bg-emerald-950/10 text-emerald-400',
            neutro: 'border-amber-500/40 bg-amber-950/10 text-amber-400',
            inimigo: 'border-rose-500/50 bg-rose-950/20 text-rose-400'
          };

          return (
            <div 
              key={pref.id}
              className="bg-[#0c101d] rounded-sm border border-slate-800 p-4 space-y-3 flex flex-col justify-between hover:border-slate-700 transition-all shadow"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-sm bg-slate-950 p-0.5 border border-slate-700 overflow-hidden shrink-0">
                      <PoliticianPortrait
                        identifier={pref.id}
                        politician={pref}
                        photoUrl={pref.foto}
                        name={pref.nome}
                        partyId={pref.partido}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                        <span>{pref.nome}</span>
                        <span className="text-[10px] font-mono px-1 py-0.2 bg-slate-900 border border-slate-800 text-amber-400 rounded">
                          {pref.partido}
                        </span>
                      </div>
                      <div className="text-[11px] text-cyan-400 font-mono flex items-center gap-1 mt-0.5">
                        <MapPin size={11} />
                        <span>{pref.municipioNome} - {pref.uf}</span>
                      </div>
                    </div>
                  </div>

                  <span className={`text-[9px] font-mono uppercase font-bold px-2 py-0.5 rounded border ${statusColors[pref.status]}`}>
                    {pref.status}
                  </span>
                </div>

                {/* Barra de Relação */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400">Relação com o Governador:</span>
                    <strong className={`font-bold ${
                      pref.relacao >= LIMIAR_ALIANCA_PREFEITO ? 'text-emerald-400' : pref.relacao >= LIMIAR_INIMIZADE_PREFEITO ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {pref.relacao}/100
                    </strong>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        pref.relacao >= LIMIAR_ALIANCA_PREFEITO ? 'bg-emerald-500' : pref.relacao >= LIMIAR_INIMIZADE_PREFEITO ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${pref.relacao}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 italic">
                  "{pref.motivoRelacao}"
                </p>
              </div>

              {/* Botões de Ação Interativa */}
              <div className="pt-3 border-t border-slate-850 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                    Ações de Audiência com o Prefeito:
                  </div>
                  <button
                    onClick={() => handleOpenDossier(pref)}
                    className="flex items-center gap-1 text-[10px] font-mono text-[#d4af37] hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    <FileText size={12} />
                    <span>Ver Dossiê</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px] font-mono">
                  <button
                    onClick={() => handleArticular(pref.id, 'convenio_obras')}
                    className="p-1.5 bg-[#060911] hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-300 rounded text-center transition-all cursor-pointer"
                    title="Investe R$ 40 Mi do caixa estadual para obras municipais (+25 relação)"
                  >
                    🏗️ Obras (R$40M)
                  </button>

                  <button
                    onClick={() => handleArticular(pref.id, 'emenda_saude')}
                    className="p-1.5 bg-[#060911] hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 rounded text-center transition-all cursor-pointer"
                    title="Destina R$ 20 Mi do caixa estadual para saúde e UPAs do município (+18 relação)"
                  >
                    🏥 Saúde (R$20M)
                  </button>

                  <button
                    onClick={() => handleArticular(pref.id, 'dialogo_politico')}
                    className="p-1.5 bg-[#060911] hover:bg-amber-950/40 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 rounded text-center transition-all cursor-pointer"
                    title="Audiência no Palácio com café político (Grátis, +10 relação)"
                  >
                    ☕ Diálogo (Grátis)
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <PoliticianDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        state={state}
        onUpdateState={onUpdateState}
        politician={dossierPolitician}
      />
    </div>
  );
};
