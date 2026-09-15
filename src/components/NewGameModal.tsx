import React, { useState, useRef } from 'react';
import { PRESET_SCENARIOS } from '../data/scenarios';
import { Ideology, CampaignPromise, PromiseType, AVAILABLE_PROMISES, PoliticianDNA } from '../types';
import { 
  IDEOLOGY_PROFILES, 
  PROFESSION_PROFILES, 
  getPartidosDisponiveisParaIdeologia, 
  isPartidoCompativelComIdeologia 
} from '../data/politicalProfiles';
import { PresidentialBuffsCard } from './PresidentialBuffsCard';
import { PoliticianPortrait } from './PoliticianPortrait';
import { PoliticianPortraitCustomizer } from './PoliticianPortraitCustomizer';
import { CandidateHoverDossier } from './CandidateHoverDossier';
import { getDeterministicDNA } from '../utils/portraitGenerator';
import { sound } from '../utils/audio';
import { parseToStatPill } from '../utils/statPills';
import { 
  Play, 
  User, 
  Flag, 
  Compass, 
  Sparkles, 
  Shield, 
  SlidersHorizontal,
  Flame,
  Upload,
  Camera,
  Trash2,
  Download,
  CheckCircle2,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Check,
  AlertCircle,
  Filter,
  Layers,
  Palette
} from 'lucide-react';

interface NewGameModalProps {
  onStartGame: (scenarioId: string, customData?: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: Ideology;
    slogan: string;
    foto?: string;
    dna?: PoliticianDNA;
    idade?: number;
    profissao?: string;
    corPele?: string;
    genero?: 'masculino' | 'feminino';
    promessas: string[];
  }) => void;
  onClose?: () => void;
}


