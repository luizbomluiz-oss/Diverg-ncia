import React, { useState, useRef } from 'react';
import { PRESET_SCENARIOS } from '../data/scenarios';
import { Ideology, CampaignPromise, PromiseType, AVAILABLE_PROMISES } from '../types';
import { 
  IDEOLOGY_PROFILES, 
  PROFESSION_PROFILES, 
  getPartidosDisponiveisParaIdeologia, 
  isPartidoCompativelComIdeologia 
} from '../data/politicalProfiles';
import { PresidentialBuffsCard } from './PresidentialBuffsCard';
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
  Layers
} from 'lucide-react';

interface NewGameModalProps {
  onStartGame: (scenarioId: string, customData?: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: Ideology;
    slogan: string;
    foto?: string;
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
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('frente_ampla_equilibrio');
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
  const [skinColor, setSkinColor] = useState<string>('edb98a');
  const [hairType, setHairType] = useState<string>('shortRound');
  const [hairColor, setHairColor] = useState<string>('2c1b18');
  const [facialHair, setFacialHair] = useState<string>('blank');
  const [clothesColor, setClothesColor] = useState<string>('262e33');
  const [clothingStyle, setClothingStyle] = useState<string>('blazerAndShirt');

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

  const getAvatarUrl = () => {
    if (avatarMode === 'upload' && uploadedFoto) {
      return uploadedFoto;
    }

    let url = `https://api.dicebear.com/9.x/avataaars/svg?skinColor=${skinColor}&hairColor=${hairColor}&clothing=${clothingStyle}&clothesColor=${clothesColor}&eyes=default&mouth=smile`;
    if (hairType === 'noHair') {
      url += '&topProbability=0';
    } else {
      url += `&top=${hairType}`;
    }

    if (genero === 'feminino' || facialHair === 'blank') {
      url += '&facialHairProbability=0';
    } else {
      url += `&facialHair=${facialHair}&facialHairProbability=100&facialHairColor=${hairColor}`;
    }
    return url;
  };

  const handleExportAvatar = async () => {
    const avatarUrl = getAvatarUrl();
    try {
      const response = await fetch(avatarUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const isSvg = avatarUrl.includes('/svg') || blob.type.includes('svg');
      a.download = `candidato-oficial-${nome ? nome.toLowerCase().replace(/\s+/g, '-') : 'presidente'}.${isSvg ? 'svg' : 'png'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      window.open(avatarUrl, '_blank');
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
      const customAvatarUrl = getAvatarUrl();
      customData = {
        nome,
        sobrenome,
        partido: finalPartido,
        ideologia,
        slogan,
        idade,
        foto: useCustomAvatar ? customAvatarUrl : undefined,
        profissao,
        corPele: skinColor,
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
          corPele: 'edb98a',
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
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className={`bg-slate-900 rounded-2xl border border-amber-500/50 p-5 sm:p-7 w-full shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto transition-all duration-300 ${
        step === 2 ? 'max-w-5xl' : 'max-w-2xl'
      }`}>
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-950/90 border border-amber-500/50 text-2xl flex items-center justify-center mx-auto shadow-inner">
            🇧🇷
          </div>
          <span className="text-xs uppercase font-mono tracking-widest text-amber-400 font-bold block">
            Palácio do Planalto &bull; Brasília, DF
          </span>
          <h2 className="text-2xl font-bold font-cinzel text-slate-100">
            PLANALTO: Simulador da Presidência do Brasil
          </h2>
          <p className="text-xs text-slate-400 max-w-lg mx-auto">
            Governe a República por 4 anos. Enfrente 513 deputados, 27 governadores, pressões da economia e o termômetro das redes sociais.
          </p>
        </div>

        {/* Preset Scenarios Selector */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
            Escolha o Cenário do Seu Mandato:
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PRESET_SCENARIOS.map((scen) => (
              <div
                key={scen.id}
                onClick={() => {
                  sound.playClick();
                  handleSelectScenario(scen.id);
                }}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1.5 ${
                  selectedScenarioId === scen.id
                    ? 'bg-amber-500/10 border-amber-500 shadow-md'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-slate-800 border border-slate-700">
                      {scen.presidenteDefault.foto.startsWith('http') ? (
                        <img src={scen.presidenteDefault.foto} alt={scen.nome} className="w-full h-full object-cover" />
                      ) : (
                        <span className="flex items-center justify-center w-full h-full text-lg">{scen.presidenteDefault.foto}</span>
                      )}
                    </div>
                    <strong className="text-xs sm:text-sm text-slate-100">{scen.nome}</strong>
                  </div>
                  <span className={`text-[10px] font-mono uppercase px-1.5 py-0.2 rounded ${
                    scen.dificuldade === 'hardcore' ? 'bg-rose-950 text-rose-300' : 'bg-emerald-950 text-emerald-300'
                  }`}>
                    {scen.dificuldade}
                  </span>
                </div>

                <p className="text-[11px] text-amber-400/90 font-medium">
                  {scen.subtitulo}
                </p>

                <p className="text-[10px] text-slate-400 line-clamp-2">
                  {scen.descricao}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Presidential Buffs & Debuffs preview for Preset Scenario */}
        {!isCustomizing && (
          <div className="pt-1">
            <PresidentialBuffsCard 
              profissaoId="politico" 
              ideologiaId={PRESET_SCENARIOS.find(s => s.id === selectedScenarioId)?.presidenteDefault.ideologia || 'centro'} 
              selectedPartidoSigla={PRESET_SCENARIOS.find(s => s.id === selectedScenarioId)?.presidenteDefault.partido} 
            />
          </div>
        )}

        {/* Toggle Customization */}
        <div className="pt-1">
          <button
            onClick={() => setIsCustomizing(!isCustomizing)}
            className="flex items-center gap-2 text-xs text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
          >
            <SlidersHorizontal size={14} />
            <span>{isCustomizing ? 'Ocultar Personalização' : 'Personalizar Presidente & Partido'}</span>
          </button>
        </div>

{/* Customization Fields */}
        {isCustomizing && (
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
                      if (!['shortRound', 'shortFlat', 'sides', 'theCaesar', 'shortWaved', 'dreads01', 'fro', 'noHair'].includes(hairType)) {
                        setHairType('shortRound');
                      }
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
                      setFacialHair('blank');
                      if (!['straight01', 'straight02', 'longButNotTooLong', 'miaWallace', 'curly', 'curvy', 'frida', 'fro', 'bun', 'dreads01', 'shortWaved', 'shortRound', 'noHair'].includes(hairType)) {
                        setHairType('straight01');
                      }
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
                <input type="checkbox" id="useCustomAvatar" checked={useCustomAvatar} onChange={(e) => setUseCustomAvatar(e.target.checked)} className="accent-amber-500 rounded cursor-pointer" />
                <label htmlFor="useCustomAvatar" className="text-xs font-bold text-slate-200 uppercase tracking-wider cursor-pointer flex items-center gap-1.5">
                  <User size={14} className="text-amber-400" />
                  Personalizar Foto / Retrato do Candidato(a)
                </label>
              </div>

              {useCustomAvatar && (
                <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
                  {/* Mode Tabs: Avatar Vetorial vs Upload Foto Própria */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <span className="text-[11px] text-slate-400 font-semibold">Fonte da Imagem:</span>
                    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setAvatarMode('gerar')}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                          avatarMode === 'gerar'
                            ? 'bg-amber-500 text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <SlidersHorizontal size={12} />
                        <span>Gerar Avatar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarMode('upload');
                          if (!uploadedFoto && fileInputRef.current) {
                            fileInputRef.current.click();
                          }
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                          avatarMode === 'upload'
                            ? 'bg-amber-500 text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Camera size={12} />
                        <span>Enviar Minha Foto (Upload)</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                    {/* Preview Box */}
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <div className="w-28 h-28 rounded-2xl bg-slate-950 border-2 border-amber-500/60 flex-shrink-0 overflow-hidden shadow-lg relative group">
                        <img src={getAvatarUrl()} alt="Retrato do Presidente" className="w-full h-full object-cover" />
                        {avatarMode === 'upload' && uploadedFoto && (
                          <button
                            type="button"
                            onClick={() => {
                              setUploadedFoto(null);
                              setAvatarMode('gerar');
                            }}
                            className="absolute top-1 right-1 p-1 rounded-full bg-rose-950/90 text-rose-300 border border-rose-700 hover:scale-110 transition-transform cursor-pointer shadow-md"
                            title="Remover foto e voltar ao avatar vetorial"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium text-center">
                        {avatarMode === 'upload' && uploadedFoto ? '📸 Foto Própria Ativa' : '🎨 Avatar Vetorial'}
                      </span>
                      <button
                        type="button"
                        onClick={handleExportAvatar}
                        className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                        title="Baixar a foto/avatar do candidato para seu computador ou celular"
                      >
                        <Download size={12} />
                        <span>Exportar Foto</span>
                      </button>
                    </div>

                    {/* Controls based on selected mode */}
                    {avatarMode === 'upload' ? (
                      <div className="flex-1 w-full space-y-3 bg-slate-950 p-3 rounded-lg border border-slate-800">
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
                            Envie um arquivo de foto do seu computador ou celular para se colocar como candidato(a) no jogo!
                          </p>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md active:scale-95"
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
                              className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-100 placeholder-slate-600"
                            />
                            <button
                              type="button"
                              onClick={handleApplyUrl}
                              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-xs rounded border border-slate-700 cursor-pointer"
                            >
                              Aplicar
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 flex-1 w-full">
                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">Tom de Pele:</label>
                          <select value={skinColor} onChange={(e) => setSkinColor(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                            <option value="ffdbb4">Muito Clara</option>
                            <option value="edb98a">Clara</option>
                            <option value="f8d25c">Amarelada</option>
                            <option value="d08b5b">Parda</option>
                            <option value="ae5d29">Morena Escura</option>
                            <option value="614335">Negra</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">Cabelo / Penteado:</label>
                          <select value={hairType} onChange={(e) => setHairType(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                            {genero === 'feminino' ? (
                              <>
                                <option value="straight01">Longo Liso Executivo</option>
                                <option value="straight02">Longo Ondulado</option>
                                <option value="longButNotTooLong">Médio Liso Elegante</option>
                                <option value="miaWallace">Chanel com Franja</option>
                                <option value="bob">Corte Bob Curto</option>
                                <option value="bun">Coque Presidencial Elegante</option>
                                <option value="curly">Cacheado Volumoso</option>
                                <option value="curvy">Volumoso Ondulado</option>
                                <option value="bigHair">Cabelo Armado Volumoso</option>
                                <option value="fro">Afro Power</option>
                                <option value="froBand">Afro com Tiara</option>
                                <option value="dreads01">Dreads Longos</option>
                                <option value="shortWaved">Curto Ondulado</option>
                                <option value="shortRound">Curto Moderno</option>
                                <option value="noHair">Careca / Raspado</option>
                              </>
                            ) : (
                              <>
                                <option value="shortRound">Curto Clássico Executivo</option>
                                <option value="shortFlat">Curto Militar / Flat</option>
                                <option value="sides">Curto nas Laterais</option>
                                <option value="theCaesar">Caesar / Franja</option>
                                <option value="shortWaved">Curto Ondulado</option>
                                <option value="dreads01">Dreads</option>
                                <option value="fro">Afro</option>
                                <option value="noHair">Careca / Raspado</option>
                              </>
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">Cor do Cabelo:</label>
                          <select value={hairColor} onChange={(e) => setHairColor(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                            <option value="2c1b18">Preto</option>
                            <option value="4a3123">Castanho Escuro</option>
                            <option value="724133">Castanho Claro</option>
                            <option value="d6b370">Loiro</option>
                            <option value="b55239">Ruivo</option>
                            <option value="e8e1e1">Grisalho / Branco</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">Traje Social (Terno / Blazer):</label>
                          <select value={clothingStyle} onChange={(e) => setClothingStyle(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                            <option value="blazerAndShirt">👔 Terno / Blazer & Camisa Social</option>
                            <option value="blazerAndSweater">🧥 Blazer & Gola Social</option>
                            <option value="collarAndSweater">👔 Esporte Fino com Colarinho</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">Cor do Terno / Blazer:</label>
                          <select value={clothesColor} onChange={(e) => setClothesColor(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                            <option value="262e33">⬛ Preto / Grafite Executivo</option>
                            <option value="25557c">🟦 Azul Marinho Presidencial</option>
                            <option value="51415a">🟪 Vinho / Bordô Nobre</option>
                            <option value="3c4f5c">🟩 Azul Petróleo / Slate</option>
                            <option value="929598">🩶 Cinza Clássico</option>
                            <option value="e6e6e6">⬜ Off-White / Branco</option>
                          </select>
                        </div>

                        {genero === 'masculino' && (
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">Barba / Rosto:</label>
                            <select value={facialHair} onChange={(e) => setFacialHair(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                              <option value="blank">Sem Barba</option>
                              <option value="beardLight">Barba Rala</option>
                              <option value="beardMedium">Barba Média</option>
                              <option value="beardMajestic">Barba Cheia</option>
                              <option value="moustacheMagnum">Bigode</option>
                            </select>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>
        )}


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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[48vh] overflow-y-auto pr-1">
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
                      className={`p-4 rounded-xl border transition-all space-y-3 relative cursor-pointer select-none ${
                        isSelected 
                          ? 'bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/40 shadow-lg' 
                          : isLimitReached
                            ? 'bg-slate-950/50 border-slate-850 opacity-60 hover:opacity-75 cursor-not-allowed'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                      }`}
                    >
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0 p-1.5 rounded-lg bg-slate-900 border border-slate-800 shadow-inner">
                            {promise.icone}
                          </span>
                          <div>
                            <strong className="text-sm text-slate-100 font-bold block leading-snug">
                              {promise.titulo}
                            </strong>
                            <span className="text-[11px] text-indigo-300 font-medium block">
                              {promise.subtitulo}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <span className="bg-indigo-600 text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow shrink-0 flex items-center gap-1">
                            <Check size={11} strokeWidth={3} /> Eixo #{selectionIndex + 1}
                          </span>
                        )}
                      </div>

                      {/* Meta Target & Category */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 border border-slate-700">
                          {promise.categoria}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950/50 text-amber-300 border border-amber-800/70 flex items-center gap-1">
                          <Target size={10} /> Meta aos 48 Meses: {promise.alvoFormatado}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {promise.descricao}
                      </p>

                      {/* Buffs & Debuffs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {/* Buffs */}
                        <div className="p-2.5 rounded bg-emerald-950/20 border border-emerald-900/60 space-y-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1 font-mono">
                            <ArrowUpRight size={12} /> Bônus (Buffs)
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {promise.buffs.map((b, i) => {
                              const pill = parseToStatPill(b, 'buff');
                              return (
                                <span
                                  key={i}
                                  title={pill.original}
                                  className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 font-mono text-xs px-2.5 py-1 rounded cursor-help flex items-center gap-1 hover:bg-emerald-900/40 transition-colors select-none"
                                >
                                  {pill.icon && <span>{pill.icon}</span>}
                                  <span>{pill.label}</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        {/* Debuffs */}
                        <div className="p-2.5 rounded bg-rose-950/20 border border-rose-900/60 space-y-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1 font-mono">
                            <ArrowDownRight size={12} /> Preço Político (Debuffs)
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {promise.debuffs.map((d, i) => {
                              const pill = parseToStatPill(d, 'debuff');
                              return (
                                <span
                                  key={i}
                                  title={pill.original}
                                  className="bg-rose-950/40 border border-rose-500/30 text-rose-400 font-mono text-xs px-2.5 py-1 rounded cursor-help flex items-center gap-1 hover:bg-rose-900/40 transition-colors select-none"
                                >
                                  {pill.icon && <span>{pill.icon}</span>}
                                  <span>{pill.label}</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Gameplay Dynamics */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5 text-[10px]">
                        <div className="p-1.5 rounded bg-slate-900/80 border border-slate-800">
                          <span className="text-amber-400 font-bold flex items-center gap-1">
                            <Zap size={10} /> Largada (Imediato)
                          </span>
                          <span className="text-slate-400 leading-tight block mt-0.5">{promise.efeitoImediatoDescricao}</span>
                        </div>
                        <div className="p-1.5 rounded bg-slate-900/80 border border-slate-800">
                          <span className="text-sky-400 font-bold flex items-center gap-1">
                            <SlidersHorizontal size={10} /> Mensal (Contínuo)
                          </span>
                          <span className="text-slate-400 leading-tight block mt-0.5">{promise.efeitoMensalDescricao}</span>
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
    </div>
  );
};
