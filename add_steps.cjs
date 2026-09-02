const fs = require('fs');

let content = fs.readFileSync('src/components/NewGameModal.tsx', 'utf8');

content = content.replace(/const \[isCustomizing, setIsCustomizing\] = useState<boolean>\(false\);/, "const [isCustomizing, setIsCustomizing] = useState<boolean>(false);\n  const [step, setStep] = useState<number>(1);\n  const [selectedPromises, setSelectedPromises] = useState<string[]>([]);");

// Update handleStart to switch steps
const handleStartOld = `const handleStart = () => {
    sound.playStamp();
    if (isCustomizing) {
      const finalPartido = partidoType === 'existente' ? partido : partidoPersonalizado;
      const customAvatarUrl = getAvatarUrl();
      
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
  };`;

const handleStartNew = `const handleStart = () => {
    sound.playStamp();
    if (step === 1) {
      setStep(2);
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
`;
content = content.replace(/const handleStart = \(\) => \{[\s\S]*?  \};/, handleStartNew);

// Replace render content
const renderContent1 = `
      <div className="bg-slate-900 rounded-2xl border border-amber-500/50 p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
`;

const renderContent2 = `
      <div className="bg-slate-900 rounded-2xl border border-amber-500/50 p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
`;

content = content.replace(renderContent1, renderContent2);

// Close step 1 div, add step 2 div right before Start Action
const startActionSearch = `        {/* Start Action */}`;
const step2Content = `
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
                    className={\`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 \${
                      isSelected 
                      ? 'bg-indigo-500/20 border-indigo-500 shadow-md' 
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }\`}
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
`;

content = content.replace(startActionSearch, step2Content);

// Update button text for Step 1 vs Step 2
content = content.replace(/<span>Subir a Rampa do Planalto<\/span>/, "<span>{step === 1 ? 'Avançar para Propostas' : 'Subir a Rampa do Planalto'}</span>");
content = content.replace(/Cancelar\n            <\/button>/, "{step === 1 ? 'Cancelar' : 'Voltar'}\n            </button>");
content = content.replace(/onClick=\{onClose\}/, "onClick={step === 1 ? onClose : () => setStep(1)}");
// The replace above will mess up if not careful. Let's do it safer:
content = content.replace(/onClick=\{onClose\}\n              className="px-4 py-2\.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"\n            >\n              Cancelar\n            <\/button>/, `onClick={step === 1 ? onClose : () => setStep(1)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              {step === 1 ? 'Cancelar' : 'Voltar'}
            </button>`);

fs.writeFileSync('src/components/NewGameModal.tsx', content);
