import { Prefeito, RegionId } from '../types';
import { BRAZIL_MICROREGIONS_BY_UF, BRAZIL_STATES_LOCATIONS, BrazilMuniInfo } from './brazilLocationsData';

export interface CidadeJogavelInfo {
  id: string; // Ex: 'pref-sp-sao-paulo'
  municipioId: string;
  municipioNome: string;
  uf: string;
  macrorregiaoId: RegionId;
  macrorregiaoNome: string;
  populacao: string;
  pibBi: number;
  prefeitoPadrao: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: any;
    foto?: string;
    biografia: string;
    slogan: string;
  };
  desafios: string[];
}

export const CIDADES_JOGAVEIS_PREFEITO: CidadeJogavelInfo[] = [
  {
    id: 'pref-sp-sao-paulo',
    municipioId: 'SP-0-0',
    municipioNome: 'São Paulo',
    uf: 'SP',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '11,5 Mi',
    pibBi: 828,
    prefeitoPadrao: {
      nome: 'Ricardo',
      sobrenome: 'Nunes',
      partido: 'MDB',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Ricardo_Nunes_em_2023.jpg',
      biografia: 'Prefeito reeleito da maior metrópole da América Latina. Articulador moderado do MDB, disputa a liderança política e orçamentária com prefeitos do interior e da Baixada Santista.',
      slogan: 'Trabalho e Diálogo pela Metrópole'
    },
    desafios: ['Tarifa zero de ônibus aos domingos', 'Orçamento bilionário em recapeamento', 'Disputa de emendas federais no Sudeste']
  },
  {
    id: 'pref-rj-rio',
    municipioId: 'RJ-0-0',
    municipioNome: 'Rio de Janeiro',
    uf: 'RJ',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '6,2 Mi',
    pibBi: 390,
    prefeitoPadrao: {
      nome: 'Eduardo',
      sobrenome: 'Paes',
      partido: 'PSD',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Eduardo_Paes_em_2024.jpg',
      biografia: 'Veterano prefeito da capital carioca. Habilidoso orador e líder influente do PSD, almeja hegemonia absoluta no Consórcio de Prefeitos do Sudeste.',
      slogan: 'O Rio Sempre Pra Frente'
    },
    desafios: ['Déficit no sistema BRT', 'Revitalização do Centro Histórico', 'Consórcio de Segurança Metropolitana']
  },
  {
    id: 'pref-mg-belo-horizonte',
    municipioId: 'MG-0-0',
    municipioNome: 'Belo Horizonte',
    uf: 'MG',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '2,3 Mi',
    pibBi: 105,
    prefeitoPadrao: {
      nome: 'Fuad',
      sobrenome: 'Noman',
      partido: 'PSD',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Fuad_Noman_em_2024.jpg',
      biografia: 'Economista e gestor experiente, com forte perfil técnico e negociador. Busca consolidar investimentos em saneamento na Grande BH.',
      slogan: 'Gestão Séria para Quem Precisa'
    },
    desafios: ['Prevenção de enchentes nas bacias', 'Ampliação da linha de metrô', 'Pacto com cidades mineradoras']
  },
  {
    id: 'pref-pr-curitiba',
    municipioId: 'PR-0-0',
    municipioNome: 'Curitiba',
    uf: 'PR',
    macrorregiaoId: 'sul',
    macrorregiaoNome: 'Sul',
    populacao: '1,8 Mi',
    pibBi: 98,
    prefeitoPadrao: {
      nome: 'Eduardo',
      sobrenome: 'Pimentel',
      partido: 'PSD',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Eduardo_Pimentel_em_2024.jpg',
      biografia: 'Novo líder na capital paranaense, herdeiro do projeto de sustentabilidade e inovação urbana de Curitiba. Disputa a hegemonia sulista.',
      slogan: 'Inovação e Qualidade de Vida'
    },
    desafios: ['Eletrificação da frota de transporte', 'Polo de tecnologia do Vale do Pinhão', 'Consórcio metropolitano de mananciais']
  },
  {
    id: 'pref-rs-porto-alegre',
    municipioId: 'RS-0-0',
    municipioNome: 'Porto Alegre',
    uf: 'RS',
    macrorregiaoId: 'sul',
    macrorregiaoNome: 'Sul',
    populacao: '1,3 Mi',
    pibBi: 85,
    prefeitoPadrao: {
      nome: 'Sebastião',
      sobrenome: 'Melo',
      partido: 'MDB',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Sebasti%C3%A3o_Melo_em_2024.jpg',
      biografia: 'Conhecido pelo perfil popular e combativo, lidera a capital gaúcha na monumental reconstrução e modernização do sistema de proteção contra cheias.',
      slogan: 'Coragem para Reconstruir'
    },
    desafios: ['Diques e estações de bombeamento', 'Reativação econômica do 4º Distrito', 'Articulação de auxílios da União']
  },
  {
    id: 'pref-ba-salvador',
    municipioId: 'BA-0-0',
    municipioNome: 'Salvador',
    uf: 'BA',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '2,4 Mi',
    pibBi: 65,
    prefeitoPadrao: {
      nome: 'Bruno',
      sobrenome: 'Reis',
      partido: 'UNIÃO',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Bruno_Reis_em_2024.jpg',
      biografia: 'Prefeito com alta aprovação popular na primeira capital do Brasil. Liderança forte da centro-direita no Nordeste, contraponto aos governos estaduais.',
      slogan: 'Salvador Não Pode Parar'
    },
    desafios: ['Geração de emprego e polo turístico', 'Mobilidade em encostas', 'Liderança regional no Nordeste']
  },
  {
    id: 'pref-pe-recife',
    municipioId: 'PE-0-0',
    municipioNome: 'Recife',
    uf: 'PE',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '1,5 Mi',
    pibBi: 55,
    prefeitoPadrao: {
      nome: 'João',
      sobrenome: 'Campos',
      partido: 'PSB',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Jo%C3%A3o_Campos_em_2024.jpg',
      biografia: 'Jovem estrela política do PSB e fenômeno de popularidade digital. Busca transformar a capital pernambucana no principal hub regional de inovação.',
      slogan: 'Trabalho de Coração'
    },
    desafios: ['Infraestrutura de contenção de encostas', 'Polo Porto Digital', 'Consórcio de capitais nordestinas']
  },
  {
    id: 'pref-am-manaus',
    municipioId: 'AM-0-0',
    municipioNome: 'Manaus',
    uf: 'AM',
    macrorregiaoId: 'norte',
    macrorregiaoNome: 'Norte',
    populacao: '2,1 Mi',
    pibBi: 103,
    prefeitoPadrao: {
      nome: 'David',
      sobrenome: 'Almeida',
      partido: 'AVANTE',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/8/86/David_Almeida_em_2024.jpg',
      biografia: 'Líder experiente na metrópole amazônica. Defende os incentivos fiscais da Zona Franca e a liderança do Norte no debate ambiental e orçamentário.',
      slogan: 'Manaus Cada Dia Melhor'
    },
    desafios: ['Defesa da Zona Franca de Manaus', 'Logística fluvial e drenagem', 'Pressão por royalties e fundos da Amazônia']
  },
  {
    id: 'pref-go-goiania',
    municipioId: 'GO-0-0',
    municipioNome: 'Goiânia',
    uf: 'GO',
    macrorregiaoId: 'centro_oeste',
    macrorregiaoNome: 'Centro-Oeste',
    populacao: '1,4 Mi',
    pibBi: 60,
    prefeitoPadrao: {
      nome: 'Sandro',
      sobrenome: 'Mabel',
      partido: 'UNIÃO',
      ideologia: 'liberal',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/0/06/Sandro_Mabel_em_2024.jpg',
      biografia: 'Empresário e ex-deputado federal, assumiu a capital goiana com foco em equilíbrio fiscal, modernização da máquina pública e atração do agronegócio.',
      slogan: 'Gestão, Eficiência e Crescimento'
    },
    desafios: ['Revisão da limpeza urbana', 'Atração de polos agroindustriais', 'Articulação do consórcio Centro-Oeste']
  },
  {
    id: 'pref-es-vitoria',
    municipioId: 'ES-0-0',
    municipioNome: 'Vitória',
    uf: 'ES',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '322 mil',
    pibBi: 32,
    prefeitoPadrao: {
      nome: 'Lorenzo',
      sobrenome: 'Pazolini',
      partido: 'REPUBLICANOS',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Lorenzo_Pazolini.jpg',
      biografia: 'Ex-delegado de polícia e prefeito de Vitória, consolidado com discurso firme de segurança pública e eficiência portuária.',
      slogan: 'Ordem e Desenvolvimento'
    },
    desafios: ['Modernização do porto de Vitória', 'Segurança metropolitana integrada', 'Gestão de orla e turismo sustentável']
  },
  {
    id: 'pref-sp-campinas',
    municipioId: 'SP-1-0',
    municipioNome: 'Campinas',
    uf: 'SP',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '1,1 Mi',
    pibBi: 72,
    prefeitoPadrao: {
      nome: 'Dário',
      sobrenome: 'Saadi',
      partido: 'REPUBLICANOS',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Dario_Saadi.jpg',
      biografia: 'Médico urologista e gestor público experiente, prefeito da maior cidade do interior paulista.',
      slogan: 'Campinas no Rumo Certo'
    },
    desafios: ['Polo de alta tecnologia e HIDS', 'Saneamento na bacia do Rio Piracicaba', 'Expansão de corredores do BRT']
  },
  {
    id: 'pref-rj-niteroi',
    municipioId: 'RJ-1-0',
    municipioNome: 'Niterói',
    uf: 'RJ',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '481 mil',
    pibBi: 65,
    prefeitoPadrao: {
      nome: 'Rodrigo',
      sobrenome: 'Neves',
      partido: 'PDT',
      ideologia: 'social_democrata',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Rodrigo_Neves.jpg',
      biografia: 'Sociólogo e líder histórico no Estado do Rio, focado em alto IDH, sustentabilidade e gestão de royalties.',
      slogan: 'Niterói com Amor e Trabalho'
    },
    desafios: ['Poupança dos royalties do petróleo', 'Mobilidade transoceânica', 'Defesa civil em áreas de encosta']
  },
  {
    id: 'pref-mg-uberlandia',
    municipioId: 'MG-1-0',
    municipioNome: 'Uberlândia',
    uf: 'MG',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '713 mil',
    pibBi: 43,
    prefeitoPadrao: {
      nome: 'Paulo',
      sobrenome: 'Sérgio',
      partido: 'PP',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Paulo_Sergio_Uberlandia.jpg',
      biografia: 'Engenheiro civil e gestor, lidera o maior polo logístico e atacadista do interior de Minas Gerais.',
      slogan: 'Crescimento com Qualidade de Vida'
    },
    desafios: ['Consolidação do hub logístico central', 'Drenagem e abastecimento de água', 'Parque tecnológico e agroindústria']
  },
  {
    id: 'pref-sp-santos',
    municipioId: 'SP-2-0',
    municipioNome: 'Santos',
    uf: 'SP',
    macrorregiaoId: 'sudeste',
    macrorregiaoNome: 'Sudeste',
    populacao: '418 mil',
    pibBi: 24,
    prefeitoPadrao: {
      nome: 'Rogério',
      sobrenome: 'Santos',
      partido: 'REPUBLICANOS',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/23/Rogerio_Santos_Prefeito.jpg',
      biografia: 'Prefeito de Santos, articulador da integração entre porto e cidade e zelador do patrimônio histórico.',
      slogan: 'Santos Cada Vez Melhor'
    },
    desafios: ['Túnel Santos-Guarujá', 'Revitalização do Centro Histórico', 'Adaptação costeira às mudanças climáticas']
  },
  {
    id: 'pref-sc-florianopolis',
    municipioId: 'SC-0-0',
    municipioNome: 'Florianópolis',
    uf: 'SC',
    macrorregiaoId: 'sul',
    macrorregiaoNome: 'Sul',
    populacao: '537 mil',
    pibBi: 23,
    prefeitoPadrao: {
      nome: 'Topázio',
      sobrenome: 'Neto',
      partido: 'PSD',
      ideologia: 'liberal',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/1/14/Topazio_Neto_2024.jpg',
      biografia: 'Empresário do setor de tecnologia e comunicação digital, reeleito prefeito com forte presença pública e foco em inovação.',
      slogan: 'Floripa Pra Frente'
    },
    desafios: ['Mobilidade insular e pontes', 'Regulamentação urbana sustentável', 'Polo nacional de startups']
  },
  {
    id: 'pref-sc-joinville',
    municipioId: 'SC-1-0',
    municipioNome: 'Joinville',
    uf: 'SC',
    macrorregiaoId: 'sul',
    macrorregiaoNome: 'Sul',
    populacao: '616 mil',
    pibBi: 45,
    prefeitoPadrao: {
      nome: 'Adriano',
      sobrenome: 'Silva',
      partido: 'NOVO',
      ideologia: 'liberal',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Adriano_Silva_Joinville.jpg',
      biografia: 'Empresário e bombeiro voluntário, prefeito reeleito com recorde de votos no maior polo industrial de Santa Catarina.',
      slogan: 'Gestão Eficiente e Transparente'
    },
    desafios: ['Controle de enchentes na bacia do Cachoeira', 'Desburocratização para a indústria', 'Infraestrutura viária sul-norte']
  },
  {
    id: 'pref-pr-londrina',
    municipioId: 'PR-1-0',
    municipioNome: 'Londrina',
    uf: 'PR',
    macrorregiaoId: 'sul',
    macrorregiaoNome: 'Sul',
    populacao: '555 mil',
    pibBi: 23,
    prefeitoPadrao: {
      nome: 'Tiago',
      sobrenome: 'Amaral',
      partido: 'PSD',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/1/13/Tiago_Amaral_Londrina.jpg',
      biografia: 'Advogado e ex-deputado estadual, prefeito eleito no coração universitário e do agronegócio do norte do Paraná.',
      slogan: 'Londrina Forte e Inovadora'
    },
    desafios: ['Revitalização industrial e logística', 'Atração de investimentos agro-tech', 'Saúde nos distritos municipais']
  },
  {
    id: 'pref-rs-caxias',
    municipioId: 'RS-1-0',
    municipioNome: 'Caxias do Sul',
    uf: 'RS',
    macrorregiaoId: 'sul',
    macrorregiaoNome: 'Sul',
    populacao: '463 mil',
    pibBi: 31,
    prefeitoPadrao: {
      nome: 'Adiló',
      sobrenome: 'Didomenico',
      partido: 'PSDB',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Adilo_Didomenico_Caxias.jpg',
      biografia: 'Líder comunitário e gestor experiente, comanda o segundo maior polo metalmecânico do Brasil.',
      slogan: 'Trabalho Sério pela Serra'
    },
    desafios: ['Reconstrução de encostas e rodovias da serra', 'Incentivo à indústria metalmecânica', 'Modernização do aeroporto regional']
  },
  {
    id: 'pref-ce-fortaleza',
    municipioId: 'CE-0-0',
    municipioNome: 'Fortaleza',
    uf: 'CE',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '2,4 Mi',
    pibBi: 73,
    prefeitoPadrao: {
      nome: 'Evandro',
      sobrenome: 'Leitão',
      partido: 'PT',
      ideologia: 'esquerda',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Evandro_Leitao_2024.jpg',
      biografia: 'Auditor fiscal e ex-presidente da Assembleia Legislativa, prefeito eleito da capital cearense alinhado ao Planalto.',
      slogan: 'Juntos por Fortaleza'
    },
    desafios: ['Segurança cidadã integrada', 'Polo de hidrogênio verde no Ceará', 'Urbanização e saúde periférica']
  },
  {
    id: 'pref-al-maceio',
    municipioId: 'AL-0-0',
    municipioNome: 'Maceió',
    uf: 'AL',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '957 mil',
    pibBi: 27,
    prefeitoPadrao: {
      nome: 'JHC (João Henrique',
      sobrenome: 'Caldas)',
      partido: 'PL',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/JHC_em_2024.jpg',
      biografia: 'Advogado e especialista em inovação urbana, prefeito reeleito de Maceió com ampla votação.',
      slogan: 'Maceió é Massa'
    },
    desafios: ['Crise de afundamento do solo pela Braskem', 'Modernização da rede turística', 'Macro-drenagem e contenção da orla lagunar']
  },
  {
    id: 'pref-ma-sao-luis',
    municipioId: 'MA-0-0',
    municipioNome: 'São Luís',
    uf: 'MA',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '1,0 Mi',
    pibBi: 36,
    prefeitoPadrao: {
      nome: 'Eduardo',
      sobrenome: 'Braide',
      partido: 'PSD',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Eduardo_Braide.jpg',
      biografia: 'Advogado e gestor reeleito em primeiro turno, com gestão focada em pavimentação, trânsito e saúde infantil.',
      slogan: 'O Trabalho Não Para'
    },
    desafios: ['Logística do Porto do Itaqui', 'Preservação do centro histórico patrimônio mundial', 'Drenagem e trânsito metropolitano']
  },
  {
    id: 'pref-rn-natal',
    municipioId: 'RN-0-0',
    municipioNome: 'Natal',
    uf: 'RN',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '751 mil',
    pibBi: 26,
    prefeitoPadrao: {
      nome: 'Paulinho',
      sobrenome: 'Freire',
      partido: 'UNIÃO',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Paulinho_Freire.jpg',
      biografia: 'Empresário e ex-deputado federal, articulado com o setor produtivo e hoteleiro da capital potiguar.',
      slogan: 'Natal Pra Frente'
    },
    desafios: ['Engorda da praia de Ponta Negra', 'Saneamento da Zona Norte', 'Atração de voos internacionais']
  },
  {
    id: 'pref-pb-joao-pessoa',
    municipioId: 'PB-0-0',
    municipioNome: 'João Pessoa',
    uf: 'PB',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '833 mil',
    pibBi: 24,
    prefeitoPadrao: {
      nome: 'Cícero',
      sobrenome: 'Lucena',
      partido: 'PP',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/Cicero_Lucena_em_2024.jpg',
      biografia: 'Prefeito reeleito da capital paraibana, experiente articulador político e ex-senador.',
      slogan: 'Cuidando de Você e da Cidade'
    },
    desafios: ['Mobilidade urbana e orla', 'Polo turístico sustentável', 'Ampliação de creches e postos de saúde']
  },
  {
    id: 'pref-pi-teresina',
    municipioId: 'PI-0-0',
    municipioNome: 'Teresina',
    uf: 'PI',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '866 mil',
    pibBi: 23,
    prefeitoPadrao: {
      nome: 'Silvio',
      sobrenome: 'Mendes',
      partido: 'UNIÃO',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Silvio_Mendes_em_2024.jpg',
      biografia: 'Médico e histórico prefeito de Teresina, reconhecido pela gestão em saúde e educação básica.',
      slogan: 'Teresina Merece o Melhor'
    },
    desafios: ['Reestruturação do transporte público por ônibus', 'Polo médico regional interestadual', 'Drenagem e galerias pluviais']
  },
  {
    id: 'pref-se-aracaju',
    municipioId: 'SE-0-0',
    municipioNome: 'Aracaju',
    uf: 'SE',
    macrorregiaoId: 'nordeste',
    macrorregiaoNome: 'Nordeste',
    populacao: '602 mil',
    pibBi: 18,
    prefeitoPadrao: {
      nome: 'Emília',
      sobrenome: 'Corrêa',
      partido: 'PL',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Emilia_Correa_em_2024.jpg',
      biografia: 'Defensora pública e primeira prefeita mulher da história de Aracaju.',
      slogan: 'A Mudança que o Povo Quer'
    },
    desafios: ['Mobilidade e licitação do transporte coletivo', 'Polo do gás natural em Sergipe', 'Valorização da saúde básica']
  },
  {
    id: 'pref-pa-belem',
    municipioId: 'PA-0-0',
    municipioNome: 'Belém',
    uf: 'PA',
    macrorregiaoId: 'norte',
    macrorregiaoNome: 'Norte',
    populacao: '1,3 Mi',
    pibBi: 34,
    prefeitoPadrao: {
      nome: 'Igor',
      sobrenome: 'Normando',
      partido: 'MDB',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Igor_Normando_2024.jpg',
      biografia: 'Jovem liderança política paraense, prefeito da sede histórica da COP30 em cooperação com o governo do Estado.',
      slogan: 'Belém do Futuro e da Esperança'
    },
    desafios: ['Obras e legado da COP30', 'Saneamento básico e canais da Bacia do Una', 'Gestão de resíduos sólidos']
  },
  {
    id: 'pref-ro-porto-velho',
    municipioId: 'RO-0-0',
    municipioNome: 'Porto Velho',
    uf: 'RO',
    macrorregiaoId: 'norte',
    macrorregiaoNome: 'Norte',
    populacao: '460 mil',
    pibBi: 20,
    prefeitoPadrao: {
      nome: 'Léo',
      sobrenome: 'Moraes',
      partido: 'PODE',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Leo_Moraes_2024.jpg',
      biografia: 'Advogado e ex-deputado federal, assumiu a capital de Rondônia com perfil combativo e reformista.',
      slogan: 'Porto Velho com Respeito'
    },
    desafios: ['Expansão do saneamento básico', 'Hidrovia do Madeira e logística de grãos', 'Iluminação e asfalto periférico']
  },
  {
    id: 'pref-ap-macapa',
    municipioId: 'AP-0-0',
    municipioNome: 'Macapá',
    uf: 'AP',
    macrorregiaoId: 'norte',
    macrorregiaoNome: 'Norte',
    populacao: '442 mil',
    pibBi: 13,
    prefeitoPadrao: {
      nome: 'Dr.',
      sobrenome: 'Furlan',
      partido: 'MDB',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Dr_Furlan_Macapa.jpg',
      biografia: 'Médico cirurgião cardiovascular e prefeito reeleito com mais de 85% dos votos, destaque em obras rápidas de zeladoria.',
      slogan: 'De Volta ao Trabalho'
    },
    desafios: ['Drenagem de ressacas e saneamento', 'Iluminação e asfalto nos bairros afastados', 'Parceria portuária de Santana']
  },
  {
    id: 'pref-to-palmas',
    municipioId: 'TO-0-0',
    municipioNome: 'Palmas',
    uf: 'TO',
    macrorregiaoId: 'norte',
    macrorregiaoNome: 'Norte',
    populacao: '302 mil',
    pibBi: 11,
    prefeitoPadrao: {
      nome: 'Eduardo',
      sobrenome: 'Siqueira Campos',
      partido: 'PODE',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Eduardo_Siqueira_Campos_2024.jpg',
      biografia: 'Prefeito de Palmas, herdeiro político do projeto de planejamento urbano moderno da capital caçula do Brasil.',
      slogan: 'Palmas Merece Mais'
    },
    desafios: ['Plano diretor e expansão das quadras', 'Industrialização agro-logística', 'Saúde e transporte metropolitano']
  },
  {
    id: 'pref-rr-boa-vista',
    municipioId: 'RR-0-0',
    municipioNome: 'Boa Vista',
    uf: 'RR',
    macrorregiaoId: 'norte',
    macrorregiaoNome: 'Norte',
    populacao: '413 mil',
    pibBi: 12,
    prefeitoPadrao: {
      nome: 'Arthur',
      sobrenome: 'Henrique',
      partido: 'MDB',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Arthur_Henrique_Boa_Vista.jpg',
      biografia: 'Prefeito reeleito em primeiro turno, modelo nacional em educação infantil e praças urbanas.',
      slogan: 'Boa Vista Capital da Primeira Infância'
    },
    desafios: ['Acolhimento da migração venezuelana', 'Suficiência energética e solar', 'Pavimentação dos bairros da zona oeste']
  },
  {
    id: 'pref-ac-rio-branco',
    municipioId: 'AC-0-0',
    municipioNome: 'Rio Branco',
    uf: 'AC',
    macrorregiaoId: 'norte',
    macrorregiaoNome: 'Norte',
    populacao: '364 mil',
    pibBi: 10,
    prefeitoPadrao: {
      nome: 'Tião',
      sobrenome: 'Bocalom',
      partido: 'PL',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Tiao_Bocalom_2024.jpg',
      biografia: 'Agrônomo e prefeito reeleito de Rio Branco, focado em agronegócio e produção sustentável.',
      slogan: 'Produzir para Empregar'
    },
    desafios: ['Controle de enchentes do Rio Acre', 'Fomento à agropecuária familiar', 'Manutenção da malha viária urbana']
  },
  {
    id: 'pref-mt-cuiaba',
    municipioId: 'MT-0-0',
    municipioNome: 'Cuiabá',
    uf: 'MT',
    macrorregiaoId: 'centro_oeste',
    macrorregiaoNome: 'Centro-Oeste',
    populacao: '650 mil',
    pibBi: 30,
    prefeitoPadrao: {
      nome: 'Abilio',
      sobrenome: 'Brunini',
      partido: 'PL',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/d/da/Abilio_Brunini_em_2024.jpg',
      biografia: 'Arquiteto e ex-deputado federal, líder da direita mato-grossense com estilo enérgico de fiscalização.',
      slogan: 'Mudança de Verdade para Cuiabá'
    },
    desafios: ['Conclusão do modal BRT metropolitano', 'Saneamento e equilíbrio das contas da saúde', 'Modernização do centro histórico']
  },
  {
    id: 'pref-ms-campo-grande',
    municipioId: 'MS-0-0',
    municipioNome: 'Campo Grande',
    uf: 'MS',
    macrorregiaoId: 'centro_oeste',
    macrorregiaoNome: 'Centro-Oeste',
    populacao: '898 mil',
    pibBi: 34,
    prefeitoPadrao: {
      nome: 'Adriane',
      sobrenome: 'Lopes',
      partido: 'PP',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Adriane_Lopes_em_2024.jpg',
      biografia: 'Advogada e prefeita reeleita de Campo Grande, focada no papel da capital na Rota Bioceânica.',
      slogan: 'Cuidando da Nossa Gente'
    },
    desafios: ['Aproveitamento logístico da Rota Bioceânica', 'Asfalto e drenagem nos novos loteamentos', 'Qualificação da rede de UPAs']
  },
  {
    id: 'pref-go-anapolis',
    municipioId: 'GO-1-0',
    municipioNome: 'Anápolis',
    uf: 'GO',
    macrorregiaoId: 'centro_oeste',
    macrorregiaoNome: 'Centro-Oeste',
    populacao: '398 mil',
    pibBi: 17,
    prefeitoPadrao: {
      nome: 'Márcio',
      sobrenome: 'Corrêa',
      partido: 'PL',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Marcio_Correa_Anapolis.jpg',
      biografia: 'Odontólogo e empresário, prefeito eleito no polo industrial farmoquímico do DAIA.',
      slogan: 'Anápolis Forte Novamente'
    },
    desafios: ['Expansão do DAIA e atração farmacêutica', 'Integração logística do Porto Seco', 'Eficiência dos serviços municipais de saúde']
  }
];

