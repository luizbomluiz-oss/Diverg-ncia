import { Suplente, Trait, Deputado } from '../types';
import { getRandomPhotoFromLibrary } from '../utils/photoLibrary';
import customEntitiesJson from './customEntities.json';
import customBaseParametersJson from './customBaseParameters.json';

const BUILTIN_SUPLENTES_DATABASE: Suplente[] = [
  // ==========================
  // PL - PARTIDO LIBERAL
  // ==========================
  {
    id: 'sup_pl_sp_01',
    nome: 'Coronel Tadeu',
    partidoId: 'pl',
    estado: 'SP',
    ordem: 1,
    idade: 57,
    competencia: 72,
    experiencia: 14,
    custoApoio: 22,
    traits: ['conservador', 'seguranca'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 89420,
    biografia: 'Oficial da reserva da Polícia Militar de SP e ex-deputado federal. Especialista em segurança pública, legislação penal e inteligência policial.',
    status: 'disponivel'
  },
  {
    id: 'sup_pl_sp_02',
    nome: 'Missionário José Olímpio',
    partidoId: 'pl',
    estado: 'SP',
    ordem: 2,
    idade: 62,
    competencia: 60,
    experiencia: 18,
    custoApoio: 20,
    traits: ['conservador', 'evangelico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 74310,
    biografia: 'Liderança evangélica paulista com forte trabalho em comunidades terapêuticas e projetos sociais comunitários.',
    status: 'disponivel'
  },
  {
    id: 'sup_pl_rj_01',
    nome: 'Major Fabiana',
    partidoId: 'pl',
    estado: 'RJ',
    ordem: 1,
    idade: 46,
    competencia: 68,
    experiencia: 10,
    custoApoio: 24,
    traits: ['conservador', 'seguranca'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 68150,
    biografia: 'Major da PMERJ, com vasta experiência em operações comunitárias no Rio de Janeiro e defesa da valorização dos agentes de segurança.',
    status: 'disponivel'
  },
  {
    id: 'sup_pl_mg_01',
    nome: 'Bruno Engler Filho',
    partidoId: 'pl',
    estado: 'MG',
    ordem: 1,
    idade: 37,
    competencia: 65,
    experiencia: 8,
    custoApoio: 20,
    traits: ['conservador', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 92300,
    biografia: 'Liderança jovem conservadora de Minas Gerais, forte presença digital e combatividade em comissões temáticas.',
    status: 'disponivel'
  },
  {
    id: 'sup_pl_pr_01',
    nome: 'Dra. Mayra Pinheiro',
    partidoId: 'pl',
    estado: 'PR',
    ordem: 1,
    idade: 55,
    competencia: 76,
    experiencia: 12,
    custoApoio: 26,
    traits: ['conservador', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 71200,
    biografia: 'Médica pediatra e gestora pública de saúde, defensora de políticas de atendimento descentralizado.',
    status: 'disponivel'
  },
  {
    id: 'sup_pl_rs_01',
    nome: 'Bibo Nunes Suplente',
    partidoId: 'pl',
    estado: 'RS',
    ordem: 1,
    idade: 64,
    competencia: 58,
    experiencia: 16,
    custoApoio: 18,
    traits: ['conservador', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 63800,
    biografia: 'Jornalista e comunicador gaúcho, atuante na defesa de pautas de liberdade de expressão e agronegócio regional.',
    status: 'disponivel'
  },
  {
    id: 'sup_pl_go_01',
    nome: 'Produtor Rural Renato',
    partidoId: 'pl',
    estado: 'GO',
    ordem: 1,
    idade: 52,
    competencia: 70,
    experiencia: 15,
    custoApoio: 30,
    traits: ['conservador', 'ruralista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 59400,
    biografia: 'Engenheiro agrônomo e produtor de grãos em Goiás, com ligação a cooperativas e crédito agroindustrial.',
    status: 'disponivel'
  },

  // ==========================
  // PT / FE BRASIL
  // ==========================
  {
    id: 'sup_pt_sp_01',
    nome: 'Prof. Carlos Zarattini',
    partidoId: 'pt',
    estado: 'SP',
    ordem: 1,
    idade: 65,
    competencia: 84,
    experiencia: 26,
    custoApoio: 28,
    traits: ['progressista', 'tecnico', 'desenvolvimentista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 98400,
    biografia: 'Economista e experiente parlamentar paulista, formulador de projetos em infraestrutura, energia e regulação econômica.',
    status: 'disponivel'
  },
  {
    id: 'sup_pt_sp_02',
    nome: 'Juliana Cardoso Suplente',
    partidoId: 'pt',
    estado: 'SP',
    ordem: 2,
    idade: 44,
    competencia: 72,
    experiencia: 14,
    custoApoio: 22,
    traits: ['progressista', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 85200,
    biografia: 'Educadora e ativista de movimentos sociais na periferia de São Paulo, focada em primeira infância e combate à desigualdade.',
    status: 'disponivel'
  },
  {
    id: 'sup_pt_rj_01',
    nome: 'Wadih Damous',
    partidoId: 'pt',
    estado: 'RJ',
    ordem: 1,
    idade: 67,
    competencia: 88,
    experiencia: 30,
    custoApoio: 25,
    traits: ['progressista', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 78900,
    biografia: 'Jurista de renome nacional, ex-presidente da OAB-RJ e ex-secretário Nacional do Consumidor.',
    status: 'disponivel'
  },
  {
    id: 'sup_pt_ba_01',
    nome: 'Dr. Jorge Solla',
    partidoId: 'pt',
    estado: 'BA',
    ordem: 1,
    idade: 62,
    competencia: 80,
    experiencia: 22,
    custoApoio: 24,
    traits: ['progressista', 'tecnico', 'sindicalista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 94500,
    biografia: 'Médico sanitarista e professor universitário, ex-secretário de Saúde da Bahia com grande autoridade no fortalecimento do SUS.',
    status: 'disponivel'
  },
  {
    id: 'sup_pt_mg_01',
    nome: 'Padre João Suplente',
    partidoId: 'pt',
    estado: 'MG',
    ordem: 1,
    idade: 58,
    competencia: 70,
    experiencia: 18,
    custoApoio: 20,
    traits: ['progressista', 'ruralista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 81200,
    biografia: 'Defensor da agricultura familiar, cooperativismo de pequenos produtores e programas de segurança alimentar.',
    status: 'disponivel'
  },
  {
    id: 'sup_pt_rs_01',
    nome: 'Marcon Assentado',
    partidoId: 'pt',
    estado: 'RS',
    ordem: 1,
    idade: 59,
    competencia: 66,
    experiencia: 20,
    custoApoio: 22,
    traits: ['progressista', 'sindicalista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 73500,
    biografia: 'Agricultor familiar do Rio Grande do Sul e liderança de movimentos de pequenos agricultores da Região Sul.',
    status: 'disponivel'
  },

  // ==========================
  // UNIÃO BRASIL
  // ==========================
  {
    id: 'sup_uniao_ba_01',
    nome: 'Dal Barreto',
    partidoId: 'uniao',
    estado: 'BA',
    ordem: 1,
    idade: 48,
    competencia: 64,
    experiencia: 14,
    custoApoio: 35,
    traits: ['centrao', 'ruralista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 88700,
    biografia: 'Empresário baiano com atuação em transporte, logística regional e investimentos em infraestrutura do interior.',
    status: 'disponivel'
  },
  {
    id: 'sup_uniao_sp_01',
    nome: 'Alexandre Leite',
    partidoId: 'uniao',
    estado: 'SP',
    ordem: 1,
    idade: 35,
    competencia: 75,
    experiencia: 12,
    custoApoio: 32,
    traits: ['centrao', 'seguranca'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 91400,
    biografia: 'Advogado e ex-deputado federal por três mandatos, atuante em comissões de segurança pública e relações exteriores.',
    status: 'disponivel'
  },
  {
    id: 'sup_uniao_rj_01',
    nome: 'Juninho do Pneu',
    partidoId: 'uniao',
    estado: 'RJ',
    ordem: 1,
    idade: 47,
    competencia: 62,
    experiencia: 10,
    custoApoio: 30,
    traits: ['centrao', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 72600,
    biografia: 'Liderança política da Baixada Fluminense com forte rede municipalista e ex-secretário estadual de Transportes do RJ.',
    status: 'disponivel'
  },
  {
    id: 'sup_uniao_go_01',
    nome: 'Delegado Waldir Suplente',
    partidoId: 'uniao',
    estado: 'GO',
    ordem: 1,
    idade: 61,
    competencia: 70,
    experiencia: 16,
    custoApoio: 28,
    traits: ['centrao', 'seguranca', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 84000,
    biografia: 'Delegado de Polícia Civil experiente em Goiás, com discurso forte no combate ao crime organizado.',
    status: 'disponivel'
  },

  // ==========================
  // PP - PROGRESSISTAS
  // ==========================
  {
    id: 'sup_pp_rj_01',
    nome: 'Marcelo Queiroz',
    partidoId: 'pp',
    estado: 'RJ',
    ordem: 1,
    idade: 39,
    competencia: 82,
    experiencia: 12,
    custoApoio: 28,
    traits: ['centrao', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 73200,
    biografia: 'Advogado e administrador público, ex-secretário de Meio Ambiente e Agricultura do Rio de Janeiro.',
    status: 'disponivel'
  },
  {
    id: 'sup_pp_al_01',
    nome: 'Ângela Garrote',
    partidoId: 'pp',
    estado: 'AL',
    ordem: 1,
    idade: 54,
    competencia: 60,
    experiencia: 18,
    custoApoio: 34,
    traits: ['centrao', 'ruralista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 66800,
    biografia: 'Ex-prefeita e liderança regional do sertão e agreste alagoano, articuladora do municipalismo do PP.',
    status: 'disponivel'
  },
  {
    id: 'sup_pp_rs_01',
    nome: 'Jerônimo Goergen',
    partidoId: 'pp',
    estado: 'RS',
    ordem: 1,
    idade: 48,
    competencia: 85,
    experiencia: 20,
    custoApoio: 30,
    traits: ['centrao', 'ruralista', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 88100,
    biografia: 'Autor da Lei de Liberdade Econômica e experiente articulador do agronegócio e desregulamentação.',
    status: 'disponivel'
  },

  // ==========================
  // PSD
  // ==========================
  {
    id: 'sup_psd_ba_01',
    nome: 'Charles Fernandes',
    partidoId: 'psd',
    estado: 'BA',
    ordem: 1,
    idade: 56,
    competencia: 74,
    experiencia: 16,
    custoApoio: 26,
    traits: ['centrao', 'desenvolvimentista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 85400,
    biografia: 'Ex-prefeito de Guanambi e ex-deputado federal, articulador de obras hídricas e saneamento básico no semiárido baiano.',
    status: 'disponivel'
  },
  {
    id: 'sup_psd_sp_01',
    nome: 'Herculano Passos',
    partidoId: 'psd',
    estado: 'SP',
    ordem: 1,
    idade: 67,
    competencia: 76,
    experiencia: 24,
    custoApoio: 25,
    traits: ['centrao', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 78300,
    biografia: 'Ex-presidente da Frente Parlamentar Mista do Turismo e ex-prefeito de Itu, gestor municipalista.',
    status: 'disponivel'
  },
  {
    id: 'sup_psd_mg_01',
    nome: 'Marcos Montes Suplente',
    partidoId: 'psd',
    estado: 'MG',
    ordem: 1,
    idade: 74,
    competencia: 84,
    experiencia: 32,
    custoApoio: 28,
    traits: ['centrao', 'ruralista', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 82000,
    biografia: 'Médico e ex-ministro da Agricultura, respeitado líder do agronegócio do Triângulo Mineiro.',
    status: 'disponivel'
  },

  // ==========================
  // MDB
  // ==========================
  {
    id: 'sup_mdb_sp_01',
    nome: 'Enrico Misasi',
    partidoId: 'mdb',
    estado: 'SP',
    ordem: 1,
    idade: 31,
    competencia: 86,
    experiencia: 8,
    custoApoio: 24,
    traits: ['centrao', 'tecnico', 'conservador'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 79200,
    biografia: 'Advogado constitucionalista e mestre em direito, relator de importantes matérias econômicas e administrativas.',
    status: 'disponivel'
  },
  {
    id: 'sup_mdb_pa_01',
    nome: 'Priante Filho',
    partidoId: 'mdb',
    estado: 'PA',
    ordem: 1,
    idade: 58,
    competencia: 78,
    experiencia: 26,
    custoApoio: 30,
    traits: ['centrao', 'desenvolvimentista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 90100,
    biografia: 'Tradicional liderança paraense com grande influência no orçamento e obras de infraestrutura amazônica.',
    status: 'disponivel'
  },
  {
    id: 'sup_mdb_rs_01',
    nome: 'Márcio Biolchi',
    partidoId: 'mdb',
    estado: 'RS',
    ordem: 1,
    idade: 45,
    competencia: 80,
    experiencia: 18,
    custoApoio: 27,
    traits: ['centrao', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 74600,
    biografia: 'Advogado e ex-secretário da Casa Civil e de Desenvolvimento Econômico do RS.',
    status: 'disponivel'
  },

  // ==========================
  // REPUBLICANOS
  // ==========================
  {
    id: 'sup_rep_sp_01',
    nome: 'Milton Vieira',
    partidoId: 'republicanos',
    estado: 'SP',
    ordem: 1,
    idade: 62,
    competencia: 68,
    experiencia: 20,
    custoApoio: 25,
    traits: ['conservador', 'evangelico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 86400,
    biografia: 'Ex-secretário de Habitação da capital paulista e articulador de projetos comunitários e habitação popular.',
    status: 'disponivel'
  },
  {
    id: 'sup_rep_rj_01',
    nome: 'Rosangela Gomes Suplente',
    partidoId: 'republicanos',
    estado: 'RJ',
    ordem: 1,
    idade: 58,
    competencia: 72,
    experiencia: 18,
    custoApoio: 26,
    traits: ['conservador', 'popular', 'evangelico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 75100,
    biografia: 'Ex-secretária estadual de Desenvolvimento Social e Direitos Humanos do RJ, forte base na Baixada.',
    status: 'disponivel'
  },

  // ==========================
  // PODE - PODEMOS
  // ==========================
  {
    id: 'sup_pode_sp_01',
    nome: 'Guilherme Mussi',
    partidoId: 'pode',
    estado: 'SP',
    ordem: 1,
    idade: 41,
    competencia: 70,
    experiencia: 14,
    custoApoio: 25,
    traits: ['centrao', 'empresarios'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 68400,
    biografia: 'Administrador de empresas e articulador político com atuação no fomento a negócios e investimentos do interior de SP.',
    status: 'disponivel'
  },
  {
    id: 'sup_pode_pr_01',
    nome: 'Delegado Francischini Suplente',
    partidoId: 'pode',
    estado: 'PR',
    ordem: 1,
    idade: 53,
    competencia: 72,
    experiencia: 16,
    custoApoio: 24,
    traits: ['conservador', 'seguranca'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 76500,
    biografia: 'Delegado de Polícia Federal aposentado, atuante em CPIs e comissões de combate à corrupção e narcotráfico.',
    status: 'disponivel'
  },

  // ==========================
  // PDT
  // ==========================
  {
    id: 'sup_pdt_rs_01',
    nome: 'Pompeo de Mattos',
    partidoId: 'pdt',
    estado: 'RS',
    ordem: 1,
    idade: 65,
    competencia: 82,
    experiencia: 28,
    custoApoio: 22,
    traits: ['progressista', 'sindicalista', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 80300,
    biografia: 'Histórico advogado trabalhista gaúcho e brizolista de raiz, intransigente defensor dos aposentados e da previdência.',
    status: 'disponivel'
  },
  {
    id: 'sup_pdt_ce_01',
    nome: 'Leônidas Cristino',
    partidoId: 'pdt',
    estado: 'CE',
    ordem: 1,
    idade: 66,
    competencia: 84,
    experiencia: 26,
    custoApoio: 24,
    traits: ['progressista', 'tecnico', 'desenvolvimentista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 74200,
    biografia: 'Engenheiro civil, ex-ministro dos Portos e ex-prefeito de Sobral, especialista em logística e transportes portuários.',
    status: 'disponivel'
  },

  // ==========================
  // PSB
  // ==========================
  {
    id: 'sup_psb_sp_01',
    nome: 'Jonas Donizette',
    partidoId: 'psb',
    estado: 'SP',
    ordem: 1,
    idade: 59,
    competencia: 85,
    experiencia: 24,
    custoApoio: 26,
    traits: ['progressista', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 84500,
    biografia: 'Ex-prefeito de Campinas por dois mandatos e ex-presidente da Frente Nacional de Prefeitos (FNP).',
    status: 'disponivel'
  },
  {
    id: 'sup_psb_pe_01',
    nome: 'Gonzaga Patriota Suplente',
    partidoId: 'psb',
    estado: 'PE',
    ordem: 1,
    idade: 74,
    competencia: 80,
    experiencia: 34,
    custoApoio: 25,
    traits: ['progressista', 'desenvolvimentista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 76800,
    biografia: 'Advogado e contabilista pernambucano, histórico defensor da transposição do Rio São Francisco e obras no Sertão.',
    status: 'disponivel'
  },

  // ==========================
  // PSOL / REDE
  // ==========================
  {
    id: 'sup_psol_sp_01',
    nome: 'Ivan Valente',
    partidoId: 'psol_rede',
    estado: 'SP',
    ordem: 1,
    idade: 78,
    competencia: 88,
    experiencia: 36,
    custoApoio: 18,
    traits: ['progressista', 'sindicalista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 84100,
    biografia: 'Professor e engenheiro mecânico, fundador do PSOL e experiente parlamentar em CPIs e controle de gastos públicos.',
    status: 'disponivel'
  },
  {
    id: 'sup_psol_rj_01',
    nome: 'Prof. Josemar',
    partidoId: 'psol_rede',
    estado: 'RJ',
    ordem: 1,
    idade: 43,
    competencia: 75,
    experiencia: 12,
    custoApoio: 19,
    traits: ['progressista', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 69200,
    biografia: 'Professor de geografia do Rio de Janeiro, ativista comunitário em São Gonçalo e defensor da educação pública.',
    status: 'disponivel'
  },

  // ==========================
  // PSDB / CIDADANIA
  // ==========================
  {
    id: 'sup_psdb_sp_01',
    nome: 'Floriano Pesaro',
    partidoId: 'psdb_cid',
    estado: 'SP',
    ordem: 1,
    idade: 55,
    competencia: 84,
    experiencia: 22,
    custoApoio: 22,
    traits: ['centrao', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 71500,
    biografia: 'Sociólogo e gestor público, ex-secretário estadual de Desenvolvimento Social de São Paulo e diretor da Apex-Brasil.',
    status: 'disponivel'
  },
  {
    id: 'sup_psdb_mg_01',
    nome: 'Marcus Pestana',
    partidoId: 'psdb_cid',
    estado: 'MG',
    ordem: 1,
    idade: 63,
    competencia: 89,
    experiencia: 30,
    custoApoio: 24,
    traits: ['centrao', 'tecnico', 'desenvolvimentista'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 76000,
    biografia: 'Economista e ex-secretário de Saúde de Minas Gerais, autor de importantes propostas de responsabilidade e reforma fiscal.',
    status: 'disponivel'
  },

  // ==========================
  // NOVO
  // ==========================
  {
    id: 'sup_novo_sp_01',
    nome: 'Alexis Fonteyne',
    partidoId: 'novo',
    estado: 'SP',
    ordem: 1,
    idade: 56,
    competencia: 85,
    experiencia: 10,
    custoApoio: 15,
    traits: ['liberall', 'tecnico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 63400,
    biografia: 'Engenheiro mecânico e empresário industrial de Campinas, ex-presidente da Frente Parlamentar pelo Livre Mercado.',
    status: 'disponivel'
  },
  {
    id: 'sup_novo_mg_01',
    nome: 'Lucas Gonzalez Suplente',
    partidoId: 'novo',
    estado: 'MG',
    ordem: 1,
    idade: 36,
    competencia: 78,
    experiencia: 8,
    custoApoio: 16,
    traits: ['liberall', 'empresarios'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 58200,
    biografia: 'Empresário do setor de transportes e logística em Minas Gerais, combatente de burocracias fiscais e privilégios.',
    status: 'disponivel'
  },

  // ==========================
  // OUTROS / SOLIDARIEDADE / AVANTE
  // ==========================
  {
    id: 'sup_outros_rj_01',
    nome: 'Chiquinho Brazão Suplente',
    partidoId: 'outros',
    estado: 'RJ',
    ordem: 1,
    idade: 52,
    competencia: 60,
    experiencia: 14,
    custoApoio: 28,
    traits: ['centrao', 'popular'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 64200,
    biografia: 'Liderança política regional com base comunitária no estado do Rio de Janeiro.',
    status: 'disponivel'
  },
  {
    id: 'sup_outros_mg_01',
    nome: 'Pastor Zé Geraldo',
    partidoId: 'outros',
    estado: 'MG',
    ordem: 1,
    idade: 59,
    competencia: 62,
    experiencia: 16,
    custoApoio: 24,
    traits: ['centrao', 'evangelico'] as Trait[],
    foto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    votosEleicao: 59800,
    biografia: 'Liderança comunitária e religiosa do interior de Minas Gerais, focado em projetos para microempreendedores locais.',
    status: 'disponivel'
  }
];

/**
 * Helper para buscar o próximo suplente disponível no banco de dados
 * Prioriza suplente do mesmo partido e mesmo estado. Se não houver, busca do mesmo partido nacionalmente.
 * Se todos tiverem sido empossados, gera um novo suplente oficial com ordem consecutiva.
 */
export function buscarEEmpossarSuplente(
  banco: Suplente[],
  partidoId: string,
  estado: string,
  deputadoCassadoNome: string,
  mes: number,
  ano: number,
  motivoCassacao?: string
): { suplente: Suplente; updatedBanco: Suplente[] } {
  const updatedBanco = [...banco];

  // 1. Tenta achar suplente disponível do mesmo partido e mesmo estado
  let suplenteIdx = updatedBanco.findIndex(
    s => s.partidoId === partidoId && s.estado === estado && s.status === 'disponivel'
  );

  // 2. Se não achou do mesmo estado, tenta do mesmo partido de qualquer estado
  if (suplenteIdx === -1) {
    suplenteIdx = updatedBanco.findIndex(
      s => s.partidoId === partidoId && s.status === 'disponivel'
    );
  }

  // 3. Se achou no banco, empossa
  if (suplenteIdx >= 0) {
    const s = { ...updatedBanco[suplenteIdx] };
    s.status = 'empossado';
    s.historicoPosse = {
      mes,
      ano,
      deputadoCassadoNome,
      motivoCassacao: motivoCassacao || 'Cassação sumária pelo Plenário do STF'
    };
    updatedBanco[suplenteIdx] = s;
    return { suplente: s, updatedBanco };
  }

  // 4. Se o banco para esse partido esgotou, cria um suplente adicional numerado
  const totalPartido = updatedBanco.filter(s => s.partidoId === partidoId).length;
  const nomesNovos = [
    'Dr. Fernando Albuquerque',
    'Profa. Sandra Regina',
    'Coronel Marcos Vinícius',
    'Empresário Roberto Meirelles',
    'Dra. Cláudia Vasconcellos',
    'Pr. Marcelo Guimarães',
    'Eng. Luciano Brandão',
    'Dra. Adriana Bittencourt',
    'Capitão Rodrigo Salgado',
    'Profa. Helena Fagundes'
  ];
  const nomeEscolhido = nomesNovos[Math.floor(Math.random() * nomesNovos.length)] + ` (${partidoId.toUpperCase()})`;

  const novoSuplente: Suplente = {
    id: `sup_extra_${partidoId}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    nome: nomeEscolhido,
    partidoId,
    estado: estado || 'DF',
    ordem: totalPartido + 1,
    idade: Math.floor(Math.random() * 25) + 38,
    competencia: Math.floor(Math.random() * 35) + 55,
    experiencia: Math.floor(Math.random() * 15) + 6,
    custoApoio: Math.floor(Math.random() * 20) + 15,
    traits: ['centrao', 'tecnico'] as Trait[],
    foto: getRandomPhotoFromLibrary(undefined, { category: 'politico' }),
    votosEleicao: Math.floor(Math.random() * 35000) + 45000,
    biografia: `Suplente diplomado pelo Tribunal Regional Eleitoral da coligação partidária do ${partidoId.toUpperCase()}.`,
    status: 'empossado',
    historicoPosse: {
      mes,
      ano,
      deputadoCassadoNome,
      motivoCassacao: motivoCassacao || 'Cassação sumária pelo Plenário do STF'
    }
  };

  updatedBanco.push(novoSuplente);
  return { suplente: novoSuplente, updatedBanco };
}

/**
 * Executa a renovação dinâmica de aproximadamente 20% das cadeiras da Câmara dos Deputados na virada de mandato.
 * - Sorteia ~20% dos deputados federais ativos e os substitui por suplentes diplomados do banco oficial do TSE.
 * - Os deputados que deixam o Congresso são incorporados ao banco oficial de suplentes como ex-titulares com status 'disponivel',
 *   formando um ciclo dinâmico contínuo e fechado de alternância legislativa.
 */
export function executarRenovacaoMandatoDeputados(
  deputados: Deputado[],
  bancoSuplentes: Suplente[],
  mes: number,
  ano: number,
  mandatoAtual: number = 1,
  percentual: number = 0.20
): {
  updatedDeputados: Deputado[];
  updatedBancoSuplentes: Suplente[];
  substituicoes: Array<{
    deputadoAntigo: Deputado;
    suplenteEmpossado: Suplente;
    exDeputadoSuplente: Suplente;
  }>;
  totalRenovados: number;
} {
  const currentDeputados = [...deputados];
  let currentBanco = bancoSuplentes && bancoSuplentes.length > 0
    ? [...bancoSuplentes]
    : JSON.parse(JSON.stringify(BANCO_SUPLENTES_DATABASE));
  const substituicoes: Array<{
    deputadoAntigo: Deputado;
    suplenteEmpossado: Suplente;
    exDeputadoSuplente: Suplente;
  }> = [];

  if (currentDeputados.length === 0) {
    return {
      updatedDeputados: currentDeputados,
      updatedBancoSuplentes: currentBanco,
      substituicoes: [],
      totalRenovados: 0
    };
  }

  const totalARenovar = Math.max(1, Math.round(currentDeputados.length * percentual));

  // Embaralhar índices para seleção justa e aleatória entre os parlamentares
  const indices = currentDeputados.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const selectedIndices = indices.slice(0, totalARenovar);

  for (const idx of selectedIndices) {
    const oldDep = currentDeputados[idx];

    // 1. Buscar e empossar o próximo suplente na linha sucessória do partido/estado do deputado
    const { suplente, updatedBanco } = buscarEEmpossarSuplente(
      currentBanco,
      oldDep.partidoId,
      oldDep.estado,
      oldDep.nome,
      mes,
      ano,
      `Renovação Constitucional de 20% da Câmara na Virada para o ${mandatoAtual + 1}º Mandato`
    );
    currentBanco = updatedBanco;

    // 2. O deputado antigo que saiu da Câmara ingressa no Banco de Suplentes como ex-titular
    const currentMaxOrdem = currentBanco
      .filter(s => s.partidoId === oldDep.partidoId)
      .reduce((max, s) => Math.max(max, s.ordem || 0), 0);

    const exDepSuplente: Suplente = {
      id: `sup_exdep_${oldDep.id}_m${mandatoAtual}_${idx}`,
      nome: oldDep.nome,
      partidoId: oldDep.partidoId,
      estado: oldDep.estado,
      ordem: currentMaxOrdem + 1,
      idade: (oldDep.idade || 50) + 4,
      competencia: Math.max(35, Math.min(95, (oldDep.competencia || 55) + Math.floor(Math.random() * 9) - 4)),
      experiencia: (oldDep.experiencia || 6) + 4,
      custoApoio: oldDep.custoApoio || 20,
      traits: oldDep.traits && oldDep.traits.length > 0 ? oldDep.traits : (['centrao', 'tecnico'] as Trait[]),
      foto: oldDep.foto,
      votosEleicao: Math.floor(Math.random() * 45000) + 50000,
      biografia: `Ex-deputado federal titular (${mandatoAtual}º Mandato Presidencial). Retornou ao banco de suplentes diplomados do TRE-${oldDep.estado} na renovação de 20% das cadeiras legislativas.`,
      status: 'disponivel'
    };

    currentBanco.push(exDepSuplente);

    // 3. O novo suplente empossado assume a cadeira parlamentar na Câmara
    const novoDeputadoEmExercicio: Deputado = {
      id: `dep_suplente_${suplente.id}_${idx}`,
      nome: suplente.nome,
      partidoId: suplente.partidoId,
      estado: suplente.estado || oldDep.estado,
      idade: suplente.idade,
      competencia: suplente.competencia,
      cadeirasControle: oldDep.cadeirasControle || 1,
      custoApoio: suplente.custoApoio,
      experiencia: suplente.experiencia,
      traits: suplente.traits,
      foto: suplente.foto,
      isSuplenteEmExercicio: true,
      substituiuDeputadoNome: oldDep.nome
    };

    currentDeputados[idx] = novoDeputadoEmExercicio;

    substituicoes.push({
      deputadoAntigo: oldDep,
      suplenteEmpossado: suplente,
      exDeputadoSuplente: exDepSuplente
    });
  }

  return {
    updatedDeputados: currentDeputados,
    updatedBancoSuplentes: currentBanco,
    substituicoes,
    totalRenovados: substituicoes.length
  };
}

export const getBancoSuplentesDatabase = (): Suplente[] => {
  let list = [...BUILTIN_SUPLENTES_DATABASE];

  const baseParams = customBaseParametersJson as any;
  if (baseParams && typeof baseParams === 'object') {
    if (Array.isArray(baseParams.bancoSuplentes) && baseParams.bancoSuplentes.length > 0) {
      list = [...baseParams.bancoSuplentes];
    }
    if (Array.isArray(baseParams.deletedEntityIds) && baseParams.deletedEntityIds.length > 0) {
      const delSet = new Set(baseParams.deletedEntityIds.map(String));
      list = list.filter(s => !delSet.has(String(s.id)) && !delSet.has(String(s.nome)));
    }
  }

  if (Array.isArray(customEntitiesJson) && customEntitiesJson.length > 0) {
    const map = new Map<string, Suplente>();
    list.forEach(s => map.set(String(s.id), s));
    customEntitiesJson.forEach((e: any) => {
      const isSuplente = e && (
        e.category === 'suplente' || 
        e.category === 'suplentes' || 
        e.roleLabel === 'Suplente' || 
        (e.cargo && typeof e.cargo === 'string' && (e.cargo.toLowerCase().includes('suplente') || e.cargo.toLowerCase().includes('reserva')))
      );
      if (isSuplente) {
        const suplenteObj: Suplente = {
          id: String(e.id),
          characterId: e.characterId || Number(e.id) || (map.size + 1),
          nome: e.nome,
          partidoId: (e.partidoId || e.partido || 'ind').toLowerCase(),
          estado: e.estado || e.uf || 'DF',
          ordem: e.ordem || (map.size + 1),
          idade: e.idade || 45,
          competencia: e.competencia ?? 50,
          experiencia: e.experiencia ?? 10,
          custoApoio: e.custoApoio ?? 20,
          votosEleicao: e.votosEleicao ?? 40000,
          traits: Array.isArray(e.traits) ? e.traits : [],
          foto: e.foto || '/photos/suplente_generic.jpg',
          biografia: e.biografia || 'Suplente / Liderança política cadastrada no Modo Debug.',
          status: e.status || 'disponivel',
          titleId: e.titleId || 250,
          cargo: e.cargo || 'Suplente / Político'
        } as any;
        map.set(String(e.id), suplenteObj);
      }
    });
    list = Array.from(map.values());
  }

  return list;
};

export const BANCO_SUPLENTES_DATABASE: Suplente[] = getBancoSuplentesDatabase();

