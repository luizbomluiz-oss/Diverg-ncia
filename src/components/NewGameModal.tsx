import React, { useState, useRef, useMemo, useEffect } from 'react';
import { feature } from 'topojson-client';
import { geoEquirectangular, geoPath } from 'd3-geo';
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
  RotateCcw,
  Globe,
  Plus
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
  // 1. Cargo / Esfera de Poder (PRESIDENTE, GOVERNADOR, PREFEITO)
  const [cargoAtivo, setCargoAtivo] = useState<PlayerCargo>(initialCargo);

  // 2. Estado selecionado no mapa
  const [selectedUf, setSelectedUf] = useState<string>('SP');
  const [hoveredUf, setHoveredUf] = useState<string | null>(null);

  // 3. Seleção de Presidente
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('lula_2026');
  const [isCustomPresident, setIsCustomPresident] = useState<boolean>(false);
  const [hoveredCandidateId, setHoveredCandidateId] = useState<string | null>(null);
  const [isInspectModalOpen, setIsInspectModalOpen] = useState<boolean>(false);

  // Drawer / Side Panel open state (Default: FALSE to show clean World Map)
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // 4. Mapa Mundi GeoJSON State & D3 Projections
  const [worldGeoJson, setWorldGeoJson] = useState<any>(null);
  const [loadingWorld, setLoadingWorld] = useState<boolean>(true);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(res => {
        if (!res.ok) throw new Error('World map fetch failed');
        return res.json();
      })
      .then(data => {
        const countriesGeoJson = feature(data, data.objects.countries);
        setWorldGeoJson(countriesGeoJson);
        setLoadingWorld(false);
      })
      .catch(err => {
        console.error('Error fetching world map:', err);
        setLoadingWorld(false);
      });
  }, []);

  const projection = useMemo(() => {
    return geoEquirectangular().scale(150).translate([500, 250]);
  }, []);

  const pathGenerator = useMemo(() => {
    return geoPath().projection(projection);
  }, [projection]);

  // 5. Seleção de Governador
  const [selectedGovUf, setSelectedGovUf] = useState<string>('SP');

  // 6. Mecânica de Prefeito
  const [prefeitoSelectedUf, setPrefeitoSelectedUf] = useState<string>('SP');
  const [prefeitoSelectedMacro, setPrefeitoSelectedMacro] = useState<BrazilMicroregionInfo | null>(() => {
    const spMacros = BRAZIL_MICROREGIONS_BY_UF['SP'];
    return spMacros?.[0] || null;
  });
  const [selectedMayorMuni, setSelectedMayorMuni] = useState<BrazilMuniInfo | null>(() => {
    const spMacros = BRAZIL_MICROREGIONS_BY_UF['SP'];
    return spMacros?.[0]?.municipios?.[0] || null;
  });

  // 7. Formulário de Candidato Personalizado (no Presidente)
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

  // Macrorregiões do Estado selecionado em Prefeito
  const macrorregioesDoEstado = useMemo(() => {
    return BRAZIL_MICROREGIONS_BY_UF[prefeitoSelectedUf] || [];
  }, [prefeitoSelectedUf]);

  // Tratador de clique no mapa
  const handleMapStateClick = (uf: string) => {
    sound.playClick();
    setSelectedUf(uf);
    setIsDrawerOpen(true);

    if (cargoAtivo === 'GOVERNADOR') {
      setSelectedGovUf(uf);
    } else if (cargoAtivo === 'PREFEITO') {
      setPrefeitoSelectedUf(uf);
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

  const currentPresidentScenario = PRESET_SCENARIOS.find(s => s.id === selectedScenarioId) || PRESET_SCENARIOS[0];
  const currentGovernor = listaGovernadores.find(g => g.uf === selectedGovUf) || listaGovernadores[0];

  return (
    <div 
      id="novo-jogo-modal"
      className="fixed inset-0 z-50 bg-[#060810] text-slate-100 flex flex-col overflow-hidden select-none animate-in fade-in duration-300"
    >
      {/* ------------------------------------------------------------------------- */}
      {/* HEADER / BARRA SUPERIOR COM OS 3 ÍCONES DE CARGO                         */}
      {/* ------------------------------------------------------------------------- */}
      <header className="h-16 shrink-0 px-6 bg-[#0a0e1a] border-b border-amber-500/20 flex items-center justify-between shadow-2xl relative z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white font-black text-lg shadow-lg border border-amber-300/40">
            🇧🇷
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-100 uppercase tracking-widest font-sans flex items-center gap-2">
              <span>Eleições & Mandatos • 2026</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">
              Selecione o cargo e a liderança política
            </p>
          </div>
        </div>

        {/* 3 ÍCONES DE CARGOS NO CENTRO DA BARRA COM TOOLTIPS EM HOVER */}
        <div className="flex items-center gap-3 bg-[#060912] p-1.5 rounded-2xl border border-slate-800 shadow-inner">
          
          {/* 1. PRESIDENTE */}
          <div className="relative group">
            <button
              onClick={() => {
                sound.playAnthemNote();
                setCargoAtivo('PRESIDENTE');
                setIsDrawerOpen(false);
              }}
              className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                cargoAtivo === 'PRESIDENTE'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black shadow-lg shadow-amber-950/50 border border-amber-300'
                  : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <Landmark size={20} />
              <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Presidente</span>
            </button>
            {/* Tooltip Hover */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 rounded-lg bg-slate-950/95 border border-amber-500/40 text-[11px] text-amber-200 font-medium whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              🏛️ <strong>Presidente da República</strong> - Mandato Presidencial Nacional
            </div>
          </div>

          {/* 2. GOVERNADOR */}
          <div className="relative group">
            <button
              onClick={() => {
                sound.playAnthemNote();
                setCargoAtivo('GOVERNADOR');
                setIsDrawerOpen(false);
              }}
              className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                cargoAtivo === 'GOVERNADOR'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black shadow-lg shadow-amber-950/50 border border-amber-300'
                  : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <Building size={20} />
              <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Governador</span>
            </button>
            {/* Tooltip Hover */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 rounded-lg bg-slate-950/95 border border-amber-500/40 text-[11px] text-amber-200 font-medium whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              🏢 <strong>Governador do Estado</strong> - Mandato Estadual na Unidade Federativa
            </div>
          </div>

          {/* 3. PREFEITO */}
          <div className="relative group">
            <button
              onClick={() => {
                sound.playAnthemNote();
                setCargoAtivo('PREFEITO');
                setIsDrawerOpen(false);
              }}
              className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                cargoAtivo === 'PREFEITO'
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-black shadow-lg shadow-emerald-950/50 border border-emerald-300'
                  : 'text-slate-400 hover:text-emerald-300 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <Building2 size={20} />
              <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Prefeito</span>
            </button>
            {/* Tooltip Hover */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 rounded-lg bg-slate-950/95 border border-emerald-500/40 text-[11px] text-emerald-200 font-medium whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              🏙️ <strong>Prefeito Municipal</strong> - Mandato Local nas Macrorregiões
            </div>
          </div>

        </div>

        {onClose && (
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-red-950/40 text-slate-300 hover:text-red-300 border border-slate-700 hover:border-red-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
          >
            <X size={15} />
            <span>Voltar ao Menu</span>
          </button>
        )}
      </header>

      {/* ------------------------------------------------------------------------- */}
      {/* CORPO PRINCIPAL: MAPA NO CENTRO + DRAWER LATERAL NA DIREITA               */}
      {/* ------------------------------------------------------------------------- */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* ========================================================================= */}
        {/* ÁREA CENTRAL: MAPA MUNDI / MAPA DO BRASIL                                 */}
        {/* ========================================================================= */}
        <div className="flex-1 relative flex flex-col items-center justify-center p-4 bg-[#04060c] overflow-hidden">
          
          {/* MODO PRESIDENTE: MAPA MUNDI COM DESTAQUE EM GLOW DOURADO NO BRASIL */}
          {cargoAtivo === 'PRESIDENTE' ? (
            <div className="w-full h-full flex flex-col items-center justify-center relative">
              
              {/* Badge indicativo superior */}
              <div className="absolute top-4 left-6 z-10 bg-slate-950/90 backdrop-blur-md px-4 py-2 rounded-xl border border-amber-500/40 shadow-2xl flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">
                  República Federativa do Brasil • Eleição Presidencial 2026
                </span>
              </div>

              {/* Desenho do Mapa Mundi Autêntico via D3 GeoJSON */}
              <div className="w-full max-w-5xl h-full max-h-[620px] flex items-center justify-center relative p-2">
                {loadingWorld ? (
                  <div className="flex flex-col items-center justify-center gap-3 text-amber-400">
                    <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-mono font-bold">Carregando Mapa Mundi...</span>
                  </div>
                ) : (
                  <svg
                    viewBox="0 0 1000 500"
                    className="w-full h-full filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.95)]"
                  >
                    <defs>
                      <radialGradient id="oceanGrad" cx="50%" cy="50%" r="70%">
                        <stop offset="0%" stopColor="#0a0f20" />
                        <stop offset="100%" stopColor="#020408" />
                      </radialGradient>
                      <filter id="brazilGoldGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#f59e0b" floodOpacity="0.95" />
                        <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor="#d97706" floodOpacity="0.75" />
                      </filter>
                      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#b45309" />
                      </linearGradient>
                    </defs>

                    {/* Fundo Oceânico e Grade Global */}
                    <rect width="1000" height="500" fill="url(#oceanGrad)" rx="16" />
                    
                    {/* Linhas de Coordenadas Globais */}
                    <line x1="0" y1="250" x2="1000" y2="250" stroke="#1e293b" strokeDasharray="4,4" strokeWidth="1" opacity="0.4" />
                    <line x1="500" y1="0" x2="500" y2="500" stroke="#1e293b" strokeDasharray="4,4" strokeWidth="1" opacity="0.4" />

                    {/* Países do Mapa Mundi */}
                    {worldGeoJson?.features?.map((f: any, idx: number) => {
                      const name = f.properties?.name || '';
                      const id = String(f.id || f.properties?.iso_a3 || '');
                      const isBrazil = name === 'Brazil' || id === '076' || id === 'BRA';

                      const pathData = pathGenerator(f);
                      if (!pathData) return null;

                      if (isBrazil) {
                        const [cx, cy] = pathGenerator.centroid(f) || [370, 315];
                        return (
                          <g key={f.id || idx} className="cursor-pointer group" onClick={() => {
                            sound.playClick();
                            setIsDrawerOpen(true);
                          }}>
                            <path
                              d={pathData}
                              fill="url(#goldGrad)"
                              filter="url(#brazilGoldGlow)"
                              stroke="#fef08a"
                              strokeWidth="1.5"
                              className="group-hover:brightness-125 transition-all duration-300"
                            />
                            {/* Marcador Pulsante na Capital do Brasil com SVG-native animate */}
                            <circle cx={cx} cy={cy} r="10" fill="#f59e0b">
                              <animate attributeName="r" values="6;18;6" dur="2s" repeatCount="indefinite" />
                              <animate attributeName="opacity" values="0.6;0.1;0.6" dur="2s" repeatCount="indefinite" />
                            </circle>
                            <circle cx={cx} cy={cy} r="5" fill="#fef08a" stroke="#d97706" strokeWidth="2" />
                          </g>
                        );
                      }

                      return (
                        <path
                          key={f.id || idx}
                          d={pathData}
                          fill="#0f172a"
                          stroke="#1e293b"
                          strokeWidth="0.8"
                          className="hover:fill-slate-800 transition-colors"
                        />
                      );
                    })}
                  </svg>
                )}

                {/* Banner flutuante no centro / inferior do Brasil para abrir candidatos */}
                <div 
                  onClick={() => {
                    sound.playClick();
                    setIsDrawerOpen(true);
                  }}
                  className="absolute bottom-6 z-20 bg-[#0c1120]/95 backdrop-blur-md border border-amber-500/80 hover:border-amber-300 px-6 py-3.5 rounded-2xl shadow-2xl text-center cursor-pointer group hover:scale-105 active:scale-95 transition-all flex items-center gap-3 animate-pulse"
                >
                  <div className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
                  <div>
                    <div className="flex items-center gap-2 justify-center text-amber-300 font-black text-sm uppercase tracking-wider font-sans">
                      <span>🇧🇷 Clique no Brasil para Ver Presidenciáveis</span>
                      <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Abre a aba lateral com a lista dos candidatos à Presidência
                    </p>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            /* MODO GOVERNADOR / PREFEITO: MAPA DO BRASIL INTERATIVO POR ESTADO */
            <div className="w-full h-full flex flex-col items-center justify-center relative">
              <MapaBrasilInterativo
                selectedUf={cargoAtivo === 'GOVERNADOR' ? selectedGovUf : prefeitoSelectedUf}
                onSelectUf={handleMapStateClick}
                mode={cargoAtivo}
                hoveredUf={hoveredUf}
                onHoverUf={setHoveredUf}
              />
            </div>
          )}

        </div>

        {/* ========================================================================= */}
        {/* GUIA LATERAL DIREITA: BARRA VERTICAL DE CANDIDATOS                        */}
        {/* ========================================================================= */}
        {isDrawerOpen && (
          <div className={`${
            cargoAtivo === 'PRESIDENTE' ? 'w-28 sm:w-32' : 'w-full lg:w-[460px] xl:w-[500px]'
          } shrink-0 bg-[#0a0e19] border-l border-slate-800/90 flex flex-col h-full shadow-2xl z-20 animate-in slide-in-from-right duration-300`}>
            
            {/* MODO PRESIDENTE: RETRATOS DOS PRESIDENCIÁVEIS (Linha Única em Barra Vertical) */}
            {cargoAtivo === 'PRESIDENTE' && (
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                
                <div className="p-3 bg-[#0e1322] border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="min-w-0">
                    <h3 className="text-[11px] font-black text-amber-400 uppercase tracking-wider font-mono truncate">
                      2026
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsDrawerOpen(false);
                    }}
                    className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Fechar barra"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* COLUNA VERTICAL EM LINHA ÚNICA (1 CANDIDATO POR LINHA) */}
                <div className="flex-1 overflow-y-auto p-2.5 flex flex-col items-center gap-3 custom-scrollbar">
                  {PRESET_SCENARIOS.map((scen) => {
                    const isSelected = !isCustomPresident && selectedScenarioId === scen.id;

                    return (
                      <button
                        key={scen.id}
                        onClick={() => {
                          sound.playClick();
                          setSelectedScenarioId(scen.id);
                          setIsCustomPresident(false);
                          setIsInspectModalOpen(true);
                        }}
                        className={`group flex flex-col items-center text-center p-1.5 rounded-2xl border transition-all duration-200 cursor-pointer bg-[#070a13] w-full ${
                          isSelected
                            ? 'border-amber-400 ring-2 ring-amber-500/50 bg-amber-950/30 scale-105 shadow-xl'
                            : 'border-slate-800 hover:border-amber-400/80 hover:scale-105'
                        }`}
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden relative border border-slate-700/80 group-hover:border-amber-400 shrink-0 shadow-md">
                          <PoliticianPortrait
                            identifier={scen.presidenteDefault.nome}
                            name={scen.presidenteDefault.nome}
                            partyId={scen.presidenteDefault.partido}
                            photoUrl={scen.presidenteDefault.foto}
                            size="md"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-slate-950/90 text-amber-300 font-mono text-[9px] font-black border border-amber-500/50 shadow">
                            {scen.presidenteDefault.partido}
                          </span>
                        </div>
                        
                        <span className="text-[10px] font-bold text-slate-200 group-hover:text-amber-300 truncate w-full mt-1 font-sans leading-tight">
                          {scen.presidenteDefault.nome}
                        </span>
                        <span className="text-[9px] font-medium text-amber-400/90 truncate w-full font-sans">
                          {scen.presidenteDefault.sobrenome}
                        </span>
                      </button>
                    );
                  })}

                  {/* BOTAO DE CANDIDATO PERSONALIZADO */}
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsCustomPresident(true);
                      setIsInspectModalOpen(true);
                    }}
                    className="group flex flex-col items-center justify-center p-1.5 rounded-2xl border border-dashed border-amber-500/50 hover:border-amber-300 bg-amber-950/20 hover:bg-amber-950/40 text-amber-300 transition-all cursor-pointer font-mono hover:scale-105 w-full"
                  >
                    <div className="w-16 h-16 rounded-xl flex flex-col items-center justify-center border border-dashed border-amber-500/40 bg-amber-900/20">
                      <Plus size={22} />
                    </div>
                    <span className="text-[9px] font-bold uppercase mt-1 font-mono">Custom</span>
                  </button>
                </div>

              </div>
            )}

            {/* MODO GOVERNADOR: INFORMAÇÕES DO GOVERNADOR DO ESTADO SELECIONADO */}
            {cargoAtivo === 'GOVERNADOR' && (
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                
                <div className="p-4 bg-[#0e1322] border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div>
                    <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest font-mono">
                      Governo do Estado • {currentGovernor.uf}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Clique em qualquer Estado no mapa para trocar
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-amber-950 text-amber-300 border border-amber-700/50 text-[10px] font-mono font-bold">
                      {currentGovernor.nome}
                    </span>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setIsDrawerOpen(false);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                      title="Fechar aba e voltar ao mapa"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                  
                  {/* Header do Governador */}
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#070a13] border border-amber-500/40 shadow-xl">
                    <div className="w-16 h-16 rounded-2xl bg-slate-950 border-2 border-amber-400 overflow-hidden shrink-0 shadow-lg">
                      <PoliticianPortrait
                        identifier={currentGovernor.uf}
                        name={currentGovernor.governadorNome}
                        partyId={currentGovernor.governadorPartido}
                        photoUrl={currentGovernor.portrait}
                        size="md"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40 font-black text-[10px] font-mono">
                          {currentGovernor.uf} • ESTADO
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] font-mono">
                          {currentGovernor.governadorPartido}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-slate-100 truncate font-sans mt-0.5">
                        Gov. {currentGovernor.governadorNome}
                      </h2>
                      <p className="text-[11px] text-amber-300 font-semibold truncate">
                        Capital: {currentGovernor.capital} • {currentGovernor.populacao} hab.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center font-mono">
                    <div className="p-2.5 rounded-xl bg-[#070a13] border border-slate-800">
                      <span className="text-[9px] text-slate-500 uppercase block font-mono">PIB Estadual</span>
                      <span className="text-xs font-bold text-emerald-400">
                        R$ {currentGovernor.pibBi} Bilhões
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#070a13] border border-slate-800">
                      <span className="text-[9px] text-slate-500 uppercase block font-mono">Aprovação no Estado</span>
                      <span className="text-xs font-bold text-amber-400">
                        {currentGovernor.aprovacaoLocal}% Aprov.
                      </span>
                    </div>
                  </div>

                </div>

                {/* BOTÃO PRINCIPAL DE AÇÃO */}
                <div className="p-4 bg-[#0e1322] border-t border-slate-800 shrink-0">
                  <button
                    id="btn-iniciar-mandato"
                    onClick={handleStartCurrentMandate}
                    className="w-full py-4 px-4 rounded-xl text-slate-950 font-black font-sans uppercase tracking-widest text-xs hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 border border-amber-300"
                  >
                    <Play size={18} className="fill-current" />
                    <span>Assumir Governo de {currentGovernor.nome} ({currentGovernor.uf})</span>
                  </button>
                </div>

              </div>
            )}

            {/* MODO PREFEITO: INFORMAÇÕES DO PREFEITO DO MUNICÍPIO SELECIONADO */}
            {cargoAtivo === 'PREFEITO' && (
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                
                <div className="p-4 bg-[#0e1322] border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div>
                    <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest font-mono">
                      Prefeitura Municipal • {prefeitoSelectedUf}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Selecione a Macrorregião e Município
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/50 text-[10px] font-mono font-bold">
                      {selectedMayorMuni?.nome || 'Selecione'}
                    </span>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setIsDrawerOpen(false);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                      title="Fechar aba e voltar ao mapa"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* SELETOR DE MACRORREGIÃO / MUNICÍPIOS NO PREFEITO */}
                <div className="p-3 bg-[#070a13] border-b border-slate-800 shrink-0 space-y-2">
                  <label className="text-[10px] font-mono text-emerald-400/90 uppercase font-bold block">
                    1. Região / Consórcio Intermunicipal:
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 custom-scrollbar">
                    {macrorregioesDoEstado.map((macro) => {
                      const isSelected = prefeitoSelectedMacro?.id === macro.id;
                      return (
                        <button
                          key={macro.id}
                          onClick={() => {
                            sound.playClick();
                            setPrefeitoSelectedMacro(macro);
                            if (macro.municipios && macro.municipios.length > 0) {
                              setSelectedMayorMuni(macro.municipios[0]);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-500 text-slate-950 border border-emerald-300 shadow'
                              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                          }`}
                        >
                          {macro.nome}
                        </button>
                      );
                    })}
                  </div>

                  {prefeitoSelectedMacro && (
                    <div className="pt-2">
                      <label className="text-[10px] font-mono text-emerald-400/90 uppercase font-bold block mb-1">
                        2. Município / Prefeitura:
                      </label>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 custom-scrollbar">
                        {prefeitoSelectedMacro.municipios.map((muni) => {
                          const isSelected = selectedMayorMuni?.id === muni.id;
                          return (
                            <button
                              key={muni.id}
                              onClick={() => {
                                sound.playClick();
                                setSelectedMayorMuni(muni);
                              }}
                              className={`px-2 py-1 rounded-md text-[10px] font-mono transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-600 text-white font-bold border border-emerald-300 shadow'
                                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                              }`}
                            >
                              {muni.nome}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* DETALHES DO PREFEITO SELECIONADO */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                  {selectedMayorMuni && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#070a13] border border-emerald-500/40 shadow-xl">
                        <div className="w-16 h-16 rounded-2xl bg-slate-950 border-2 border-emerald-400 overflow-hidden shrink-0 shadow-lg">
                          <PoliticianPortrait
                            identifier={getMayorCanonicalId(selectedMayorMuni.uf, selectedMayorMuni.nome, selectedMayorMuni.id)}
                            name={selectedMayorMuni.prefeitoNome}
                            partyId={selectedMayorMuni.prefeitoPartido}
                            photoUrl={selectedMayorMuni.foto}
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
                          <h2 className="text-base font-bold text-slate-100 truncate font-sans mt-0.5">
                            {selectedMayorMuni.nome}
                          </h2>
                          <p className="text-xs text-emerald-300 font-semibold truncate">
                            Prefeito(a) {selectedMayorMuni.prefeitoNome}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-center font-mono">
                        <div className="p-2.5 rounded-xl bg-[#070a13] border border-slate-800">
                          <span className="text-[9px] text-slate-500 uppercase block font-mono">PIB Municipal</span>
                          <span className="text-xs font-bold text-emerald-400">
                            R$ {selectedMayorMuni.pibBi || 15} Bi
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#070a13] border border-slate-800">
                          <span className="text-[9px] text-slate-500 uppercase block font-mono">População</span>
                          <span className="text-xs font-bold text-amber-400">
                            {(selectedMayorMuni.populacao || 120000).toLocaleString('pt-BR')} hab.
                          </span>
                        </div>
                      </div>

                    </div>
                  )}
                </div>

                {/* BOTÃO PRINCIPAL DE AÇÃO PREFEITO */}
                <div className="p-4 bg-[#0e1322] border-t border-slate-800 shrink-0">
                  <button
                    id="btn-iniciar-mandato"
                    onClick={handleStartCurrentMandate}
                    className="w-full py-4 px-4 rounded-xl text-slate-950 font-black font-sans uppercase tracking-widest text-xs hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-2xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 border border-emerald-300"
                  >
                    <Play size={18} className="fill-current" />
                    <span>Assumir Prefeitura de {selectedMayorMuni?.nome}</span>
                  </button>
                </div>

              </div>
            )}

          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* CAIXA NOVA: MODAL DE DOSSIÊ DO CANDIDATO E BOTÃO COMEÇAR MANDATO         */}
      {/* ========================================================================= */}
      {isInspectModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="max-w-lg w-full bg-[#0a0e19] border border-amber-500/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 relative">
            
            {/* Top Header */}
            <div className="p-4 bg-[#0e1322] border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                <h3 className="text-xs font-black text-amber-300 uppercase tracking-widest font-mono">
                  {isCustomPresident ? '✨ Candidato Personalizado' : '🏛️ Ficha Presidencial Oficial'}
                </h3>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  setIsInspectModalOpen(false);
                }}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body Content */}
            <div className="p-5 overflow-y-auto space-y-4 custom-scrollbar flex-1">
              {isCustomPresident ? (
                /* FORMULÁRIO DE CANDIDATO PERSONALIZADO */
                <div className="space-y-3.5 bg-[#070a13] p-4 rounded-2xl border border-amber-500/30">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                    Configure seu Presidenciável
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] text-slate-400 block font-mono">Nome</label>
                      <input
                        type="text"
                        value={customNome}
                        onChange={e => setCustomNome(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-medium focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block font-mono">Sobrenome</label>
                      <input
                        type="text"
                        value={customSobrenome}
                        onChange={e => setCustomSobrenome(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-medium focus:border-amber-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] text-slate-400 block font-mono">Partido</label>
                      <input
                        type="text"
                        value={customPartido}
                        onChange={e => setCustomPartido(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-medium focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block font-mono">Slogan</label>
                      <input
                        type="text"
                        value={customSlogan}
                        onChange={e => setCustomSlogan(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-medium focus:border-amber-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* DETALHES DO CANDIDATO SELECIONADO */
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#070a13] border border-amber-500/40 shadow-xl">
                    <div className="w-20 h-24 rounded-2xl bg-slate-950 border-2 border-amber-400 overflow-hidden shrink-0 shadow-lg">
                      <PoliticianPortrait
                        identifier={currentPresidentScenario.presidenteDefault.nome}
                        name={currentPresidentScenario.presidenteDefault.nome}
                        partyId={currentPresidentScenario.presidenteDefault.partido}
                        photoUrl={currentPresidentScenario.presidenteDefault.foto}
                        size="lg"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40 font-black text-[10px] font-mono">
                          {currentPresidentScenario.presidenteDefault.partido}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {currentPresidentScenario.presidenteDefault.ideologia.replace('_', ' ')}
                        </span>
                      </div>
                      <h2 className="text-lg font-black text-slate-100 truncate font-sans mt-1">
                        {currentPresidentScenario.presidenteDefault.nome} {currentPresidentScenario.presidenteDefault.sobrenome}
                      </h2>
                      <p className="text-xs text-amber-300 italic truncate mt-0.5">
                        "{currentPresidentScenario.presidenteDefault.slogan}"
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 text-center font-mono">
                    <div className="p-3 rounded-2xl bg-[#070a13] border border-slate-800">
                      <span className="text-[10px] text-slate-500 uppercase block font-mono">Base no Congresso</span>
                      <span className="text-base font-black text-emerald-400">
                        {currentPresidentScenario.modificadores.baseCongresso} Deputados
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#070a13] border border-slate-800">
                      <span className="text-[10px] text-slate-500 uppercase block font-mono">Popularidade Inicial</span>
                      <span className="text-base font-black text-amber-400">
                        {currentPresidentScenario.modificadores.popularidadeGeral}% Aprovação
                      </span>
                    </div>
                  </div>

                  {/* Panorama & Desafios */}
                  <div className="p-4 rounded-2xl bg-[#070a13] border border-slate-800 space-y-2">
                    <h4 className="text-[11px] font-mono text-amber-400 uppercase font-bold tracking-wider">
                      Panorama Político & Desafios 2026
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {currentPresidentScenario.descricao}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer / Action Button */}
            <div className="p-4 bg-[#0e1322] border-t border-slate-800 shrink-0">
              <button
                id="btn-iniciar-mandato"
                onClick={() => {
                  setIsInspectModalOpen(false);
                  handleStartCurrentMandate();
                }}
                className="w-full py-4 px-4 rounded-xl text-slate-950 font-black font-sans uppercase tracking-widest text-xs hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 border border-amber-300"
              >
                <Play size={18} className="fill-current" />
                <span>INICIAR MANDATO PRESIDENCIAL</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
