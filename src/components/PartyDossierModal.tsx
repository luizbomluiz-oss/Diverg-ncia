import React, { useState, useMemo } from 'react';
import { 
  X, 
  Building2, 
  Landmark, 
  DollarSign, 
  Users, 
  Scale, 
  AlertTriangle, 
  TrendingUp, 
  Briefcase, 
  ShieldAlert, 
  FileText, 
  Layers, 
  Flame, 
  Eye, 
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Award,
  BadgeAlert,
  Wallet
} from 'lucide-react';
import { PoliticalParty, GameState, Deputado, Minister } from '../types';
import { Avatar } from './Avatar';
import { calculatePartyFinances, getPartyPowerScore } from '../utils/partyWealthLogic';
import { getOrSeedPoliticianCaixaPessoal } from '../utils/politicalWealthLogic';
import { PoliticianDossierData } from './PoliticianDossierModal';
import { sound } from '../utils/audio';

interface PartyDossierModalProps {
  party: PoliticalParty | null;
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onOpenPoliticianDossier?: (politician: PoliticianDossierData) => void;
}

export const PartyDossierModal: React.FC<PartyDossierModalProps> = ({
  party,
  isOpen,
  onClose,
  state,
  onOpenPoliticianDossier
}) => {
  const [activeTab, setActiveTab] = useState<'comando' | 'financas' | 'bancada' | 'pautas' | 'escandalos'>('comando');
  const [bancadaFilter, setBancadaFilter] = useState<'todos' | 'deputados' | 'senadores' | 'ministros'>('todos');

  if (!isOpen || !party) return null;

  const partyFinances = calculatePartyFinances(party, state);
  const powerInfo = getPartyPowerScore(party);

  // Mapeia membros ativos deste partido
  const partySiglaUpper = party.sigla.toUpperCase();
  const partyIdLower = party.id.toLowerCase();

  const partyDeputies = (state.deputados || []).filter(d => 
    !d.cassadoPeloSTF && (d.partidoId?.toLowerCase() === partyIdLower || d.partido?.toUpperCase() === partySiglaUpper)
  );

  const partySenators = (state.senadores || []).filter(s => 
    !s.cassadoPeloSTF && (s.partidoId?.toLowerCase() === partyIdLower || s.partido?.toUpperCase() === partySiglaUpper)
  );

  const partyMinisters = (state.ministros || []).filter(m => 
    !m.cassadoPeloSTF && (m.partidoId?.toLowerCase() === partyIdLower || m.partidoSigla?.toUpperCase() === partySiglaUpper)
  );

  // Comissões presididas pelo partido
  const comissoesPresididas = (state.comissoesPermanentes || []).filter(c => 
    c.partidoPresidente?.toUpperCase() === partySiglaUpper || c.partidoPresidente?.toLowerCase() === partyIdLower
  );

  const handleMemberClick = (member: any, cargoLabel: string) => {
    sound.playClick();
    if (onOpenPoliticianDossier) {
      onOpenPoliticianDossier({
        characterId: member.characterId || 9999,
        nome: member.nome,
        foto: member.foto,
        dna: member.dna,
        partido: party.sigla,
        estado: member.estado || member.uf || 'BR',
        cargo: member.cargo || cargoLabel,
        titleId: member.titleId,
        traits: member.traits,
        idade: member.idade,
        biografia: member.biografia,
        competencia: member.competencia,
        lealdade: member.lealdade,
        caixaPessoal: getOrSeedPoliticianCaixaPessoal(member, state)
      });
    }
  };

  const espectroLabels: Record<string, { label: string; color: string }> = {
    extrema_esquerda: { label: 'Extrema-Esquerda', color: 'bg-red-950/80 text-red-400 border-red-800/60' },
    esquerda: { label: 'Esquerda', color: 'bg-rose-950/80 text-rose-300 border-rose-800/60' },
    centro_esquerda: { label: 'Centro-Esquerda', color: 'bg-pink-950/80 text-pink-300 border-pink-800/60' },
    centro: { label: 'Centro', color: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60' },
    centro_direita: { label: 'Centro-Direita', color: 'bg-sky-950/80 text-sky-300 border-sky-800/60' },
    direita: { label: 'Direita', color: 'bg-blue-950/80 text-blue-300 border-blue-800/60' },
    extrema_direita: { label: 'Extrema-Direita', color: 'bg-indigo-950/80 text-indigo-300 border-indigo-800/60' }
  };

  const posLabels: Record<string, { label: string; color: string }> = {
    base: { label: 'Base Governista', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
    centrao: { label: 'Centrão / Independente', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    oposicao: { label: 'Oposição', color: 'bg-red-500/20 text-red-300 border-red-500/40' }
  };

  const currentEspectro = espectroLabels[party.espectro] || { label: party.espectro, color: 'bg-slate-800 text-slate-300 border-slate-700' };
  const currentPos = posLabels[party.posicaoAtual] || { label: party.posicaoAtual, color: 'bg-slate-800 text-slate-300 border-slate-700' };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden"
        style={{ borderTop: `4px solid ${party.cor || '#3b82f6'}` }}
      >
        {/* HEADER */}
        <div className="flex items-start justify-between p-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950">
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-xl flex items-center justify-center font-black text-2xl shadow-lg border shrink-0 text-white"
              style={{ 
                backgroundColor: `${party.cor || '#3b82f6'}30`, 
                borderColor: `${party.cor || '#3b82f6'}80`,
                boxShadow: `0 0 20px ${party.cor || '#3b82f6'}30`
              }}
            >
              {party.numeroEleitoral || party.sigla.substring(0, 2)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-2xl font-black text-white tracking-wide">{party.sigla}</h2>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full border bg-slate-800/90 text-slate-300 border-slate-700">
                  Nº {party.numeroEleitoral || '--'}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${currentEspectro.color}`}>
                  {currentEspectro.label}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${currentPos.color}`}>
                  {currentPos.label}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                  <Award className="w-3 h-3 text-amber-400" />
                  {powerInfo.categoria} ({powerInfo.score}/100)
                </span>
              </div>
              <p className="text-sm font-medium text-slate-400">{party.nomeCompleto}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Caixa do Partido Badge */}
            <div className="hidden sm:flex flex-col items-end px-3 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-700/50">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                <Wallet className="w-3 h-3 text-emerald-400" /> Caixa do Partido
              </span>
              <span className="text-lg font-black text-emerald-300">
                R$ {partyFinances.caixaTotal.toFixed(1)} <span className="text-xs font-semibold text-emerald-400/80">Mi</span>
              </span>
            </div>

            <button
              onClick={() => { sound.playClick(); onClose(); }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Fechar Dossiê"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-4 gap-2 overflow-x-auto">
          {[
            { id: 'comando', label: 'Comando & Executiva', icon: Building2 },
            { id: 'financas', label: 'Caixa & Finanças', icon: DollarSign, badge: `R$ ${partyFinances.caixaTotal.toFixed(0)}M` },
            { id: 'bancada', label: `Bancada (${partyDeputies.length + partySenators.length})`, icon: Users },
            { id: 'pautas', label: 'Pautas & Setores', icon: Layers },
            { id: 'escandalos', label: `Dossiê de Escândalos (${(party.escandalosHistoricos || []).length})`, icon: ShieldAlert, alert: (party.escandalosHistoricos || []).some(e => e.riscoCassacao === 'alto' || e.riscoCassacao === 'critico') }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { sound.playClick(); setActiveTab(tab.id as any); }}
                className={`flex items-center gap-2 py-3 px-4 border-b-2 text-sm font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                    {tab.badge}
                  </span>
                )}
                {tab.alert && (
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* CONTENT BODY */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-900/60">
          
          {/* TAB 1: COMANDO & EXECUTIVA */}
          {activeTab === 'comando' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              
              {/* Cúpula Partidária Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Presidente Nacional */}
                <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                        <Landmark className="w-3.5 h-3.5" /> Presidente da Executiva Nacional
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                        Comando Geral
                      </span>
                    </div>

                    <div className="flex items-start gap-3 mb-3">
                      <Avatar 
                        name={party.presidentePartido || 'Presidente'}
                        identifier={`pres-${party.id}`}
                        partyId={party.sigla}
                        className="w-14 h-14 rounded-xl border border-slate-600 shrink-0"
                      />
                      <div>
                        <h4 className="text-base font-bold text-white leading-tight">
                          {party.presidentePartido || 'A Definir'}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
                            <DollarSign className="w-3 h-3 text-emerald-400" />
                            Caixa Pessoal: R$ {(party.liderPatrimonio || 25.0).toFixed(1)} Mi
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                      {party.perfilPresidente || 'Líder experiente responsável pela gestão do fundo partidário e articulações políticas.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Humor com o Planalto: <strong className={party.humorPresidente && party.humorPresidente >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                        {party.humorPresidente || 0}%
                      </strong>
                    </span>
                    <span className="text-xs text-slate-400">
                      Lealdade Básica: <strong className="text-blue-400">{party.lealdade}%</strong>
                    </span>
                  </div>
                </div>

                {/* Líder de Bancada na Câmara */}
                <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" /> Líder da Bancada no Congresso
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                        Plenário & Votações
                      </span>
                    </div>

                    <div className="flex items-start gap-3 mb-3">
                      <Avatar 
                        name={party.liderBancada}
                        identifier={`lider-${party.id}`}
                        partyId={party.sigla}
                        className="w-14 h-14 rounded-xl border border-slate-600 shrink-0"
                      />
                      <div>
                        <h4 className="text-base font-bold text-white leading-tight">
                          {party.liderBancada}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Orienta o voto de {party.deputados} Deputados e {party.senadores} Senadores
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 text-xs text-slate-300 space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Bancada na Câmara:</span>
                        <span className="font-bold text-white">{party.deputados} deputados ({(party.deputados / 513 * 100).toFixed(1)}%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Bancada no Senado:</span>
                        <span className="font-bold text-white">{party.senadores} senadores ({(party.senadores / 81 * 100).toFixed(1)}%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Comissões Presididas:</span>
                        <span className="font-bold text-blue-300">{comissoesPresididas.length} comissões</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
                    <span>Ministério Cobiçado:</span>
                    <span className="font-bold text-amber-300">{party.exigenciaMinisterio || 'Cargos de Segundo Escalão'}</span>
                  </div>
                </div>

              </div>

              {/* Ficha Institucional e História */}
              <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Ficha Cadastral no TSE & História
                </h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-400 block text-[11px]">Ano de Fundação</span>
                    <span className="text-sm font-bold text-white">{party.fundacaoAno || 1990}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-400 block text-[11px]">Filiados no TSE</span>
                    <span className="text-sm font-bold text-white">
                      {((party.membrosFiliadosAprox || 500000) / 1000000).toFixed(2)} Milhões
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-400 block text-[11px]">Governadores</span>
                    <span className="text-sm font-bold text-white">{party.governadoresCount || 1} estados</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-400 block text-[11px]">Prefeituras</span>
                    <span className="text-sm font-bold text-white">~{party.prefeitosCount || 300} municípios</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <strong className="text-white block mb-1">Trajetória e DNA Político:</strong>
                  {party.historiaResumo || party.descricao}
                </div>
              </div>

              {/* Facções Internas & Correntes */}
              {party.faccoesInternas && party.faccoesInternas.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400" /> Facções Internas & Disputas de Poder
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {party.faccoesInternas.map((fac, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-white text-xs">{fac.nome}</h5>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                            {fac.pesoPct}% da bancada
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Líder da Ala: <strong className="text-slate-200">{fac.lider}</strong> ({fac.orientacao})
                        </div>
                        <p className="text-xs text-slate-300 leading-snug">{fac.descricao}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: CAIXA DO PARTIDO & FINANÇAS */}
          {activeTab === 'financas' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              
              {/* Big Caixa Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-600/40 shadow-xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-1">
                      <Wallet className="w-4 h-4 text-emerald-400" /> Caixa Geral do Partido (Patrimônio Líquido Acumulado)
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-black text-white">
                        R$ {partyFinances.caixaTotal.toFixed(2)}
                      </span>
                      <span className="text-base font-bold text-emerald-400">Milhões</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 max-w-xl">
                      Recursos estratégicos geridos diretamente pela executiva nacional para financiamento de palanques, manutenção partidária, pesquisas eleitorais e fidelização de quadros.
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 shrink-0">
                    <span className="text-[11px] text-slate-400">Poder Financeiro</span>
                    <span className="text-base font-bold text-amber-300 flex items-center gap-1">
                      <Award className="w-4 h-4 text-amber-400" /> {powerInfo.categoria}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 Pillars of Party Finance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* 1. Fundo Partidário Ordinário */}
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 block mb-1">
                      Fundo Partidário (Anual)
                    </span>
                    <div className="text-xl font-extrabold text-white mb-1">
                      R$ {partyFinances.fundoPartidarioAnual.toFixed(1)} <span className="text-xs text-slate-400 font-normal">Mi/ano</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Repasse público oficial do TSE para custeio de sedes, advogados e manutenção da sigla.
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-700/60 text-[10px] text-slate-500">
                    Calculado pela bancada de deputados
                  </div>
                </div>

                {/* 2. Fundo Eleitoral (Fundão) */}
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                      Fundo Eleitoral (FEFC)
                    </span>
                    <div className="text-xl font-extrabold text-white mb-1">
                      R$ {partyFinances.fundoEleitoral.toFixed(1)} <span className="text-xs text-slate-400 font-normal">Mi</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Cota bilionária do 'Fundão' para financiar as campanhas de deputados, senadores e governadores.
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-700/60 text-[10px] text-slate-500">
                    Distribuído pela cúpula partidária
                  </div>
                </div>

                {/* 3. Caixa 2 / Caixa Paralelo */}
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1 mb-1">
                      <ShieldAlert className="w-3 h-3 text-rose-400" /> Caixa 2 / Paralelo
                    </span>
                    <div className="text-xl font-extrabold text-white mb-1">
                      R$ {partyFinances.caixaParalelo.toFixed(1)} <span className="text-xs text-slate-400 font-normal">Mi</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Recursos não contabilizados oriundos de doações ocultas, propinas e rachadinhas de cargos.
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-700/60 text-[10px] text-rose-400/80">
                    Alvo constante de inquéritos da PF/PGR
                  </div>
                </div>

                {/* 4. Arrecadação Própria / Dízimo */}
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                      Dízimo Parlamentar
                    </span>
                    <div className="text-xl font-extrabold text-white mb-1">
                      R$ {partyFinances.arrecadacaoPrivadaMensal.toFixed(2)} <span className="text-xs text-slate-400 font-normal">Mi/mês</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Contribuição obrigatória descontada dos salários de deputados, senadores e cargos nomeados.
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-700/60 text-[10px] text-slate-500">
                    Alimenta o caixa ordinário
                  </div>
                </div>

              </div>

              {/* Fluxo e Despesas Mensais */}
              <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" /> Balanço Operacional & Poder de Emendas
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-xs text-slate-400 block mb-0.5">Custo Operacional Mensal</span>
                    <span className="text-lg font-bold text-red-300">R$ {partyFinances.custoOperacionalMensal.toFixed(2)} Mi/mês</span>
                    <span className="text-[10px] text-slate-500 block mt-1">Sedes, advogados, contabilidade e marketing</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-xs text-slate-400 block mb-0.5">Superávit Mensal Operacional</span>
                    <span className="text-lg font-bold text-emerald-300">
                      + R$ {(partyFinances.fundoPartidarioAnual / 12 + partyFinances.arrecadacaoPrivadaMensal - partyFinances.custoOperacionalMensal).toFixed(2)} Mi/mês
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-1">Acúmulo líquido de tesouraria</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-xs text-slate-400 block mb-0.5">Emendas sob Tutela da Bancada</span>
                    <span className="text-lg font-bold text-purple-300">
                      R$ {partyFinances.emendasDistribuidasAnoMi ? partyFinances.emendasDistribuidasAnoMi.toFixed(1) : (party.deputados * 32.5).toFixed(1)} Mi
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-1">Emendas individuais, de bancada e comissão</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: BANCADA DE PARLAMENTARES & MINISTROS */}
          {activeTab === 'bancada' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              {/* Sub-filtros */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">Filtrar:</span>
                  {[
                    { id: 'todos', label: `Todos (${partyDeputies.length + partySenators.length + partyMinisters.length})` },
                    { id: 'deputados', label: `Deputados (${partyDeputies.length})` },
                    { id: 'senadores', label: `Senadores (${partySenators.length})` },
                    { id: 'ministros', label: `Ministros (${partyMinisters.length})` }
                  ].map(flt => (
                    <button
                      key={flt.id}
                      onClick={() => { sound.playClick(); setBancadaFilter(flt.id as any); }}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors ${
                        bancadaFilter === flt.id 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {flt.label}
                    </button>
                  ))}
                </div>

                <span className="text-xs text-slate-400">
                  Clique em um parlamentar para abrir seu <strong>Dossiê Individual</strong>
                </span>
              </div>

              {/* Lista de Membros */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                
                {/* Ministros */}
                {(bancadaFilter === 'todos' || bancadaFilter === 'ministros') && partyMinisters.map((min, idx) => {
                  const caixa = getOrSeedPoliticianCaixaPessoal(min, state);
                  return (
                    <div
                      key={`min-${min.id || idx}`}
                      onClick={() => handleMemberClick(min, 'Ministro de Estado')}
                      className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/60 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar 
                          src={min.foto}
                          name={min.nome}
                          identifier={min.id}
                          partyId={party.sigla}
                          className="w-11 h-11 rounded-lg border border-slate-600 shrink-0"
                        />
                        <div>
                          <h5 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors leading-tight">
                            {min.nome}
                          </h5>
                          <span className="text-[10px] font-semibold text-amber-400 block mt-0.5">
                            Ministro • {min.pastaId || min.ministerio || 'Esplanada'}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-400 block mt-0.5">
                            Caixa Pessoal: R$ {caixa.toFixed(1)} Mi
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-transform group-hover:translate-x-1" />
                    </div>
                  );
                })}

                {/* Senadores */}
                {(bancadaFilter === 'todos' || bancadaFilter === 'senadores') && partySenators.map((sen, idx) => {
                  const caixa = getOrSeedPoliticianCaixaPessoal(sen, state);
                  return (
                    <div
                      key={`sen-${sen.id || idx}`}
                      onClick={() => handleMemberClick(sen, 'Senador da República')}
                      className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/60 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar 
                          src={sen.foto}
                          name={sen.nome}
                          identifier={sen.id}
                          partyId={party.sigla}
                          dna={sen.dna}
                          className="w-11 h-11 rounded-lg border border-slate-600 shrink-0"
                        />
                        <div>
                          <h5 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors leading-tight">
                            {sen.nome}
                          </h5>
                          <span className="text-[10px] font-semibold text-purple-400 block mt-0.5">
                            Senador ({sen.uf || sen.estado || 'BR'})
                          </span>
                          <span className="text-[10px] font-bold text-emerald-400 block mt-0.5">
                            Caixa Pessoal: R$ {caixa.toFixed(1)} Mi
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-transform group-hover:translate-x-1" />
                    </div>
                  );
                })}

                {/* Deputados */}
                {(bancadaFilter === 'todos' || bancadaFilter === 'deputados') && partyDeputies.map((dep, idx) => {
                  const caixa = getOrSeedPoliticianCaixaPessoal(dep, state);
                  const isPresidenteCamara = state.congresso?.presidenteCamaraOccupantId === dep.characterId || state.congresso?.presidenteCamaraNome === dep.nome;
                  return (
                    <div
                      key={`dep-${dep.id || idx}`}
                      onClick={() => handleMemberClick(dep, 'Deputado Federal')}
                      className={`p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border transition-all cursor-pointer flex items-center justify-between group ${
                        isPresidenteCamara ? 'border-amber-500/60 bg-amber-950/20' : 'border-slate-700/80 hover:border-blue-500/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar 
                          src={dep.foto}
                          name={dep.nome}
                          identifier={dep.id}
                          partyId={party.sigla}
                          dna={dep.dna}
                          className="w-11 h-11 rounded-lg border border-slate-600 shrink-0"
                        />
                        <div>
                          <h5 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors leading-tight">
                            {dep.nome}
                          </h5>
                          <span className="text-[10px] font-semibold text-blue-400 block mt-0.5">
                            Deputado ({dep.uf || dep.estado || 'BR'}) {isPresidenteCamara && '• 🏛️ Pres. Câmara'}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-400 block mt-0.5">
                            Caixa Pessoal: R$ {caixa.toFixed(1)} Mi
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-transform group-hover:translate-x-1" />
                    </div>
                  );
                })}

              </div>

              {partyDeputies.length === 0 && partySenators.length === 0 && partyMinisters.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm">
                  Nenhum parlamentar ou ministro cadastrado para este partido.
                </div>
              )}

            </div>
          )}

          {/* TAB 4: PAUTAS & ALINHAMENTOS */}
          {activeTab === 'pautas' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              
              {/* Pautas Prioritárias */}
              <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Pautas Prioritárias & Bandeiras da Legenda
                </h4>
                <div className="space-y-2">
                  {party.pautasPrioritarias.map((pauta, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pauta}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interesses Estratégicos */}
              {party.interessesEstrategicos && party.interessesEstrategicos.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Interesses Estratégicos & Barganhas
                  </h4>
                  <div className="space-y-2">
                    {party.interessesEstrategicos.map((inter, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-amber-200/90">
                        <Briefcase className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{inter}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Alinhamento de Classes e Setores */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Estratos Sociais */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Alinhamento por Estrato Social
                  </h4>
                  <div className="space-y-2.5">
                    {[
                      { label: 'Classe A/B (Alta Renda & Empresários)', val: party.alinhamentoEstratos?.classe_ab || 50, color: 'bg-indigo-500' },
                      { label: 'Classe C (Classe Média & Pequenos Negócios)', val: party.alinhamentoEstratos?.classe_c || 50, color: 'bg-blue-500' },
                      { label: 'Classe D/E (Trabalhadores & Programas Sociais)', val: party.alinhamentoEstratos?.classe_de || 50, color: 'bg-emerald-500' }
                    ].map((est, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">{est.label}</span>
                          <span className="font-bold text-white">{est.val}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                          <div className={`h-full ${est.color} rounded-full transition-all`} style={{ width: `${est.val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Setores e Bancadas Temáticas */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Afinidade com Bancadas Setoriais
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {party.alinhamentoSetores && Object.entries(party.alinhamentoSetores).map(([setor, val]) => {
                      const numVal = Number(val) || 0;
                      return (
                        <div key={setor} className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                          <span className="text-slate-400 capitalize">{setor.replace('_', ' ')}</span>
                          <span className={`font-bold ${numVal >= 70 ? 'text-emerald-400' : numVal >= 40 ? 'text-amber-300' : 'text-slate-500'}`}>
                            {numVal}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 5: DOSSIÊ DE ESCÂNDALOS & VULNERABILIDADES */}
          {activeTab === 'escandalos' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-800/40 text-xs text-rose-200/90 leading-relaxed flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-300 block mb-0.5">Dossiê Confidencial de Vulnerabilidades & Investigações:</strong>
                  Inquéritos em curso na Polícia Federal, Procuradoria-Geral da República (PGR) e STF envolvendo dirigentes e o uso de recursos partidários. Escândalos graves podem desencadear ações de cassação ou bloqueio de fundos.
                </div>
              </div>

              {party.escandalosHistoricos && party.escandalosHistoricos.length > 0 ? (
                <div className="space-y-3">
                  {party.escandalosHistoricos.map(esc => {
                    const riscoColors: Record<string, string> = {
                      baixo: 'bg-blue-950 text-blue-300 border-blue-800',
                      medio: 'bg-amber-950 text-amber-300 border-amber-800',
                      alto: 'bg-rose-950 text-rose-300 border-rose-800',
                      critico: 'bg-red-950 text-red-300 border-red-800 animate-pulse'
                    };

                    const statusLabels: Record<string, string> = {
                      arquivado: 'Arquivado pelo Judiciário',
                      em_apuracao_pf: 'Em Apuração pela PF',
                      denuncia_pgr: 'Denúncia Oferecida pela PGR',
                      reu_stf: 'Réu no Plenário do STF',
                      condenado: 'Condenação Transitada em Julgado'
                    };

                    return (
                      <div key={esc.id} className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            <BadgeAlert className="w-4 h-4 text-rose-400" />
                            {esc.titulo} ({esc.ano})
                          </h4>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                              {statusLabels[esc.statusInvestigacao] || esc.statusInvestigacao}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${riscoColors[esc.riscoCassacao] || 'bg-slate-800'}`}>
                              Risco: {esc.riscoCassacao.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          {esc.descricao}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-700/60 text-xs">
                          <div className="text-slate-400">
                            Envolvidos: <strong className="text-slate-200">{esc.envolvidosPrincipais.join(', ')}</strong>
                          </div>
                          {esc.valorDesviadoMi && (
                            <div className="text-rose-400 font-bold">
                              Volume Estimado: R$ {esc.valorDesviadoMi.toFixed(1)} Mi
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center rounded-xl bg-slate-800/40 border border-slate-700/60 text-slate-400 text-sm">
                  Nenhum escândalo de repercussão crítica registrado formalmente contra a cúpula deste partido.
                </div>
              )}

            </div>
          )}

        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Dossiê Político & Financeiro • Divergência 2.0
          </span>
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            Fechar Dossiê
          </button>
        </div>

      </div>
    </div>
  );
};
