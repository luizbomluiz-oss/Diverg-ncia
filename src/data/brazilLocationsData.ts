export interface BrazilStateInfo {
  uf: string;
  nome: string;
  regiao: 'norte' | 'nordeste' | 'centro_oeste' | 'sudeste' | 'sul';
  capital: string;
  populacao: string;
  pibBi: number;
  governadorNome: string;
  governadorPartido: string;
  afinidadePadrao: number;
  vocacoes: string[];
}

export interface BrazilMicroregionInfo {
  id: string;
  nome: string;
  uf: string;
  perfilEconomico: string;
  recursosLocais: string[];
  qualidadeLogistica: 'Excelente' | 'Alta' | 'Média' | 'Básica';
  municipios: BrazilMuniInfo[];
}

export interface BrazilMuniInfo {
  id: string;
  nome: string;
  uf: string;
  microrregiaoId: string;
  populacao: string;
  pibBi: number;
  prefeitoNome: string;
  prefeitoPartido: string;
}

export const BRAZIL_STATES_LOCATIONS: BrazilStateInfo[] = [
  {
    uf: 'SP',
    nome: 'São Paulo',
    regiao: 'sudeste',
    capital: 'São Paulo',
    populacao: '44,4 Mi',
    pibBi: 3200,
    governadorNome: 'Tarcísio de Freitas',
    governadorPartido: 'REPUBLICANOS',
    afinidadePadrao: 65,
    vocacoes: ['Automotivo', 'Açúcar & Etanol', 'Tecnologia & TI', 'Química', 'Finanças', 'Porto & Logística']
  },
  {
    uf: 'RJ',
    nome: 'Rio de Janeiro',
    regiao: 'sudeste',
    capital: 'Rio de Janeiro',
    populacao: '16,0 Mi',
    pibBi: 1100,
    governadorNome: 'Cláudio Castro',
    governadorPartido: 'PL',
    afinidadePadrao: 55,
    vocacoes: ['Petróleo & Gás', 'Química & Refino', 'Siderurgia', 'Turismo & Cultura', 'Porto & Logística']
  },
  {
    uf: 'MG',
    nome: 'Minas Gerais',
    regiao: 'sudeste',
    capital: 'Belo Horizonte',
    populacao: '20,5 Mi',
    pibBi: 980,
    governadorNome: 'Romeu Zema',
    governadorPartido: 'NOVO',
    afinidadePadrao: 60,
    vocacoes: ['Minério de Ferro', 'Siderurgia', 'Café & Grãos', 'Pecuária & Laticínios', 'Automotivo']
  },
  {
    uf: 'ES',
    nome: 'Espírito Santo',
    regiao: 'sudeste',
    capital: 'Vitória',
    populacao: '3,8 Mi',
    pibBi: 180,
    governadorNome: 'Renato Casagrande',
    governadorPartido: 'PSB',
    afinidadePadrao: 75,
    vocacoes: ['Porto & Exportação', 'Pelotização de Ferro', 'Petróleo', 'Celulose', 'Café Conilon']
  },
  {
    uf: 'RS',
    nome: 'Rio Grande do Sul',
    regiao: 'sul',
    capital: 'Porto Alegre',
    populacao: '10,8 Mi',
    pibBi: 590,
    governadorNome: 'Eduardo Leite',
    governadorPartido: 'PSDB',
    afinidadePadrao: 70,
    vocacoes: ['Grãos & Soja', 'Pecuária & Frigoríficos', 'Máquinas Agrícolas', 'Calçados & Couro', 'Química']
  },
  {
    uf: 'PR',
    nome: 'Paraná',
    regiao: 'sul',
    capital: 'Curitiba',
    populacao: '11,4 Mi',
    pibBi: 610,
    governadorNome: 'Ratinho Júnior',
    governadorPartido: 'PSD',
    afinidadePadrao: 70,
    vocacoes: ['Agroindústria & Grãos', 'Proteína Animal', 'Automotivo', 'Porto de Paranaguá', 'Papel & Celulose']
  },
  {
    uf: 'SC',
    nome: 'Santa Catarina',
    regiao: 'sul',
    capital: 'Florianópolis',
    populacao: '7,6 Mi',
    pibBi: 430,
    governadorNome: 'Jorginho Mello',
    governadorPartido: 'PL',
    afinidadePadrao: 50,
    vocacoes: ['Têxtil & Vestuário', 'Metalmecânico', 'Frigoríficos de Aves/Suínos', 'Portos', 'Tecnologia']
  },
  {
    uf: 'BA',
    nome: 'Bahia',
    regiao: 'nordeste',
    capital: 'Salvador',
    populacao: '14,1 Mi',
    pibBi: 400,
    governadorNome: 'Jerônimo Rodrigues',
    governadorPartido: 'PT',
    afinidadePadrao: 85,
    vocacoes: ['Petroquímica de Camaçari', 'Algodão & Grãos', 'Energia Eólica & Solar', 'Mineração', 'Porto']
  },
  {
    uf: 'PE',
    nome: 'Pernambuco',
    regiao: 'nordeste',
    capital: 'Recife',
    populacao: '9,0 Mi',
    pibBi: 240,
    governadorNome: 'Raquel Lyra',
    governadorPartido: 'PSDB',
    afinidadePadrao: 65,
    vocacoes: ['Porto & Polo Suape', 'Fármacos & Saúde', 'Automotivo', 'Cana-de-Açúcar', 'TI & Software']
  },
  {
    uf: 'CE',
    nome: 'Ceará',
    regiao: 'nordeste',
    capital: 'Fortaleza',
    populacao: '8,7 Mi',
    pibBi: 210,
    governadorNome: 'Elmano de Freitas',
    governadorPartido: 'PT',
    afinidadePadrao: 85,
    vocacoes: ['Porto do Pecém', 'Siderurgia & Hidrogênio Verde', 'Calçados & Têxtil', 'Energias Renováveis']
  },
  {
    uf: 'MA',
    nome: 'Maranhão',
    regiao: 'nordeste',
    capital: 'São Luís',
    populacao: '6,7 Mi',
    pibBi: 130,
    governadorNome: 'Carlos Brandão',
    governadorPartido: 'PSB',
    afinidadePadrao: 80,
    vocacoes: ['Porto do Itaqui', 'Escoamento de Grãos', 'Alumínio & Metalurgia', 'Agronegócio Matopiba']
  },
  {
    uf: 'GO',
    nome: 'Goiás',
    regiao: 'centro_oeste',
    capital: 'Goiânia',
    populacao: '7,0 Mi',
    pibBi: 280,
    governadorNome: 'Ronaldo Caiado',
    governadorPartido: 'UNIÃO',
    afinidadePadrao: 55,
    vocacoes: ['Grãos & Soja', 'Pecuária de Corte', 'Fertilizantes', 'Fármacos em Anápolis', 'Automotivo']
  },
  {
    uf: 'MT',
    nome: 'Mato Grosso',
    regiao: 'centro_oeste',
    capital: 'Cuiabá',
    populacao: '3,6 Mi',
    pibBi: 250,
    governadorNome: 'Mauro Mendes',
    governadorPartido: 'UNIÃO',
    afinidadePadrao: 60,
    vocacoes: ['Maior Produtor de Soja & Milho', 'Algodão', 'Pecuária Bovina', 'Etanol de Milho', 'Frigoríficos']
  },
  {
    uf: 'MS',
    nome: 'Mato Grosso do Sul',
    regiao: 'centro_oeste',
    capital: 'Campo Grande',
    populacao: '2,7 Mi',
    pibBi: 150,
    governadorNome: 'Eduardo Riedel',
    governadorPartido: 'PSDB',
    afinidadePadrao: 65,
    vocacoes: ['Vale da Celulose', 'Pecuária Bovina', 'Grãos', 'Biocombustíveis', 'Minério do Pantanal']
  },
  {
    uf: 'DF',
    nome: 'Distrito Federal',
    regiao: 'centro_oeste',
    capital: 'Brasília',
    populacao: '2,8 Mi',
    pibBi: 300,
    governadorNome: 'Ibaneis Rocha',
    governadorPartido: 'MDB',
    afinidadePadrao: 60,
    vocacoes: ['Administração Pública', 'Serviços Financeiros & TI', 'Logística Central', 'Construção Civil']
  },
  {
    uf: 'PA',
    nome: 'Pará',
    regiao: 'norte',
    capital: 'Belém',
    populacao: '8,1 Mi',
    pibBi: 260,
    governadorNome: 'Helder Barbalho',
    governadorPartido: 'MDB',
    afinidadePadrao: 80,
    vocacoes: ['Minério de Ferro de Carajás', 'Alumínio & Bauxita', 'Hidrelétricas', 'Madeira Sustentável', 'Agropecuária']
  },
  {
    uf: 'AM',
    nome: 'Amazonas',
    regiao: 'norte',
    capital: 'Manaus',
    populacao: '3,9 Mi',
    pibBi: 135,
    governadorNome: 'Wilson Lima',
    governadorPartido: 'UNIÃO',
    afinidadePadrao: 65,
    vocacoes: ['Polo Industrial de Manaus (PIM)', 'Eletrônicos & Duas Rodas', 'Química', 'Bioeconomia']
  },
  {
    uf: 'PB',
    nome: 'Paraíba',
    regiao: 'nordeste',
    capital: 'João Pessoa',
    populacao: '3,9 Mi',
    pibBi: 80,
    governadorNome: 'João Azevêdo',
    governadorPartido: 'PSB',
    afinidadePadrao: 75,
    vocacoes: ['Têxtil & Calçados', 'Tecnologia em Campina Grande', 'Turismo', 'Minerais Não Metálicos']
  },
  {
    uf: 'RN',
    nome: 'Rio Grande do Norte',
    regiao: 'nordeste',
    capital: 'Natal',
    populacao: '3,3 Mi',
    pibBi: 85,
    governadorNome: 'Fátima Bezerra',
    governadorPartido: 'PT',
    afinidadePadrao: 85,
    vocacoes: ['Energia Eólica', 'Sal Marinho', 'Petróleo Terrestre', 'Fruticultura Irrigada', 'Turismo']
  },
  {
    uf: 'AL',
    nome: 'Alagoas',
    regiao: 'nordeste',
    capital: 'Maceió',
    populacao: '3,1 Mi',
    pibBi: 75,
    governadorNome: 'Paulo Dantas',
    governadorPartido: 'MDB',
    afinidadePadrao: 75,
    vocacoes: ['Cana-de-Açúcar & Álcool', 'Química do Cloro', 'Turismo', 'Pecuária Leiteira']
  },
  {
    uf: 'SE',
    nome: 'Sergipe',
    regiao: 'nordeste',
    capital: 'Aracaju',
    populacao: '2,2 Mi',
    pibBi: 55,
    governadorNome: 'Fábio Mitidieri',
    governadorPartido: 'PSD',
    afinidadePadrao: 70,
    vocacoes: ['Gás Natural & Fertilizantes', 'Petróleo Offshore', 'Cimento & Cerâmica', 'Turismo']
  },
  {
    uf: 'PI',
    nome: 'Piauí',
    regiao: 'nordeste',
    capital: 'Teresina',
    populacao: '3,2 Mi',
    pibBi: 70,
    governadorNome: 'Rafael Fonteles',
    governadorPartido: 'PT',
    afinidadePadrao: 85,
    vocacoes: ['Grãos dos Cerrados', 'Energia Solar & Eólica', 'Mel & Agropecuária', 'Hidrogênio Verde']
  },
  {
    uf: 'TO',
    nome: 'Tocantins',
    regiao: 'norte',
    capital: 'Palmas',
    populacao: '1,5 Mi',
    pibBi: 55,
    governadorNome: 'Wanderlei Barbosa',
    governadorPartido: 'REPUBLICANOS',
    afinidadePadrao: 70,
    vocacoes: ['Ferrovia Norte-Sul', 'Grãos & Soja', 'Pecuária Bovina', 'Logística de Integração']
  },
  {
    uf: 'RO',
    nome: 'Rondônia',
    regiao: 'norte',
    capital: 'Porto Velho',
    populacao: '1,5 Mi',
    pibBi: 60,
    governadorNome: 'Marcos Rocha',
    governadorPartido: 'UNIÃO',
    afinidadePadrao: 60,
    vocacoes: ['Pecuária de Corte & Leite', 'Grãos', 'Hidrelétricas do Madeira', 'Hidrovia do Madeira']
  },
  {
    uf: 'AC',
    nome: 'Acre',
    regiao: 'norte',
    capital: 'Rio Branco',
    populacao: '0,8 Mi',
    pibBi: 22,
    governadorNome: 'Gladson Cameli',
    governadorPartido: 'PP',
    afinidadePadrao: 65,
    vocacoes: ['Borracha & Madeira Manejada', 'Castanha', 'Piscicultura', 'Rota Bioceânica']
  },
  {
    uf: 'AP',
    nome: 'Amapá',
    regiao: 'norte',
    capital: 'Macapá',
    populacao: '0,7 Mi',
    pibBi: 20,
    governadorNome: 'Clécio Luís',
    governadorPartido: 'SOLIDARIEDADE',
    afinidadePadrao: 75,
    vocacoes: ['Porto de Santana', 'Margem Equatorial (Petróleo)', 'Mineração de Manganês', 'Bioeconomia']
  },
  {
    uf: 'RR',
    nome: 'Roraima',
    regiao: 'norte',
    capital: 'Boa Vista',
    populacao: '0,6 Mi',
    pibBi: 18,
    governadorNome: 'Antonio Denarium',
    governadorPartido: 'PP',
    afinidadePadrao: 60,
    vocacoes: ['Grãos nos Lavrados', 'Pecuária', 'Integração Fronteiriça', 'Comércio Regional']
  }
];

