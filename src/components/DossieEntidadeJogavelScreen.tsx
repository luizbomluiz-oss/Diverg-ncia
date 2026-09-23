import React, { useMemo } from 'react';
import { GameState, Ideology } from '../types';
import { Avatar } from './Avatar';
import { 
  Building2, 
  Landmark, 
  Award, 
  Shield, 
  Sparkles, 
  MapPin, 
  DollarSign, 
  HeartHandshake, 
  TrendingUp, 
  FileText, 
  CheckCircle2, 
  Compass, 
  Activity,
  Layers,
  Calendar,
  Briefcase
} from 'lucide-react';
import { 
  getPoliticianSkills, 
  getCharacterActiveTraits, 
  getTraitDefinition, 
  getCategoryBadgeColor, 
  getCategoryLabel 
} from '../utils/traitEvaluator';
import { TITLE_IDS } from '../types/office';
import { BRAZIL_GOVERNORS } from '../data/governors';
import { CIDADES_JOGAVEIS_PREFEITO } from '../data/prefeitosData';
import { IDEOLOGY_PROFILES } from '../data/politicalProfiles';

interface DossieEntidadeJogavelScreenProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  onNavigateToSecretarias?: () => void;
}

export const DossieEntidadeJogavelScreen: React.FC<DossieEntidadeJogavelScreenProps> = ({
  state,
  onNavigateToSecretarias
}) => {
  const isGovernador = state.cargoJogavel === 'GOVERNADOR';
  const isPrefeito = state.cargoJogavel === 'PREFEITO';

  // Dados consolidados da entidade jogada
  const entityData = useMemo(() => {
    if (isGovernador && state.jogadorGovernador) {
      const g = state.jogadorGovernador;
      const govPreset = BRAZIL_GOVERNORS.find(gov => gov.uf === g.uf);
      const ideologiaKey = (g.ideologia || 'centro') as Ideology;
      const ideologiaProfile = IDEOLOGY_PROFILES[ideologiaKey] || IDEOLOGY_PROFILES['centro'];

      return {
        tipo: 'GOVERNADOR' as const,
        characterId: g.characterId || 6001,
        titleId: g.titleId || TITLE_IDS.TITLE_GOVERNOR,
        nomeCompleto: g.sobrenome ? `${g.nome} ${g.sobrenome}` : g.nome,
        nome: g.nome,
        sobrenome: g.sobrenome,
        cargoLabel: `Governador do Estado de ${g.estado}`,
        jurisdicao: `${g.estado} (${g.uf})`,
        uf: g.uf,
        partido: g.partido,
        ideologia: ideologiaKey,
        ideologiaLabel: ideologiaProfile.nome,
        ideologiaCor: ideologiaProfile.cor,
        foto: g.foto || govPreset?.foto || '/photos/governador_generic.jpg',
        dna: g.dna,
        slogan: `Pelo progresso, união e desenvolvimento sustentável de ${g.estado}.`,
        biografia: govPreset?.biografia || `Liderança política eleita para governar o Estado de ${g.estado}. Atua na chefia do Poder Executivo estadual, responsável pela administração da segurança pública, saúde regional, infraestrutura rodoviária e equilíbrio fiscal da fazenda estadual.`,
        traits: g.traits || govPreset?.traits || ['infraestruturista', 'technocrat'],
        aprovacao: g.aprovacaoLocal ?? 60,
        caixaMi: g.caixaEstadualMi ?? 350,
        relacaoFederativa: g.relacaoPresidente ?? 50,
        relacaoFederativaLabel: 'Alinhamento com o Planalto',
        regiaoOuMacro: g.regiao?.toUpperCase() || 'SUDESTE',
        statusPolitico: g.emCrisePolitica ? '🚨 Em Crise Política' : '✅ Mandato Regular e Estável'
      };
    }

    if (isPrefeito && state.jogadorPrefeito) {
      const p = state.jogadorPrefeito;
      const prefPreset = CIDADES_JOGAVEIS_PREFEITO.find(c => c.id === p.id || c.municipioNome === p.municipioNome);
      const ideologiaKey = (p.ideologia || 'centro') as Ideology;
      const ideologiaProfile = IDEOLOGY_PROFILES[ideologiaKey] || IDEOLOGY_PROFILES['centro'];

      const caixaMun = state.caixaMunicipal?.[p.municipioId] ?? 45;

      return {
        tipo: 'PREFEITO' as const,
        characterId: p.characterId || 5001,
        titleId: p.titleId || TITLE_IDS.TITLE_MAYOR,
        nomeCompleto: p.sobrenome ? `${p.nome} ${p.sobrenome}` : p.nome,
        nome: p.nome,
        sobrenome: p.sobrenome,
        cargoLabel: `Prefeito de ${p.municipioNome}`,
        jurisdicao: `${p.municipioNome} - ${p.uf}`,
        uf: p.uf,
        partido: p.partido,
        ideologia: ideologiaKey,
        ideologiaLabel: ideologiaProfile.nome,
        ideologiaCor: ideologiaProfile.cor,
        foto: p.foto,
        dna: p.dna,
        slogan: `${p.municipioNome} em Primeiro Lugar: compromisso com a população e serviços públicos de qualidade.`,
        biografia: `Liderança eleita para a Prefeitura de ${p.municipioNome} (${p.uf}). À frente do Executivo municipal, comanda as políticas de saúde básica nos postos (UBSs), educação infantil e fundamental, pavimentação urbana, transporte coletivo e zeladoria da cidade.`,
        traits: p.traits || ['municipalista', 'gestor', 'articulador'],
        aprovacao: p.aprovacaoLocal ?? 62,
        caixaMi: caixaMun,
        relacaoFederativa: p.reputacaoRegional ?? 65,
        relacaoFederativaLabel: 'Prestígio na Macrorregião',
        regiaoOuMacro: p.macrorregiaoNome || 'Sudeste',
        statusPolitico: '✅ Mandato Municipal Regular'
      };
    }

    return null;
  }, [state, isGovernador, isPrefeito]);

  // Se não for governador nem prefeito, exibe aviso limpo
  if (!entityData) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-slate-400 font-mono">
        <Building2 size={48} className="mx-auto mb-4 text-slate-600" />
        <p className="text-base text-slate-300">Nenhuma autoridade estadual ou municipal selecionada.</p>
        <p className="text-xs text-slate-500 mt-2">Retorne ao menu principal para escolher uma nova carreira política.</p>
      </div>
    );
  }

  // Competências da autoridade
  const skills = useMemo(() => {
    return getPoliticianSkills({
      characterId: entityData.characterId,
      nome: entityData.nomeCompleto,
      partido: entityData.partido,
      traits: entityData.traits
    });
  }, [entityData]);

  // Traços ativos com definições detalhadas
  const activeTraits = useMemo(() => {
    const evaluation = getCharacterActiveTraits(
      entityData.characterId,
      entityData.titleId,
      entityData.traits
    );
    return evaluation.activeTraits;
  }, [entityData]);

  const skillEntries: Array<{ key: string; label: string; val: number; desc: string }> = [
    { key: 'articulation', label: 'Articulação Política', val: skills.articulation, desc: 'Capacidade de diálogo com parlamento e bancadas partidárias' },
    { key: 'management', label: 'Gestão Pública', val: skills.management, desc: 'Eficiência administrativa, execução orçamentária e entregas' },
    { key: 'charisma', label: 'Carisma & Popularidade', val: skills.charisma, desc: 'Conexão com os cidadãos, comunicação de massa e apelo popular' },
    { key: 'integrity', label: 'Integridade & Ética', val: skills.integrity, desc: 'Respeito à legalidade, transparência e combate a desvios' },
    { key: 'strategy', label: 'Visão Estratégica', val: skills.strategy, desc: 'Planejamento de médio e longo prazo para a localidade' },
    { key: 'pragmatism', label: 'Pragmatismo', val: skills.pragmatism, desc: 'Capacidade de tomar decisões difíceis e fechar acordos práticos' }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 pt-2 animate-in fade-in duration-300">
      
      {/* Top Banner Informativo: Tela Limpa Preparatória */}
      <div className="bg-[#0c101d] border border-amber-500/20 p-4 rounded-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 text-[#d4af37] border border-amber-500/30 rounded-sm">
            {entityData.tipo === 'GOVERNADOR' ? <Landmark size={20} /> : <Building2 size={20} />}
          </div>
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#d4af37]">
              {entityData.tipo === 'GOVERNADOR' ? 'Gabinete do Governador do Estado' : 'Gabinete do Prefeito Municipal'}
            </div>
            <div className="text-xs text-slate-300">
              Espaço de governança dedicado. As ferramentas e mecânicas específicas desta esfera serão implementadas progressivamente nesta área.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onNavigateToSecretarias && (
            <button
              onClick={onNavigateToSecretarias}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-xs font-mono font-bold text-[#d4af37] transition cursor-pointer shrink-0"
              title="Acessar composição das secretarias estruturais"
            >
              <Briefcase size={14} />
              <span>Secretarias de Governo</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#060911] border border-slate-800 rounded text-[11px] font-mono text-emerald-400 shrink-0">
            <CheckCircle2 size={14} />
            <span>{entityData.statusPolitico}</span>
          </div>
        </div>
      </div>

      {/* Cartão Principal do Dossiê da Autoridade */}
      <div className="bg-[#0c101d] border border-slate-800 rounded-sm shadow-2xl overflow-hidden">
        
        {/* Faixa decorativa superior */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-600 via-[#d4af37] to-emerald-600" />

        <div className="p-6 md:p-8">
          <div className="flex flex-col lg:flex-row items-start gap-8">
            
            {/* Foto Oficial e Identificação */}
            <div className="flex flex-col items-center shrink-0 w-full lg:w-56 text-center">
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-md overflow-hidden bg-slate-950 border-2 border-[#d4af37]/40 shadow-2xl relative">
                <Avatar
                  src={entityData.foto}
                  name={entityData.nomeCompleto}
                  dna={entityData.dna}
                  partyId={entityData.partido}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-3.5 space-y-1 w-full">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#060911] border border-slate-800 text-xs font-mono font-bold text-slate-200">
                  <span className="text-[#d4af37]">{entityData.partido}</span>
                  <span className="text-slate-600">•</span>
                  <span style={{ color: entityData.ideologiaCor }}>{entityData.ideologiaLabel}</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 block">
                  Jurisdição: <span className="text-slate-200 font-bold">{entityData.jurisdicao}</span>
                </div>
              </div>
            </div>

            {/* Nome, Cargo e Biografia Oficial */}
            <div className="flex-1 space-y-5 min-w-0">
              
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-500/10 text-[#d4af37] border border-amber-500/30">
                    {entityData.tipo === 'GOVERNADOR' ? 'Chefe do Executivo Estadual' : 'Chefe do Executivo Municipal'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 text-slate-400">
                    Macrorregião: {entityData.regiaoOuMacro}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black font-serif text-slate-100 tracking-tight">
                  {entityData.nomeCompleto}
                </h1>
                
                <div className="text-sm font-medium text-amber-400 font-sans mt-0.5">
                  {entityData.cargoLabel}
                </div>

                <p className="text-xs text-slate-400 italic mt-2 border-l-2 border-[#d4af37]/40 pl-3">
                  "{entityData.slogan}"
                </p>
              </div>

              {/* Indicadores Chave de Gestão */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-[#060911] border border-slate-800 p-3.5 rounded">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <TrendingUp size={13} className="text-emerald-400" /> Aprovação Local
                  </div>
                  <div className="text-xl font-black font-mono text-emerald-400 mt-1">
                    {entityData.aprovacao}%
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">Avaliação popular direta</div>
                </div>

                <div className="bg-[#060911] border border-slate-800 p-3.5 rounded">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <DollarSign size={13} className="text-[#d4af37]" /> Caixa Livre Disponível
                  </div>
                  <div className="text-xl font-black font-mono text-[#d4af37] mt-1">
                    R$ {entityData.caixaMi} Mi
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">Tesouro da administração</div>
                </div>

                <div className="bg-[#060911] border border-slate-800 p-3.5 rounded">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <HeartHandshake size={13} className="text-cyan-400" /> {entityData.relacaoFederativaLabel}
                  </div>
                  <div className="text-xl font-black font-mono text-cyan-400 mt-1">
                    {entityData.relacaoFederativa}%
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">Harmonia institucional</div>
                </div>
              </div>

              {/* Biografia Oficial */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <FileText size={14} className="text-[#d4af37]" /> Histórico & Trajetória Política
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#060911]/60 border border-slate-800/80 p-4 rounded text-justify">
                  {entityData.biografia}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Grid: Competências Políticas & Traços de Personalidade */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Painel de Competências Políticas */}
        <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm space-y-4">
          <div className="border-b border-slate-800 pb-2.5 flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Award size={15} className="text-[#d4af37]" /> Competências da Autoridade
            </span>
            <span className="text-[10px] font-mono text-slate-500">Escala de 0 a 20</span>
          </div>

          <div className="space-y-3.5 pt-1">
            {skillEntries.map((skill) => {
              const pct = Math.min(100, Math.round((skill.val / 20) * 100));
              const isHigh = skill.val >= 14;
              const isMedium = skill.val >= 10;

              return (
                <div key={skill.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">{skill.label}</span>
                    <span className={`font-mono font-bold ${
                      isHigh ? 'text-emerald-400' : isMedium ? 'text-amber-300' : 'text-slate-400'
                    }`}>
                      {skill.val}/20
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isHigh ? 'bg-emerald-500' : isMedium ? 'bg-amber-400' : 'bg-slate-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-500">{skill.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Painel de Traços Ativos & Perfil Político */}
        <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-800 pb-2.5 flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Sparkles size={15} className="text-[#d4af37]" /> Traços & Perfil Político
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {activeTraits.length} Traços Ativos
              </span>
            </div>

            <div className="space-y-3">
              {activeTraits.length === 0 ? (
                <div className="p-4 bg-[#060911] border border-slate-800 rounded text-center text-xs text-slate-500">
                  Nenhum traço extraordinário registrado para este perfil.
                </div>
              ) : (
                activeTraits.map((t) => {
                  const def = getTraitDefinition(t.id);
                  const badgeColor = getCategoryBadgeColor(def?.category || 'political');
                  const categoryName = getCategoryLabel(def?.category || 'political');

                  return (
                    <div 
                      key={t.id} 
                      className="p-3 bg-[#060911] border border-slate-800/90 rounded space-y-1 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                          <span className="text-base">{def?.icon || '⭐'}</span>
                          {def?.name || t.id}
                        </span>
                        <span className={`text-[9px] font-mono uppercase font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                          {categoryName}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed pl-6">
                        {def?.description || 'Perfil político que orienta a governança e o posicionamento da autoridade.'}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500 flex items-center justify-between">
            <span>Mandato: 2026 - 2030</span>
            <span className="text-amber-400/80">Poder Executivo</span>
          </div>
        </div>

      </div>

    </div>
  );
};
