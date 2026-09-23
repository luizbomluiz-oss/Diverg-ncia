import React, { useState, useRef, useMemo } from 'react';
import { PRESET_SCENARIOS } from '../data/scenarios';
import { Ideology, PlayerCargo, PoliticianDNA } from '../types';
import { TITLE_IDS } from '../types/office';
import { 
  IDEOLOGY_PROFILES, 
  getPartidosDisponiveisParaIdeologia 
} from '../data/politicalProfiles';
import { getDeterministicDNA, getMayorCanonicalId, getMayorStaticDna } from '../utils/portraitGenerator';
import { sound } from '../utils/audio';
import { 
  Play, 
  User, 
  Flag, 
  Compass, 
  Sparkles, 
  Shield, 
  Upload, 
  Camera, 
  CheckCircle2, 
  ChevronRight, 
  Building2, 
  Landmark, 
  MapPin, 
  Search, 
  X, 
  UserPlus, 
  ArrowLeft, 
  Layers, 
  Trophy, 
  FileText, 
  Check,
  Building,
  RotateCcw
} from 'lucide-react';
import { 
  BRAZIL_STATES_LOCATIONS, 
  BRAZIL_MICROREGIONS_BY_UF, 
  BrazilStateInfo, 
  BrazilMicroregionInfo, 
  BrazilMuniInfo 
} from '../data/brazilLocationsData';
import { BRAZIL_GOVERNORS } from '../data/governors';
import { GOVERNOR_PORTRAITS } from '../data/governorPortraits';
import { resolveEntityForOffice } from '../utils/entityResolver';
import { buscarOuGerarCidadeJogavel, gerarCidadeJogavelDeMunicipio, CidadeJogavelInfo } from '../data/prefeitosData';
import { PoliticianPortrait } from './PoliticianPortrait';
import { MapaBrasilInterativo } from './MapaBrasilInterativo';

