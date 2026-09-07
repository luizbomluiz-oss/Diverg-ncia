const fs = require('fs');

const scData = `  SC: [
    {
      id: 'sc_florianopolis',
      nome: 'Florianópolis',
      uf: 'SC',
      perfilEconomico: 'Tecnologia, Turismo e Serviços.',
      recursosLocais: ['Mercado Consumidor', 'Educação & TI', 'Turismo'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-FLN', nome: 'Florianópolis', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '537 mil', pibBi: 21.0, prefeitoNome: 'Topázio Neto', prefeitoPartido: 'PSD' },
        { id: 'SC-SJE', nome: 'São José', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '270 mil', pibBi: 11.0, prefeitoNome: 'Orvino', prefeitoPartido: 'PSD' },
        { id: 'SC-PAL', nome: 'Palhoça', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '222 mil', pibBi: 7.0, prefeitoNome: 'Eduardo Freccia', prefeitoPartido: 'PL' },
        { id: 'SC-BIG', nome: 'Biguaçu', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '76 mil', pibBi: 2.5, prefeitoNome: 'Salmir da Silva', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_joinville',
      nome: 'Joinville',
      uf: 'SC',
      perfilEconomico: 'Maior polo industrial do estado. Metalmecânica, tecnologia.',
      recursosLocais: ['Siderurgia & Metalurgia', 'Metalmecânico', 'Portos (Acesso)'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: 'SC-JOI', nome: 'Joinville', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '616 mil', pibBi: 36.0, prefeitoNome: 'Adriano Silva', prefeitoPartido: 'NOVO' },
        { id: 'SC-JAR', nome: 'Jaraguá do Sul', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '182 mil', pibBi: 10.0, prefeitoNome: 'Jair Franzner', prefeitoPartido: 'MDB' },
        { id: 'SC-ARA', nome: 'Araquari', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '45 mil', pibBi: 4.5, prefeitoNome: 'Clenilton Pereira', prefeitoPartido: 'PSDB' }
      ]
    },
    {
      id: 'sc_itajai',
      nome: 'Itajaí',
      uf: 'SC',
      perfilEconomico: 'Complexo portuário e logística.',
      recursosLocais: ['Logística Portuária', 'Pesca', 'Construção Naval'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: 'SC-ITA', nome: 'Itajaí', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '264 mil', pibBi: 33.0, prefeitoNome: 'Volnei Morastoni', prefeitoPartido: 'MDB' },
        { id: 'SC-NAV', nome: 'Navegantes', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '86 mil', pibBi: 6.0, prefeitoNome: 'Libardoni', prefeitoPartido: 'DEM' },
        { id: 'SC-BC', nome: 'Balneário Camboriú', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '145 mil', pibBi: 7.5, prefeitoNome: 'Fabricio Oliveira', prefeitoPartido: 'PL' }
      ]
    },
    {
      id: 'sc_blumenau',
      nome: 'Blumenau',
      uf: 'SC',
      perfilEconomico: 'Polo têxtil e de TI.',
      recursosLocais: ['Têxtil & Vestuário', 'Educação & TI', 'Mercado Consumidor'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-BLU', nome: 'Blumenau', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '361 mil', pibBi: 17.0, prefeitoNome: 'Mário Hildebrandt', prefeitoPartido: 'PL' },
        { id: 'SC-GAS', nome: 'Gaspar', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '72 mil', pibBi: 3.5, prefeitoNome: 'Kleber Wan-Dall', prefeitoPartido: 'MDB' },
        { id: 'SC-IND', nome: 'Indaial', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '71 mil', pibBi: 3.0, prefeitoNome: 'André Moser', prefeitoPartido: 'PSDB' }
      ]
    },
    {
      id: 'sc_chapeco',
      nome: 'Chapecó',
      uf: 'SC',
      perfilEconomico: 'Agroindústria forte, capital do oeste.',
      recursosLocais: ['Agropecuária', 'Proteína Animal', 'Soja & Milho'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-CHA', nome: 'Chapecó', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '254 mil', pibBi: 11.0, prefeitoNome: 'João Rodrigues', prefeitoPartido: 'PSD' },
        { id: 'SC-XAN', nome: 'Xanxerê', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '51 mil', pibBi: 2.2, prefeitoNome: 'Oscar Martarello', prefeitoPartido: 'PSDB' }
      ]
    },
    {
      id: 'sc_criciuma',
      nome: 'Criciúma',
      uf: 'SC',
      perfilEconomico: 'Polo cerâmico e de plásticos.',
      recursosLocais: ['Cerâmica', 'Carvão Mineral', 'Plásticos'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-CRI', nome: 'Criciúma', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '214 mil', pibBi: 8.5, prefeitoNome: 'Clésio Salvaro', prefeitoPartido: 'PSD' },
        { id: 'SC-ICA', nome: 'Içara', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '53 mil', pibBi: 2.0, prefeitoNome: 'Dalvania Cardoso', prefeitoPartido: 'PP' }
      ]
    },
    {
      id: 'sc_lages',
      nome: 'Campos de Lages',
      uf: 'SC',
      perfilEconomico: 'Madeira, papel, celulose e pecuária.',
      recursosLocais: ['Madeira & Celulose', 'Pecuária', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-LAG', nome: 'Lages', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '164 mil', pibBi: 5.5, prefeitoNome: 'Antonio Ceron', prefeitoPartido: 'PSD' }
      ]
    },
    {
      id: 'sc_tubarao',
      nome: 'Tubarão',
      uf: 'SC',
      perfilEconomico: 'Comércio, serviços e energia.',
      recursosLocais: ['Carvão Mineral', 'Termoeletricidade', 'Mercado Consumidor'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-TUB', nome: 'Tubarão', uf: 'SC', microrregiaoId: 'sc_tubarao', populacao: '105 mil', pibBi: 4.5, prefeitoNome: 'Jairo Cascaes', prefeitoPartido: 'PSD' },
        { id: 'SC-CAP', nome: 'Capivari de Baixo', uf: 'SC', microrregiaoId: 'sc_tubarao', populacao: '25 mil', pibBi: 1.5, prefeitoNome: 'Marcia Roberg', prefeitoPartido: 'PP' }
      ]
    },
    {
      id: 'sc_concordia',
      nome: 'Concórdia',
      uf: 'SC',
      perfilEconomico: 'Polo agroindustrial, berço de grandes frigoríficos.',
      recursosLocais: ['Agropecuária', 'Proteína Animal', 'Suinocultura'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-CON', nome: 'Concórdia', uf: 'SC', microrregiaoId: 'sc_concordia', populacao: '81 mil', pibBi: 3.8, prefeitoNome: 'Rogério Pacheco', prefeitoPartido: 'PSDB' }
      ]
    },
    {
      id: 'sc_joacaba',
      nome: 'Joaçaba',
      uf: 'SC',
      perfilEconomico: 'Metalmecânica e agronegócio.',
      recursosLocais: ['Metalmecânico', 'Agropecuária', 'Máquinas'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-JOA', nome: 'Joaçaba', uf: 'SC', microrregiaoId: 'sc_joacaba', populacao: '30 mil', pibBi: 2.0, prefeitoNome: 'Dioclésio Ragnini', prefeitoPartido: 'PSDB' }
      ]
    },
    {
      id: 'sc_sao_bento',
      nome: 'São Bento do Sul',
      uf: 'SC',
      perfilEconomico: 'Polo moveleiro.',
      recursosLocais: ['Madeira & Celulose', 'Móveis', 'Florestas Plantadas'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-SBS', nome: 'São Bento do Sul', uf: 'SC', microrregiaoId: 'sc_sao_bento', populacao: '83 mil', pibBi: 3.5, prefeitoNome: 'Tomazini', prefeitoPartido: 'PSDB' },
        { id: 'SC-RN', nome: 'Rio Negrinho', uf: 'SC', microrregiaoId: 'sc_sao_bento', populacao: '39 mil', pibBi: 1.5, prefeitoNome: 'Caio Treml', prefeitoPartido: 'PL' }
      ]
    }
  ],`;

let content = fs.readFileSync('src/data/brazilLocationsData.ts', 'utf8');

// Regex to replace the SC array
const regex = /  SC: \[\s*\{[\s\S]*?(?=  ES: \[)/g;
content = content.replace(regex, scData + '\n');

fs.writeFileSync('src/data/brazilLocationsData.ts', content);
