const fs = require('fs');

let content = fs.readFileSync('src/components/NewGameModal.tsx', 'utf8');

// Replace state defaults
content = content.replace(/const \[hairType, setHairType\] = useState<string>\('shortHair'\);/, "const [hairType, setHairType] = useState<string>('shortRound');");

// Inject helper function
const helperFunc = `
  const getAvatarUrl = () => {
    let url = \`https://api.dicebear.com/9.x/avataaars/svg?skinColor=\${skinColor}&hairColor=\${hairColor}&clothing=blazerAndShirt&clothesColor=262e33\`;
    if (hairType === 'noHair') {
      url += '&topProbability=0';
    } else {
      url += \`&top=\${hairType}\`;
    }
    if (facialHair === 'blank') {
      url += '&facialHairProbability=0';
    } else {
      url += \`&facialHair=\${facialHair}&facialHairProbability=100\`;
    }
    return url;
  };
`;

content = content.replace(/  const handleSelectScenario =/, helperFunc.trim() + '\n\n  const handleSelectScenario =');

// Replace customAvatarUrl string
content = content.replace(/const customAvatarUrl = `https:\/\/api.dicebear.com\/7.x\/avataaars.*?`;/, "const customAvatarUrl = getAvatarUrl();");

// Replace img src
content = content.replace(/<img src={`https:\/\/api.dicebear.com\/7.x\/avataaars.*?`} alt="Avatar Preview"/, "<img src={getAvatarUrl()} alt=\"Avatar Preview\"");

// Replace hair select options
const oldHairOptions = `<option value="shortHair">Curto Clássico</option>
                        <option value="shortHairShortFlat">Curto Militar</option>
                        <option value="shortHairSides">Curto nas Laterais</option>
                        <option value="shortHairTheCaesar">Caesar / Franja</option>
                        <option value="longHairMiaWallace">Chanel</option>
                        <option value="longHairStraight">Longo Liso</option>
                        <option value="longHairCurly">Longo Cacheado</option>
                        <option value="noHair">Careca</option>`;

const newHairOptions = `<option value="shortRound">Curto Clássico</option>
                        <option value="shortFlat">Curto Militar</option>
                        <option value="sides">Curto nas Laterais</option>
                        <option value="theCaesar">Caesar / Franja</option>
                        <option value="miaWallace">Chanel</option>
                        <option value="straight01">Longo Liso</option>
                        <option value="curly">Longo Cacheado</option>
                        <option value="noHair">Careca</option>`;

content = content.replace(oldHairOptions, newHairOptions);

fs.writeFileSync('src/components/NewGameModal.tsx', content);