interface NewGameModalProps {
  initialCargo?: PlayerCargo;
  onStartGame: (scenarioId: string, customData?: {
    cargoJogavel?: PlayerCargo;
    localidadeId?: string;
    prefeitoId?: string;
    municipioId?: string;
    municipioNome?: string;
    uf?: string;
    estado?: string;
    regiao?: string;
    macrorregiaoId?: string;
    macrorregiaoNome?: string;
    pontosPoder?: number;
    id?: string;
    characterId?: number;
    titleId?: number;
    cargo?: string;
    traits?: string[];
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: Ideology;
    slogan: string;
    foto?: string;
    dna?: PoliticianDNA;
    idade?: number;
    profissao?: string;
    genero?: 'masculino' | 'feminino';
    promessas?: string[];
  }) => void;
  onClose?: () => void;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({
  initialCargo = 'PRESIDENTE',
  onStartGame,
  onClose
}) => {
  // 1. Cargo / Esfera de Poder (Barra dividida em 3 no topo dos cards: PRESIDENTE, GOVERNADOR, PREFEITO)
  const [cargoAtivo, setCargoAtivo] = useState<PlayerCargo>(initialCargo);

  // 2. Estado selecionado no mapa ou na navegação
  const [selectedUf, setSelectedUf] = useState<string>('SP');
  const [hoveredUf, setHoveredUf] = useState<string | null>(null);

  // 3. Seleção de Presidente
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('lula_2026');
  const [isCustomPresident, setIsCustomPresident] = useState<boolean>(false);

  // 4. Seleção de Governador
  const [selectedGovUf, setSelectedGovUf] = useState<string>('SP');
  const [buscaGov, setBuscaGov] = useState<string>('');

  // 5. Mecânica de Prefeito (3 Níveis de Drilldown):
  // Nível 1: Estados (Cards dos 27 estados)
  // Nível 2: Macrorregiões / Microrregiões do Estado selecionado
  // Nível 3: Prefeitos da Macrorregião selecionada
  const [prefeitoDrillLevel, setPrefeitoDrillLevel] = useState<'estados' | 'macrorregioes' | 'prefeitos'>('estados');
  const [prefeitoSelectedUf, setPrefeitoSelectedUf] = useState<string>('SP');
  const [prefeitoSelectedMacro, setPrefeitoSelectedMacro] = useState<BrazilMicroregionInfo | null>(null);
  const [selectedMayorMuni, setSelectedMayorMuni] = useState<BrazilMuniInfo | null>(() => {
    const spMacros = BRAZIL_MICROREGIONS_BY_UF['SP'];
    return spMacros?.[0]?.municipios?.[0] || null;
  });
  const [buscaPrefeito, setBuscaPrefeito] = useState<string>('');

  // 6. Formulário de Candidato Personalizado (no Presidente)
  const [customNome, setCustomNome] = useState('Luís Inácio');
  const [customSobrenome, setCustomSobrenome] = useState('da Silva Souza');
  const [customPartido, setCustomPartido] = useState('PT');
  const [customIdeologia, setCustomIdeologia] = useState<Ideology>('social_democrata');
  const [customSlogan, setCustomSlogan] = useState('O Brasil Feliz de Novo');
  const [customFoto, setCustomFoto] = useState<string>('');
  const [customIdade, setCustomIdade] = useState<number>(55);
  const [customProfissao, setCustomProfissao] = useState<string>('político');
  const [customGenero, setCustomGenero] = useState<'masculino' | 'feminino'>('masculino');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mapeamento rápido de Governadores
  const listaGovernadores = useMemo(() => {
    return BRAZIL_STATES_LOCATIONS.map(st => {
      const canonical = BRAZIL_GOVERNORS.find(g => g.uf === st.uf);
      const portrait = GOVERNOR_PORTRAITS[st.uf] || canonical?.foto || '/photos/governador_generic.jpg';
      return {
        ...st,
        aprovacaoLocal: canonical?.aprovacaoLocal || 65,
        portrait,
        traits: canonical?.traits || ['articulador', 'desenvolvimentista']
      };
    });
  }, []);

  const governadoresFiltrados = useMemo(() => {
    if (!buscaGov.trim()) return listaGovernadores;
    const q = buscaGov.toLowerCase().trim();
    return listaGovernadores.filter(g => 
      g.governadorNome.toLowerCase().includes(q) ||
      g.nome.toLowerCase().includes(q) ||
      g.uf.toLowerCase().includes(q) ||
      g.governadorPartido.toLowerCase().includes(q)
    );
  }, [listaGovernadores, buscaGov]);

  // Lista de Estados para Nível 1 de Prefeito
  const estadosFiltradosPrefeito = useMemo(() => {
    if (!buscaPrefeito.trim()) return BRAZIL_STATES_LOCATIONS;
    const q = buscaPrefeito.toLowerCase().trim();
    return BRAZIL_STATES_LOCATIONS.filter(e => 
      e.nome.toLowerCase().includes(q) || 
      e.uf.toLowerCase().includes(q) ||
      e.capital.toLowerCase().includes(q)
    );
  }, [buscaPrefeito]);

  // Macrorregiões do Estado selecionado em Prefeito
  const macrorregioesDoEstado = useMemo(() => {
    return BRAZIL_MICROREGIONS_BY_UF[prefeitoSelectedUf] || [];
  }, [prefeitoSelectedUf]);

  // Prefeitos da Macrorregião selecionada em Prefeito
  const prefeitosDaMacrorregiao = useMemo(() => {
    if (!prefeitoSelectedMacro) return [];
    return prefeitoSelectedMacro.municipios;
  }, [prefeitoSelectedMacro]);

  // Tratador de clique no mapa
  const handleMapStateClick = (uf: string) => {
    sound.playClick();
    setSelectedUf(uf);

    if (cargoAtivo === 'GOVERNADOR') {
      setSelectedGovUf(uf);
    } else if (cargoAtivo === 'PREFEITO') {
      setPrefeitoSelectedUf(uf);
      setPrefeitoDrillLevel('macrorregioes');
      const macros = BRAZIL_MICROREGIONS_BY_UF[uf];
      if (macros && macros.length > 0) {
        setPrefeitoSelectedMacro(macros[0]);
        if (macros[0].municipios && macros[0].municipios.length > 0) {
          setSelectedMayorMuni(macros[0].municipios[0]);
        }
      }
    }
  };

  // Upload de foto personalizada
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('A foto deve ter no máximo 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomFoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Executar início de jogo conforme a esfera
  const handleStartCurrentMandate = () => {
    sound.playClick();

    if (cargoAtivo === 'PRESIDENTE') {
      if (isCustomPresident) {
        const customData = {
          cargoJogavel: 'PRESIDENTE' as PlayerCargo,
          nome: customNome,
          sobrenome: customSobrenome,
          partido: customPartido,
          ideologia: customIdeologia,
          slogan: customSlogan,
          idade: customIdade,
          foto: customFoto || undefined,
          profissao: customProfissao,
          genero: customGenero,
          promessas: ['Crescimento Econômico Sustentável', 'Segurança Jurídica & Social', 'Harmonia Federativa']
        };
        onStartGame('frente_ampla_equilibrio', customData);
      } else {
        const scen = PRESET_SCENARIOS.find(s => s.id === selectedScenarioId) || PRESET_SCENARIOS[0];
        const customData = {
          cargoJogavel: 'PRESIDENTE' as PlayerCargo,
          nome: scen.presidenteDefault.nome,
          sobrenome: scen.presidenteDefault.sobrenome,
          partido: scen.presidenteDefault.partido,
          ideologia: scen.presidenteDefault.ideologia,
          slogan: scen.presidenteDefault.slogan,
          foto: scen.presidenteDefault.foto,
          profissao: 'político',
          promessas: ['Crescimento Econômico', 'Estabilidade Institucional', 'Responsabilidade Fiscal']
        };
        onStartGame(selectedScenarioId, customData);
      }
      return;
    }

    if (cargoAtivo === 'GOVERNADOR') {
      const gov = resolveEntityForOffice({ cargo: 'GOVERNADOR', uf: selectedGovUf });
      const customData = {
        cargoJogavel: 'GOVERNADOR' as PlayerCargo,
        id: gov.id,
        characterId: gov.characterId,
        titleId: gov.titleId || TITLE_IDS.TITLE_GOVERNOR,
        cargo: gov.cargo,
        localidadeId: gov.uf,
        uf: gov.uf,
        estado: gov.estado,
        regiao: gov.regiao,
        pontosPoder: 80,
        nome: gov.nome,
        sobrenome: '',
        partido: gov.partido,
        ideologia: 'centro' as Ideology,
        slogan: `Pelo desenvolvimento, segurança e união de ${gov.estado}`,
        foto: gov.foto,
        traits: gov.traits || ['articulador', 'desenvolvimentista'],
        promessas: ['Equilíbrio Fiscal do Estado', 'Segurança Pública & Infraestrutura', 'Articulação com o Planalto']
      };
      onStartGame('frente_ampla_equilibrio', customData);
      return;
    }

    if (cargoAtivo === 'PREFEITO') {
      if (!selectedMayorMuni) return;

      const muniPrefId = getMayorCanonicalId(selectedMayorMuni.uf, selectedMayorMuni.nome, selectedMayorMuni.id);
      const staticMayorDna = getMayorStaticDna({
        id: muniPrefId,
        municipioId: selectedMayorMuni.id,
        municipioNome: selectedMayorMuni.nome,
        uf: selectedMayorMuni.uf,
        prefeitoNome: selectedMayorMuni.prefeitoNome,
        prefeitoPartido: selectedMayorMuni.prefeitoPartido,
        dna: (selectedMayorMuni as any).dna
      });

      // Resolve ou gera a entidade de prefeito oficial
      const canonicalMayor = resolveEntityForOffice({
        cargo: 'PREFEITO',
        id: muniPrefId,
        municipioId: selectedMayorMuni.id,
        municipioNome: selectedMayorMuni.nome,
        uf: selectedMayorMuni.uf,
        nome: selectedMayorMuni.prefeitoNome,
        partido: selectedMayorMuni.prefeitoPartido,
        dna: staticMayorDna
      });

      const macroInfo = prefeitoSelectedMacro || macrorregioesDoEstado[0];

      const customData = {
        cargoJogavel: 'PREFEITO' as PlayerCargo,
        id: canonicalMayor?.id || muniPrefId,
        characterId: canonicalMayor?.characterId || 7001,
        titleId: TITLE_IDS.TITLE_MAYOR,
        cargo: `Prefeito de ${selectedMayorMuni.nome}`,
        localidadeId: selectedMayorMuni.id,
        municipioId: selectedMayorMuni.id,
        municipioNome: selectedMayorMuni.nome,
        uf: selectedMayorMuni.uf,
        macrorregiaoId: macroInfo?.id || 'sudeste',
        macrorregiaoNome: macroInfo?.nome || 'Macrorregião Regional',
        prefeitoId: canonicalMayor?.id || muniPrefId,
        pontosPoder: 75,
        nome: selectedMayorMuni.prefeitoNome.split(' ')[0] || 'Prefeito',
        sobrenome: selectedMayorMuni.prefeitoNome.split(' ').slice(1).join(' ') || '',
        partido: selectedMayorMuni.prefeitoPartido || 'MDB',
        ideologia: 'centro' as Ideology,
        slogan: `${selectedMayorMuni.nome} em Primeiro Lugar`,
        foto: canonicalMayor?.foto || '/photos/prefeito_generic.jpg',
        dna: canonicalMayor?.dna || staticMayorDna,
        promessas: ['Modernização dos Serviços Municipais', 'Eficiência Fiscal e Obras', 'Liderança na Macrorregião']
      };
      onStartGame('frente_ampla_equilibrio', customData);
    }
  };

  // Dados do cenário ativo no preview
  const currentPresidentScenario = PRESET_SCENARIOS.find(s => s.id === selectedScenarioId) || PRESET_SCENARIOS[0];
  const currentGovernor = listaGovernadores.find(g => g.uf === selectedGovUf) || listaGovernadores[0];
  const currentPrefeitoState = BRAZIL_STATES_LOCATIONS.find(s => s.uf === prefeitoSelectedUf) || BRAZIL_STATES_LOCATIONS[0];

  return (
    <div 
      id="novo-jogo-modal"
      className="fixed inset-0 z-50 bg-[#06080e]/95 backdrop-blur-xl flex flex-col text-slate-100 overflow-hidden select-none animate-in fade-in duration-300"
    >
      {/* Top Cockpit Header */}
      <header className="h-14 shrink-0 px-5 bg-gradient-to-r from-[#0d121f] via-[#141b2d] to-[#0d121f] border-b border-amber-500/20 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white font-bold text-base shadow-md border border-amber-300/40">
            🇧🇷
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-100 uppercase tracking-widest font-sans flex items-center gap-2">
              <span>Eleições & Mandatos • 2026</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono font-medium">
                SISTEMA FEDERATIVO
              </span>
            </h1>
            <p className="text-[10px] text-slate-400">
              Selecione o cargo e a liderança política para assumir o mandato executivo
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-red-950/40 text-slate-400 hover:text-red-300 border border-slate-700 hover:border-red-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <X size={14} />
            <span>Voltar ao Menu</span>
          </button>
        )}
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Segmented 3-part Bar & Candidate / Entity Cards              */}
        {/* ========================================================================= */}
        <div className="w-full lg:w-[460px] xl:w-[480px] shrink-0 bg-[#0a0e19] border-r border-slate-800/80 flex flex-col h-full overflow-hidden">
          