export const NewGameModal: React.FC<NewGameModalProps> = ({
  onStartGame,
  onClose
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('lula_2026');
  const [hoveredCandidate, setHoveredCandidate] = useState<any | null>(null);
  const [dossierTab, setDossierTab] = useState<'bio' | 'apoio' | 'buffs'>('bio');
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [step, setStep] = useState<number>(1);
  const [selectedPromises, setSelectedPromises] = useState<string[]>([]);
  const [promiseCategory, setPromiseCategory] = useState<string>('Todas');

const [nome, setNome] = useState('Luís Inácio');
  const [sobrenome, setSobrenome] = useState('da Silva Souza');
  const [partido, setPartido] = useState('PT');
  const [ideologia, setIdeologia] = useState<Ideology>('social_democrata');
  const [slogan, setSlogan] = useState('O Brasil Feliz de Novo');
  const [idade, setIdade] = useState<number>(55);
  const [profissao, setProfissao] = useState<string>('politico');

  const [partidoType, setPartidoType] = useState<'existente' | 'novo'>('existente');
  const [partidoPersonalizado, setPartidoPersonalizado] = useState<string>('');
  const [partidoAviso, setPartidoAviso] = useState<string | null>(null);

  const [genero, setGenero] = useState<'masculino' | 'feminino'>('masculino');
  const [avatarMode, setAvatarMode] = useState<'gerar' | 'upload'>('gerar');
  const [uploadedFoto, setUploadedFoto] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [useCustomAvatar, setUseCustomAvatar] = useState<boolean>(false);
  const [candidateDna, setCandidateDna] = useState<PoliticianDNA>(() => {
    return getDeterministicDNA('candidato_player_1', undefined, 'PT', 'masculino', 55);
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('A foto deve ter no máximo 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedFoto(reader.result as string);
        setAvatarMode('upload');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyUrl = () => {
    if (urlInput.trim()) {
      setUploadedFoto(urlInput.trim());
      setAvatarMode('upload');
    }
  };

const handleSelectScenario = (id: string) => {
    setSelectedScenarioId(id);
    const scen = PRESET_SCENARIOS.find(s => s.id === id);
    if (scen) {
      setNome(scen.presidenteDefault.nome);
      setSobrenome(scen.presidenteDefault.sobrenome);
      setPartido(scen.presidenteDefault.partido);
      setIdeologia(scen.presidenteDefault.ideologia);
      setSlogan(scen.presidenteDefault.slogan);
      setPartidoType('existente');
      setUseCustomAvatar(false);
      setPartidoAviso(null);
    }
  };

  const handleIdeologiaChange = (newIdeol: Ideology) => {
    setIdeologia(newIdeol);
    if (partidoType === 'existente') {
      const disponiveis = getPartidosDisponiveisParaIdeologia(newIdeol);
      const atualEhCompativel = disponiveis.some(p => 
        p.sigla.toLowerCase() === partido.toLowerCase() || 
        partido.toLowerCase().includes(p.sigla.toLowerCase()) ||
        p.sigla.toLowerCase().includes(partido.toLowerCase())
      );
      if (!atualEhCompativel && disponiveis.length > 0) {
        setPartido(disponiveis[0].sigla);
        setPartidoAviso(`O partido foi atualizado para ${disponiveis[0].sigla} (${disponiveis[0].espectroLabel}) por incompatibilidade estatutária com ${IDEOLOGY_PROFILES[newIdeol]?.rotuloCurto || newIdeol}.`);
      } else {
        setPartidoAviso(null);
      }
    }
  };

const handleStart = () => {
    sound.playStamp();
    if (idade < 35) {
      alert('Pela Constituição (Art. 14, §3º, VI, a), a idade mínima para ser Presidente da República é de 35 anos.');
      setIdade(35);
      return;
    }

    if (isCustomizing && partidoType === 'existente') {
      if (!isPartidoCompativelComIdeologia(partido, ideologia)) {
        alert(`O estatuto partidário do ${partido} veda candidaturas de orientação ${IDEOLOGY_PROFILES[ideologia]?.rotuloCurto || ideologia}. Por favor, escolha um partido compatível com sua orientação política.`);
        return;
      }
    }

    if (step === 1) {
      setStep(2);
      return;
    }

    if (step === 2 && selectedPromises.length !== 3) {
      alert(`Você precisa selecionar exatamente 3 promessas de campanha para estruturar seu Plano de Governo! Selecionadas: ${selectedPromises.length}/3.`);
      return;
    }
    
    // Step 2 finish
    let customData: any = undefined;
    if (isCustomizing) {
      const finalPartido = partidoType === 'existente' ? partido : partidoPersonalizado;
      customData = {
        nome,
        sobrenome,
        partido: finalPartido,
        ideologia,
        slogan,
        idade,
        foto: useCustomAvatar && avatarMode === 'upload' && uploadedFoto ? uploadedFoto : undefined,
        dna: useCustomAvatar && avatarMode === 'gerar' ? candidateDna : undefined,
        profissao,
        genero,
        promessas: selectedPromises
      };
    } else {
       // we still need to pass promises even if not customizing!
       const scen = PRESET_SCENARIOS.find(s => s.id === selectedScenarioId);
       customData = {
          nome: scen?.presidenteDefault.nome || '',
          sobrenome: scen?.presidenteDefault.sobrenome || '',
          partido: scen?.presidenteDefault.partido || '',
          ideologia: scen?.presidenteDefault.ideologia || 'centro',
          profissao: 'político',
          slogan: scen?.presidenteDefault.slogan || '',
          promessas: selectedPromises
       };
    }
    onStartGame(selectedScenarioId, customData);
  };
  
  const handleTogglePromise = (id: string) => {
    sound.playClick();
    if (selectedPromises.includes(id)) {
      setSelectedPromises(selectedPromises.filter(p => p !== id));
    } else {
      if (selectedPromises.length < 3) {
        setSelectedPromises([...selectedPromises, id]);
      }
    }
  };


  return (
    <div className="fixed inset-0 z-50 bg-[#060911]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0c101d] rounded-sm border-2 border-[#d4af37]/30 p-5 sm:p-7 w-full shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto transition-all duration-300 max-w-5xl">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#060911]/80 border-2 border-[#d4af37]/30 text-2xl flex items-center justify-center mx-auto shadow-inner">
                🇧🇷
              </div>
              <span className="text-xs uppercase font-mono tracking-widest text-[#d4af37] font-bold block">
                Palácio do Planalto &bull; Brasília, DF
              </span>
              <h2 className="text-2xl font-bold font-cinzel text-slate-100 uppercase tracking-wide">
                PLANALTO: Dossiês Oficiais da Presidência
              </h2>
              <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
                Selecione um candidato ou crie o seu perfil para assumir o comando da República Federativa do Brasil pelos próximos 4 anos.
              </p>
            </div>

            {/* Layout Master-Detail (2 Columns) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              
              {/* LEFT COLUMN: Candidates List (1/3 width) */}
              <div className="lg:col-span-1 space-y-3">
                <div className="flex items-center justify-between border-b border-[#d4af37]/20 pb-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                    Fichas Cadastradas ({PRESET_SCENARIOS.length})
                  </span>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsCustomizing(!isCustomizing);
                    }}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase tracking-wider font-mono border transition-all cursor-pointer ${
                      isCustomizing 
                        ? 'bg-[#d4af37] text-[#060911] border-amber-400' 
                        : 'bg-[#060911]/80 text-[#d4af37] border-[#d4af37]/30 hover:bg-[#d4af37]/10'
                    }`}
                  >
                    {isCustomizing ? 'Ver Dossiê' : 'Criar Perfil'}
                  </button>
                </div>

                <div className="space-y-2 max-h-[58vh] overflow-y-auto pr-1">
                  {PRESET_SCENARIOS.map((scen) => {
                    const isSelected = selectedScenarioId === scen.id && !isCustomizing;
                    
                    // Difficulty stamp styles (CARIMBO CONFIDENCIAL)
                    const difficultyStamp = scen.dificuldade === 'hardcore'
                      ? 'border border-rose-500/40 bg-rose-950/20 text-rose-400 font-mono text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-sm'
                      : 'border border-emerald-500/40 bg-emerald-950/20 text-emerald-400 font-mono text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-sm';

                    return (
                      <div
                        key={scen.id}
                        onClick={() => {
                          sound.playClick();
                          setIsCustomizing(false);
                          handleSelectScenario(scen.id);
                        }}
                        onMouseEnter={() => setHoveredCandidate(scen)}
                        onMouseLeave={() => setHoveredCandidate(null)}
                        className={`p-3 rounded-sm border transition-all cursor-pointer relative flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#d4af37]/10 border-[#d4af37] shadow-lg ring-1 ring-[#d4af37]/20'
                            : 'bg-[#060911]/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-slate-950 border ${
                            isSelected ? 'border-[#d4af37]' : 'border-slate-800'
                          }`}>
                            {scen.presidenteDefault.foto.startsWith('http') ? (
                              <img src={scen.presidenteDefault.foto} alt={scen.nome} className="w-full h-full object-cover animate-fadeIn" />
                            ) : (
                              <span className="flex items-center justify-center w-full h-full text-lg">{scen.presidenteDefault.foto}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-slate-100 block truncate font-sans">
                              {scen.nome}
                            </span>
                            <span className="text-[10px] font-mono text-[#d4af37]/90 font-medium block">
                              Partido: {scen.presidenteDefault.partido}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className={difficultyStamp}>
                            {scen.dificuldade}
                          </span>
                          {isSelected && (
                            <span className="text-[8px] font-mono text-[#d4af37] tracking-widest uppercase font-bold bg-[#d4af37]/10 px-1.5 py-0.2">
                              ATIVO
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT COLUMN: Candidate Dossier or Customizer Panel (2/3 width) */}
              <div className="lg:col-span-2">
                {isCustomizing ? (
                  // Customizer Container
                  <div className="bg-[#060911]/60 p-4 rounded border border-slate-800 space-y-4 animate-in fade-in duration-300">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                      <h3 className="text-xs font-bold text-[#d4af37] uppercase tracking-wider font-mono">
                        Ficha Customizada de Candidato (Novo Registro)
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsCustomizing(false)}
                        className="text-[10px] text-slate-400 hover:text-slate-200 uppercase font-mono font-bold cursor-pointer"
                      >
                        Voltar ao Dossiê
                      </button>
                    </div>
                    {/* Inner customizer form rendered dynamically inside step 1 split screen */}

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4 animate-in fade-in duration-300">
            {/* Basic Info */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-1">Dados Básicos</h3>
              
              {/* Gender Selector */}
              <div>
                <label className="text-[11px] text-slate-400 block mb-1 font-semibold">Gênero / Título do Candidato(a):</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGenero('masculino');
                      setCandidateDna(prev => ({ ...prev, gender: 'masculino' }));
                    }}
                    className={`py-1.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      genero === 'masculino'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span>👨</span> Masculino (Presidente)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGenero('feminino');
                      setCandidateDna(prev => ({ ...prev, gender: 'feminino', facialHair: 'nenhum' }));
                    }}
                    className={`py-1.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      genero === 'feminino'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span>👩</span> Feminino (Presidenta)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Nome:</label>
                  <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Sobrenome:</label>
                  <input type="text" value={sobrenome} onChange={(e) => setSobrenome(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Idade:</label>
                  <input type="number" min="35" max="100" value={idade} onChange={(e) => setIdade(parseInt(e.target.value))} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Profissão Anterior:</label>
                  <select value={profissao} onChange={(e) => setProfissao(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100">
                    {Object.values(PROFESSION_PROFILES).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.icone} {p.nome}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-4">
                    <label className="text-[11px] text-slate-400">Partido Político:</label>
                    <div className="flex items-center gap-3">
                      <label className="text-[10px] flex items-center gap-1 cursor-pointer">
                        <input type="radio" checked={partidoType === 'existente'} onChange={() => setPartidoType('existente')} className="accent-amber-500" /> Existente
                      </label>
                      <label className="text-[10px] flex items-center gap-1 cursor-pointer">
                        <input type="radio" checked={partidoType === 'novo'} onChange={() => setPartidoType('novo')} className="accent-amber-500" /> Novo
                      </label>
                    </div>
                  </div>
                  {partidoType === 'existente' ? (
                    <div className="space-y-1">
                      <select 
                        value={partido} 
                        onChange={(e) => {
                          setPartido(e.target.value);
                          setPartidoAviso(null);
                        }} 
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100"
                      >
                        {getPartidosDisponiveisParaIdeologia(ideologia).map((p) => (
                          <option key={p.sigla} value={p.sigla}>
                            {p.sigla} — {p.nome} [{p.espectroLabel}]
                          </option>
                        ))}
                      </select>
                      {partidoAviso && (
                        <p className="text-[10px] text-amber-400/90 flex items-center gap-1 mt-1">
                          <span>ℹ️</span> {partidoAviso}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                        <span>Filtro de aceitação partidária ativo</span>
                        <span className="text-emerald-400 font-medium">✓ Compatível com {IDEOLOGY_PROFILES[ideologia]?.rotuloCurto}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <input 
                        type="text" 
                        placeholder="Ex: PBR (Partido Brasileiro)" 
                        value={partidoPersonalizado} 
                        onChange={(e) => setPartidoPersonalizado(e.target.value)} 
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" 
                      />
                      <p className="text-[10px] text-slate-400">
                        Seu novo partido será registrado com diretrizes ideológicas de <span className="text-amber-400 font-semibold">{IDEOLOGY_PROFILES[ideologia]?.rotuloCurto}</span>.
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Orientação Política:</label>
                  <select 
                    value={ideologia} 
                    onChange={(e) => handleIdeologiaChange(e.target.value as Ideology)} 
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100"
                  >
                    {Object.values(IDEOLOGY_PROFILES).map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.icone} {i.nome} ({i.espectro})
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Define seus aliados naturais no Congresso e restringe os partidos que aceitam sua filiação.
                  </p>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Slogan de Campanha:</label>
                <input type="text" value={slogan} onChange={(e) => setSlogan(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" />
              </div>

              {/* Dynamic Presidential Buffs & Debuffs preview during customization */}
              <div className="pt-2">
                <PresidentialBuffsCard 
                  profissaoId={profissao} 
                  ideologiaId={ideologia} 
                  selectedPartidoSigla={partidoType === 'existente' ? partido : undefined} 
                />
              </div>
            </div>

            {/* Avatar & Photo Customization */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-1">
                <input 
                  type="checkbox" 
                  id="useCustomAvatar" 
                  checked={useCustomAvatar} 
                  onChange={(e) => {
                    setUseCustomAvatar(e.target.checked);
                    if (e.target.checked && !candidateDna) {
                      setCandidateDna(getDeterministicDNA(`${nome}_${partido}`, partido, genero, idade));
                    }
                  }} 
                  className="accent-amber-500 rounded cursor-pointer" 
                />
                <label htmlFor="useCustomAvatar" className="text-xs font-bold text-slate-200 uppercase tracking-wider cursor-pointer flex items-center gap-1.5">
                  <Palette size={14} className="text-amber-400" />
                  Personalizar Foto / Retrato do Candidato(a) (DNA Modular)
                </label>
              </div>

              {useCustomAvatar && (
                <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-4">
                  {/* Mode Tabs: Gerador de DNA vs Upload Foto Própria */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <span className="text-xs text-slate-400 font-semibold">Fonte do Retrato Oficial:</span>
                    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setAvatarMode('gerar')}
                        className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          avatarMode === 'gerar'
                            ? 'bg-amber-500 text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Palette size={13} />
                        <span>Gerador de DNA Modular</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarMode('upload');
                          if (!uploadedFoto && fileInputRef.current) {
                            fileInputRef.current.click();
                          }
                        }}
                        className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          avatarMode === 'upload'
                            ? 'bg-amber-500 text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Camera size={13} />
                        <span>Enviar Minha Foto (Upload)</span>
                      </button>
                    </div>
                  </div>

                  {avatarMode === 'gerar' ? (
                    <div className="w-full">
                      <PoliticianPortraitCustomizer
                        initialDna={candidateDna}
                        candidateName={`${nome} ${sobrenome}`.trim()}
                        partyId={partidoType === 'existente' ? partido : partidoPersonalizado}
                        gender={genero}
                        age={idade}
                        onChange={(newDna) => setCandidateDna(newDna)}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start bg-slate-950 p-4 rounded-xl border border-slate-800">
                      {/* Preview Box for Upload */}
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <div className="w-32 h-32 rounded-2xl bg-slate-900 border-2 border-amber-500/60 flex-shrink-0 overflow-hidden shadow-lg relative group">
                          {uploadedFoto ? (
                            <img src={uploadedFoto} alt="Retrato do Presidente" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-2 text-center text-xs">
                              <Camera size={28} className="mb-1 text-slate-600" />
                              <span>Nenhuma foto enviada</span>
                            </div>
                          )}
                          {uploadedFoto && (
                            <button
                              type="button"
                              onClick={() => {
                                setUploadedFoto(null);
                                setAvatarMode('gerar');
                              }}
                              className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-rose-950/90 text-rose-300 border border-rose-700 hover:scale-110 transition-transform cursor-pointer shadow-md"
                              title="Remover foto e voltar ao gerador de DNA"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium text-center">
                          {uploadedFoto ? '📸 Foto Própria Ativa' : 'Aguardando Upload'}
                        </span>
                      </div>

                      <div className="flex-1 w-full space-y-3">
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          accept="image/*" 
                          onChange={handleFileUpload} 
                          className="hidden" 
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-200 block mb-1">
                            Coloque sua própria foto na campanha presidencial
                          </span>
                          <p className="text-[11px] text-slate-400 mb-2">
                            Envie um arquivo de imagem (JPEG, PNG ou WEBP) do seu computador ou celular para se colocar como candidato(a) no jogo!
                          </p>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md active:scale-95"
                          >
                            <Upload size={14} />
                            <span>Escolher Foto do Computador / Celular</span>
                          </button>
                        </div>

                        <div className="pt-2 border-t border-slate-800/80">
                          <label className="text-[10px] text-slate-400 block mb-1">Ou colar Link / URL de foto pública:</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="https://exemplo.com/minha-foto.jpg"
                              value={urlInput}
                              onChange={(e) => setUrlInput(e.target.value)}
                              className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                            />
                            <button
                              type="button"
                              onClick={handleApplyUrl}
                              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-xs rounded border border-slate-700 cursor-pointer"
                            >
                              Aplicar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      ) : (
          // Dossiê Presidencial Completo (Coluna Principal)
          (() => {
            const currentScenario = PRESET_SCENARIOS.find(s => s.id === selectedScenarioId) || PRESET_SCENARIOS[0];
            const pres = currentScenario.presidenteDefault;
            
            // Fetch profession and ideology for buffs card extraction
            const prof = PROFESSION_PROFILES['politico']; // Preset is always 'politico'
            const ideo = IDEOLOGY_PROFILES[pres.ideologia] || IDEOLOGY_PROFILES['centro'];
            const partidosCompativeis = getPartidosDisponiveisParaIdeologia(pres.ideologia as any);

            // Combine buffs and debuffs to show in two clean columns
            const combinedBuffs = [...(prof.buffs || []), ...(ideo.buffs || [])];
            const combinedDebuffs = [...(prof.debuffs || []), ...(ideo.debuffs || [])];

            return (
              <div className="bg-[#0c101d] rounded-sm border-2 border-[#d4af37]/25 p-5 sm:p-6 space-y-5 shadow-xl relative overflow-hidden animate-in fade-in duration-300">
                {/* Background subtle watermarked crest */}
                <div className="absolute right-[-40px] top-[-45px] text-[180px] text-slate-900/10 pointer-events-none font-bold select-none font-mono">
                  BR
                </div>

                {/* Top Header Card */}
                <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start border-b border-slate-800 pb-4">
                  {/* Medium-large highlight photo with dual gold border */}
                  <div className="relative shrink-0">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-sm bg-slate-950 p-1 border-2 border-[#d4af37]/50 shadow-2xl relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                      {pres.foto.startsWith('http') ? (
                        <img src={pres.foto} alt={pres.nome} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="flex items-center justify-center w-full h-full text-4xl">{pres.foto}</span>
                      )}
                    </div>
                    <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 bg-rose-950/90 border border-rose-500/40 text-rose-300 font-mono text-[8px] tracking-widest uppercase px-1.5 py-0.5 rounded-sm z-20">
                      RESTRITO
                    </span>
                  </div>

                  <div className="text-center sm:text-left space-y-1.5 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 justify-center sm:justify-start">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#d4af37]/90 bg-[#d4af37]/10 px-2 py-0.5 rounded-sm border border-[#d4af37]/20">
                        DOSSIÊ GOVERNAMENTAL #2026-{currentScenario.id.toUpperCase().slice(0, 4)}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black font-cinzel text-slate-100 tracking-wider">
                      {pres.nome} {pres.sobrenome}
                    </h3>
                    <p className="text-sm font-bold text-amber-300 font-serif italic">
                      "{pres.slogan}"
                    </p>
                    <p className="text-xs text-[#d4af37] uppercase font-mono tracking-wider font-bold">
                      Mandato: <span className="text-slate-100 font-sans font-normal normal-case italic">"{currentScenario.subtitulo}"</span>
                    </p>
                  </div>
                </div>

                {/* Navigation Tabs (Matte Metal styled) */}
                <div className="flex flex-wrap border-b border-slate-800">
                  {(['bio', 'apoio', 'buffs'] as const).map((tab) => {
                    const labels = {
                      bio: 'Biografia & Ideologia',
                      apoio: 'Apoio Político Inicial',
                      buffs: 'Buffs & Debuffs da Chapa'
                    };
                    const isActive = dossierTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setDossierTab(tab);
                        }}
                        className={`px-4 py-2 text-xs font-bold uppercase tracking-wider font-mono border-t border-x -mb-px transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#060911]/90 text-[#d4af37] border-[#d4af37]/30 border-b-transparent'
                            : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
                        }`}
                      >
                        {labels[tab]}
                      </button>
                    );
                  })}
                </div>

                {/* TAB CONTENTS */}
                <div className="min-h-[220px] pt-1">
                  {dossierTab === 'bio' && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div>
                        <span className="text-[10px] font-mono text-[#d4af37] uppercase font-bold tracking-wider block mb-1">
                          Resumo Histórico do Candidato:
                        </span>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-serif">
                          {currentScenario.descricao}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/60">
                        <div className="space-y-1 bg-[#060911]/40 p-2.5 rounded border border-slate-800/80">
                          <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-wider block">
                            Orientação Político-Ideológica
                          </span>
                          <strong className="text-xs text-[#d4af37] block font-sans">
                            {ideo.icone} {ideo.nome}
                          </strong>
                          <span className="text-[10px] text-slate-400 block font-mono leading-tight">
                            Espectro: {ideo.espectro.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>

                        <div className="space-y-1 bg-[#060911]/40 p-2.5 rounded border border-slate-800/80">
                          <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-wider block">
                            Partido de Filiação Principal
                          </span>
                          <strong className="text-xs text-[#d4af37] block font-mono font-black">
                            {pres.partido}
                          </strong>
                          <span className="text-[10px] text-slate-400 block leading-tight">
                            Reputação: <span className="text-slate-300 italic">"{pres.reputacao || 'Membro do Partido'}"</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800/60">
                        <span className="text-[9px] font-mono text-[#d4af37] uppercase font-bold block mb-1">
                          Legendas Estatutariamente Compatíveis no Congresso:
                        </span>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {partidosCompativeis.map((p) => {
                            const isSelf = p.sigla === pres.partido;
                            return (
                              <span 
                                key={p.sigla} 
                                className={`text-[9px] px-2 py-0.5 rounded-sm border font-mono font-bold tracking-wider ${
                                  isSelf
                                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                                    : 'bg-slate-950 border-slate-850 text-slate-400'
                                }`}
                              >
                                {p.sigla}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {dossierTab === 'apoio' && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div>
                        <span className="text-[10px] font-mono text-[#d4af37] uppercase font-bold tracking-wider block mb-1.5">
                          Composição Legislativa Inicial no Congresso:
                        </span>
                        
                        <div className="grid grid-cols-3 gap-2.5 text-center pt-1">
                          <div className="bg-emerald-950/20 border border-emerald-900/40 p-2 rounded">
                            <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold block">
                              Base do Governo
                            </span>
                            <strong className="text-base font-mono text-emerald-300 block font-black pt-0.5">
                              {currentScenario.modificadores.baseCongresso} dep.
                            </strong>
                            <span className="text-[8px] text-emerald-500/80 font-mono block">
                              Aliados fiéis
                            </span>
                          </div>

                          <div className="bg-[#060911]/80 border border-slate-800 p-2 rounded">
                            <span className="text-[9px] font-mono text-slate-400 uppercase font-bold block">
                              Independentes / Centrão
                            </span>
                            <strong className="text-base font-mono text-slate-300 block font-black pt-0.5">
                              {513 - currentScenario.modificadores.baseCongresso - currentScenario.modificadores.oposicaoCongresso} dep.
                            </strong>
                            <span className="text-[8px] text-slate-500 font-mono block">
                              Suscetíveis a cargos
                            </span>
                          </div>

                          <div className="bg-rose-950/20 border border-rose-900/40 p-2 rounded">
                            <span className="text-[9px] font-mono text-rose-400 uppercase font-bold block">
                              Oposição Declarada
                            </span>
                            <strong className="text-base font-mono text-rose-300 block font-black pt-0.5">
                              {currentScenario.modificadores.oposicaoCongresso} dep.
                            </strong>
                            <span className="text-[8px] text-rose-500/80 font-mono block">
                              Veto-override agressivo
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800/60">
                        <span className="text-[10px] font-mono text-[#d4af37] uppercase font-bold tracking-wider block mb-2">
                          Ficha Macroeconômica na Transição Presidencial:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                          <div className="bg-slate-950 p-2 rounded border border-slate-850">
                            <span className="text-[8px] text-slate-400 uppercase font-mono block">PIB Inicial</span>
                            <strong className="text-xs font-mono text-slate-100 font-bold">+{currentScenario.modificadores.pibGrowth}%</strong>
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-slate-850">
                            <span className="text-[8px] text-slate-400 uppercase font-mono block">Inflação</span>
                            <strong className="text-xs font-mono text-slate-100 font-bold">{currentScenario.modificadores.inflation}% a.a.</strong>
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-slate-850">
                            <span className="text-[8px] text-slate-400 uppercase font-mono block">Taxa Selic</span>
                            <strong className="text-xs font-mono text-slate-100 font-bold">{currentScenario.modificadores.selic}% a.a.</strong>
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-slate-850">
                            <span className="text-[8px] text-slate-400 uppercase font-mono block">Câmbio Oficial</span>
                            <strong className="text-xs font-mono text-slate-100 font-bold">R$ {currentScenario.modificadores.dolar.toFixed(2)}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {dossierTab === 'buffs' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-200">
                      {/* Coluna Verde Sóbrio: Vantagens (Buffs) */}
                      <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-sm space-y-2.5">
                        <div className="text-emerald-400 font-mono text-[11px] tracking-wider uppercase font-bold border-b border-emerald-500/20 pb-1.5 mb-1 flex items-center gap-1.5">
                          <span>✓</span> VANTAGENS DA CHAPA
                        </div>
                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-0.5">
                          {combinedBuffs.map((b, idx) => {
                            const pill = parseToStatPill(b, 'buff');
                            return (
                              <div key={idx} className="space-y-0.5 text-left" title={pill.original}>
                                <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-sans font-bold">
                                  <span>{pill.icon || '▪'}</span>
                                  <span>{pill.label}</span>
                                </div>
                                <p className="text-[10px] text-slate-400 leading-tight pl-4">
                                  {pill.original.split(':')[1]?.trim() || pill.original}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Coluna Vermelha Executivo: Desvantagens (Debuffs) */}
                      <div className="bg-rose-950/20 border border-rose-900/30 p-4 rounded-sm space-y-2.5">
                        <div className="text-rose-400 font-mono text-[11px] tracking-wider uppercase font-bold border-b border-rose-500/20 pb-1.5 mb-1 flex items-center gap-1.5">
                          <span>⚠</span> DESVANTAGENS DA CHAPA
                        </div>
                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-0.5">
                          {combinedDebuffs.map((d, idx) => {
                            const pill = parseToStatPill(d, 'debuff');
                            return (
                              <div key={idx} className="space-y-0.5 text-left" title={pill.original}>
                                <div className="flex items-center gap-1.5 text-xs text-rose-300 font-sans font-bold">
                                  <span>{pill.icon || '▪'}</span>
                                  <span>{pill.label}</span>
                                </div>
                                <p className="text-[10px] text-slate-400 leading-tight pl-4">
                                  {pill.original.split(':')[1]?.trim() || pill.original}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()
        )}
      </div>
    </div>
  </div>
)}

        {step === 2 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-950/90 border border-indigo-500/50 text-xl flex items-center justify-center mx-auto shadow-inner text-indigo-400">
                <Compass size={22} />
              </div>
              <h2 className="text-2xl font-bold font-cinzel text-slate-100">
                Plano de Governo & Diretrizes Estratégicas
              </h2>
              <p className="text-xs text-slate-400 max-w-2xl mx-auto">
                Para vencer as eleições, você firmou compromissos perante o eleitorado. Selecione <strong>exatamente 3 propostas</strong> que ditarão os rumos da sua presidência. Cada diretriz concede <strong>bônus permanentes (buffs)</strong>, impõe <strong>custos de governabilidade (debuffs)</strong> e exige uma meta audaciosa ao fim dos 4 anos.
              </p>
            </div>

            {/* 3 Selected Slots Visualizer */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Target size={14} className="text-indigo-400" />
                  Eixos Estratégicos Selecionados ({selectedPromises.length} / 3)
                </span>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  selectedPromises.length === 3 
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' 
                    : 'bg-amber-950/80 text-amber-300 border border-amber-800'
                }`}>
                  {selectedPromises.length === 3 ? 'Plano de Governo Completo!' : `Faltam ${3 - selectedPromises.length} proposta(s)`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[0, 1, 2].map((slotIdx) => {
                  const promiseId = selectedPromises[slotIdx];
                  const p = promiseId ? AVAILABLE_PROMISES.find(item => item.id === promiseId) : null;

                  if (p) {
                    return (
                      <div 
                        key={slotIdx}
                        className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-500/60 flex items-center justify-between text-xs group"
                      >
                        <div className="flex items-center gap-2 min-w-0 pr-1">
                          <span className="text-base shrink-0">{p.icone}</span>
                          <div className="truncate">
                            <span className="text-[10px] text-indigo-400 font-bold uppercase block">Eixo #{slotIdx + 1}</span>
                            <span className="font-bold text-slate-100 truncate block">{p.titulo}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTogglePromise(p.id)}
                          className="text-slate-400 hover:text-rose-400 p-1 rounded hover:bg-slate-800/80 transition-colors shrink-0"
                          title="Remover proposta"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div 
                      key={slotIdx}
                      className="p-2.5 rounded-lg border border-dashed border-slate-800 bg-slate-900/30 flex items-center justify-center text-slate-500 text-xs text-center"
                    >
                      <span>+ Escolha o {slotIdx + 1}º Eixo</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <span className="text-slate-500 text-[11px] font-medium flex items-center gap-1 mr-1 shrink-0">
                <Filter size={12} /> Categoria:
              </span>
              {(['Todas', 'Economia', 'Social', 'Institucional', 'Segurança & Setorial'] as const).map(cat => {
                const count = cat === 'Todas' 
                  ? AVAILABLE_PROMISES.length 
                  : AVAILABLE_PROMISES.filter(p => p.categoria === cat).length;
                const isActive = promiseCategory === cat;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setPromiseCategory(cat);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
                      isActive 
                        ? 'bg-indigo-600 text-white shadow-sm' 
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className={`text-[10px] px-1 rounded-full ${isActive ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-900 text-slate-500'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Promises Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[50vh] overflow-y-auto pr-1">
              {AVAILABLE_PROMISES
                .filter(p => promiseCategory === 'Todas' || p.categoria === promiseCategory)
                .map(promise => {
                  const isSelected = selectedPromises.includes(promise.id);
                  const selectionIndex = selectedPromises.indexOf(promise.id);
                  const isLimitReached = selectedPromises.length >= 3 && !isSelected;

                  return (
                    <div 
                      key={promise.id} 
                      onClick={() => {
                        if (!isLimitReached || isSelected) {
                          handleTogglePromise(promise.id);
                        }
                      }}
                      className={`p-3 rounded-md border transition-all h-[180px] flex flex-col justify-between relative cursor-pointer select-none group overflow-hidden ${
                        isSelected 
                          ? 'border-2 border-amber-500 bg-amber-950/20 shadow-md shadow-amber-500/10' 
                          : isLimitReached
                            ? 'bg-[#04060b]/50 border-slate-900 opacity-50 cursor-not-allowed'
                            : 'bg-[#070a12] border-slate-800/80 hover:border-[#d4af37]/30 hover:bg-[#0c101d]'
                      }`}
                    >
                      {/* Top Info Layout */}
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-xl shrink-0 p-1 rounded bg-[#020408] border border-slate-800/60">
                              {promise.icone}
                            </span>
                            <div className="truncate">
                              <strong className="text-[12px] text-slate-100 font-bold block truncate leading-none">
                                {promise.titulo}
                              </strong>
                              <span className="text-[9px] text-slate-400 block truncate font-sans font-medium mt-1">
                                {promise.categoria}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Info icon hint */}
                            <span className="text-slate-500 hover:text-amber-400 text-[10px] px-1 font-mono transition-colors" title="Passe o mouse para ler a descrição detalhada e efeitos">
                              [ℹ]
                            </span>
                            {isSelected && (
                              <span className="text-amber-400 bg-amber-950/40 border border-amber-500/40 rounded-full p-0.5 shadow-sm" title={`Selecionado: Eixo #${selectionIndex + 1}`}>
                                <Check size={11} strokeWidth={3} />
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Subtitle / Meta */}
                        <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 border-b border-slate-800/50 pb-1 mt-0.5">
                          <span className="truncate max-w-[120px]" title={promise.subtitulo}>{promise.subtitulo}</span>
                          <span className="text-amber-400 font-bold shrink-0" title={`Meta aos 48 meses: ${promise.alvoFormatado}`}>
                            🎯 {promise.alvoFormatado}
                          </span>
                        </div>
                      </div>

                      {/* Stat Badges Footer (1 Linha) */}
                      <div className="flex flex-wrap gap-1 mt-auto overflow-hidden max-h-[46px] w-full pt-1 border-t border-slate-800/40">
                        {/* Buffs */}
                        {promise.buffs.map((b, i) => {
                          const pill = parseToStatPill(b, 'buff');
                          return (
                            <span
                              key={`buff-${i}`}
                              title={pill.original}
                              className="bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 font-mono text-[9px] px-1 py-0.2 rounded-sm shrink-0 flex items-center gap-0.5 select-none hover:bg-emerald-900/30 transition-colors"
                            >
                              {pill.icon && <span className="scale-75">{pill.icon}</span>}
                              <span>{pill.label}</span>
                            </span>
                          );
                        })}

                        {/* Debuffs */}
                        {promise.debuffs.map((d, i) => {
                          const pill = parseToStatPill(d, 'debuff');
                          return (
                            <span
                              key={`debuff-${i}`}
                              title={pill.original}
                              className="bg-rose-950/40 border border-rose-800/40 text-rose-400 font-mono text-[9px] px-1 py-0.2 rounded-sm shrink-0 flex items-center gap-0.5 select-none hover:bg-rose-900/30 transition-colors"
                            >
                              {pill.icon && <span className="scale-75">{pill.icon}</span>}
                              <span>{pill.label}</span>
                            </span>
                          );
                        })}
                      </div>

                      {/* Hover Context Tooltip Overlay (Internal, Zero-clipping) */}
                      <div className="absolute inset-0 bg-[#070a12]/98 border border-[#d4af37]/40 rounded-md p-2.5 text-[10px] leading-relaxed text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30 pointer-events-none flex flex-col justify-between overflow-y-auto no-scrollbar">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 border-b border-slate-800 pb-1">
                            <span className="text-sm shrink-0">{promise.icone}</span>
                            <span className="font-bold font-sans text-amber-400 truncate text-[11px]">{promise.titulo}</span>
                          </div>
                          <p className="text-slate-300 font-sans leading-snug">{promise.descricao}</p>
                        </div>

                        <div className="space-y-1 mt-1 border-t border-slate-800/60 pt-1 shrink-0">
                          {promise.efeitoImediatoDescricao && (
                            <div className="text-[9px] leading-none">
                              <strong className="text-amber-400 font-mono">⚡ Partida: </strong>
                              <span className="text-slate-400">{promise.efeitoImediatoDescricao}</span>
                            </div>
                          )}
                          {promise.efeitoMensalDescricao && (
                            <div className="text-[9px] leading-none mt-1">
                              <strong className="text-sky-400 font-mono">📅 Mensal: </strong>
                              <span className="text-slate-400">{promise.efeitoMensalDescricao}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Start Action */}

        <div className="flex items-center justify-end gap-3 pt-2">
          {onClose && (
            <button
              onClick={step === 1 ? onClose : () => setStep(1)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              {step === 1 ? 'Cancelar' : 'Voltar'}
            </button>
          )}
          <button
            onClick={handleStart}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-bold text-sm shadow-xl cursor-pointer transition-all active:scale-95 ${
              step === 2 && selectedPromises.length !== 3
                ? 'bg-slate-700 text-slate-400 border border-slate-600 cursor-not-allowed opacity-80'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
            }`}
          >
            <Play size={16} className="fill-current" />
            <span>
              {step === 1 
                ? 'Avançar para Propostas' 
                : selectedPromises.length === 3 
                  ? 'Subir a Rampa do Planalto' 
                  : `Selecione 3 Promessas (${selectedPromises.length}/3)`}
            </span>
          </button>
        </div>
      </div>

      {/* Popover de Dossiê Flutuante ao passar o mouse */}
      {step === 1 && <CandidateHoverDossier candidate={hoveredCandidate} />}
    </div>
  );
};
