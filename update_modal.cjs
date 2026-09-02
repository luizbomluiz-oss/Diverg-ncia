const fs = require('fs');

let content = fs.readFileSync('src/components/NewGameModal.tsx', 'utf8');

const replacement = `
  const [nome, setNome] = useState('Luís Inácio');
  const [sobrenome, setSobrenome] = useState('da Silva Souza');
  const [partido, setPartido] = useState('PT');
  const [ideologia, setIdeologia] = useState<Ideology>('social_democrata');
  const [slogan, setSlogan] = useState('O Brasil Feliz de Novo');
  const [idade, setIdade] = useState<number>(55);

  const [partidoType, setPartidoType] = useState<'existente' | 'novo'>('existente');
  const [partidoPersonalizado, setPartidoPersonalizado] = useState<string>('');

  const [useCustomAvatar, setUseCustomAvatar] = useState<boolean>(false);
  const [skinColor, setSkinColor] = useState<string>('edb98a');
  const [hairType, setHairType] = useState<string>('shortHair');
  const [hairColor, setHairColor] = useState<string>('2c1b18');
  const [facialHair, setFacialHair] = useState<string>('blank');
`;

content = content.replace(/  const \[nome, setNome\] = useState\('Luís Inácio'\);[\s\S]*?const \[slogan, setSlogan\] = useState\('União e Reconstrução Nacional'\);/, replacement.trim());

const replacementHandleSelect = `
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
`;
content = content.replace(/  const handleSelectScenario = \(id: string\) => \{[\s\S]*?\};/, replacementHandleSelect.trim());

const replacementHandleStart = `
  const handleStart = () => {
    sound.playStamp();
    if (isCustomizing) {
      const finalPartido = partidoType === 'existente' ? partido : partidoPersonalizado;
      const customAvatarUrl = \`https://api.dicebear.com/7.x/avataaars/svg?skinColor=\${skinColor}&top=\${hairType}&hairColor=\${hairColor}&facialHair=\${facialHair}&clothing=blazerAndShirt&clothingColor=262e33\`;
      
      onStartGame(selectedScenarioId, {
        nome,
        sobrenome,
        partido: finalPartido,
        ideologia,
        slogan,
        idade,
        foto: useCustomAvatar ? customAvatarUrl : undefined
      });
    } else {
      onStartGame(selectedScenarioId);
    }
  };
`;

content = content.replace(/  const handleStart = \(\) => \{[\s\S]*?  \};/, replacementHandleStart.trim());

const customFields = `
        {/* Customization Fields */}
        {isCustomizing && (
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4 animate-in fade-in duration-300">
            {/* Basic Info */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-1">Dados Básicos</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    <img src={\`https://api.dicebear.com/7.x/avataaars/svg?skinColor=\${skinColor}&top=\${hairType}&hairColor=\${hairColor}&facialHair=\${facialHair}&clothing=blazerAndShirt&clothingColor=262e33\`} alt="Avatar Preview" className="w-full h-full object-cover" />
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
                        <option value="shortHair">Curto Clássico</option>
                        <option value="shortHairShortFlat">Curto Militar</option>
                        <option value="shortHairSides">Curto nas Laterais</option>
                        <option value="shortHairTheCaesar">Caesar / Franja</option>
                        <option value="longHairMiaWallace">Chanel</option>
                        <option value="longHairStraight">Longo Liso</option>
                        <option value="longHairCurly">Longo Cacheado</option>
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
`;

content = content.replace(/        \{\/\* Customization Fields \*\/\}[\s\S]*?        \{\/\* Start Action \*\/\}/, customFields.trim() + '\n\n        {/* Start Action */}');

// Also update the interface at the top:
content = content.replace(/ideologia: Ideology;\n    slogan: string;/g, "ideologia: Ideology;\n    slogan: string;\n    foto?: string;\n    idade?: number;");

fs.writeFileSync('src/components/NewGameModal.tsx', content);