          {/* BARRA DIVIDIDA EM 3 NO TOPO DOS CARDS: PRESIDENTE | GOVERNADOR | PREFEITO */}
          <div className="p-3 bg-[#0e1322] border-b border-slate-800 shrink-0">
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#060911] rounded-xl border border-slate-700/80 shadow-inner">
              
              {/* 1. PRESIDENTE */}
              <button
                id="tab-cargo-presidente"
                onClick={() => {
                  sound.playClick();
                  setCargoAtivo('PRESIDENTE');
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold font-sans uppercase tracking-wider transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                  cargoAtivo === 'PRESIDENTE'
                    ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-black shadow-md shadow-amber-950/40 border border-amber-300'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Landmark size={14} className={cargoAtivo === 'PRESIDENTE' ? 'text-slate-950' : 'text-amber-400'} />
                <span>Presidente</span>
              </button>

              {/* 2. GOVERNADOR */}
              <button
                id="tab-cargo-governador"
                onClick={() => {
                  sound.playClick();
                  setCargoAtivo('GOVERNADOR');
                  setSelectedUf(selectedGovUf);
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold font-sans uppercase tracking-wider transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                  cargoAtivo === 'GOVERNADOR'
                    ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-black shadow-md shadow-amber-950/40 border border-amber-300'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Building size={14} className={cargoAtivo === 'GOVERNADOR' ? 'text-slate-950' : 'text-amber-400'} />
                <span>Governador</span>
              </button>

              {/* 3. PREFEITO */}
              <button
                id="tab-cargo-prefeito"
                onClick={() => {
                  sound.playClick();
                  setCargoAtivo('PREFEITO');
                  setSelectedUf(prefeitoSelectedUf);
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold font-sans uppercase tracking-wider transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                  cargoAtivo === 'PREFEITO'
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-black shadow-md shadow-emerald-950/40 border border-emerald-300'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Building2 size={14} className={cargoAtivo === 'PREFEITO' ? 'text-white' : 'text-emerald-400'} />
                <span>Prefeito</span>
              </button>

            </div>
          </div>

          {/* LISTA DINÂMICA DE CARDS CONFORME A ESFERA */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">

            {/* ========================================================= */}
            {/* CARDS DE PRESIDENTE: CANDIDATOS + CARD DE PERSONALIZADO   */}
            {/* ========================================================= */}
            {cargoAtivo === 'PRESIDENTE' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1 text-[11px] font-mono text-amber-400/80 uppercase font-semibold">
                  <span>Candidatos Presidenciais Cadastrados</span>
                  <span>{PRESET_SCENARIOS.length} Chapas</span>
                </div>

                {/* Cards dos Candidatos Predefinidos */}
                {PRESET_SCENARIOS.map((scen) => {
                  const isSelected = !isCustomPresident && selectedScenarioId === scen.id;
                  return (
                    <div
                      key={scen.id}
                      id={`card-pres-${scen.id}`}
                      onClick={() => {
                        sound.playClick();
                        setIsCustomPresident(false);
                        setSelectedScenarioId(scen.id);
                      }}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 relative overflow-hidden group ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#192238] to-[#121929] border-amber-400/90 shadow-lg shadow-amber-950/30 ring-1 ring-amber-400/40'
                          : 'bg-[#0f1422] hover:bg-[#141b2d] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400 shadow-sm shadow-amber-400"></div>
                      )}

                      {/* Foto do Candidato */}
                      <div className="relative shrink-0">
                        {scen.presidenteDefault.foto ? (
                          <img
                            src={scen.presidenteDefault.foto}
                            alt={scen.nome}
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 rounded-xl object-cover border border-amber-500/40 shadow-md bg-slate-900"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
                            <User size={22} />
                          </div>
                        )}
                        <span className="absolute -bottom-1.5 -right-1 bg-amber-500 text-slate-950 font-black text-[9px] px-1.5 py-0.2 rounded-md shadow font-mono">
                          {scen.presidenteDefault.partido}
                        </span>
                      </div>

                      {/* Informações da Chapa */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h3 className="text-xs font-bold text-slate-100 truncate font-sans">
                            {scen.nome}
                          </h3>
                          <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                            scen.dificuldade === 'facil' 
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                              : scen.dificuldade === 'hardcore'
                                ? 'bg-red-950 text-red-300 border border-red-800/60'
                                : 'bg-blue-950 text-blue-300 border border-blue-800/60'
                          }`}>
                            {scen.dificuldade}
                          </span>
                        </div>

                        <p className="text-[11px] text-amber-300/90 font-medium truncate italic">
                          "{scen.presidenteDefault.slogan}"
                        </p>

                        <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                          {scen.subtitulo} • {IDEOLOGY_PROFILES[scen.presidenteDefault.ideologia]?.rotuloCurto || scen.presidenteDefault.ideologia}
                        </p>
                      </div>

                      <ChevronRight size={16} className={`shrink-0 transition-transform ${isSelected ? 'text-amber-400 translate-x-0.5' : 'text-slate-600 group-hover:text-slate-400'}`} />
                    </div>
                  );
                })}

                {/* ÚLTIMO CARD: CRIAR CANDIDATO PERSONALIZADO */}
                <div
                  id="card-pres-customizado"
                  onClick={() => {
                    sound.playClick();
                    setIsCustomPresident(true);
                  }}
                  className={`p-3.5 rounded-xl border-2 border-dashed transition-all cursor-pointer flex items-center gap-3 relative overflow-hidden group ${
                    isCustomPresident
                      ? 'bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-[#121929] border-amber-400 shadow-xl shadow-amber-950/40 ring-1 ring-amber-400'
                      : 'bg-amber-950/10 hover:bg-amber-950/20 border-amber-500/40 hover:border-amber-400/80 text-amber-200'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-xl border flex items-center justify-center shrink-0 transition-all ${
                    isCustomPresident
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/40'
                      : 'bg-amber-500/20 border-amber-500/40 text-amber-300 group-hover:scale-105'
                  }`}>
                    <UserPlus size={24} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider font-sans">
                        Criar Candidato Personalizado
                      </h3>
                      <Sparkles size={13} className="text-amber-400 animate-pulse" />
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                      Monte sua própria chapa com partido, foto, ideologia e metas sob medida.
                    </p>
                  </div>

                  <ChevronRight size={16} className={`shrink-0 ${isCustomPresident ? 'text-amber-400' : 'text-amber-500/60'}`} />
                </div>

              </div>
            )}

            {/* ========================================================= */}
            {/* CARDS DE GOVERNADOR: OS 27 GOVERNADORES DA FEDERAÇÃO      */}
            {/* ========================================================= */}
            {cargoAtivo === 'GOVERNADOR' && (
              <div className="space-y-2.5">
                {/* Search Bar de Governador */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    value={buscaGov}
                    onChange={(e) => setBuscaGov(e.target.value)}
                    placeholder="Filtrar por nome, Estado ou Partido..."
                    className="w-full pl-9 pr-3 py-2 bg-[#060911] border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="flex items-center justify-between px-1 text-[11px] font-mono text-amber-400/80 uppercase font-semibold">
                  <span>Palácios dos Governos Estaduais</span>
                  <span>{governadoresFiltrados.length} Governadores</span>
                </div>

                {governadoresFiltrados.map((gov) => {
                  const isSelected = selectedGovUf === gov.uf;
                  return (
                    <div
                      key={gov.uf}
                      id={`card-gov-${gov.uf}`}
                      onClick={() => {
                        sound.playClick();
                        setSelectedGovUf(gov.uf);
                        setSelectedUf(gov.uf);
                      }}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 relative overflow-hidden group ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#192238] to-[#121929] border-amber-400 shadow-lg shadow-amber-950/30 ring-1 ring-amber-400/40'
                          : 'bg-[#0f1422] hover:bg-[#141b2d] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400 shadow-sm shadow-amber-400"></div>
                      )}

                      {/* Retrato do Governador */}
                      <div className="relative shrink-0">
                        <img
                          src={gov.portrait}
                          alt={gov.governadorNome}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/photos/governador_generic.jpg';
                          }}
                          className="w-14 h-14 rounded-xl object-cover border border-amber-500/40 shadow-md bg-slate-900"
                        />
                        <span className="absolute -bottom-1 -left-1 bg-slate-900 text-amber-400 border border-amber-500/50 font-black text-[9px] px-1 py-0.2 rounded font-mono">
                          {gov.uf}
                        </span>
                        <span className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 font-black text-[9px] px-1.5 py-0.2 rounded-md shadow font-mono">
                          {gov.governadorPartido}
                        </span>
                      </div>

                      {/* Info do Governador */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h3 className="text-xs font-bold text-slate-100 truncate font-sans">
                            {gov.governadorNome}
                          </h3>
                          <span className="text-[10px] text-emerald-400 font-mono font-bold">
                            {gov.aprovacaoLocal}% aprov.
                          </span>
                        </div>

                        <p className="text-[11px] text-amber-300/90 font-medium truncate">
                          Governo de {gov.nome}
                        </p>

                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          PIB R$ {gov.pibBi} Bi • {gov.populacao} hab. • Cap. {gov.capital}
                        </p>
                      </div>

                      <ChevronRight size={16} className={`shrink-0 transition-transform ${isSelected ? 'text-amber-400 translate-x-0.5' : 'text-slate-600 group-hover:text-slate-400'}`} />
                    </div>
                  );
                })}
              </div>
            )}

            {/* ========================================================= */}
            {/* CARDS DE PREFEITO: 3 NÍVEIS DE DRILL-DOWN                 */}
            {/* 1) ESTADOS -> 2) MACRORREGIÕES -> 3) PREFEITOS           */}
            {/* ========================================================= */}
            {cargoAtivo === 'PREFEITO' && (
              <div className="space-y-2.5">
                
                {/* ------------------------------------------------------------- */}
                {/* NÍVEL 1: SELEÇÃO DE ESTADO (Cards de cada um dos 27 Estados)   */}
                {/* ------------------------------------------------------------- */}
                {prefeitoDrillLevel === 'estados' && (
                  <div className="space-y-2.5">
                    {/* Search Bar de Estados */}
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
                      <input
                        type="text"
                        value={buscaPrefeito}
                        onChange={(e) => setBuscaPrefeito(e.target.value)}
                        placeholder="Buscar Estado ou Capital..."
                        className="w-full pl-9 pr-3 py-2 bg-[#060911] border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>

                    <div className="flex items-center justify-between px-1 text-[11px] font-mono text-emerald-400/80 uppercase font-semibold">
                      <span>1º Passo: Escolha o Estado</span>
                      <span>{estadosFiltradosPrefeito.length} Estados</span>
                    </div>

                    {estadosFiltradosPrefeito.map((est) => {
                      const macros = BRAZIL_MICROREGIONS_BY_UF[est.uf] || [];
                      const totalCidades = macros.reduce((acc, m) => acc + m.municipios.length, 0);

                      return (
                        <div
                          key={est.uf}
                          id={`card-pref-estado-${est.uf}`}
                          onClick={() => {
                            sound.playClick();
                            setPrefeitoSelectedUf(est.uf);
                            setSelectedUf(est.uf);
                            setPrefeitoDrillLevel('macrorregioes');
                            if (macros.length > 0) {
                              setPrefeitoSelectedMacro(macros[0]);
                              if (macros[0].municipios && macros[0].municipios.length > 0) {
                                setSelectedMayorMuni(macros[0].municipios[0]);
                              }
                            }
                          }}
                          className="p-3 rounded-xl border border-slate-800 bg-[#0f1422] hover:bg-[#131d2e] hover:border-emerald-500/50 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center font-mono font-black text-emerald-300 text-sm shadow-inner group-hover:scale-105 transition-transform">
                              {est.uf}
                            </div>

                            <div>
                              <h3 className="text-xs font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
                                {est.nome}
                              </h3>
                              <p className="text-[10px] text-slate-400">
                                Capital: {est.capital} • {est.populacao} hab.
                              </p>
                            </div>
                          </div>

                          <div className="text-right flex items-center gap-2">
                            <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded-full">
                              {macros.length} Regiões ({totalCidades} Prefeitos)
                            </span>
                            <ChevronRight size={16} className="text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* NÍVEL 2: MACRORREGIÕES DO ESTADO SELECIONADO                   */}
                {/* ------------------------------------------------------------- */}
                {prefeitoDrillLevel === 'macrorregioes' && (
                  <div className="space-y-2.5">
                    {/* Botão de Retorno */}
                    <button
                      onClick={() => {
                        sound.playClick();
                        setPrefeitoDrillLevel('estados');
                      }}
                      className="w-full p-2 rounded-xl bg-[#060911] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-400 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <ArrowLeft size={14} />
                      <span>Voltar aos Estados ({currentPrefeitoState.nome} - {prefeitoSelectedUf})</span>
                    </button>

                    <div className="flex items-center justify-between px-1 text-[11px] font-mono text-emerald-400/80 uppercase font-semibold">
                      <span>2º Passo: Macrorregiões de {currentPrefeitoState.nome}</span>
                      <span>{macrorregioesDoEstado.length} Regiões</span>
                    </div>

                    {macrorregioesDoEstado.map((macro) => {
                      const isSelected = prefeitoSelectedMacro?.id === macro.id;
                      return (
                        <div
                          key={macro.id}
                          id={`card-pref-macro-${macro.id}`}
                          onClick={() => {
                            sound.playClick();
                            setPrefeitoSelectedMacro(macro);
                            setPrefeitoDrillLevel('prefeitos');
                            if (macro.municipios && macro.municipios.length > 0) {
                              setSelectedMayorMuni(macro.municipios[0]);
                            }
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 group ${
                            isSelected
                              ? 'bg-gradient-to-r from-emerald-950/40 to-[#121929] border-emerald-400 shadow-lg shadow-emerald-950/30'
                              : 'bg-[#0f1422] hover:bg-[#141d2e] border-slate-800 hover:border-emerald-500/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Layers size={15} className="text-emerald-400 shrink-0" />
                              <h3 className="text-xs font-bold text-slate-100 group-hover:text-emerald-300">
                                {macro.nome}
                              </h3>
                            </div>
                            <span className="text-[10px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded-full">
                              {macro.municipios.length} Prefeitos
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-400 line-clamp-1">
                            {macro.perfilEconomico}
                          </p>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[9px] text-slate-500">
                            <span>Logística: {macro.qualidadeLogistica}</span>
                            <span className="text-emerald-400 font-semibold flex items-center gap-1">
                              Ver Prefeitos <ChevronRight size={12} />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* NÍVEL 3: PREFEITOS DA MACRORREGIÃO (Todos jogáveis!)          */}
                {/* ------------------------------------------------------------- */}
                {prefeitoDrillLevel === 'prefeitos' && (
                  <div className="space-y-2.5">
                    {/* Botão de Retorno para Macrorregiões */}
                    <button
                      onClick={() => {
                        sound.playClick();
                        setPrefeitoDrillLevel('macrorregioes');
                      }}
                      className="w-full p-2 rounded-xl bg-[#060911] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-400 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <ArrowLeft size={14} />
                      <span>Voltar às Regiões ({prefeitoSelectedMacro?.nome || 'Região'})</span>
                    </button>

                    <div className="flex items-center justify-between px-1 text-[11px] font-mono text-emerald-400/80 uppercase font-semibold">
                      <span>3º Passo: Prefeitos da Região (Todos Jogáveis)</span>
                      <span>{prefeitosDaMacrorregiao.length} Prefeituras</span>
                    </div>

                    {prefeitosDaMacrorregiao.map((muni) => {
                      const isSelected = selectedMayorMuni?.id === muni.id;
                      const mayorCanonicalId = getMayorCanonicalId(muni.uf, muni.nome, muni.id);
                      const mayorStaticDna = getMayorStaticDna({
                        id: mayorCanonicalId,
                        municipioId: muni.id,
                        municipioNome: muni.nome,
                        uf: muni.uf,
                        prefeitoNome: muni.prefeitoNome,
                        prefeitoPartido: muni.prefeitoPartido,
                        dna: (muni as any).dna
                      });

                      return (
                        <div
                          key={muni.id}
                          id={`card-pref-muni-${muni.id}`}
                          onClick={() => {
                            sound.playClick();
                            setSelectedMayorMuni(muni);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 relative overflow-hidden group ${
                            isSelected
                              ? 'bg-gradient-to-r from-emerald-950/50 to-[#121929] border-emerald-400 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-400/40'
                              : 'bg-[#0f1422] hover:bg-[#141d2e] border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400 shadow-sm shadow-emerald-400"></div>
                          )}

                          <div className="w-12 h-12 rounded-xl bg-slate-950 border border-emerald-500/40 overflow-hidden shrink-0 shadow-inner">
                            <PoliticianPortrait
                              identifier={mayorCanonicalId}
                              name={muni.prefeitoNome}
                              partyId={muni.prefeitoPartido}
                              photoUrl={muni.foto}
                              dna={mayorStaticDna}
                              size="sm"
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1 mb-0.5">
                              <h3 className="text-xs font-bold text-slate-100 truncate font-sans">
                                {muni.nome}
                              </h3>
                              <span className="text-[9px] font-mono bg-emerald-500 text-slate-950 font-black px-1.5 py-0.2 rounded shadow">
                                {muni.prefeitoPartido}
                              </span>
                            </div>

                            <p className="text-[11px] text-emerald-300 font-semibold truncate">
                              Prefeito(a) {muni.prefeitoNome}
                            </p>

                            <p className="text-[10px] text-slate-400 truncate mt-0.5">
                              Pop: {muni.populacao} • PIB: R$ {muni.pibBi} Bi • {muni.uf}
                            </p>
                          </div>

                          <ChevronRight size={16} className={`shrink-0 transition-transform ${isSelected ? 'text-emerald-400 translate-x-0.5' : 'text-slate-600 group-hover:text-slate-400'}`} />
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            )}

          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT / MAIN WORKSPACE: Interactive Brazil Map & Detailed Launch Dossier */}
        {/* ========================================================================= */}
        <div className="flex-1 bg-[#070b14] flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          
          {/* MAPA DO BRASIL INTERATIVO */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 border-b lg:border-b-0 lg:border-r border-slate-800/80 relative min-h-[380px]">
            <MapaBrasilInterativo
              selectedUf={cargoAtivo === 'PREFEITO' ? prefeitoSelectedUf : selectedUf}
              onSelectUf={handleMapStateClick}
              mode={cargoAtivo}
              hoveredUf={hoveredUf}
              onHoverUf={setHoveredUf}
            />
          </div>

          {/* PAINEL DE DOSSIÊ DA LIDERANÇA SELECIONADA & BOTÃO DE INÍCIO */}
          <div className="w-full lg:w-[400px] xl:w-[440px] shrink-0 p-5 bg-[#0b0f1d] flex flex-col justify-between overflow-y-auto space-y-4">
            
            {/* 1. SELEÇÃO DE PRESIDENTE */}
            {cargoAtivo === 'PRESIDENTE' && (
              <div className="space-y-4">
                {isCustomPresident ? (
                  /* Formulário de Candidato Personalizado */
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-amber-500/30">
                      <UserPlus size={18} className="text-amber-400" />
                      <h2 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-sans">
                        Ficha do Candidato Presidencial
                      </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Nome</label>
                        <input
                          type="text"
                          value={customNome}
                          onChange={(e) => setCustomNome(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#060911] border border-slate-700 rounded-lg text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Sobrenome</label>
                        <input
                          type="text"
                          value={customSobrenome}
                          onChange={(e) => setCustomSobrenome(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#060911] border border-slate-700 rounded-lg text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Partido</label>
                        <input
                          type="text"
                          value={customPartido}
                          onChange={(e) => setCustomPartido(e.target.value.toUpperCase())}
                          className="w-full px-2.5 py-1.5 bg-[#060911] border border-slate-700 rounded-lg text-xs text-amber-400 font-bold uppercase focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 block mb-1">Ideologia</label>
                        <select
                          value={customIdeologia}
                          onChange={(e) => setCustomIdeologia(e.target.value as Ideology)}
                          className="w-full px-2 py-1.5 bg-[#060911] border border-slate-700 rounded-lg text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
                        >
                          {Object.entries(IDEOLOGY_PROFILES).map(([key, prof]) => (
                            <option key={key} value={key}>{prof.rotuloCurto}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 block mb-1">Slogan de Campanha</label>
                      <input
                        type="text"
                        value={customSlogan}
                        onChange={(e) => setCustomSlogan(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-[#060911] border border-slate-700 rounded-lg text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    {/* Foto Upload ou URL */}
                    <div>
                      <label className="text-[10px] font-mono text-slate-400 block mb-1">Foto Oficial</label>
                      <div className="flex items-center gap-2">
                        {customFoto ? (
                          <img src={customFoto} alt="Custom" className="w-12 h-12 rounded-lg object-cover border border-amber-400 shadow" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-500">
                            <Camera size={18} />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Upload size={13} />
                          <span>Carregar Foto</span>
                        </button>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Dossiê do Presidente Selecionado */
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#060911] border border-slate-800">
                      {currentPresidentScenario.presidenteDefault.foto ? (
                        <img
                          src={currentPresidentScenario.presidenteDefault.foto}
                          alt={currentPresidentScenario.nome}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover border-2 border-amber-400 shadow-lg shrink-0 bg-slate-900"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 shrink-0">
                          <User size={24} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] font-mono">
                            {currentPresidentScenario.presidenteDefault.partido}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {IDEOLOGY_PROFILES[currentPresidentScenario.presidenteDefault.ideologia]?.rotuloCurto}
                          </span>
                        </div>
                        <h2 className="text-sm font-bold text-slate-100 truncate font-sans mt-0.5">
                          {currentPresidentScenario.nome}
                        </h2>
                        <p className="text-[11px] text-amber-300 italic truncate">
                          "{currentPresidentScenario.presidenteDefault.slogan}"
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#060911] border border-slate-800 space-y-2">
                      <h4 className="text-[10px] font-mono text-amber-400/90 uppercase font-bold tracking-wider">
                        Panorama Político & Desafios 2026
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {currentPresidentScenario.descricao}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center font-mono">
                      <div className="p-2 rounded-lg bg-[#060911] border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase block">Base no Congresso</span>
                        <span className="text-xs font-bold text-emerald-400">
                          {currentPresidentScenario.modificadores.baseCongresso} Deputados
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-[#060911] border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase block">Popularidade Inicial</span>
                        <span className="text-xs font-bold text-amber-400">
                          {currentPresidentScenario.modificadores.popularidadeGeral}% Aprov.
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. SELEÇÃO DE GOVERNADOR */}
            {cargoAtivo === 'GOVERNADOR' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#060911] border border-slate-800">
                  <img
                    src={currentGovernor.portrait}
                    alt={currentGovernor.governadorNome}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/photos/governador_generic.jpg';
                    }}
                    className="w-16 h-16 rounded-xl object-cover border-2 border-amber-400 shadow-lg shrink-0 bg-slate-900"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-400 border border-amber-500/40 font-black text-[10px] font-mono">
                        ESTADO DE {currentGovernor.uf}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] font-mono">
                        {currentGovernor.governadorPartido}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-slate-100 truncate font-sans mt-0.5">
                      {currentGovernor.governadorNome}
                    </h2>
                    <p className="text-[11px] text-slate-400 truncate">
                      Capital: {currentGovernor.capital} • {currentGovernor.populacao} habitantes
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060911] border border-slate-800 space-y-2">
                  <h4 className="text-[10px] font-mono text-amber-400/90 uppercase font-bold tracking-wider">
                    Perfil Socioeconômico de {currentGovernor.nome}
                  </h4>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentGovernor.vocacoes.map((voc, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                        {voc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center font-mono">
                  <div className="p-2 rounded-lg bg-[#060911] border border-slate-800">
                    <span className="text-[9px] text-slate-500 uppercase block">PIB Estadual</span>
                    <span className="text-xs font-bold text-emerald-400">
                      R$ {currentGovernor.pibBi} Bilhões
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#060911] border border-slate-800">
                    <span className="text-[9px] text-slate-500 uppercase block">Aprovação no Estado</span>
                    <span className="text-xs font-bold text-amber-400">
                      {currentGovernor.aprovacaoLocal}% Aprov.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. SELEÇÃO DE PREFEITO */}
            {cargoAtivo === 'PREFEITO' && (
              <div className="space-y-4">
                {selectedMayorMuni ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#060911] border border-emerald-500/40">
                      <div className="w-16 h-16 rounded-xl bg-slate-950 border-2 border-emerald-400 overflow-hidden shrink-0 shadow-lg">
                        <PoliticianPortrait
                          identifier={getMayorCanonicalId(selectedMayorMuni.uf, selectedMayorMuni.nome, selectedMayorMuni.id)}
                          name={selectedMayorMuni.prefeitoNome}
                          partyId={selectedMayorMuni.prefeitoPartido}
                          photoUrl={selectedMayorMuni.foto}
                          dna={getMayorStaticDna({
                            id: getMayorCanonicalId(selectedMayorMuni.uf, selectedMayorMuni.nome, selectedMayorMuni.id),
                            municipioId: selectedMayorMuni.id,
                            municipioNome: selectedMayorMuni.nome,
                            uf: selectedMayorMuni.uf,
                            prefeitoNome: selectedMayorMuni.prefeitoNome,
                            prefeitoPartido: selectedMayorMuni.prefeitoPartido,
                            dna: (selectedMayorMuni as any).dna
                          })}
                          size="md"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-black text-[10px] font-mono">
                            {selectedMayorMuni.uf} • MUNICÍPIO
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[10px] font-mono">
                            {selectedMayorMuni.prefeitoPartido}
                          </span>
                        </div>
                        <h2 className="text-sm font-bold text-slate-100 truncate font-sans mt-0.5">
                          {selectedMayorMuni.nome}
                        </h2>
                        <p className="text-[11px] text-emerald-300 font-semibold truncate">
                          Prefeito(a) {selectedMayorMuni.prefeitoNome}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#060911] border border-slate-800 space-y-2">
                      <h4 className="text-[10px] font-mono text-emerald-400/90 uppercase font-bold tracking-wider">
                        Macrorregião & Consórcio Intermunicipal
                      </h4>
                      <p className="text-xs text-slate-300">
                        {prefeitoSelectedMacro?.nome || 'Região Metropolitana'}
                      </p>
                      <p className="text-[10px] text-slate-400 leading-relaxed italic">
                        {prefeitoSelectedMacro?.perfilEconomico || 'Polo regional com forte vocação produtiva e comercial.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center font-mono">
                      <div className="p-2 rounded-lg bg-[#060911] border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase block">PIB Municipal</span>
                        <span className="text-xs font-bold text-emerald-400">
                          R$ {selectedMayorMuni.pibBi} Bilhões
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-[#060911] border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase block">População</span>
                        <span className="text-xs font-bold text-amber-400">
                          {selectedMayorMuni.populacao}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6 text-slate-400 space-y-2">
                    <Building2 size={32} className="mx-auto text-slate-600" />
                    <p className="text-xs">Selecione um município na lista ao lado para inspecionar a prefeitura.</p>
                  </div>
                )}
              </div>
            )}

            {/* BOTÃO PRINCIPAL DE AÇÃO / INÍCIO DE MANDATO */}
            <div className="pt-3 border-t border-slate-800">
              <button
                id="btn-iniciar-mandato"
                onClick={handleStartCurrentMandate}
                style={{
                  background: cargoAtivo === 'PREFEITO'
                    ? 'radial-gradient(circle at 50% 0%, #059669 0%, #064e3b 100%)'
                    : 'radial-gradient(circle at 50% 0%, #d97706 0%, #78350f 100%)',
                  border: cargoAtivo === 'PREFEITO' ? '2px solid #34d399' : '2px solid #fbbf24',
                  boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4), 0 8px 20px rgba(0,0,0,0.6)'
                }}
                className="w-full py-3.5 px-4 rounded-xl text-white font-bold font-sans uppercase tracking-widest text-xs hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-xl"
              >
                <Play size={16} className="fill-current" />
                <span>
                  {cargoAtivo === 'PRESIDENTE'
                    ? 'Iniciar Mandato Presidencial'
                    : cargoAtivo === 'GOVERNADOR'
                      ? `Assumir Governo de ${currentGovernor.nome}`
                      : `Assumir Prefeitura de ${selectedMayorMuni?.nome || 'Município'}`}
                </span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