export const BANCO_PREFEITOS_REGIONAL: Record<RegionId, Prefeito[]> = {
  sudeste: [
    {
      id: 'pref-sp-sao-paulo',
      characterId: 5001,
      titleId: 500,
      traits: ['articulador_nato', 'moderado', 'pragmatic'],
      nome: 'Ricardo Nunes',
      partido: 'MDB',
      municipioId: 'SP-0-0',
      municipioNome: 'São Paulo',
      uf: 'SP',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 55,
      aprovacaoLocal: 58,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Ricardo_Nunes_em_2023.jpg',
      biografia: 'Prefeito reeleito de São Paulo, polo econômico do país.',
      caixaPessoal: 120,
      pontosPoder: 90,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 85,
      influenciaConsorcio: 30
    },
    {
      id: 'pref-rj-rio',
      characterId: 5002,
      titleId: 500,
      traits: ['orador_populista', 'carismatico', 'estrategista'],
      nome: 'Eduardo Paes',
      partido: 'PSD',
      municipioId: 'RJ-0-0',
      municipioNome: 'Rio de Janeiro',
      uf: 'RJ',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 65,
      aprovacaoLocal: 68,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Eduardo_Paes_em_2024.jpg',
      biografia: 'Prefeito histórico do Rio de Janeiro, articulador com forte influência no PSD.',
      caixaPessoal: 110,
      pontosPoder: 85,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 88,
      influenciaConsorcio: 28
    },
    {
      id: 'pref-mg-belo-horizonte',
      characterId: 5003,
      titleId: 500,
      traits: ['tecnico', 'austero', 'conciliador'],
      nome: 'Fuad Noman',
      partido: 'PSD',
      municipioId: 'MG-0-0',
      municipioNome: 'Belo Horizonte',
      uf: 'MG',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 60,
      aprovacaoLocal: 56,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Fuad_Noman_em_2024.jpg',
      biografia: 'Prefeito da capital mineira, focado em obras públicas e diálogo suprapartidário.',
      caixaPessoal: 80,
      pontosPoder: 65,
      relacaoComJogador: 65,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 70,
      influenciaConsorcio: 20
    },
    {
      id: 'pref-es-vitoria',
      characterId: 5004,
      titleId: 500,
      traits: ['rigido', 'seguranca', 'disciplinado'],
      nome: 'Lorenzo Pazolini',
      partido: 'REPUBLICANOS',
      municipioId: 'ES-0-0',
      municipioNome: 'Vitória',
      uf: 'ES',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 45,
      aprovacaoLocal: 72,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Lorenzo_Pazolini.jpg',
      biografia: 'Ex-delegado e prefeito de Vitória, consolidado com discurso firme de combate ao crime e gestão portuária.',
      caixaPessoal: 70,
      pontosPoder: 60,
      relacaoComJogador: 45,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 66,
      influenciaConsorcio: 14
    },
    {
      id: 'pref-sp-campinas',
      characterId: 5005,
      titleId: 500,
      traits: ['moderado', 'tecnocrata', 'negociador'],
      nome: 'Dário Saadi',
      partido: 'REPUBLICANOS',
      municipioId: 'SP-1-0',
      municipioNome: 'Campinas',
      uf: 'SP',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 50,
      aprovacaoLocal: 62,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Dario_Saadi.jpg',
      biografia: 'Médico e prefeito de Campinas, maior polo de tecnologia e pesquisa do interior paulista.',
      caixaPessoal: 75,
      pontosPoder: 65,
      relacaoComJogador: 55,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 68,
      influenciaConsorcio: 16
    },
    {
      id: 'pref-rj-niteroi',
      characterId: 5006,
      titleId: 500,
      traits: ['planejador', 'progressista', 'pragmatic'],
      nome: 'Rodrigo Neves',
      partido: 'PDT',
      municipioId: 'RJ-1-0',
      municipioNome: 'Niterói',
      uf: 'RJ',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 70,
      aprovacaoLocal: 66,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Rodrigo_Neves.jpg',
      biografia: 'Liderança histórica do PDT no Rio de Janeiro, gestor de alto IDH na Baía de Guanabara.',
      caixaPessoal: 90,
      pontosPoder: 70,
      relacaoComJogador: 70,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 72,
      influenciaConsorcio: 18
    },
    {
      id: 'pref-mg-uberlandia',
      characterId: 5007,
      titleId: 500,
      traits: ['veterano', 'conservador', 'agro'],
      nome: 'Paulo Sérgio',
      partido: 'PP',
      municipioId: 'MG-1-0',
      municipioNome: 'Uberlândia',
      uf: 'MG',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 40,
      aprovacaoLocal: 59,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Paulo_Sergio_Uberlandia.jpg',
      biografia: 'Prefeito de Uberlândia, polo logístico do Triângulo Mineiro e centro do agronegócio de Minas.',
      caixaPessoal: 65,
      pontosPoder: 55,
      relacaoComJogador: 35,
      statusRegional: 'adversario',
      apoiaJogador: false,
      reputacaoRegional: 62,
      influenciaConsorcio: 15
    },
    {
      id: 'pref-sp-santos',
      characterId: 5008,
      titleId: 500,
      traits: ['portuario', 'negociador', 'pragmatic'],
      nome: 'Rogério Santos',
      partido: 'REPUBLICANOS',
      municipioId: 'SP-2-0',
      municipioNome: 'Santos',
      uf: 'SP',
      macrorregiaoId: 'sudeste',
      macrorregiaoNome: 'Sudeste',
      alinhamentoGoverno: 50,
      aprovacaoLocal: 64,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/3/36/Rogerio_Santos_Santos.jpg',
      biografia: 'Prefeito de Santos, guardião do maior complexo portuário da América Latina.',
      caixaPessoal: 80,
      pontosPoder: 60,
      relacaoComJogador: 52,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 65,
      influenciaConsorcio: 17
    }
  ],
  sul: [
    {
      id: 'pref-pr-curitiba',
      characterId: 5101,
      titleId: 500,
      traits: ['inovador', 'urbano', 'conciliador'],
      nome: 'Eduardo Pimentel',
      partido: 'PSD',
      municipioId: 'PR-0-0',
      municipioNome: 'Curitiba',
      uf: 'PR',
      macrorregiaoId: 'sul',
      macrorregiaoNome: 'Sul',
      alinhamentoGoverno: 60,
      aprovacaoLocal: 66,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Eduardo_Pimentel_em_2024.jpg',
      biografia: 'Prefeito eleito de Curitiba, comprometido com inovação sustentável.',
      caixaPessoal: 90,
      pontosPoder: 80,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 82,
      influenciaConsorcio: 28
    },
    {
      id: 'pref-rs-porto-alegre',
      characterId: 5102,
      titleId: 500,
      traits: ['combatente', 'popular', 'articulador'],
      nome: 'Sebastião Melo',
      partido: 'MDB',
      municipioId: 'RS-0-0',
      municipioNome: 'Porto Alegre',
      uf: 'RS',
      macrorregiaoId: 'sul',
      macrorregiaoNome: 'Sul',
      alinhamentoGoverno: 50,
      aprovacaoLocal: 61,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Sebasti%C3%A3o_Melo_em_2024.jpg',
      biografia: 'Reeleito em Porto Alegre com a missão de reconstruir a infraestrutura pós-enchentes.',
      caixaPessoal: 85,
      pontosPoder: 75,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 80,
      influenciaConsorcio: 26
    },
    {
      id: 'pref-sc-florianopolis',
      characterId: 5103,
      titleId: 500,
      traits: ['digital', 'comunicador', 'liberal'],
      nome: 'Topázio Neto',
      partido: 'PSD',
      municipioId: 'SC-0-0',
      municipioNome: 'Florianópolis',
      uf: 'SC',
      macrorregiaoId: 'sul',
      macrorregiaoNome: 'Sul',
      alinhamentoGoverno: 55,
      aprovacaoLocal: 70,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/23/Topazio_Neto.jpg',
      biografia: 'Empresário e prefeito de Florianópolis, referência em comunicação digital e turismo.',
      caixaPessoal: 70,
      pontosPoder: 65,
      relacaoComJogador: 65,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 74,
      influenciaConsorcio: 20
    },
    {
      id: 'pref-sc-joinville',
      characterId: 5104,
      titleId: 500,
      traits: ['austero', 'empresario', 'eficiencia'],
      nome: 'Adriano Silva',
      partido: 'NOVO',
      municipioId: 'SC-1-0',
      municipioNome: 'Joinville',
      uf: 'SC',
      macrorregiaoId: 'sul',
      macrorregiaoNome: 'Sul',
      alinhamentoGoverno: 35,
      aprovacaoLocal: 78,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Adriano_Silva_Joinville.jpg',
      biografia: 'Bombeiro voluntário e empresário, reeleito em Joinville com recorde de aprovação no Partido Novo.',
      caixaPessoal: 80,
      pontosPoder: 70,
      relacaoComJogador: 35,
      statusRegional: 'adversario',
      apoiaJogador: false,
      reputacaoRegional: 75,
      influenciaConsorcio: 22
    },
    {
      id: 'pref-pr-londrina',
      characterId: 5105,
      titleId: 500,
      traits: ['conservador', 'agro', 'parlamentar'],
      nome: 'Tiago Amaral',
      partido: 'PSD',
      municipioId: 'PR-1-0',
      municipioNome: 'Londrina',
      uf: 'PR',
      macrorregiaoId: 'sul',
      macrorregiaoNome: 'Sul',
      alinhamentoGoverno: 45,
      aprovacaoLocal: 60,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/3/35/Tiago_Amaral.jpg',
      biografia: 'Prefeito de Londrina, coração do agronegócio e universidades do norte paranaense.',
      caixaPessoal: 65,
      pontosPoder: 58,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 64,
      influenciaConsorcio: 16
    },
    {
      id: 'pref-rs-caxias',
      characterId: 5106,
      titleId: 500,
      traits: ['industrial', 'negociador', 'tradicional'],
      nome: 'Adiló Didomenico',
      partido: 'PSDB',
      municipioId: 'RS-1-0',
      municipioNome: 'Caxias do Sul',
      uf: 'RS',
      macrorregiaoId: 'sul',
      macrorregiaoNome: 'Sul',
      alinhamentoGoverno: 50,
      aprovacaoLocal: 55,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Adilo_Didomenico.jpg',
      biografia: 'Prefeito da serra gaúcha, lidera o segundo maior polo metalmecânico do Brasil.',
      caixaPessoal: 60,
      pontosPoder: 52,
      relacaoComJogador: 62,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 60,
      influenciaConsorcio: 15
    }
  ],
  nordeste: [
    {
      id: 'pref-ba-salvador',
      characterId: 5201,
      titleId: 500,
      traits: ['articulador', 'popular', 'estrategista'],
      nome: 'Bruno Reis',
      partido: 'UNIÃO',
      municipioId: 'BA-0-0',
      municipioNome: 'Salvador',
      uf: 'BA',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 45,
      aprovacaoLocal: 75,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Bruno_Reis_em_2024.jpg',
      biografia: 'Prefeito de Salvador reeleito com margem esmagadora, principal voz de oposição ao PT baiano.',
      caixaPessoal: 95,
      pontosPoder: 85,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 86,
      influenciaConsorcio: 28
    },
    {
      id: 'pref-pe-recife',
      characterId: 5202,
      titleId: 500,
      traits: ['carismatico', 'jovem', 'digital'],
      nome: 'João Campos',
      partido: 'PSB',
      municipioId: 'PE-0-0',
      municipioNome: 'Recife',
      uf: 'PE',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 80,
      aprovacaoLocal: 82,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Jo%C3%A3o_Campos_em_2024.jpg',
      biografia: 'Prefeito reeleito com mais de 78% dos votos no Recife, líder em ascensão no Nordeste.',
      caixaPessoal: 100,
      pontosPoder: 92,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 90,
      influenciaConsorcio: 30
    },
    {
      id: 'pref-ce-fortaleza',
      characterId: 5203,
      titleId: 500,
      traits: ['parlamentar', 'articulador', 'partidario'],
      nome: 'Evandro Leitão',
      partido: 'PT',
      municipioId: 'CE-0-0',
      municipioNome: 'Fortaleza',
      uf: 'CE',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 85,
      aprovacaoLocal: 54,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Evandro_Leitao.jpg',
      biografia: 'Prefeito da capital cearense, com apoio integral do Palácio do Planalto e do governo estadual.',
      caixaPessoal: 80,
      pontosPoder: 70,
      relacaoComJogador: 65,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 72,
      influenciaConsorcio: 22
    },
    {
      id: 'pref-al-maceio',
      characterId: 5204,
      titleId: 500,
      traits: ['comunicador', 'popular', 'articulador'],
      nome: 'JHC (João Henrique Caldas)',
      partido: 'PL',
      municipioId: 'AL-0-0',
      municipioNome: 'Maceió',
      uf: 'AL',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 35,
      aprovacaoLocal: 76,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/JHC_em_2024.jpg',
      biografia: 'Prefeito reeleito de Maceió, forte liderança de centro-direita que desafia as oligarquias alagoanas.',
      caixaPessoal: 85,
      pontosPoder: 75,
      relacaoComJogador: 35,
      statusRegional: 'adversario',
      apoiaJogador: false,
      reputacaoRegional: 78,
      influenciaConsorcio: 20
    },
    {
      id: 'pref-ma-sao-luis',
      characterId: 5205,
      titleId: 500,
      traits: ['independente', 'moderado', 'tecnico'],
      nome: 'Eduardo Braide',
      partido: 'PSD',
      municipioId: 'MA-0-0',
      municipioNome: 'São Luís',
      uf: 'MA',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 55,
      aprovacaoLocal: 72,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Eduardo_Braide.jpg',
      biografia: 'Prefeito reeleito em São Luís em primeiro turno, com perfil equilibrado e focado em asfaltamento e saúde.',
      caixaPessoal: 70,
      pontosPoder: 65,
      relacaoComJogador: 55,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 70,
      influenciaConsorcio: 18
    },
    {
      id: 'pref-rn-natal',
      characterId: 5206,
      titleId: 500,
      traits: ['parlamentar', 'conservador', 'negociador'],
      nome: 'Paulinho Freire',
      partido: 'UNIÃO',
      municipioId: 'RN-0-0',
      municipioNome: 'Natal',
      uf: 'RN',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 40,
      aprovacaoLocal: 55,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Paulinho_Freire.jpg',
      biografia: 'Prefeito de Natal, articulado com o setor turístico e comercial da capital potiguar.',
      caixaPessoal: 60,
      pontosPoder: 55,
      relacaoComJogador: 45,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 62,
      influenciaConsorcio: 16
    },
    {
      id: 'pref-pb-joao-pessoa',
      characterId: 5207,
      titleId: 500,
      traits: ['experiente', 'moderado', 'municipalista'],
      nome: 'Cícero Lucena',
      partido: 'PP',
      municipioId: 'PB-0-0',
      municipioNome: 'João Pessoa',
      uf: 'PB',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 65,
      aprovacaoLocal: 68,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/Cicero_Lucena_em_2024.jpg',
      biografia: 'Prefeito reeleito de João Pessoa, experiente articulador político e ex-senador.',
      caixaPessoal: 70,
      pontosPoder: 65,
      relacaoComJogador: 55,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 70,
      influenciaConsorcio: 18
    },
    {
      id: 'pref-pi-teresina',
      characterId: 5208,
      titleId: 500,
      traits: ['medico', 'austero', 'gestor'],
      nome: 'Silvio Mendes',
      partido: 'UNIÃO',
      municipioId: 'PI-0-0',
      municipioNome: 'Teresina',
      uf: 'PI',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 45,
      aprovacaoLocal: 64,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Silvio_Mendes_em_2024.jpg',
      biografia: 'Médico e prefeito de Teresina, referência histórica de gestão na capital piauiense.',
      caixaPessoal: 65,
      pontosPoder: 60,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 68,
      influenciaConsorcio: 17
    },
    {
      id: 'pref-se-aracaju',
      characterId: 5209,
      titleId: 500,
      traits: ['advogada', 'comunicadora', 'firme'],
      nome: 'Emília Corrêa',
      partido: 'PL',
      municipioId: 'SE-0-0',
      municipioNome: 'Aracaju',
      uf: 'SE',
      macrorregiaoId: 'nordeste',
      macrorregiaoNome: 'Nordeste',
      alinhamentoGoverno: 35,
      aprovacaoLocal: 62,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Emilia_Correa_em_2024.jpg',
      biografia: 'Defensora pública e primeira mulher eleita prefeita de Aracaju.',
      caixaPessoal: 60,
      pontosPoder: 58,
      relacaoComJogador: 45,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 64,
      influenciaConsorcio: 16
    }
  ],
  norte: [
    {
      id: 'pref-am-manaus',
      characterId: 5301,
      titleId: 500,
      traits: ['orador', 'popular', 'pragmatic'],
      nome: 'David Almeida',
      partido: 'AVANTE',
      municipioId: 'AM-0-0',
      municipioNome: 'Manaus',
      uf: 'AM',
      macrorregiaoId: 'norte',
      macrorregiaoNome: 'Norte',
      alinhamentoGoverno: 55,
      aprovacaoLocal: 60,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/8/86/David_Almeida_em_2024.jpg',
      biografia: 'Prefeito reeleito de Manaus, comanda o principal motor econômico e populacional da Amazônia.',
      caixaPessoal: 90,
      pontosPoder: 85,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 88,
      influenciaConsorcio: 32
    },
    {
      id: 'pref-pa-belem',
      characterId: 5302,
      titleId: 500,
      traits: ['jovem', 'aliado_governador', 'moderado'],
      nome: 'Igor Normando',
      partido: 'MDB',
      municipioId: 'PA-0-0',
      municipioNome: 'Belém',
      uf: 'PA',
      macrorregiaoId: 'norte',
      macrorregiaoNome: 'Norte',
      alinhamentoGoverno: 75,
      aprovacaoLocal: 62,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Igor_Normando.jpg',
      biografia: 'Prefeito de Belém, sede da COP30, aliado do clã Barbalho e do governo federal.',
      caixaPessoal: 85,
      pontosPoder: 78,
      relacaoComJogador: 65,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 80,
      influenciaConsorcio: 28
    },
    {
      id: 'pref-ro-porto-velho',
      characterId: 5303,
      titleId: 500,
      traits: ['policial', 'combativo', 'seguranca'],
      nome: 'Léo Moraes',
      partido: 'PODE',
      municipioId: 'RO-0-0',
      municipioNome: 'Porto Velho',
      uf: 'RO',
      macrorregiaoId: 'norte',
      macrorregiaoNome: 'Norte',
      alinhamentoGoverno: 40,
      aprovacaoLocal: 63,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Leo_Moraes.jpg',
      biografia: 'Ex-diretor do Detran e ex-deputado federal, assumiu a prefeitura com discurso de austeridade e segurança.',
      caixaPessoal: 60,
      pontosPoder: 60,
      relacaoComJogador: 40,
      statusRegional: 'adversario',
      apoiaJogador: false,
      reputacaoRegional: 65,
      influenciaConsorcio: 18
    },
    {
      id: 'pref-ap-macapa',
      characterId: 5304,
      titleId: 500,
      traits: ['medico', 'popular', 'carismatico'],
      nome: 'Dr. Furlan',
      partido: 'MDB',
      municipioId: 'AP-0-0',
      municipioNome: 'Macapá',
      uf: 'AP',
      macrorregiaoId: 'norte',
      macrorregiaoNome: 'Norte',
      alinhamentoGoverno: 60,
      aprovacaoLocal: 85,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Dr_Furlan_Macapa.jpg',
      biografia: 'Médico cirurgião reeleito com mais de 85% dos votos, um dos prefeitos mais bem avaliados do Brasil.',
      caixaPessoal: 70,
      pontosPoder: 72,
      relacaoComJogador: 68,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 75,
      influenciaConsorcio: 20
    },
    {
      id: 'pref-to-palmas',
      characterId: 5305,
      titleId: 500,
      traits: ['politico_tradicional', 'articulador', 'comunicador'],
      nome: 'Eduardo Siqueira Campos',
      partido: 'PODE',
      municipioId: 'TO-0-0',
      municipioNome: 'Palmas',
      uf: 'TO',
      macrorregiaoId: 'norte',
      macrorregiaoNome: 'Norte',
      alinhamentoGoverno: 50,
      aprovacaoLocal: 60,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Eduardo_Siqueira_Campos_2024.jpg',
      biografia: 'Prefeito de Palmas, herdeiro histórico do pioneirismo na criação do Estado do Tocantins.',
      caixaPessoal: 65,
      pontosPoder: 62,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 67,
      influenciaConsorcio: 18
    },
    {
      id: 'pref-rr-boa-vista',
      characterId: 5306,
      titleId: 500,
      traits: ['tecnico', 'gestor_urbano', 'popular'],
      nome: 'Arthur Henrique',
      partido: 'MDB',
      municipioId: 'RR-0-0',
      municipioNome: 'Boa Vista',
      uf: 'RR',
      macrorregiaoId: 'norte',
      macrorregiaoNome: 'Norte',
      alinhamentoGoverno: 55,
      aprovacaoLocal: 75,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Arthur_Henrique_Boa_Vista.jpg',
      biografia: 'Prefeito reeleito de Boa Vista no primeiro turno, destaque em políticas para a primeira infância.',
      caixaPessoal: 70,
      pontosPoder: 65,
      relacaoComJogador: 55,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 72,
      influenciaConsorcio: 19
    },
    {
      id: 'pref-ac-rio-branco',
      characterId: 5307,
      titleId: 500,
      traits: ['agro', 'popular', 'conservador'],
      nome: 'Tião Bocalom',
      partido: 'PL',
      municipioId: 'AC-0-0',
      municipioNome: 'Rio Branco',
      uf: 'AC',
      macrorregiaoId: 'norte',
      macrorregiaoNome: 'Norte',
      alinhamentoGoverno: 35,
      aprovacaoLocal: 58,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Tiao_Bocalom_2024.jpg',
      biografia: 'Prefeito reeleito da capital acreana, agrônomo com forte discurso municipalista e agropecuário.',
      caixaPessoal: 60,
      pontosPoder: 58,
      relacaoComJogador: 40,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 65,
      influenciaConsorcio: 16
    }
  ],
  centro_oeste: [
    {
      id: 'pref-go-goiania',
      characterId: 5401,
      titleId: 500,
      traits: ['empresario', 'gestor', 'agro'],
      nome: 'Sandro Mabel',
      partido: 'UNIÃO',
      municipioId: 'GO-0-0',
      municipioNome: 'Goiânia',
      uf: 'GO',
      macrorregiaoId: 'centro_oeste',
      macrorregiaoNome: 'Centro-Oeste',
      alinhamentoGoverno: 45,
      aprovacaoLocal: 58,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/0/06/Sandro_Mabel_em_2024.jpg',
      biografia: 'Prefeito de Goiânia, com forte conexão com a FIEG e os produtores do agronegócio goiano.',
      caixaPessoal: 90,
      pontosPoder: 80,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 82,
      influenciaConsorcio: 30
    },
    {
      id: 'pref-mt-cuiaba',
      characterId: 5402,
      titleId: 500,
      traits: ['combativo', 'conservador', 'digital'],
      nome: 'Abilio Brunini',
      partido: 'PL',
      municipioId: 'MT-0-0',
      municipioNome: 'Cuiabá',
      uf: 'MT',
      macrorregiaoId: 'centro_oeste',
      macrorregiaoNome: 'Centro-Oeste',
      alinhamentoGoverno: 30,
      aprovacaoLocal: 56,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/d/da/Abilio_Brunini_em_2024.jpg',
      biografia: 'Prefeito de Cuiabá, expoente da direita no Centro-Oeste com estilo frontal de fiscalização.',
      caixaPessoal: 75,
      pontosPoder: 72,
      relacaoComJogador: 30,
      statusRegional: 'adversario',
      apoiaJogador: false,
      reputacaoRegional: 75,
      influenciaConsorcio: 26
    },
    {
      id: 'pref-ms-campo-grande',
      characterId: 5403,
      titleId: 500,
      traits: ['advogada', 'moderada', 'assistencia'],
      nome: 'Adriane Lopes',
      partido: 'PP',
      municipioId: 'MS-0-0',
      municipioNome: 'Campo Grande',
      uf: 'MS',
      macrorregiaoId: 'centro_oeste',
      macrorregiaoNome: 'Centro-Oeste',
      alinhamentoGoverno: 50,
      aprovacaoLocal: 57,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Adriane_Lopes_em_2024.jpg',
      biografia: 'Prefeita reeleita de Campo Grande, com mandato focado em saúde pública e assistência às famílias.',
      caixaPessoal: 70,
      pontosPoder: 65,
      relacaoComJogador: 60,
      statusRegional: 'aliado',
      apoiaJogador: true,
      reputacaoRegional: 70,
      influenciaConsorcio: 24
    },
    {
      id: 'pref-go-anapolis',
      characterId: 5404,
      titleId: 500,
      traits: ['empresario', 'industrial', 'conservador'],
      nome: 'Márcio Corrêa',
      partido: 'PL',
      municipioId: 'GO-1-0',
      municipioNome: 'Anápolis',
      uf: 'GO',
      macrorregiaoId: 'centro_oeste',
      macrorregiaoNome: 'Centro-Oeste',
      alinhamentoGoverno: 35,
      aprovacaoLocal: 62,
      foto: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Marcio_Correa_Anapolis.jpg',
      biografia: 'Prefeito de Anápolis, maior polo fármaco-químico e porto seco do Centro-Oeste.',
      caixaPessoal: 65,
      pontosPoder: 60,
      relacaoComJogador: 45,
      statusRegional: 'neutro',
      apoiaJogador: false,
      reputacaoRegional: 66,
      influenciaConsorcio: 20
    }
  ]
};

