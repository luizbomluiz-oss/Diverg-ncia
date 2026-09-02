import React, { useState } from 'react';
import { PRESET_SCENARIOS } from '../data/scenarios';
import { Ideology, CampaignPromise, PromiseType, AVAILABLE_PROMISES } from '../types';
import { sound } from '../utils/audio';
import { 
  Play, 
  User, 
  Flag, 
  Compass, 
  Sparkles, 
  Shield, 
  SlidersHorizontal,
  Flame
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
    promessas: string[]; // store just IDs or the full objects. Let's pass the full objects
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

const [nome, setNome] = useState('Luís Inácio');
  const [sobrenome, setSobrenome] = useState('da Silva Souza');
  const [partido, setPartido] = useState('PT');
  const [ideologia, setIdeologia] = useState<Ideology>('social_democrata');
  const [slogan, setSlogan] = useState('O Brasil Feliz de Novo');
  const [idade, setIdade] = useState<number>(55);
  const [profissao, setProfissao] = useState<string>('político');

  const [partidoType, setPartidoType] = useState<'existente' | 'novo'>('existente');
  const [partidoPersonalizado, setPartidoPersonalizado] = useState<string>('');

  const [useCustomAvatar, setUseCustomAvatar] = useState<boolean>(false);
  const [skinColor, setSkinColor] = useState<string>('edb98a');
  const [hairType, setHairType] = useState<string>('shortRound');
  const [hairColor, setHairColor] = useState<string>('2c1b18');
  const [facialHair, setFacialHair] = useState<string>('blank');

  const getAvatarUrl = () => {
    let url = `https://api.dicebear.com/9.x/avataaars/svg?skinColor=${skinColor}&hairColor=${hairColor}&clothing=blazerAndShirt&clothesColor=262e33&eyes=default&mouth=smile`;
    if (hairType === 'noHair') {
      url += '&topProbability=0';
    } else {
      url += `&top=${hairType}`;
    }
    if (facialHair === 'blank') {
      url += '&facialHairProbability=0';
    } else {
      url += `&facialHair=${facialHair}&facialHairProbability=100`;
    }
    return url;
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
    }
  };

const handleStart = () => {
    sound.playStamp();
    if (idade < 35) {
      alert('Pela Constituição (Art. 14, §3º, VI, a), a idade mínima para ser Presidente da República é de 35 anos.');
      setIdade(35);
      return;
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
      <div className="bg-slate-900 rounded-2xl border border-amber-500/50 p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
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
                  <label className="text-[11px] text-slate-400 block mb-1">Profissão:</label>
                  <select value={profissao} onChange={(e) => setProfissao(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100">
                    <option value="político">Político Profissional</option>
                    <option value="empresário">Empresário</option>
                    <option value="militar">Militar</option>
                    <option value="professor">Professor / Acadêmico</option>
                    <option value="advogado">Advogado / Jurista</option>
                    <option value="trabalhador">Trabalhador Sindical</option>
                    <option value="religioso">Líder Religioso</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-4">
                    <label className="text-[11px] text-slate-400">Partido:</label>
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
                    <select value={partido} onChange={(e) => setPartido(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100">
                      <option value="PT">PT</option>
                      <option value="PL">PL</option>
                      <option value="PSDB">PSDB</option>
                      <option value="MDB">MDB</option>
                      <option value="NOVO">NOVO</option>
                      <option value="PSD">PSD</option>
                      <option value="PRTB">PRTB</option>
                      <option value="Avante">Avante</option>
                      <option value="UP">UP</option>
                      <option value="Missão">Missão</option>
                      <option value="União Brasil">União Brasil</option>
                      <option value="PP">PP</option>
                      <option value="Republicanos">Republicanos</option>
                    </select>
                  ) : (
                    <input type="text" placeholder="Ex: PBR (Partido Brasileiro)" value={partidoPersonalizado} onChange={(e) => setPartidoPersonalizado(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" />
                  )}
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Orientação Política:</label>
                  <select value={ideologia} onChange={(e) => setIdeologia(e.target.value as Ideology)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100">
                    <option value="social_democrata">Social-Democrata / Centro-Esquerda</option>
                    <option value="liberal">Liberal Reformista / Faria Lima</option>
                    <option value="conservador">Conservador Patriota</option>
                    <option value="centro">Centro Pragmático</option>
                    <option value="esquerda">Desenvolvimentista de Esquerda</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Slogan de Campanha:</label>
                <input type="text" value={slogan} onChange={(e) => setSlogan(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" />
              </div>
            </div>

            {/* Avatar */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-1">
                <input type="checkbox" id="useCustomAvatar" checked={useCustomAvatar} onChange={(e) => setUseCustomAvatar(e.target.checked)} className="accent-amber-500 rounded" />
                <label htmlFor="useCustomAvatar" className="text-xs font-bold text-slate-300 uppercase tracking-wider cursor-pointer">
                  Criar Avatar Personalizado
                </label>
              </div>

              {useCustomAvatar && (
                <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-slate-700 flex-shrink-0 overflow-hidden shadow-inner">
                    <img src={getAvatarUrl()} alt="Avatar Preview" className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 flex-1 w-full">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Pele:</label>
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
                      <label className="text-[10px] text-slate-400 block mb-1">Cabelo:</label>
                      <select value={hairType} onChange={(e) => setHairType(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                        <option value="shortRound">Curto Clássico</option>
                        <option value="shortFlat">Curto Militar</option>
                        <option value="sides">Curto nas Laterais</option>
                        <option value="theCaesar">Caesar / Franja</option>
                        <option value="miaWallace">Chanel</option>
                        <option value="straight01">Longo Liso</option>
                        <option value="curly">Longo Cacheado</option>
                        <option value="noHair">Careca</option>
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
                      <label className="text-[10px] text-slate-400 block mb-1">Barba/Rosto:</label>
                      <select value={facialHair} onChange={(e) => setFacialHair(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200">
                        <option value="blank">Sem Barba</option>
                        <option value="beardLight">Barba Rala</option>
                        <option value="beardMajestic">Barba Cheia</option>
                        <option value="beardMedium">Barba Média</option>
                        <option value="moustacheMagnum">Bigode</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}


          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-indigo-950/90 border border-indigo-500/50 text-2xl flex items-center justify-center mx-auto shadow-inner text-indigo-400">
                <Compass size={24} />
              </div>
              <h2 className="text-2xl font-bold font-cinzel text-slate-100">
                Plano de Governo
              </h2>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">
                Para vencer as eleições, você fez promessas. Escolha <strong>até 3 propostas</strong> que marcarão sua gestão. Cumpri-las aumentará seu apoio histórico; falhar cobrará um preço no final do mandato.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {AVAILABLE_PROMISES.map(promise => {
                const isSelected = selectedPromises.includes(promise.id);
                return (
                  <div 
                    key={promise.id} 
                    onClick={() => handleTogglePromise(promise.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 ${
                      isSelected 
                      ? 'bg-indigo-500/20 border-indigo-500 shadow-md' 
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-sm text-slate-100">{promise.titulo}</strong>
                      {isSelected && <Sparkles size={14} className="text-indigo-400" />}
                    </div>
                    <p className="text-xs text-slate-400">{promise.descricao}</p>
                  </div>
                );
              })}
            </div>
            <div className="text-center text-xs text-slate-500 font-medium">
              Selecionadas: <span className={selectedPromises.length === 3 ? "text-indigo-400 font-bold" : "text-slate-300"}>{selectedPromises.length} / 3</span>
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
