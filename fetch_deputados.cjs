const https = require('https');
const fs = require('fs');

const url = 'https://dadosabertos.camara.leg.br/api/v2/deputados?ordem=ASC&ordenarPor=nome';

https.get(url, { headers: { 'Accept': 'application/json' } }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            const list = json.dados;
            if(!list || list.length === 0) {
                console.error("No deputies found in the API response.");
                process.exit(1);
            }

            const partyMap = {
                'PL': 'pl',
                'PT': 'pt',
                'PCdoB': 'pt',
                'PV': 'pt',
                'UNIÃO': 'uniao',
                'PP': 'pp',
                'PSD': 'psd',
                'MDB': 'mdb',
                'REPUBLICANOS': 'republicanos',
                'PODE': 'pode',
                'PDT': 'pdt',
                'PSB': 'psb',
                'PSOL': 'psol_rede',
                'REDE': 'psol_rede',
                'PSDB': 'psdb_cid',
                'CIDADANIA': 'psdb_cid',
                'NOVO': 'novo'
            };

            let result = `import { Deputado, Trait } from '../types';

export const gerarBancoDeputados = (): Deputado[] => {
  return [\n`;

            list.forEach((d) => {
                const partyId = partyMap[d.siglaPartido] || 'outros';
                
                const baseCompetencia = (d.id % 60) + 20; 
                const isInfluential = (d.id % 10) === 0;
                const cadeiras = isInfluential ? (d.id % 5) + 2 : 1;
                
                let traits = [];
                
                // Ideological alignment
                if (['pl', 'republicanos', 'pp'].includes(partyId)) traits.push('conservador');
                if (['pt', 'psol_rede', 'psb', 'pdt'].includes(partyId)) traits.push('progressista');
                if (['mdb', 'psd', 'uniao', 'pode', 'psdb_cid', 'outros'].includes(partyId)) traits.push('centrao');
                if (['novo'].includes(partyId)) traits.push('liberall');
                
                // Thematic trait based on pseudorandom logic (using ID to be deterministic)
                const rand = d.id % 100; // 0 to 99
                
                if (traits.includes('conservador')) {
                    if (rand < 30) traits.push('evangelico');
                    else if (rand < 60) traits.push('seguranca');
                    else if (rand < 80) traits.push('ruralista');
                } else if (traits.includes('centrao')) {
                    if (rand < 40) traits.push('ruralista');
                    else if (rand < 60) traits.push('evangelico');
                    else if (rand < 80) traits.push('tecnico');
                } else if (traits.includes('progressista')) {
                    if (rand < 40) traits.push('sindicalista');
                    else if (rand < 70) traits.push('tecnico');
                } else if (traits.includes('liberall')) {
                    traits.push('tecnico');
                }
                
                // Ensure some regional traits
                if (['MT', 'MS', 'GO', 'RO', 'TO', 'PA', 'MA'].includes(d.siglaUf) && !traits.includes('ruralista') && rand % 2 === 0) {
                    traits.push('ruralista');
                }

                // Novas traits dinâmicas de puxador de votos
                if (isInfluential && rand % 3 === 0) {
                    traits.push('lider');
                } else if (rand > 85) {
                    traits.push('popular');
                } else if (rand < 10 && !isInfluential) {
                    traits.push('impopular');
                }

                // Remove duplicates
                traits = [...new Set(traits)];

                result += `    {
      id: 'dep_${d.id}',
      nome: '${d.nome.replace(/'/g, "\\'")}',
      partidoId: '${partyId}',
      estado: '${d.siglaUf}',
      idade: ${35 + (d.id % 35)},
      competencia: ${baseCompetencia},
      cadeirasControle: ${cadeiras},
      custoApoio: ${10 + (d.id % 40)},
      experiencia: ${(d.id % 20) + 1},
      traits: ${JSON.stringify(traits)} as Trait[],
      foto: '${d.urlFoto}'
    },\n`;
            });

            result += `  ];\n};\n`;
            fs.writeFileSync('src/data/deputados.ts', result);
            console.log('Successfully generated src/data/deputados.ts with ' + list.length + ' deputies.');
        } catch (e) {
            console.error("Error processing JSON:", e);
        }
    });
}).on('error', (e) => {
    console.error("HTTP Request Error:", e);
});