export function getPrefeitosPorMacrorregiao(macrorregiaoId: RegionId): Prefeito[] {
  return BANCO_PREFEITOS_REGIONAL[macrorregiaoId] || [];
}

export function getPrefeitoById(id: string): Prefeito | undefined {
  for (const lista of Object.values(BANCO_PREFEITOS_REGIONAL)) {
    const found = lista.find(p => p.id === id);
    if (found) return found;
  }
  return undefined;
}

export function getRegiaoPorUf(uf: string): { id: RegionId; nome: string } {
  const ufUpper = (uf || '').toUpperCase();
  const estado = BRAZIL_STATES_LOCATIONS.find(e => e.uf === ufUpper);
  if (estado) {
    const nomeFormatado = estado.regiao === 'centro_oeste' ? 'Centro-Oeste' : estado.regiao.charAt(0).toUpperCase() + estado.regiao.slice(1);
    return { id: estado.regiao, nome: nomeFormatado };
  }
  return { id: 'sudeste', nome: 'Sudeste' };
}

export function gerarCidadeJogavelDeMunicipio(muni: BrazilMuniInfo): CidadeJogavelInfo {
  const reg = getRegiaoPorUf(muni.uf);
  const slug = muni.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const id = `pref-${muni.uf.toLowerCase()}-${slug}`;
  
  const partesNome = (muni.prefeitoNome || 'Prefeito Eleito').trim().split(' ');
  const nome = partesNome[0] || 'Prefeito';
  const sobrenome = partesNome.slice(1).join(' ');

  return {
    id,
    municipioId: muni.id,
    municipioNome: muni.nome,
    uf: muni.uf,
    macrorregiaoId: reg.id,
    macrorregiaoNome: reg.nome,
    populacao: muni.populacao || '100 mil',
    pibBi: muni.pibBi || 5,
    prefeitoPadrao: {
      nome,
      sobrenome,
      partido: muni.prefeitoPartido || 'MDB',
      ideologia: 'centro',
      foto: undefined,
      biografia: `Prefeito em exercício de ${muni.nome} (${muni.uf}), liderança articulada com a microrregião e os consórcios intermunicipais.`,
      slogan: `${muni.nome} em Primeiro Lugar`
    },
    desafios: [
      `Atração de novos investimentos para ${muni.nome}`,
      'Fortalecimento da rede básica de saúde e educação',
      'Articulação de convênios estaduais e federais'
    ]
  };
}