export const BRAZIL_MICROREGIONS_BY_UF: Record<string, BrazilMicroregionInfo[]> = {
  SP: [
    {
      id: 'sp_metropolitana',
      nome: 'Região Metropolitana de São Paulo',
      uf: 'SP',
      perfilEconomico: 'Maior polo financeiro, corporativo e tecnológico do país.',
      recursosLocais: ['Mercado Consumidor', 'Educação & TI', 'Bancos & Finanças', 'Química', 'Comércio Atacadista'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '3550308', nome: 'São Paulo (Capital)', uf: 'SP', microrregiaoId: 'sp_metropolitana', populacao: '11,4M', pibBi: 820.0, prefeitoNome: 'Ricardo Nunes', prefeitoPartido: 'MDB' },
        { id: '3518800', nome: 'Guarulhos', uf: 'SP', microrregiaoId: 'sp_metropolitana', populacao: '1,3M', pibBi: 78.0, prefeitoNome: 'Lucas Sanches', prefeitoPartido: 'PL' },
        { id: '3548708', nome: 'São Bernardo do Campo', uf: 'SP', microrregiaoId: 'sp_metropolitana', populacao: '810 mil', pibBi: 55.0, prefeitoNome: 'Marcelo Lima', prefeitoPartido: 'PODE' },
        { id: '3547809', nome: 'Santo André', uf: 'SP', microrregiaoId: 'sp_metropolitana', populacao: '750 mil', pibBi: 34.0, prefeitoNome: 'Gilvan Junior', prefeitoPartido: 'PSDB' },
        { id: '3534401', nome: 'Osasco', uf: 'SP', microrregiaoId: 'sp_metropolitana', populacao: '730 mil', pibBi: 86.0, prefeitoNome: 'Gerson Pessoa', prefeitoPartido: 'PODE' }
      ]
    },
    {
      id: 'sp_campinas',
      nome: 'Microrregião de Campinas & RMC',
      uf: 'SP',
      perfilEconomico: 'Vale do Silício brasileiro e polo de indústria pesada/farmacêutica.',
      recursosLocais: ['TI & Eletrônicos', 'Automotivo', 'Refino de Petróleo (Replan)', 'Química', 'Farmacêutica'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '3509502', nome: 'Campinas', uf: 'SP', microrregiaoId: 'sp_campinas', populacao: '1,1M', pibBi: 72.0, prefeitoNome: 'Dário Saadi', prefeitoPartido: 'REPUBLICANOS' },
        { id: '3536505', nome: 'Paulinia', uf: 'SP', microrregiaoId: 'sp_campinas', populacao: '110 mil', pibBi: 52.0, prefeitoNome: 'Danilo Barros', prefeitoPartido: 'PL' },
        { id: '3552205', nome: 'Sorocaba', uf: 'SP', microrregiaoId: 'sp_campinas', populacao: '720 mil', pibBi: 46.0, prefeitoNome: 'Rodrigo Manga', prefeitoPartido: 'REPUBLICANOS' },
        { id: '3525904', nome: 'Jundiaí', uf: 'SP', microrregiaoId: 'sp_campinas', populacao: '440 mil', pibBi: 60.0, prefeitoNome: 'Gustavo Martinelli', prefeitoPartido: 'UNIÃO' },
        { id: '3501608', nome: 'Americana', uf: 'SP', microrregiaoId: 'sp_campinas', populacao: '240 mil', pibBi: 18.0, prefeitoNome: 'Chico Sardelli', prefeitoPartido: 'PL' }
      ]
    },
    {
      id: 'sp_santos',
      nome: 'Baixada Santista & Porto de Santos',
      uf: 'SP',
      perfilEconomico: 'Maior complexo portuário da América Latina e polo siderúrgico de Cubatão.',
      recursosLocais: ['Porto & Exportação', 'Siderurgia & Aço', 'Fertilizantes', 'Petroquímica', 'Turismo'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '3548500', nome: 'Santos', uf: 'SP', microrregiaoId: 'sp_santos', populacao: '420 mil', pibBi: 26.0, prefeitoNome: 'Rogério Santos', prefeitoPartido: 'REPUBLICANOS' },
        { id: '3513504', nome: 'Cubatão', uf: 'SP', microrregiaoId: 'sp_santos', populacao: '115 mil', pibBi: 21.0, prefeitoNome: 'César Nascimento', prefeitoPartido: 'PSD' },
        { id: '3518701', nome: 'Guarujá', uf: 'SP', microrregiaoId: 'sp_santos', populacao: '290 mil', pibBi: 22.0, prefeitoNome: 'Farid Madi', prefeitoPartido: 'PODE' },
        { id: '3551009', nome: 'São Vicente', uf: 'SP', microrregiaoId: 'sp_santos', populacao: '330 mil', pibBi: 10.0, prefeitoNome: 'Kayo Amado', prefeitoPartido: 'PODE' }
      ]
    },
    {
      id: 'sp_ribeirao',
      nome: 'Ribeirão Preto & Cinturão Sucroalcooleiro',
      uf: 'SP',
      perfilEconomico: 'Capital do agronegócio paulista, cana-de-açúcar, etanol e máquinas.',
      recursosLocais: ['Cana-de-Açúcar & Etanol', 'Grãos', 'Máquinas Agrícolas', 'Alimentos & Bebidas'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '3543402', nome: 'Ribeirão Preto', uf: 'SP', microrregiaoId: 'sp_ribeirao', populacao: '700 mil', pibBi: 39.0, prefeitoNome: 'Ricardo Silva', prefeitoPartido: 'PSD' },
        { id: '3549805', nome: 'São José do Rio Preto', uf: 'SP', microrregiaoId: 'sp_ribeirao', populacao: '480 mil', pibBi: 22.0, prefeitoNome: 'Coronel Helena', prefeitoPartido: 'REPUBLICANOS' },
        { id: '3505500', nome: 'Barretos', uf: 'SP', microrregiaoId: 'sp_ribeirao', populacao: '120 mil', pibBi: 5.5, prefeitoNome: 'Paula Lemos', prefeitoPartido: 'PSD' },
        { id: '3548906', nome: 'São Carlos', uf: 'SP', microrregiaoId: 'sp_ribeirao', populacao: '250 mil', pibBi: 14.0, prefeitoNome: 'Netto Donato', prefeitoPartido: 'PP' }
      ]
    },
    {
      id: 'sp_valeparaiba',
      nome: 'Vale do Paraíba & Polo Aeroespacial',
      uf: 'SP',
      perfilEconomico: 'Polo aeroespacial, defesa, automotivo e refino de petróleo.',
      recursosLocais: ['Aeroespacial & Defesa', 'Automotivo', 'Refino de Petróleo (Revap)', 'TI & Eletrônica'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '3549904', nome: 'São José dos Campos', uf: 'SP', microrregiaoId: 'sp_valeparaiba', populacao: '700 mil', pibBi: 42.0, prefeitoNome: 'Anderson Farias', prefeitoPartido: 'PSD' },
        { id: '3554102', nome: 'Taubaté', uf: 'SP', microrregiaoId: 'sp_valeparaiba', populacao: '310 mil', pibBi: 19.0, prefeitoNome: 'Ortiz Junior', prefeitoPartido: 'REPUBLICANOS' },
        { id: '3524402', nome: 'Jacareí', uf: 'SP', microrregiaoId: 'sp_valeparaiba', populacao: '240 mil', pibBi: 13.0, prefeitoNome: 'Celso Florêncio', prefeitoPartido: 'PL' }
      ]
    }
  ],
  RJ: [
    {
      id: 'rj_metropolitana',
      nome: 'Região Metropolitana do Rio de Janeiro',
      uf: 'RJ',
      perfilEconomico: 'Centro de serviços corporativos, naval, petroquímica e turismo.',
      recursosLocais: ['Petróleo & Gás', 'Química', 'Siderurgia & Metalurgia', 'Turismo & Cultura', 'Portos'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '3304557', nome: 'Rio de Janeiro (Capital)', uf: 'RJ', microrregiaoId: 'rj_metropolitana', populacao: '6,2M', pibBi: 360.0, prefeitoNome: 'Eduardo Paes', prefeitoPartido: 'PSD' },
        { id: '3301702', nome: 'Duque de Caxias (Reduc)', uf: 'RJ', microrregiaoId: 'rj_metropolitana', populacao: '810 mil', pibBi: 53.0, prefeitoNome: 'Netinho Reis', prefeitoPartido: 'MDB' },
        { id: '3303302', nome: 'Niterói', uf: 'RJ', microrregiaoId: 'rj_metropolitana', populacao: '480 mil', pibBi: 44.0, prefeitoNome: 'Rodrigo Neves', prefeitoPartido: 'PDT' },
        { id: '3305109', nome: 'São Gonçalo', uf: 'RJ', microrregiaoId: 'rj_metropolitana', populacao: '900 mil', pibBi: 20.0, prefeitoNome: 'Capitão Nelson', prefeitoPartido: 'PL' }
      ]
    },
    {
      id: 'rj_norte_fluminense',
      nome: 'Norte Fluminense & Bacia de Campos',
      uf: 'RJ',
      perfilEconomico: 'Polo offshore de exploração de petróleo e Porto do Açu.',
      recursosLocais: ['Petróleo & Gás Offshore', 'Porto do Açu', 'Siderurgia & Termelétricas', 'Cana'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '3302403', nome: 'Macaé (Capital do Petróleo)', uf: 'RJ', microrregiaoId: 'rj_norte_fluminense', populacao: '250 mil', pibBi: 31.0, prefeitoNome: 'Welberth Rezende', prefeitoPartido: 'CIDADANIA' },
        { id: '3301009', nome: 'Campos dos Goytacazes', uf: 'RJ', microrregiaoId: 'rj_norte_fluminense', populacao: '480 mil', pibBi: 32.0, prefeitoNome: 'Wladimir Garotinho', prefeitoPartido: 'PP' },
        { id: '3305000', nome: 'São João da Barra (Porto do Açu)', uf: 'RJ', microrregiaoId: 'rj_norte_fluminense', populacao: '37 mil', pibBi: 12.0, prefeitoNome: 'Carla Caputi', prefeitoPartido: 'UNIÃO' }
      ]
    },
    {
      id: 'rj_sul_fluminense',
      nome: 'Sul Fluminense & Vale do Aço',
      uf: 'RJ',
      perfilEconomico: 'Polo de siderurgia pesada (CSN) e indústria automotiva.',
      recursosLocais: ['Siderurgia (CSN)', 'Automotivo', 'Vidros & Metalmecânico', 'Cimento'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '3306305', nome: 'Volta Redonda (Cidade do Aço)', uf: 'RJ', microrregiaoId: 'rj_sul_fluminense', populacao: '260 mil', pibBi: 18.0, prefeitoNome: 'Antonio Francisco Neto', prefeitoPartido: 'PP' },
        { id: '3304201', nome: 'Resende (Polo Automotivo)', uf: 'RJ', microrregiaoId: 'rj_sul_fluminense', populacao: '130 mil', pibBi: 10.5, prefeitoNome: 'Tande Vieira', prefeitoPartido: 'PP' },
        { id: '3300407', nome: 'Barra Mansa', uf: 'RJ', microrregiaoId: 'rj_sul_fluminense', populacao: '170 mil', pibBi: 7.2, prefeitoNome: 'Luiz Furlani', prefeitoPartido: 'PL' }
      ]
    }
  ],
  MG: [
    {
      id: 'mg_metropolitana',
      nome: 'Metropolitana de Belo Horizonte & Quadrilátero',
      uf: 'MG',
      perfilEconomico: 'Polo minerometalúrgico, automotivo (Betim), serviços e TI.',
      recursosLocais: ['Minério de Ferro', 'Siderurgia & Aço', 'Automotivo (Fiat/Stellantis)', 'Refino de Petróleo (Regap)', 'TI'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '3106200', nome: 'Belo Horizonte (Capital)', uf: 'MG', microrregiaoId: 'mg_metropolitana', populacao: '2,3M', pibBi: 105.0, prefeitoNome: 'Fuad Noman', prefeitoPartido: 'PSD' },
        { id: '3106705', nome: 'Betim (Polo Automotivo & Refinaria)', uf: 'MG', microrregiaoId: 'mg_metropolitana', populacao: '410 mil', pibBi: 34.0, prefeitoNome: 'Heron Guimarães', prefeitoPartido: 'UNIÃO' },
        { id: '3118601', nome: 'Contagem (Polo Industrial)', uf: 'MG', microrregiaoId: 'mg_metropolitana', populacao: '620 mil', pibBi: 36.0, prefeitoNome: 'Marília Campos', prefeitoPartido: 'PT' },
        { id: '3146107', nome: 'Nova Lima (Mineração & Tecnologia)', uf: 'MG', microrregiaoId: 'mg_metropolitana', populacao: '110 mil', pibBi: 23.0, prefeitoNome: 'João Marcelo', prefeitoPartido: 'CIDADANIA' }
      ]
    },
    {
      id: 'mg_triangulo',
      nome: 'Triângulo Mineiro & Alto Paranaíba',
      uf: 'MG',
      perfilEconomico: 'Polo agroindustrial, fertilizantes, grãos, carnes e logística.',
      recursosLocais: ['Fertilizantes & Fosfatos', 'Grãos & Soja', 'Frigoríficos & Carnes', 'Cana & Etanol', 'Distribuição'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '3170206', nome: 'Uberlândia', uf: 'MG', microrregiaoId: 'mg_triangulo', populacao: '710 mil', pibBi: 43.0, prefeitoNome: 'Paulo Sérgio', prefeitoPartido: 'PP' },
        { id: '3170107', nome: 'Uberaba (Polo de Fertilizantes)', uf: 'MG', microrregiaoId: 'mg_triangulo', populacao: '340 mil', pibBi: 21.0, prefeitoNome: 'Elisa Araújo', prefeitoPartido: 'PSD' },
        { id: '3103504', nome: 'Araguari', uf: 'MG', microrregiaoId: 'mg_triangulo', populacao: '120 mil', pibBi: 6.8, prefeitoNome: 'Renato Carvalho', prefeitoPartido: 'REPUBLICANOS' },
        { id: '3148004', nome: 'Patos de Minas', uf: 'MG', microrregiaoId: 'mg_triangulo', populacao: '160 mil', pibBi: 7.5, prefeitoNome: 'Luís Eduardo Falcão', prefeitoPartido: 'NOVO' }
      ]
    },
    {
      id: 'mg_vale_aco',
      nome: 'Vale do Aço & Bacia do Rio Doce',
      uf: 'MG',
      perfilEconomico: 'Coração siderúrgico (Usiminas, Aperam, Celulose Cenibra).',
      recursosLocais: ['Siderurgia & Aço Inox', 'Celulose', 'Ferrovia Vitória-Minas', 'Metalmecânico'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '3131307', nome: 'Ipatinga (Usiminas)', uf: 'MG', microrregiaoId: 'mg_vale_aco', populacao: '230 mil', pibBi: 17.0, prefeitoNome: 'Gustavo Nunes', prefeitoPartido: 'PL' },
        { id: '3119401', nome: 'Coronel Fabriciano', uf: 'MG', microrregiaoId: 'mg_vale_aco', populacao: '105 mil', pibBi: 3.5, prefeitoNome: 'Sávio Soares', prefeitoPartido: 'PSD' },
        { id: '3168705', nome: 'Timóteo (Aperam Aços Especiais)', uf: 'MG', microrregiaoId: 'mg_vale_aco', populacao: '81 mil', pibBi: 4.8, prefeitoNome: 'Capitão Vitor', prefeitoPartido: 'REPUBLICANOS' }
      ]
    }
  ],
  BA: [
    {
      id: 'ba_metropolitana',
      nome: 'Polo Petroquímico de Camaçari & Salvador',
      uf: 'BA',
      perfilEconomico: 'Maior complexo petroquímico integrado do Hemisfério Sul.',
      recursosLocais: ['Química & Petroquímica', 'Automotivo (BYD)', 'Refino de Petróleo (Mataripe)', 'Porto de Aratu'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '2927408', nome: 'Salvador (Capital)', uf: 'BA', microrregiaoId: 'ba_metropolitana', populacao: '2,4M', pibBi: 63.0, prefeitoNome: 'Bruno Reis', prefeitoPartido: 'UNIÃO' },
        { id: '2905701', nome: 'Camaçari (Polo Petroquímico & BYD)', uf: 'BA', microrregiaoId: 'ba_metropolitana', populacao: '300 mil', pibBi: 33.0, prefeitoNome: 'Luiz Caetano', prefeitoPartido: 'PT' },
        { id: '2919207', nome: 'Lauro de Freitas', uf: 'BA', microrregiaoId: 'ba_metropolitana', populacao: '200 mil', pibBi: 7.8, prefeitoNome: 'Débora Regis', prefeitoPartido: 'UNIÃO' },
        { id: '2906501', nome: 'Candeias (Porto & Refino)', uf: 'BA', microrregiaoId: 'ba_metropolitana', populacao: '88 mil', pibBi: 13.0, prefeitoNome: 'Eriton Ramos', prefeitoPartido: 'PP' }
      ]
    },
    {
      id: 'ba_oeste',
      nome: 'Oeste Baiano & Polo Agroexportador',
      uf: 'BA',
      perfilEconomico: 'Grande produtor de algodão, soja, milho e bioenergia.',
      recursosLocais: ['Algodão & Fibras', 'Grãos & Soja', 'Bioenergia', 'Máquinas Agrícolas'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '2903201', nome: 'Barreiras (Capital do Oeste)', uf: 'BA', microrregiaoId: 'ba_oeste', populacao: '160 mil', pibBi: 7.5, prefeitoNome: 'Otoniel Teixeira', prefeitoPartido: 'UNIÃO' },
        { id: '2919553', nome: 'Luís Eduardo Magalhães (Agro)', uf: 'BA', microrregiaoId: 'ba_oeste', populacao: '110 mil', pibBi: 10.0, prefeitoNome: 'Junior Marabá', prefeitoPartido: 'PP' },
        { id: '2928901', nome: 'São Desidério', uf: 'BA', microrregiaoId: 'ba_oeste', populacao: '34 mil', pibBi: 6.2, prefeitoNome: 'Tony', prefeitoPartido: 'PP' }
      ]
    }
  ],
  MT: [
    {
      id: 'mt_medio_norte',
      nome: 'Médio-Norte & Eixo da BR-163',
      uf: 'MT',
      perfilEconomico: 'Maior polo produtor de grãos (soja/milho) e etanol de milho do planeta.',
      recursosLocais: ['Grãos & Soja', 'Milho & Etanol', 'Algodão', 'Frigoríficos & Suínos', 'Fertilizantes'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '5107925', nome: 'Sorriso (Capital Nacional do Agro)', uf: 'MT', microrregiaoId: 'mt_medio_norte', populacao: '110 mil', pibBi: 14.5, prefeitoNome: 'Alei Fernandes', prefeitoPartido: 'UNIÃO' },
        { id: '5107909', nome: 'Sinop (Capital do Norte)', uf: 'MT', microrregiaoId: 'mt_medio_norte', populacao: '200 mil', pibBi: 12.0, prefeitoNome: 'Roberto Dorner', prefeitoPartido: 'PL' },
        { id: '5105259', nome: 'Lucas do Rio Verde (Bioenergia & Grãos)', uf: 'MT', microrregiaoId: 'mt_medio_norte', populacao: '85 mil', pibBi: 9.8, prefeitoNome: 'Miguel Vaz', prefeitoPartido: 'REPUBLICANOS' },
        { id: '5106224', nome: 'Nova Mutum', uf: 'MT', microrregiaoId: 'mt_medio_norte', populacao: '55 mil', pibBi: 6.2, prefeitoNome: 'Leandro Félix', prefeitoPartido: 'UNIÃO' }
      ]
    },
    {
      id: 'mt_cuiaba',
      nome: 'Região Metropolitana de Cuiabá',
      uf: 'MT',
      perfilEconomico: 'Centro administrativo, serviços, distribuição e processamento de alimentos.',
      recursosLocais: ['Centro de Distribuição', 'Frigoríficos', 'Comércio Atacadista', 'Energia'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '5103403', nome: 'Cuiabá (Capital)', uf: 'MT', microrregiaoId: 'mt_cuiaba', populacao: '650 mil', pibBi: 29.0, prefeitoNome: 'Abílio Brunini', prefeitoPartido: 'PL' },
        { id: '5108402', nome: 'Várzea Grande (Distrito Industrial)', uf: 'MT', microrregiaoId: 'mt_cuiaba', populacao: '300 mil', pibBi: 11.0, prefeitoNome: 'Flávia Moretti', prefeitoPartido: 'PL' },
        { id: '5107602', nome: 'Rondonópolis (Terminal Ferroviário)', uf: 'MT', microrregiaoId: 'mt_cuiaba', populacao: '250 mil', pibBi: 17.5, prefeitoNome: 'Claudio Ferreira', prefeitoPartido: 'PL' }
      ]
    }
  ],
  RS: [
    {
      id: 'rs_metropolitana',
      nome: 'Metropolitana de Porto Alegre & Polo Petroquímico',
      uf: 'RS',
      perfilEconomico: 'Polo petroquímico de Triunfo, automotivo (GM), naval e serviços.',
      recursosLocais: ['Química & Petroquímica (Triunfo)', 'Automotivo (Gravataí)', 'Metalmecânico', 'Porto de Rio Grande'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '4314902', nome: 'Porto Alegre (Capital)', uf: 'RS', microrregiaoId: 'rs_metropolitana', populacao: '1,3M', pibBi: 85.0, prefeitoNome: 'Sebastião Melo', prefeitoPartido: 'MDB' },
        { id: '4304606', nome: 'Canoas (Refinaria Refap)', uf: 'RS', microrregiaoId: 'rs_metropolitana', populacao: '350 mil', pibBi: 22.0, prefeitoNome: 'Airton Souza', prefeitoPartido: 'PL' },
        { id: '4309209', nome: 'Gravataí (Polo Automotivo GM)', uf: 'RS', microrregiaoId: 'rs_metropolitana', populacao: '270 mil', pibBi: 14.5, prefeitoNome: 'Luiz Zaffalon', prefeitoPartido: 'PSDB' },
        { id: '4322004', nome: 'Triunfo (Polo Petroquímico)', uf: 'RS', microrregiaoId: 'rs_metropolitana', populacao: '30 mil', pibBi: 10.0, prefeitoNome: 'Murilo Machado', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'rs_serra',
      nome: 'Serra Gaúcha & Polo Metalmecânico',
      uf: 'RS',
      perfilEconomico: 'Polo metalmecânico, implementos de transporte (Marcopolo, Randon), calçados e vinhos.',
      recursosLocais: ['Metalmecânico & Ônibus/Caminhões', 'Móveis & Madeira', 'Uva & Vinho', 'Calçados'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '4305108', nome: 'Caxias do Sul (Capital da Serra)', uf: 'RS', microrregiaoId: 'rs_serra', populacao: '460 mil', pibBi: 31.0, prefeitoNome: 'Adiló Didomenico', prefeitoPartido: 'PSDB' },
        { id: '4302105', nome: 'Bento Gonçalves (Móveis & Vinho)', uf: 'RS', microrregiaoId: 'rs_serra', populacao: '120 mil', pibBi: 8.5, prefeitoNome: 'Diogo Siqueira', prefeitoPartido: 'PSDB' },
        { id: '4307906', nome: 'Farroupilha', uf: 'RS', microrregiaoId: 'rs_serra', populacao: '75 mil', pibBi: 4.8, prefeitoNome: 'Jonas Tomazini', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  PR: [
    {
      id: 'pr_curitiba',
      nome: 'Região Metropolitana de Curitiba & Paranaguá',
      uf: 'PR',
      perfilEconomico: 'Polo automotivo, polo de exportação portuária de grãos e refinaria.',
      recursosLocais: ['Automotivo (Renault/VW)', 'Refino de Petróleo (Repar)', 'Porto de Paranaguá', 'Química & Fertilizantes'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '4106902', nome: 'Curitiba (Capital)', uf: 'PR', microrregiaoId: 'pr_curitiba', populacao: '1,8M', pibBi: 98.0, prefeitoNome: 'Eduardo Pimentel', prefeitoPartido: 'PSD' },
        { id: '4125506', nome: 'São José dos Pinhais (Polo Automotivo)', uf: 'PR', microrregiaoId: 'pr_curitiba', populacao: '330 mil', pibBi: 29.0, prefeitoNome: 'Nina Singer', prefeitoPartido: 'PSD' },
        { id: '4101804', nome: 'Araucária (Refinaria Repar & Fertilizantes)', uf: 'PR', microrregiaoId: 'pr_curitiba', populacao: '150 mil', pibBi: 24.0, prefeitoNome: 'Dr. Claudio Bednarczuk', prefeitoPartido: 'UNIÃO' },
        { id: '4118204', nome: 'Paranaguá (Porto Exportador)', uf: 'PR', microrregiaoId: 'pr_curitiba', populacao: '150 mil', pibBi: 13.0, prefeitoNome: 'Adriano Ramos', prefeitoPartido: 'REPUBLICANOS' }
      ]
    },
    {
      id: 'pr_norte',
      nome: 'Norte & Noroeste Paranaense',
      uf: 'PR',
      perfilEconomico: 'Polo agroindustrial, grãos, carnes, vestuário e tecnologia.',
      recursosLocais: ['Grãos & Soja', 'Proteína Animal & Frangos', 'Vestuário & Moda', 'Alimentos'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '4113700', nome: 'Londrina', uf: 'PR', microrregiaoId: 'pr_norte', populacao: '550 mil', pibBi: 24.0, prefeitoNome: 'Tiago Amaral', prefeitoPartido: 'PSD' },
        { id: '4115200', nome: 'Maringá', uf: 'PR', microrregiaoId: 'pr_norte', populacao: '410 mil', pibBi: 23.0, prefeitoNome: 'Silvio Barros', prefeitoPartido: 'PP' },
        { id: '4104808', nome: 'Cascavel (Agro do Oeste)', uf: 'PR', microrregiaoId: 'pr_norte', populacao: '350 mil', pibBi: 16.0, prefeitoNome: 'Renato Silva', prefeitoPartido: 'PL' }
      ]
    }
  ],
  PE: [
    {
      id: 'pe_metropolitana',
      nome: 'Complexo de Suape & Grande Recife',
      uf: 'PE',
      perfilEconomico: 'Polo industrial e portuário de Suape (Refinaria Abreu e Lima, estaleiros, montadora Stellantis).',
      recursosLocais: ['Porto de Suape', 'Refino de Petróleo (RNEST)', 'Automotivo (Goiana)', 'Fármacos & Saúde', 'TI (Porto Digital)'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '2611606', nome: 'Recife (Capital & Porto Digital)', uf: 'PE', microrregiaoId: 'pe_metropolitana', populacao: '1,5M', pibBi: 56.0, prefeitoNome: 'João Campos', prefeitoPartido: 'PSB' },
        { id: '2607901', nome: 'Jaboatão dos Guararapes (Logística)', uf: 'PE', microrregiaoId: 'pe_metropolitana', populacao: '640 mil', pibBi: 16.0, prefeitoNome: 'Mano Medeiros', prefeitoPartido: 'PL' },
        { id: '2606200', nome: 'Goiana (Polo Automotivo Stellantis)', uf: 'PE', microrregiaoId: 'pe_metropolitana', populacao: '85 mil', pibBi: 12.0, prefeitoNome: 'Eduardo Honório', prefeitoPartido: 'UNIÃO' },
        { id: '2607208', nome: 'Ipojuca (Porto de Suape & Refinaria)', uf: 'PE', microrregiaoId: 'pe_metropolitana', populacao: '100 mil', pibBi: 18.5, prefeitoNome: 'Carlos Santana', prefeitoPartido: 'REPUBLICANOS' }
      ]
    }
  ],
  CE: [
    {
      id: 'ce_metropolitana',
      nome: 'Complexo do Pecém & Grande Fortaleza',
      uf: 'CE',
      perfilEconomico: 'Polo portuário e industrial do Pecém (Siderúrgica CSP, hidrogênio verde, calçados e têxtil).',
      recursosLocais: ['Porto do Pecém', 'Siderurgia & Aço', 'Energia Eólica/Solar', 'Têxtil & Calçados', 'Turismo'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '2304400', nome: 'Fortaleza (Capital)', uf: 'CE', microrregiaoId: 'ce_metropolitana', populacao: '2,4M', pibBi: 73.0, prefeitoNome: 'Evandro Leitão', prefeitoPartido: 'PT' },
        { id: '2312403', nome: 'São Gonçalo do Amarante (Porto Pecém)', uf: 'CE', microrregiaoId: 'ce_metropolitana', populacao: '55 mil', pibBi: 8.5, prefeitoNome: 'Marcelo Teles', prefeitoPartido: 'PT' },
        { id: '2303709', nome: 'Caucaia (Polo Industrial)', uf: 'CE', microrregiaoId: 'ce_metropolitana', populacao: '360 mil', pibBi: 11.5, prefeitoNome: 'Naumi Amorim', prefeitoPartido: 'PSD' },
        { id: '2307700', nome: 'Maracanaú (Distrito Industrial)', uf: 'CE', microrregiaoId: 'ce_metropolitana', populacao: '230 mil', pibBi: 12.0, prefeitoNome: 'Roberto Pessoa', prefeitoPartido: 'UNIÃO' }
      ]
    }
  ],
  PA: [
    {
      id: 'pa_carajas',
      nome: 'Polo Mineral de Carajás & Marabá',
      uf: 'PA',
      perfilEconomico: 'Maior província mineral de ferro e cobre do mundo (Vale), ferrovia e siderurgia.',
      recursosLocais: ['Minério de Ferro de Carajás', 'Cobre & Manganês', 'Siderurgia & Ferro-Gusa', 'Ferrovia Carajás'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '1505536', nome: 'Parauapebas (Mina de Carajás)', uf: 'PA', microrregiaoId: 'pa_carajas', populacao: '270 mil', pibBi: 51.0, prefeitoNome: 'Aurélio Goiano', prefeitoPartido: 'AVANTE' },
        { id: '1504208', nome: 'Marabá (Polo Metalúrgico & Ferrovia)', uf: 'PA', microrregiaoId: 'pa_carajas', populacao: '270 mil', pibBi: 14.5, prefeitoNome: 'Toni Cunha', prefeitoPartido: 'PL' },
        { id: '1502152', nome: 'Canaã dos Carajás (S11D)', uf: 'PA', microrregiaoId: 'pa_carajas', populacao: '80 mil', pibBi: 39.0, prefeitoNome: 'Josemira Gadelha', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'pa_metropolitana',
      nome: 'Região Metropolitana de Belém & Barcarena',
      uf: 'PA',
      perfilEconomico: 'Polo de refino e fundição de alumínio (Albras/Hydro), porto de Vila do Conde e serviços.',
      recursosLocais: ['Alumínio & Bauxita', 'Porto de Vila do Conde', 'Bioeconomia Amazônica', 'Comércio'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '1501402', nome: 'Belém (Capital)', uf: 'PA', microrregiaoId: 'pa_metropolitana', populacao: '1,3M', pibBi: 34.0, prefeitoNome: 'Igor Normando', prefeitoPartido: 'MDB' },
        { id: '1501303', nome: 'Barcarena (Polo de Alumínio & Porto)', uf: 'PA', microrregiaoId: 'pa_metropolitana', populacao: '130 mil', pibBi: 11.0, prefeitoNome: 'Renato Ogawa', prefeitoPartido: 'PP' },
        { id: '1500800', nome: 'Ananindeua', uf: 'PA', microrregiaoId: 'pa_metropolitana', populacao: '480 mil', pibBi: 10.0, prefeitoNome: 'Dr. Daniel Santos', prefeitoPartido: 'PSB' }
      ]
    }
  ],
  AM: [
    {
      id: 'am_manaus',
      nome: 'Polo Industrial de Manaus (PIM)',
      uf: 'AM',
      perfilEconomico: 'Zona Franca de Manaus: polo eletroeletrônico, duas rodas, químico e metalúrgico.',
      recursosLocais: ['Eletrônicos & Informática', 'Duas Rodas (Motos & Bicicletas)', 'Química & Termoplásticos', 'Bioeconomia'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '1302603', nome: 'Manaus (Capital & Polo Industrial)', uf: 'AM', microrregiaoId: 'am_manaus', populacao: '2,1M', pibBi: 103.0, prefeitoNome: 'David Almeida', prefeitoPartido: 'AVANTE' },
        { id: '1302504', nome: 'Manacapuru', uf: 'AM', microrregiaoId: 'am_manaus', populacao: '100 mil', pibBi: 2.1, prefeitoNome: 'Valcinei Silva', prefeitoPartido: 'MDB' },
        { id: '1301902', nome: 'Itacoatiara (Porto Graneleiro)', uf: 'AM', microrregiaoId: 'am_manaus', populacao: '105 mil', pibBi: 3.2, prefeitoNome: 'Mário Abrahim', prefeitoPartido: 'REPUBLICANOS' }
      ]
    }
  ],
  GO: [
    {
      id: 'go_anapolis',
      nome: 'Polo Farmacêutico & Industrial de Anápolis/Goiânia',
      uf: 'GO',
      perfilEconomico: 'Segundo maior polo farmacêutico do Brasil (DAIA), automotivo (Caoa Chery) e logística.',
      recursosLocais: ['Farmacêutica & Medicamentos', 'Automotivo (Caoa)', 'Ferrovia Norte-Sul', 'Grãos & Carnes'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '5208707', nome: 'Goiânia (Capital)', uf: 'GO', microrregiaoId: 'go_anapolis', populacao: '1,4M', pibBi: 59.0, prefeitoNome: 'Sandro Mabel', prefeitoPartido: 'UNIÃO' },
        { id: '5201108', nome: 'Anápolis (Polo Farmoquímico DAIA)', uf: 'GO', microrregiaoId: 'go_anapolis', populacao: '400 mil', pibBi: 17.5, prefeitoNome: 'Márcio Corrêa', prefeitoPartido: 'PL' },
        { id: '5201405', nome: 'Aparecida de Goiânia (Parques Industriais)', uf: 'GO', microrregiaoId: 'go_anapolis', populacao: '530 mil', pibBi: 19.0, prefeitoNome: 'Leandro Vilela', prefeitoPartido: 'MDB' },
        { id: '5218805', nome: 'Rio Verde (Agroindústria de Grãos & Carnes)', uf: 'GO', microrregiaoId: 'go_anapolis', populacao: '230 mil', pibBi: 16.0, prefeitoNome: 'Wellington Carrijo', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  MS: [
    {
      id: 'ms_celulose',
      nome: 'Vale da Celulose & Leste Sul-Mato-Grossense',
      uf: 'MS',
      perfilEconomico: 'Maior polo mundial de papel e celulose (Suzano, Eldorado, Arauco) e bioenergia.',
      recursosLocais: ['Florestas de Eucalipto & Celulose', 'Papel', 'Bioenergia', 'Pecuária'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: '5008305', nome: 'Três Lagoas (Capital Mundial da Celulose)', uf: 'MS', microrregiaoId: 'ms_celulose', populacao: '135 mil', pibBi: 14.0, prefeitoNome: 'Dr. Cassiano Maia', prefeitoPartido: 'PSDB' },
        { id: '5007208', nome: 'Ribas do Rio Pardo (Megafábrica Suzano)', uf: 'MS', microrregiaoId: 'ms_celulose', populacao: '30 mil', pibBi: 6.5, prefeitoNome: 'Roberson Moureira', prefeitoPartido: 'PSDB' },
        { id: '5002704', nome: 'Campo Grande (Capital)', uf: 'MS', microrregiaoId: 'ms_celulose', populacao: '900 mil', pibBi: 34.0, prefeitoNome: 'Adriane Lopes', prefeitoPartido: 'PP' },
        { id: '5003702', nome: 'Dourados (Agro do Sul)', uf: 'MS', microrregiaoId: 'ms_celulose', populacao: '250 mil', pibBi: 13.0, prefeitoNome: 'Marçal Filho', prefeitoPartido: 'PSDB' }
      ]
    }
  ],
  DF: [
    {
      id: 'df_brasilia',
      nome: 'Distrito Federal & Entorno',
      uf: 'DF',
      perfilEconomico: 'Centro do poder político, serviços corporativos, tecnologia pública e polo farmacêutico.',
      recursosLocais: ['Administração Pública', 'Bancos & Finanças', 'Educação Superior', 'TI & Telecom', 'Construção'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: '5300108', nome: 'Brasília (Plano Piloto)', uf: 'DF', microrregiaoId: 'df_brasilia', populacao: '2,8M', pibBi: 290.0, prefeitoNome: 'Governador Ibaneis Rocha', prefeitoPartido: 'MDB' },
        { id: '5300109', nome: 'Ceilândia (Polo Econômico)', uf: 'DF', microrregiaoId: 'df_brasilia', populacao: '400 mil', pibBi: 15.0, prefeitoNome: 'Administração Regional Ceilândia', prefeitoPartido: 'MDB' },
        { id: '5300110', nome: 'Taguatinga (Centro Comercial)', uf: 'DF', microrregiaoId: 'df_brasilia', populacao: '220 mil', pibBi: 12.0, prefeitoNome: 'Administração Regional Taguatinga', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  SC: [
    {
      id: 'sc_florianopolis',
      nome: 'Grande Florianópolis',
      uf: 'SC',
      perfilEconomico: 'Tecnologia, Turismo, Administração Pública e Serviços.',
      recursosLocais: ['Mercado Consumidor', 'Educação & TI', 'Turismo', 'Serviços Públicos'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-FLN', nome: 'Florianópolis', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '537 mil', pibBi: 21.0, prefeitoNome: 'Topázio Neto', prefeitoPartido: 'PSD' },
        { id: 'SC-SJE', nome: 'São José', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '270 mil', pibBi: 11.0, prefeitoNome: 'Orvino Coelho', prefeitoPartido: 'PSD' },
        { id: 'SC-PAL', nome: 'Palhoça', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '222 mil', pibBi: 7.0, prefeitoNome: 'Eduardo Freccia', prefeitoPartido: 'PL' },
        { id: 'SC-BIG', nome: 'Biguaçu', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '76 mil', pibBi: 2.5, prefeitoNome: 'Salmir da Silva', prefeitoPartido: 'MDB' },
        { id: 'SC-SAI', nome: 'Santo Amaro da Imperatriz', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '23 mil', pibBi: 0.8, prefeitoNome: 'Ricardo Lauro', prefeitoPartido: 'MDB' },
        { id: 'SC-GCR', nome: 'Governador Celso Ramos', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '14 mil', pibBi: 0.6, prefeitoNome: 'Marcos Henrique', prefeitoPartido: 'PSD' },
        { id: 'SC-TIJ', nome: 'Tijucas', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '51 mil', pibBi: 2.1, prefeitoNome: 'Eloi Mariano', prefeitoPartido: 'PSD' },
        { id: 'SC-CAN', nome: 'Canelinha', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '13 mil', pibBi: 0.4, prefeitoNome: 'Diogo Maciel', prefeitoPartido: 'PL' },
        { id: 'SC-SJB', nome: 'São João Batista', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '38 mil', pibBi: 1.2, prefeitoNome: 'Pedro Alfredo', prefeitoPartido: 'MDB' },
        { id: 'SC-NTR', nome: 'Nova Trento', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '14 mil', pibBi: 0.5, prefeitoNome: 'Tiago Dalsasso', prefeitoPartido: 'MDB' },
        { id: 'SC-MGC', nome: 'Major Gercino', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '3.4 mil', pibBi: 0.1, prefeitoNome: 'Valmor Kammers', prefeitoPartido: 'PSDB' },
        { id: 'SC-RQU', nome: 'Rancho Queimado', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '3.2 mil', pibBi: 0.1, prefeitoNome: 'Cleci Veronezi', prefeitoPartido: 'MDB' },
        { id: 'SC-ANI', nome: 'Anitápolis', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '3.3 mil', pibBi: 0.1, prefeitoNome: 'Solange Back', prefeitoPartido: 'MDB' },
        { id: 'SC-AFW', nome: 'Alfredo Wagner', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '10 mil', pibBi: 0.3, prefeitoNome: 'Gilmar Sani', prefeitoPartido: 'PSDB' },
        { id: 'SC-ANG', nome: 'Angelina', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '4.8 mil', pibBi: 0.15, prefeitoNome: 'Rosinei Silveira', prefeitoPartido: 'MDB' },
        { id: 'SC-ACA', nome: 'Antônio Carlos', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '9.5 mil', pibBi: 0.4, prefeitoNome: 'Geraldo Pauli', prefeitoPartido: 'MDB' },
        { id: 'SC-SPA', nome: 'São Pedro de Alcântara', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '5.8 mil', pibBi: 0.2, prefeitoNome: 'Charles da Silva', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_itajai',
      nome: 'Itajaí & Litoral Norte',
      uf: 'SC',
      perfilEconomico: 'Complexo portuário internacional, logística, pesca e turismo.',
      recursosLocais: ['Logística Portuária', 'Pesca', 'Construção Naval', 'Turismo'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: 'SC-ITA', nome: 'Itajaí', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '264 mil', pibBi: 33.0, prefeitoNome: 'Robison Coelho', prefeitoPartido: 'PL' },
        { id: 'SC-NAV', nome: 'Navegantes', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '86 mil', pibBi: 6.0, prefeitoNome: 'Libardoni Lauro', prefeitoPartido: 'PL' },
        { id: 'SC-BC', nome: 'Balneário Camboriú', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '145 mil', pibBi: 7.5, prefeitoNome: 'Juliana Pavan', prefeitoPartido: 'PSD' },
        { id: 'SC-CAM', nome: 'Camboriú', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '85 mil', pibBi: 2.8, prefeitoNome: 'Elcio Kuhnen', prefeitoPartido: 'MDB' },
        { id: 'SC-ILH', nome: 'Ilhota', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '17 mil', pibBi: 0.6, prefeitoNome: 'Erico de Oliveira', prefeitoPartido: 'MDB' },
        { id: 'SC-PEN', nome: 'Penha', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '33 mil', pibBi: 1.1, prefeitoNome: 'Aquiles da Costa', prefeitoPartido: 'MDB' },
        { id: 'SC-PIC', nome: 'Balneário Piçarras', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '27 mil', pibBi: 1.0, prefeitoNome: 'Tiago Baltt', prefeitoPartido: 'MDB' },
        { id: 'SC-LUA', nome: 'Luiz Alves', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '13 mil', pibBi: 0.5, prefeitoNome: 'Marcos Rossi', prefeitoPartido: 'PSDB' },
        { id: 'SC-PBL', nome: 'Porto Belo', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '27 mil', pibBi: 1.2, prefeitoNome: 'Joel Lucinda', prefeitoPartido: 'MDB' },
        { id: 'SC-ITP', nome: 'Itapema', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '75 mil', pibBi: 3.2, prefeitoNome: 'Alexandre Xepa', prefeitoPartido: 'PL' },
        { id: 'SC-BOM', nome: 'Bombinhas', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '25 mil', pibBi: 0.9, prefeitoNome: 'Paulinho', prefeitoPartido: 'PSD' }
      ]
    },
    {
      id: 'sc_blumenau',
      nome: 'Vale do Itajaí (Blumenau)',
      uf: 'SC',
      perfilEconomico: 'Polo têxtil, vestuário, metalmecânico, cervejeiro e tecnologia.',
      recursosLocais: ['Têxtil & Vestuário', 'Educação & TI', 'Metalmecânico', 'Cervejeiro'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-BLU', nome: 'Blumenau', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '361 mil', pibBi: 17.0, prefeitoNome: 'Egidio Ferrari', prefeitoPartido: 'PL' },
        { id: 'SC-BRU', nome: 'Brusque', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '141 mil', pibBi: 7.2, prefeitoNome: 'André Vechi', prefeitoPartido: 'PL' },
        { id: 'SC-GAS', nome: 'Gaspar', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '72 mil', pibBi: 3.5, prefeitoNome: 'Paulo Koerich', prefeitoPartido: 'PL' },
        { id: 'SC-IND', nome: 'Indaial', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '71 mil', pibBi: 3.0, prefeitoNome: 'Silvio César', prefeitoPartido: 'PL' },
        { id: 'SC-POM', nome: 'Pomerode', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '34 mil', pibBi: 2.1, prefeitoNome: 'Ércio Kriek', prefeitoPartido: 'DEM' },
        { id: 'SC-TIM', nome: 'Timbó', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '45 mil', pibBi: 2.4, prefeitoNome: 'Flávio Buzzi', prefeitoPartido: 'PL' },
        { id: 'SC-ROD', nome: 'Rodeio', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '11 mil', pibBi: 0.4, prefeitoNome: 'Valcir Ferrari', prefeitoPartido: 'PSD' },
        { id: 'SC-RDC', nome: 'Rio dos Cedros', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '12 mil', pibBi: 0.4, prefeitoNome: 'Jorge Stolf', prefeitoPartido: 'PSDB' },
        { id: 'SC-BDN', nome: 'Benedito Novo', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '11 mil', pibBi: 0.35, prefeitoNome: 'Arrabel Murara', prefeitoPartido: 'MDB' },
        { id: 'SC-DTP', nome: 'Doutor Pedrinho', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '4.0 mil', pibBi: 0.15, prefeitoNome: 'Kristina Simas', prefeitoPartido: 'MDB' },
        { id: 'SC-API', nome: 'Apiúna', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '10 mil', pibBi: 0.3, prefeitoNome: 'Marcelo Doutel', prefeitoPartido: 'PL' },
        { id: 'SC-ASC', nome: 'Ascurra', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '8.0 mil', pibBi: 0.25, prefeitoNome: 'Arão Josino', prefeitoPartido: 'PSD' },
        { id: 'SC-GUB', nome: 'Guabiruba', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '24 mil', pibBi: 0.9, prefeitoNome: 'Zirke', prefeitoPartido: 'PP' },
        { id: 'SC-BTV', nome: 'Botuverá', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '5.3 mil', pibBi: 0.3, prefeitoNome: 'Alcir Merizio', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_joinville',
      nome: 'Norte Catarinense (Joinville)',
      uf: 'SC',
      perfilEconomico: 'Maior polo industrial do estado. Metalmecânica, plástico e tecnologia.',
      recursosLocais: ['Siderurgia & Metalurgia', 'Metalmecânico', 'Plásticos', 'Portos (Acesso)'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: 'SC-JOI', nome: 'Joinville', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '616 mil', pibBi: 36.0, prefeitoNome: 'Adriano Silva', prefeitoPartido: 'NOVO' },
        { id: 'SC-JAR', nome: 'Jaraguá do Sul', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '182 mil', pibBi: 10.0, prefeitoNome: 'Jair Franzner', prefeitoPartido: 'MDB' },
        { id: 'SC-ARA', nome: 'Araquari', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '45 mil', pibBi: 4.5, prefeitoNome: 'Gordo', prefeitoPartido: 'PL' },
        { id: 'SC-SFS', nome: 'São Francisco do Sul', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '54 mil', pibBi: 5.0, prefeitoNome: 'Godofredo Gomes', prefeitoPartido: 'MDB' },
        { id: 'SC-GAR', nome: 'Garuva', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '18 mil', pibBi: 1.1, prefeitoNome: 'Dr. Rodrigo', prefeitoPartido: 'MDB' },
        { id: 'SC-ITO', nome: 'Itapoá', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '21 mil', pibBi: 1.8, prefeitoNome: 'Jeferson Garcia', prefeitoPartido: 'MDB' },
        { id: 'SC-GUA', nome: 'Guaramirim', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '46 mil', pibBi: 2.3, prefeitoNome: 'Adriano Zimmermann', prefeitoPartido: 'PL' },
        { id: 'SC-SCH', nome: 'Schroeder', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '22 mil', pibBi: 0.9, prefeitoNome: 'Lauro Tomczak', prefeitoPartido: 'PP' },
        { id: 'SC-MAS', nome: 'Massaranduba', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '17 mil', pibBi: 0.7, prefeitoNome: 'Moacir Kasmirski', prefeitoPartido: 'UNIÃO' },
        { id: 'SC-COR', nome: 'Corupá', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '16 mil', pibBi: 0.6, prefeitoNome: 'Claudio Finta', prefeitoPartido: 'MDB' },
        { id: 'SC-CAL', nome: 'Campo Alegre', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '12 mil', pibBi: 0.4, prefeitoNome: 'Alice Grosskopf', prefeitoPartido: 'MDB' },
        { id: 'SC-SBS', nome: 'São Bento do Sul', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '83 mil', pibBi: 3.5, prefeitoNome: 'Tomazini', prefeitoPartido: 'PL' },
        { id: 'SC-RNE', nome: 'Rio Negrinho', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '39 mil', pibBi: 1.5, prefeitoNome: 'Caio Treml', prefeitoPartido: 'PL' },
        { id: 'SC-CAN', nome: 'Canoinhas', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '54 mil', pibBi: 2.0, prefeitoNome: 'Juliana Maciel', prefeitoPartido: 'PL' },
        { id: 'SC-PTU', nome: 'Porto União', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '35 mil', pibBi: 1.3, prefeitoNome: 'Eliseu Mibach', prefeitoPartido: 'PSD' },
        { id: 'SC-MAF', nome: 'Mafra', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '55 mil', pibBi: 2.2, prefeitoNome: 'Emerson Maas', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_chapeco',
      nome: 'Oeste Catarinense (Chapecó)',
      uf: 'SC',
      perfilEconomico: 'Agroindústria alimentícia, frigoríficos, milho, soja e suinocultura.',
      recursosLocais: ['Agropecuária', 'Proteína Animal', 'Soja & Milho', 'Frigoríficos'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-CHA', nome: 'Chapecó', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '254 mil', pibBi: 11.0, prefeitoNome: 'João Rodrigues', prefeitoPartido: 'PSD' },
        { id: 'SC-XAN', nome: 'Xanxerê', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '51 mil', pibBi: 2.2, prefeitoNome: 'Oscar Martarello', prefeitoPartido: 'PL' },
        { id: 'SC-CON', nome: 'Concórdia', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '81 mil', pibBi: 3.8, prefeitoNome: 'Rogério Pacheco', prefeitoPartido: 'PL' },
        { id: 'SC-JOA', nome: 'Joaçaba', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '30 mil', pibBi: 2.0, prefeitoNome: 'Vilson Sartori', prefeitoPartido: 'PL' },
        { id: 'SC-SMO', nome: 'São Miguel do Oeste', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '44 mil', pibBi: 2.1, prefeitoNome: 'Wilson Trevisan', prefeitoPartido: 'PSD' },
        { id: 'SC-MAR', nome: 'Maravilha', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '26 mil', pibBi: 1.2, prefeitoNome: 'Sandro Donati', prefeitoPartido: 'PSD' },
        { id: 'SC-PIN', nome: 'Pinhalzinho', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '22 mil', pibBi: 1.1, prefeitoNome: 'Mario Afonso', prefeitoPartido: 'MDB' },
        { id: 'SC-SLO', nome: 'São Lourenço do Oeste', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '24 mil', pibBi: 1.0, prefeitoNome: 'Agustini', prefeitoPartido: 'PP' },
        { id: 'SC-SEA', nome: 'Seara', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '18 mil', pibBi: 0.9, prefeitoNome: 'Edemilson Canale', prefeitoPartido: 'PSD' },
        { id: 'SC-XAX', nome: 'Xaxim', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '29 mil', pibBi: 1.3, prefeitoNome: 'Chico Folle', prefeitoPartido: 'MDB' },
        { id: 'SC-PAL', nome: 'Palmitos', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '16 mil', pibBi: 0.6, prefeitoNome: 'Dair Enge', prefeitoPartido: 'MDB' },
        { id: 'SC-ITG', nome: 'Itapiranga', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '17 mil', pibBi: 0.8, prefeitoNome: 'Alexandre Ribas', prefeitoPartido: 'PP' },
        { id: 'SC-DCE', nome: 'Dionísio Cerqueira', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '15 mil', pibBi: 0.5, prefeitoNome: 'Thyago Gnoatto', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_criciuma',
      nome: 'Sul Catarinense (Criciúma & Tubarão)',
      uf: 'SC',
      perfilEconomico: 'Polo cerâmico, plástico, carvão mineral, confecção e agronegócio.',
      recursosLocais: ['Cerâmica', 'Carvão Mineral', 'Plásticos', 'Vestuário'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-CRI', nome: 'Criciúma', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '214 mil', pibBi: 8.5, prefeitoNome: 'Vaguinho', prefeitoPartido: 'PSD' },
        { id: 'SC-TUB', nome: 'Tubarão', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '105 mil', pibBi: 4.5, prefeitoNome: 'Estêvão', prefeitoPartido: 'PSD' },
        { id: 'SC-ARA', nome: 'Araranguá', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '68 mil', pibBi: 2.6, prefeitoNome: 'Cesar Cesa', prefeitoPartido: 'MDB' },
        { id: 'SC-ICA', nome: 'Içara', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '53 mil', pibBi: 2.0, prefeitoNome: 'Dalvania Cardoso', prefeitoPartido: 'PP' },
        { id: 'SC-FOR', nome: 'Forquilhinha', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '27 mil', pibBi: 1.1, prefeitoNome: 'José Cláudio', prefeitoPartido: 'PP' },
        { id: 'SC-NVE', nome: 'Nova Veneza', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '13 mil', pibBi: 0.6, prefeitoNome: 'Rogério Frigo', prefeitoPartido: 'PSDB' },
        { id: 'SC-URU', nome: 'Urussanga', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '21 mil', pibBi: 0.8, prefeitoNome: 'Stélio', prefeitoPartido: 'PP' },
        { id: 'SC-CDS', nome: 'Cocal do Sul', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '17 mil', pibBi: 0.7, prefeitoNome: 'Fernando de Fáveri', prefeitoPartido: 'MDB' },
        { id: 'SC-LMU', nome: 'Lauro Müller', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '15 mil', pibBi: 0.5, prefeitoNome: 'Valdir Fontanella', prefeitoPartido: 'PP' },
        { id: 'SC-SID', nome: 'Siderópolis', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '13 mil', pibBi: 0.4, prefeitoNome: 'Franqui Salvaro', prefeitoPartido: 'PSDB' },
        { id: 'SC-LAG', nome: 'Laguna', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '46 mil', pibBi: 1.5, prefeitoNome: 'Peterson Crippa', prefeitoPartido: 'PL' },
        { id: 'SC-IMB', nome: 'Imbituba', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '45 mil', pibBi: 1.8, prefeitoNome: 'Rosenvaldo da Silva', prefeitoPartido: 'PSB' },
        { id: 'SC-CPB', nome: 'Capivari de Baixo', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '25 mil', pibBi: 1.5, prefeitoNome: 'Marcia Roberg', prefeitoPartido: 'PP' },
        { id: 'SC-JAG', nome: 'Jaguaruna', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '20 mil', pibBi: 0.6, prefeitoNome: 'Laerte Silva', prefeitoPartido: 'PP' },
        { id: 'SC-ORL', nome: 'Orleans', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '23 mil', pibBi: 0.9, prefeitoNome: 'Jorge Koch', prefeitoPartido: 'MDB' },
        { id: 'SC-SRL', nome: 'Santa Rosa de Lima', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '2.1 mil', pibBi: 0.1, prefeitoNome: 'Salésio Wiemes', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_lages',
      nome: 'Serrana (Lages)',
      uf: 'SC',
      perfilEconomico: 'Madeira, papel, celulose, maçã, pecuária e turismo de serra.',
      recursosLocais: ['Madeira & Celulose', 'Pecuária', 'Agropecuária', 'Turismo'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-LAG', nome: 'Lages', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '164 mil', pibBi: 5.5, prefeitoNome: 'Carmen Zanotto', prefeitoPartido: 'CIDADANIA' },
        { id: 'SC-SJO', nome: 'São Joaquim', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '27 mil', pibBi: 1.1, prefeitoNome: 'Giovani Nunes', prefeitoPartido: 'SSL' },
        { id: 'SC-URU', nome: 'Urubici', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '11 mil', pibBi: 0.4, prefeitoNome: 'Mariza Costa', prefeitoPartido: 'PP' },
        { id: 'SC-BJS', nome: 'Bom Jardim da Serra', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '4.8 mil', pibBi: 0.2, prefeitoNome: 'Pedro Rodrigues', prefeitoPartido: 'PSD' },
        { id: 'SC-CPI', nome: 'Correia Pinto', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '13 mil', pibBi: 0.5, prefeitoNome: 'Edilson dos Santos', prefeitoPartido: 'MDB' },
        { id: 'SC-OCO', nome: 'Otacílio Costa', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '19 mil', pibBi: 0.8, prefeitoNome: 'Fabiano Baldessar', prefeitoPartido: 'MDB' },
        { id: 'SC-AGA', nome: 'Anita Garibaldi', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '8.0 mil', pibBi: 0.3, prefeitoNome: 'João Cidinei', prefeitoPartido: 'PL' },
        { id: 'SC-CUR', nome: 'Curitibanos', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '40 mil', pibBi: 1.7, prefeitoNome: 'Kleiton Soprano', prefeitoPartido: 'MDB' },
        { id: 'SC-CBS', nome: 'Campo Belo do Sul', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '7.0 mil', pibBi: 0.25, prefeitoNome: 'Claudiane Varela', prefeitoPartido: 'PP' }
      ]
    }
  ],
  ES: [
    {
      id: 'es_metropolitana_de_vit_ria',
      nome: 'Metropolitana de Vitória',
      uf: 'ES',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'ES-0-0', nome: 'Vitória', uf: 'ES', microrregiaoId: 'es_metropolitana_de_vit_ria', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'ES-0-1', nome: 'Vila Velha', uf: 'ES', microrregiaoId: 'es_metropolitana_de_vit_ria', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'ES-0-2', nome: 'Serra', uf: 'ES', microrregiaoId: 'es_metropolitana_de_vit_ria', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'ES-0-3', nome: 'Cariacica', uf: 'ES', microrregiaoId: 'es_metropolitana_de_vit_ria', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'es_litoral_sul',
      nome: 'Litoral Sul',
      uf: 'ES',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'ES-1-0', nome: 'Cachoeiro de Itapemirim', uf: 'ES', microrregiaoId: 'es_litoral_sul', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'ES-1-1', nome: 'Marataízes', uf: 'ES', microrregiaoId: 'es_litoral_sul', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'es_central_esp_rito_santense',
      nome: 'Central Espírito-Santense',
      uf: 'ES',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'ES-2-0', nome: 'Linhares', uf: 'ES', microrregiaoId: 'es_central_esp_rito_santense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'ES-2-1', nome: 'Colatina', uf: 'ES', microrregiaoId: 'es_central_esp_rito_santense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'es_noroeste_esp_rito_santense',
      nome: 'Noroeste Espírito-Santense',
      uf: 'ES',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'ES-3-0', nome: 'Barra de São Francisco', uf: 'ES', microrregiaoId: 'es_noroeste_esp_rito_santense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'ES-3-1', nome: 'Nova Venécia', uf: 'ES', microrregiaoId: 'es_noroeste_esp_rito_santense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  MA: [
    {
      id: 'ma_norte_maranhense',
      nome: 'Norte Maranhense',
      uf: 'MA',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'MA-0-0', nome: 'São Luís', uf: 'MA', microrregiaoId: 'ma_norte_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'MA-0-1', nome: 'São José de Ribamar', uf: 'MA', microrregiaoId: 'ma_norte_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'MA-0-2', nome: 'Paço do Lumiar', uf: 'MA', microrregiaoId: 'ma_norte_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'ma_oeste_maranhense',
      nome: 'Oeste Maranhense',
      uf: 'MA',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'MA-1-0', nome: 'Imperatriz', uf: 'MA', microrregiaoId: 'ma_oeste_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'MA-1-1', nome: 'Açailândia', uf: 'MA', microrregiaoId: 'ma_oeste_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'ma_centro_maranhense',
      nome: 'Centro Maranhense',
      uf: 'MA',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'MA-2-0', nome: 'Santa Inês', uf: 'MA', microrregiaoId: 'ma_centro_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'MA-2-1', nome: 'Bacabal', uf: 'MA', microrregiaoId: 'ma_centro_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'ma_leste_maranhense',
      nome: 'Leste Maranhense',
      uf: 'MA',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'MA-3-0', nome: 'Caxias', uf: 'MA', microrregiaoId: 'ma_leste_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'MA-3-1', nome: 'Timon', uf: 'MA', microrregiaoId: 'ma_leste_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'ma_sul_maranhense',
      nome: 'Sul Maranhense',
      uf: 'MA',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'MA-4-0', nome: 'Balsas', uf: 'MA', microrregiaoId: 'ma_sul_maranhense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  PB: [
    {
      id: 'pb_mata_paraibana',
      nome: 'Mata Paraibana',
      uf: 'PB',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PB-0-0', nome: 'João Pessoa', uf: 'PB', microrregiaoId: 'pb_mata_paraibana', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PB-0-1', nome: 'Santa Rita', uf: 'PB', microrregiaoId: 'pb_mata_paraibana', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PB-0-2', nome: 'Cabedelo', uf: 'PB', microrregiaoId: 'pb_mata_paraibana', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'pb_agreste_paraibano',
      nome: 'Agreste Paraibano',
      uf: 'PB',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PB-1-0', nome: 'Campina Grande', uf: 'PB', microrregiaoId: 'pb_agreste_paraibano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PB-1-1', nome: 'Guarabira', uf: 'PB', microrregiaoId: 'pb_agreste_paraibano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'pb_borborema',
      nome: 'Borborema',
      uf: 'PB',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PB-2-0', nome: 'Monteiro', uf: 'PB', microrregiaoId: 'pb_borborema', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'pb_sert_o_paraibano',
      nome: 'Sertão Paraibano',
      uf: 'PB',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PB-3-0', nome: 'Patos', uf: 'PB', microrregiaoId: 'pb_sert_o_paraibano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PB-3-1', nome: 'Sousa', uf: 'PB', microrregiaoId: 'pb_sert_o_paraibano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PB-3-2', nome: 'Cajazeiras', uf: 'PB', microrregiaoId: 'pb_sert_o_paraibano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  RN: [
    {
      id: 'rn_leste_potiguar',
      nome: 'Leste Potiguar',
      uf: 'RN',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RN-0-0', nome: 'Natal', uf: 'RN', microrregiaoId: 'rn_leste_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RN-0-1', nome: 'Parnamirim', uf: 'RN', microrregiaoId: 'rn_leste_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RN-0-2', nome: 'São Gonçalo do Amarante', uf: 'RN', microrregiaoId: 'rn_leste_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'rn_oeste_potiguar',
      nome: 'Oeste Potiguar',
      uf: 'RN',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RN-1-0', nome: 'Mossoró', uf: 'RN', microrregiaoId: 'rn_oeste_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RN-1-1', nome: 'Assu', uf: 'RN', microrregiaoId: 'rn_oeste_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'rn_central_potiguar',
      nome: 'Central Potiguar',
      uf: 'RN',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RN-2-0', nome: 'Caicó', uf: 'RN', microrregiaoId: 'rn_central_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RN-2-1', nome: 'Currais Novos', uf: 'RN', microrregiaoId: 'rn_central_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'rn_agreste_potiguar',
      nome: 'Agreste Potiguar',
      uf: 'RN',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RN-3-0', nome: 'Macaíba', uf: 'RN', microrregiaoId: 'rn_agreste_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RN-3-1', nome: 'Ceará-Mirim', uf: 'RN', microrregiaoId: 'rn_agreste_potiguar', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  AL: [
    {
      id: 'al_leste_alagoano',
      nome: 'Leste Alagoano',
      uf: 'AL',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'AL-0-0', nome: 'Maceió', uf: 'AL', microrregiaoId: 'al_leste_alagoano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AL-0-1', nome: 'Rio Largo', uf: 'AL', microrregiaoId: 'al_leste_alagoano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AL-0-2', nome: 'Marechal Deodoro', uf: 'AL', microrregiaoId: 'al_leste_alagoano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'al_agreste_alagoano',
      nome: 'Agreste Alagoano',
      uf: 'AL',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'AL-1-0', nome: 'Arapiraca', uf: 'AL', microrregiaoId: 'al_agreste_alagoano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AL-1-1', nome: 'Palmeira dos Índios', uf: 'AL', microrregiaoId: 'al_agreste_alagoano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'al_sert_o_alagoano',
      nome: 'Sertão Alagoano',
      uf: 'AL',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'AL-2-0', nome: 'Delmiro Gouveia', uf: 'AL', microrregiaoId: 'al_sert_o_alagoano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AL-2-1', nome: 'Santana do Ipanema', uf: 'AL', microrregiaoId: 'al_sert_o_alagoano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  SE: [
    {
      id: 'se_leste_sergipano',
      nome: 'Leste Sergipano',
      uf: 'SE',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SE-0-0', nome: 'Aracaju', uf: 'SE', microrregiaoId: 'se_leste_sergipano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'SE-0-1', nome: 'Nossa Senhora do Socorro', uf: 'SE', microrregiaoId: 'se_leste_sergipano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'SE-0-2', nome: 'São Cristóvão', uf: 'SE', microrregiaoId: 'se_leste_sergipano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'se_agreste_sergipano',
      nome: 'Agreste Sergipano',
      uf: 'SE',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SE-1-0', nome: 'Itabaiana', uf: 'SE', microrregiaoId: 'se_agreste_sergipano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'SE-1-1', nome: 'Lagarto', uf: 'SE', microrregiaoId: 'se_agreste_sergipano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'se_sert_o_sergipano',
      nome: 'Sertão Sergipano',
      uf: 'SE',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SE-2-0', nome: 'Nossa Senhora da Glória', uf: 'SE', microrregiaoId: 'se_sert_o_sergipano', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  PI: [
    {
      id: 'pi_centro_norte_piauiense',
      nome: 'Centro-Norte Piauiense',
      uf: 'PI',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PI-0-0', nome: 'Teresina', uf: 'PI', microrregiaoId: 'pi_centro_norte_piauiense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PI-0-1', nome: 'Campo Maior', uf: 'PI', microrregiaoId: 'pi_centro_norte_piauiense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'pi_sudoeste_piauiense',
      nome: 'Sudoeste Piauiense',
      uf: 'PI',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PI-1-0', nome: 'Floriano', uf: 'PI', microrregiaoId: 'pi_sudoeste_piauiense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PI-1-1', nome: 'São Raimundo Nonato', uf: 'PI', microrregiaoId: 'pi_sudoeste_piauiense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'pi_sudeste_piauiense',
      nome: 'Sudeste Piauiense',
      uf: 'PI',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PI-2-0', nome: 'Picos', uf: 'PI', microrregiaoId: 'pi_sudeste_piauiense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'pi_norte_piauiense',
      nome: 'Norte Piauiense',
      uf: 'PI',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'PI-3-0', nome: 'Parnaíba', uf: 'PI', microrregiaoId: 'pi_norte_piauiense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'PI-3-1', nome: 'Piripiri', uf: 'PI', microrregiaoId: 'pi_norte_piauiense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  TO: [
    {
      id: 'to_oriental_do_tocantins',
      nome: 'Oriental do Tocantins',
      uf: 'TO',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'TO-0-0', nome: 'Palmas', uf: 'TO', microrregiaoId: 'to_oriental_do_tocantins', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'TO-0-1', nome: 'Porto Nacional', uf: 'TO', microrregiaoId: 'to_oriental_do_tocantins', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'to_ocidental_do_tocantins',
      nome: 'Ocidental do Tocantins',
      uf: 'TO',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'TO-1-0', nome: 'Araguaína', uf: 'TO', microrregiaoId: 'to_ocidental_do_tocantins', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'TO-1-1', nome: 'Gurupi', uf: 'TO', microrregiaoId: 'to_ocidental_do_tocantins', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'TO-1-2', nome: 'Paraíso do Tocantins', uf: 'TO', microrregiaoId: 'to_ocidental_do_tocantins', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  RO: [
    {
      id: 'ro_leste_rondoniense',
      nome: 'Leste Rondoniense',
      uf: 'RO',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RO-0-0', nome: 'Ji-Paraná', uf: 'RO', microrregiaoId: 'ro_leste_rondoniense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RO-0-1', nome: 'Vilhena', uf: 'RO', microrregiaoId: 'ro_leste_rondoniense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RO-0-2', nome: 'Ariquemes', uf: 'RO', microrregiaoId: 'ro_leste_rondoniense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RO-0-3', nome: 'Cacoal', uf: 'RO', microrregiaoId: 'ro_leste_rondoniense', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'ro_madeira_guapor_',
      nome: 'Madeira-Guaporé',
      uf: 'RO',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RO-1-0', nome: 'Porto Velho', uf: 'RO', microrregiaoId: 'ro_madeira_guapor_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RO-1-1', nome: 'Guajará-Mirim', uf: 'RO', microrregiaoId: 'ro_madeira_guapor_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  AC: [
    {
      id: 'ac_vale_do_acre',
      nome: 'Vale do Acre',
      uf: 'AC',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'AC-0-0', nome: 'Rio Branco', uf: 'AC', microrregiaoId: 'ac_vale_do_acre', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AC-0-1', nome: 'Sena Madureira', uf: 'AC', microrregiaoId: 'ac_vale_do_acre', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'ac_vale_do_juru_',
      nome: 'Vale do Juruá',
      uf: 'AC',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'AC-1-0', nome: 'Cruzeiro do Sul', uf: 'AC', microrregiaoId: 'ac_vale_do_juru_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AC-1-1', nome: 'Tarauacá', uf: 'AC', microrregiaoId: 'ac_vale_do_juru_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  AP: [
    {
      id: 'ap_sul_do_amap_',
      nome: 'Sul do Amapá',
      uf: 'AP',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'AP-0-0', nome: 'Macapá', uf: 'AP', microrregiaoId: 'ap_sul_do_amap_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AP-0-1', nome: 'Santana', uf: 'AP', microrregiaoId: 'ap_sul_do_amap_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'ap_norte_do_amap_',
      nome: 'Norte do Amapá',
      uf: 'AP',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'AP-1-0', nome: 'Oiapoque', uf: 'AP', microrregiaoId: 'ap_norte_do_amap_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'AP-1-1', nome: 'Laranjal do Jari', uf: 'AP', microrregiaoId: 'ap_norte_do_amap_', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ],
  RR: [
    {
      id: 'rr_norte_de_roraima',
      nome: 'Norte de Roraima',
      uf: 'RR',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RR-0-0', nome: 'Boa Vista', uf: 'RR', microrregiaoId: 'rr_norte_de_roraima', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RR-0-1', nome: 'Pacaraima', uf: 'RR', microrregiaoId: 'rr_norte_de_roraima', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'rr_sul_de_roraima',
      nome: 'Sul de Roraima',
      uf: 'RR',
      perfilEconomico: 'Polo diversificado.',
      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'RR-1-0', nome: 'Rorainópolis', uf: 'RR', microrregiaoId: 'rr_sul_de_roraima', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' },
        { id: 'RR-1-1', nome: 'Caracaraí', uf: 'RR', microrregiaoId: 'rr_sul_de_roraima', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }
      ]
    }
  ]
};

export function getMicroregionsForState(uf: string): BrazilMicroregionInfo[] {
  return BRAZIL_MICROREGIONS_BY_UF[uf] || [];
}

export function getMunicipiosPorMicrorregiao(uf: string, microrregiaoId: string): BrazilMuniInfo[] {
  const microregions = getMicroregionsForState(uf);
  const micro = microregions.find(m => m.id === microrregiaoId);
  return micro ? micro.municipios : [];
}

export function findMicroregionInfo(params: {
  uf?: string;
  muniId?: string;
  muniNome?: string;
  microId?: string;
  microNome?: string;
}): BrazilMicroregionInfo | null {
  const { uf, muniId, muniNome, microId, microNome } = params;

  const searchInList = (list: BrazilMicroregionInfo[]) => {
    if (microId) {
      const match = list.find(m => m.id === microId);
      if (match) return match;
    }
    if (microNome) {
      const match = list.find(m => m.nome.toLowerCase() === microNome.toLowerCase() || m.id.toLowerCase() === microNome.toLowerCase());
      if (match) return match;
    }
    if (muniId || muniNome) {
      const match = list.find(m =>
        m.municipios && m.municipios.some(muni =>
          (muniId && (muni.id === muniId || muni.id.toLowerCase() === muniId.toLowerCase())) ||
          (muniNome && muni.nome.toLowerCase() === muniNome.toLowerCase())
        )
      );
      if (match) return match;
    }
    return null;
  };

  if (uf && BRAZIL_MICROREGIONS_BY_UF[uf]) {
    const res = searchInList(BRAZIL_MICROREGIONS_BY_UF[uf]);
    if (res) return res;
  }

  for (const list of Object.values(BRAZIL_MICROREGIONS_BY_UF)) {
    const res = searchInList(list);
    if (res) return res;
  }

  return null;
}