export function buscarOuGerarCidadeJogavel(idOuBusca: string): CidadeJogavelInfo | undefined {
  if (!idOuBusca) return undefined;
  const termo = idOuBusca.toLowerCase().trim();

  // 1. Tenta achar direto em CIDADES_JOGAVEIS_PREFEITO
  const direto = CIDADES_JOGAVEIS_PREFEITO.find(c => 
    c.id.toLowerCase() === termo || 
    c.municipioId.toLowerCase() === termo ||
    c.municipioNome.toLowerCase() === termo
  );
  if (direto) return direto;

  // 2. Tenta achar em BANCO_PREFEITOS_REGIONAL
  for (const lista of Object.values(BANCO_PREFEITOS_REGIONAL)) {
    const p = lista.find(item => 
      item.id.toLowerCase() === termo || 
      item.municipioId.toLowerCase() === termo ||
      item.municipioNome.toLowerCase() === termo ||
      item.nome.toLowerCase() === termo
    );
    if (p) {
      return {
        id: p.id,
        municipioId: p.municipioId,
        municipioNome: p.municipioNome,
        uf: p.uf,
        macrorregiaoId: p.macrorregiaoId,
        macrorregiaoNome: p.macrorregiaoNome,
        populacao: '500 mil',
        pibBi: 25,
        prefeitoPadrao: {
          nome: p.nome.split(' ')[0],
          sobrenome: p.nome.split(' ').slice(1).join(' '),
          partido: p.partido,
          ideologia: 'centro',
          foto: p.foto,
          biografia: p.biografia || '',
          slogan: `${p.municipioNome} em Boas Mãos`
        },
        desafios: [
          `Consolidação da liderança em ${p.municipioNome}`,
          'Gestão fiscal e ampliação da arrecadação própria',
          'Aliança no consórcio da macrorregião'
        ]
      };
    }
  }

  // 3. Tenta achar em BRAZIL_MICROREGIONS_BY_UF
  for (const [uf, microrregioes] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
    for (const micro of microrregioes) {
      for (const muni of micro.municipios) {
        const slug = muni.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
        const muniPrefId = `pref-${uf.toLowerCase()}-${slug}`;
        if (
          muni.id.toLowerCase() === termo ||
          muniPrefId === termo ||
          muni.nome.toLowerCase() === termo ||
          `${muni.nome.toLowerCase()} - ${uf.toLowerCase()}` === termo
        ) {
          return gerarCidadeJogavelDeMunicipio(muni);
        }
      }
    }
  }

  return undefined;
}

export function getTodasCidadesJogaveisBrasil(): CidadeJogavelInfo[] {
  const map = new Map<string, CidadeJogavelInfo>();

  for (const c of CIDADES_JOGAVEIS_PREFEITO) {
    map.set(c.id, c);
  }

  for (const [uf, microrregioes] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
    for (const micro of microrregioes) {
      for (const muni of micro.municipios) {
        const slug = muni.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
        const id = `pref-${uf.toLowerCase()}-${slug}`;
        if (!map.has(id) && !Array.from(map.values()).some(v => v.municipioNome.toLowerCase() === muni.nome.toLowerCase() && v.uf === muni.uf)) {
          map.set(id, gerarCidadeJogavelDeMunicipio(muni));
        }
      }
    }
  }

  return Array.from(map.values());
}
