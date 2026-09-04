export type Ideology = 'esquerda' | 'centro' | 'direita' | 'liberal' | 'conservador' | 'social_democrata';

export type RegionId = 'norte' | 'nordeste' | 'centro_oeste' | 'sudeste' | 'sul';

export type SocialClass = 'classe_ab' | 'classe_c' | 'classe_de';

export type SpecialGroup = 
  | 'mercado' 
  | 'evangelicos' 
  | 'agro' 
  | 'sindicatos' 
  | 'servidores' 
  | 'militares_seguranca'
  | 'operarios'
  | 'advogados'
  | 'professores'
  | 'empresarios';

export type PoliticaSalarioMinimo = 'inflacao_pib' | 'apenas_inflacao' | 'aumento_real_forte' | 'congelado';

export interface IndustrialConsumerProduct {
  id: string;
  nome: string;
  categoria: 
    | 'Alimentos & Agroindústria' 
    | 'Combustíveis & Energia' 
    | 'Saúde & Fármacos' 
    | 'Vestuário & Calçados' 
    | 'Bens de Consumo & Eletros' 
    | 'Materiais de Construção & Moradia' 
    | 'Mobilidade & Automotivo' 
    | 'Higiene & Papel'
    | 'Serviços, Educação & Finanças';
  icone: string;
  segmentoId: string; // Direct 1-to-1 reference to economy segments
  unidade: string;
  precoBaseUnitario: number;
  consumoMensalPorClasse: {
    classe_e: number;
    classe_d: number;
    classe_c: number;
    classe_b: number;
    classe_a: number;
  };
  descricao: string;
  impactoPoderCompra: string;
}

export interface SocialClassDetail {
  id: 'classe_e' | 'classe_d' | 'classe_c' | 'classe_b' | 'classe_a';
  nome: string;
  faixaSalariosMinimos: string; // e.g. "Menos de 1 Salário Mínimo (< 1 SM)", "1 a 2 Salários Mínimos", etc.
  faixaRendaReais?: string;
  faixaMinSM: number; // Multiplier of Minimum Wage (e.g. 0, 1, 2, 5, 10)
  faixaMaxSM: number | null; // Multiplier of Minimum Wage (e.g. 1, 2, 5, 10, null for >10)
  populacaoMilhoes: number;
  rendaMediaMensal: number;
  poupancaAcumuladaBi: number;
  taxaDesempregoPct: number;
  requerEscolaridade: 'fundamental' | 'medio' | 'tecnico' | 'superior';
  segmentosConsumoPrincipais: string[];

  // Monthly Consumption, Basket & Mobility Dynamics
  custoCestaConsumoBase?: number; // Base monthly basket value in R$ (e.g. 1050 for E, 1850 for D, 4200 for C, etc.)
  custoCestaConsumoAtual?: number; // Dynamic cost in R$ adjusted by industrial price index and inflation
  saldoMensalFamiliar?: number; // Net disposable income minus basket cost (R$)
  variacaoPopulacaoMes?: number; // Population variation in millions in the last month (+0.3M or -0.2M)
  tendenciaMobilidade?: 'ascensao' | 'rebaixamento' | 'estavel';
  impactoImpostosMesPct?: number; // Effective consumption & income tax pressure %
  produtosMaisConsumidosIds?: string[];
}

export interface SocialMobilityFlow {
  id: string;
  origem: 'classe_e' | 'classe_d' | 'classe_c' | 'classe_b' | 'classe_a';
  destino: 'classe_e' | 'classe_d' | 'classe_c' | 'classe_b' | 'classe_a';
  origemNome: string;
  destinoNome: string;
  quantidadeMilhoes: number;
  tipo: 'ascensao' | 'rebaixamento';
  motivoPrincipal: string;
  fatorChave: 'renda_real' | 'custo_cesta' | 'emprego' | 'educacao' | 'inflacao_alimentos' | 'juros_credito';
}

export interface SocialMobilitySectorImpact {
  segmentoId: string;
  segmentoNome: string;
  icone: string;
  categoria: string;
  variacaoDemandaPct: number;
  impactoFinanceiroBi: number;
  tipoEfeito: 'aumento_demanda' | 'reducao_demanda' | 'sobrecarga_publica';
  descricao: string;
}

export interface SocialMobilityHistoryEntry {
  mes: number;
  ano: number;
  rotuloTempo: string; // e.g. "Mês 4 / 2026"
  distribuicaoMilhoes: {
    classe_e: number;
    classe_d: number;
    classe_c: number;
    classe_b: number;
    classe_a: number;
  };
  ascensoesMilhoes: number;
  rebaixamentosMilhoes: number;
  saldoLiquidoMilhoes: number;
  ascensoesClasseC: number;
  rebaixamentosClasseC: number;
  rendaMediaReal: number;
  custoCestaBasica: number;
  desempregoPct: number;
  inflacaoPct: number;
}

export interface MonthlySocialMobilityReport {
  ascensoesTotalMilhoes: number;
  rebaixamentosTotalMilhoes: number;
  saldoLiquidoMilhoes: number;
  ascensoesClasseC: number;
  rebaixamentosClasseC: number;
  custoCestaBasicaNacional: number;
  pressaoPrecosIndustriaPct: number;
  impactoCargaTributariaPct: number;
  impactoInflacaoMensalPct: number;
  destaqueMes: string;
  fluxos: SocialMobilityFlow[];
  impactosSetoriais: SocialMobilitySectorImpact[];
  historico: SocialMobilityHistoryEntry[];
}

export interface EconomicIndicators {
  pibGrowth: number; // % annual growth (e.g., 2.3)
  inflation: number; // IPCA % (e.g., 4.1)
  selic: number; // Interest rate % (e.g., 11.25)
  unemployment: number; // % (e.g., 7.4)
  dolar: number; // R$ per USD (e.g., 5.35)
  dividaPib: number; // Debt to GDP % (e.g., 76.8)
  orcamentoLivre: number; // R$ Billions available for projects/emendas (e.g., 45)
  superavitDeficit: number; // R$ Billions primary balance (e.g., -28)
  reservaInternacional: number; // USD Billions (e.g., 345)
  confiancaEmpresarial: number; // 0-100

  // Salário Mínimo & Política Salarial
  salarioMinimo?: number; // Valor em R$ (ex: 1518)
  politicaSalarioMinimo?: PoliticaSalarioMinimo; // Política oficial adotada
  reajusteSalarioMinimoPct?: number; // % de reajuste aplicado
  custoPrevidenciaAnualBi?: number; // Impacto fiscal nas contas públicas (INSS/BPC/Benefícios)
  pressaoFolhaEmpresasPct?: number; // Impacto nos custos trabalhistas das empresas

  // Population & Demographic Dynamics
  populacaoMilhoes?: number; // Total population in Millions (e.g. 215.0)
  faixasEtarias?: {
    populacaoPorIdade: number[]; // Exact year-by-year population array (ages 0 to 100, length 101) in Millions
    nascimentosAnoAtual: number; // Count of births this year in Millions
    criancasMilhoes: number;     // Sum 0-14 years
    ativasMilhoes: number;       // Sum 15 to retirement age - 1
    idososMilhoes: number;       // Sum retirement age+
    // Legacy properties for backward compatibility
    faixa0a4?: number;
    faixa5a9?: number;
    faixa10a14?: number;
    faixa15a19?: number;
    faixa20a24?: number;
    faixa25a29?: number;
    faixa30a39?: number;
    faixa40a49?: number;
    faixa50a59?: number;
    faixa60a64?: number;
    faixa65a74?: number;
    faixa75Mais?: number;
  };
  idadeAposentadoria?: number; // Minimum retirement age (e.g., 65)
  taxaNatalidadePerMil?: number; // Annual births per 1000 inhabitants
  politicaNatalidade?: 'neutra' | 'incentivo' | 'planejamento';
  poderCompraIndice?: number; // Index (100 base)
  indicePrecosAcumulado?: number; // Cumulative price index (e.g. 1.0 base, tracks cumulative inflation)
  rendimentoMedioReal?: number; // Average income R$
  massaSalarialBi?: number; // Wage mass R$ Bi
  crescimentoDemograficoAnualPct?: number; // Demographic growth %

  // Human Capital & Public Services Impact
  idh?: number; // Index 0.000 to 1.000 (e.g., 0.760)
  expectativaVidaAnos?: number; // Life expectancy in years (e.g., 76.5)
  qualificacaoTecnicaPct?: number; // % with technical degree
  ensinoSuperiorPct?: number; // % with higher education degree
  mobilidadeUrbanaIndice?: number; // Transit efficiency (0-100)
  apagaoMaoDeObraQualificada?: boolean; // Shortage of qualified labor

  classesSociais?: {
    classeE: SocialClassDetail;
    classeD: SocialClassDetail;
    classeC: SocialClassDetail;
    classeB: SocialClassDetail;
    classeA: SocialClassDetail;
  };
  relatorioMobilidadeSocial?: MonthlySocialMobilityReport;
}

export interface PopularityState {
  geral: number; // 0-100%
  rejeicao: number; // 0-100%
  regioes: Record<RegionId, number>;
  classes: Record<SocialClass, number>;
  grupos: Record<SpecialGroup, number>;
  historico: Array<{
    mes: number;
    ano: number;
    aprovacao: number;
    rejeicao: number;
    pib: number;
    inflacao: number;
  }>;
}

export interface Deputy {
  id: number;
  nome: string;
  partido: string;
  estado: string;
  bloco: 'base' | 'centrao' | 'oposicao' | 'independente';
  lealdade: number; // 0-100
  corrupcaoRisco: number; // 0-100
  pautaPreferida: string;
}

export interface PoliticalParty {
  id: string;
  sigla: string;
  nomeCompleto: string;
  cor: string;
  deputados: number;
  senadores: number;
  espectro: 'extrema_esquerda' | 'esquerda' | 'centro_esquerda' | 'centro' | 'centro_direita' | 'direita' | 'extrema_direita';
  posicaoAtual: 'base' | 'centrao' | 'oposicao';
  liderBancada: string;
  presidentePartido?: string;
  perfilPresidente?: string;
  humorPresidente?: number; // -100 to 100
  interessesEstrategicos?: string[];
  lealdade: number; // 0-100% de probabilidade de voto com o governo
  lealdadeNatural?: number; // Linha de base ideológica/natural de lealdade (para convergência dinâmica mensal)
  pautasPrioritarias: string[];
  alinhamentoEstratos: {
    classe_ab: number; // 0-100 (Ricos)
    classe_c: number;  // 0-100 (Classe Média)
    classe_de: number; // 0-100 (Pobres)
  };
  alinhamentoSetores: Record<SpecialGroup, number>; // 0-100 afinidade com cada setor
  descricao: string;
  exigenciaMinisterio?: string;
  orcamentoPartidario?: number; // R$ Milhões (ex: 180)
  orcamentoPartidarioMax?: number; // R$ Milhões (ex: 180)
  caixaParalelo?: number; // R$ Milhões acumulados em caixa escuso/fundo do partido
  custoOperacionalAnual?: number; // R$ Milhões necessários por ano
  liderPatrimonio?: number; // R$ Milhões de patrimônio do líder
}

export interface BargainAgreement {
  id: string;
  partidoId: string;
  partidoSigla: string;
  tipoPauta: 'lei_especifica' | 'governabilidade_geral';
  leiId?: string;
  leiTitulo?: string;
  mesFirmado: number;
  duracaoMeses: number;
  emendasBi: number;
  ministerioCedido?: {
    ministerioId: string;
    ministerioNome: string;
    ministroNome: string;
  };
  concessaoTexto: boolean;
  apoioEleitoral: boolean;
  garantiaVeto: boolean;
  votosGarantidos: number;
  lealdadeBonus: number;
  custoTotalBi: number;
  relatoAcordo: string;
}

export interface CongressState {
  deputadosBase: number; // e.g. 210
  deputadosCentrao: number; // e.g. 195
  deputadosOposicao: number; // e.g. 108
  senadoresBase: number; // e.g. 46
  senadoresOposicao: number; // e.g. 35
  relacaoPresidenteCamara: number; // 0-100
  relacaoPresidenteSenado: number; // 0-100
  presidenteCamaraNome?: string;
  presidenteSenadoNome?: string;
  membrosComissoesNomes?: string[];
  governabilidade: number; // 0-100
  emendasPagasAno: number; // R$ Bi paid this year
  emendasOrcamentoTotal: number; // R$ Bi total allocation
  climaCPI: number; // 0-100 (if > 75, CPI is installed!)
  riscoImpeachment: number; // 0-100
}

export type Trait = 'ruralista' | 'sindicalista' | 'tecnico' | 'progressista' | 'conservador' | 'liberall' | 'desenvolvimentista' | 'centrao' | 'seguranca' | 'evangelico' | 'lider' | 'popular' | 'impopular';

export interface Minister {
  id: string;
  pasta: string;
  nome: string;
  perfil: 'tecnico' | 'politico_centrao' | 'aliado_raiz' | 'empresarial' | 'diplomata';
  competencia: number; // 0-100
  forcaPolitica: number; // Deputados que ele garante no Congresso (e.g. 25)
  lealdade: number; // 0-100
  integridade: number; // 0-100 (baixa integridade = risco de escândalo)
  foto: string;
  biografia: string;
  salario: number;
  sobSuspeita?: boolean;
  ultimoProjetoMes?: number; // Tracks when a project was last executed for this portfolio
  traits?: Trait[]; // Add traits to Ministers
  partidoId?: string; // Partido do ministro
  partidoSigla?: string;
  caixaPessoal?: number; // R$ Milhões desviados para patrimônio pessoal
  tagAcusadoRoubo?: boolean; // Se foi acusado de roubo/desvio e não foi cassado pelo STF
  sobInvestigacaoMPF?: boolean; // Inquérito ativo no MPF
  mesesSobEscandalo?: number; // Contagem cumulativa de meses sob investigação mantido no cargo
  orcamentoMinisterioMi?: number; // Orçamento anual da pasta em R$ Milhões
  cassadoPeloSTF?: boolean;
}

export interface Deputado {
  id: string;
  nome: string;
  partidoId: string;
  estado: string;
  idade: number;
  competencia: number;
  cadeirasControle: number;
  custoApoio: number;
  experiencia: number;
  traits: Trait[];
  foto: string;
  caixaPessoal?: number; // R$ Milhões em patrimônio acumulado
  lealdadeComprada?: boolean; // Se recebeu repasse do partido e vota 100% alinhado com o partido
  opiniaoPresidente?: number; // 0-100 afinidade/opinião individual com o Presidente da República
  tagAcusadoRoubo?: boolean; // Tag de Acusado de Roubo (alta taxa de traição)
  investigadoPorDesvio?: boolean; // Identificado pelo MPF em inquérito
  cassadoPeloSTF?: boolean;
}

export interface MinisterProject {
  id: string;
  nome: string;
  descricao: string;
  custoOrcamento: number;
  efeitoTexto: string;
}

export interface Governor {
  uf: string;
  estado: string;
  regiao: RegionId;
  nome: string;
  partido: string;
  aprovacaoLocal: number; // 0-100
  afinidadeGoverno: number; // 0-100
  demandaAtual: string;
  atendida: boolean;
}

export interface STFJustice {
  id: number;
  nome: string;
  indicadoPor: string;
  idade: number;
  perfil: 'garantista' | 'punibilista' | 'corporativista' | 'conservador' | 'progressista' | 'tecnico' | 'ativista' | 'governista';
  alinhamento: number; // 0-100
  aposentado?: boolean;
  retornouAoBanco?: boolean;
  anoRetornoBanco?: number;
  dataAposentadoria?: { mes: number; ano: number; motivo: 'compulsoria_75' | 'voluntaria' };
  foto: string;
  cargoAnterior?: string;
  traits?: string[];
  biografia?: string;
  audienciasRealizadas?: number;
}

export interface SabatinaOpcao {
  id: string;
  texto: string;
  postura: 'tecnica' | 'garantista' | 'institucional' | 'governista' | 'punitivista';
  impactoCCJ: number; // + ou - pontos de apoio na CCJ (0 a 100)
  impactoSenado: number; // + ou - votos no Plenário (81 senadores)
  impactoHarmoniaSTF?: number;
  descricao: string;
}

export interface SabatinaPergunta {
  id: string;
  senadorNome: string;
  senadorPartido: string;
  posicaoSenador: 'base' | 'centrao' | 'oposicao';
  foto?: string;
  tema: string;
  pergunta: string;
  opcoesResposta: SabatinaOpcao[];
  respostaEscolhidaId?: string;
}

export interface STFNominationProcess {
  id: string;
  jurista: Jurist;
  etapaAtual: 'sabatina_ccj' | 'articulacao_plenario' | 'votacao_plenario' | 'concluido' | 'rejeitado';
  perguntasSabatina: SabatinaPergunta[];
  perguntasRespondidasCount: number;
  scoreCCJ: number; // Base 50, varia pelas respostas (0 a 100)
  resultadoCCJ?: {
    votosSim: number; // de 27 senadores da CCJ
    votosNao: number;
    aprovado: boolean;
    relato: string;
  };
  articulacao?: {
    emendasBi: number;
    reuniaoLideres: boolean;
    pronunciamentoPublico: boolean;
    custoAcoes: number;
  };
  resultadoPlenario?: {
    votosSim: number; // Requer >= 41 dos 81 senadores (Maioria Absoluta - Art. 101, parágrafo único da CF/88)
    votosNao: number;
    votosAbsten: number;
    aprovado: boolean;
    relato: string;
  };
}

export interface Jurist {
  id: string;
  nome: string;
  papel: 'juiz' | 'desembargador' | 'promotor' | 'advogado';
  idade: number;
  perfil: 'garantista' | 'punibilista' | 'corporativista' | 'conservador' | 'progressista' | 'tecnico' | 'ativista' | 'governista';
  reputacao: number; // 0-100
  competencia: number; // 0-100
  independencia: number; // 0-100
  alinhamentoGoverno: number; // 0-100
  traits: string[];
  cargoAtual: string;
  biografia: string;
  foto: string;
}



export interface PGRCandidate {
  id: string;
  nome: string;
  cargoCarreira: string; // Ex: 'Subprocurador-Geral da República', 'Procurador Regional da República'
  idade: number; // >= 35 anos (Art. 128, § 1º)
  tempoCarreiraMPF: number; // em anos
  origem: 'lista_triplice_1' | 'lista_triplice_2' | 'lista_triplice_3' | 'fora_da_lista' | 'reconducao';
  posicaoListaTriplice?: number; // 1, 2, 3 ou undefined se fora
  votosANPR?: number;
  perfil: 'governista' | 'independente' | 'operacionista' | 'rigoroso' | 'garantista' | 'institucionalista';
  alinhamentoGoverno: number; // 0-100
  autonomia: number; // 0-100
  reputacaoMPF: number; // 0-100 (prestígio na carreira do Ministério Público da União)
  traits: string[];
  biografia: string;
  foto: string;
}

export interface PGRSabatinaOpcao {
  id: string;
  texto: string;
  postura: 'institucional' | 'garantista' | 'operacionista' | 'governista';
  impactoCCJ: number;
  impactoSenado: number;
  impactoAutonomiaMPF?: number;
  descricao: string;
}

export interface PGRSabatinaPergunta {
  id: string;
  senadorNome: string;
  senadorPartido: string;
  posicaoSenador: 'base' | 'centrao' | 'oposicao';
  foto?: string;
  tema: string;
  pergunta: string;
  opcoesResposta: PGRSabatinaOpcao[];
  respostaEscolhidaId?: string;
}

export interface PGRNominationProcess {
  id: string;
  candidato: PGRCandidate;
  tipoEscolha: 'lista_triplice_1' | 'lista_triplice_2' | 'lista_triplice_3' | 'fora_da_lista' | 'reconducao';
  etapaAtual: 'sabatina_ccj' | 'articulacao_plenario' | 'votacao_plenario' | 'concluido' | 'rejeitado';
  perguntasSabatina: PGRSabatinaPergunta[];
  perguntasRespondidasCount: number;
  scoreCCJ: number; // Base 50
  resultadoCCJ?: {
    votosSim: number; // de 27 membros da CCJ
    votosNao: number;
    aprovado: boolean;
    relato: string;
  };
  articulacao?: {
    emendasBi: number;
    reuniaoLideres: boolean;
    pronunciamentoPublico: boolean;
    custoAcoes: number;
  };
  resultadoPlenario?: {
    votosSim: number; // Exige >= 41 dos 81 senadores (Maioria Absoluta - Art. 128, § 1º)
    votosNao: number;
    votosAbsten: number;
    aprovado: boolean;
    relato: string;
  };
}

export interface PGRInvestigation {
  id: string;
  alvoNome: string;
  alvoTipo: 'ministro' | 'deputado' | 'governador' | 'aliado';
  alvoId: string;
  motivo: string;
  progresso: number; // 0-100
  gravidade: 'leve' | 'moderada' | 'grave' | 'escandalo';
  status: 'investigando' | 'denunciado' | 'arquivado' | 'condenado';
}

export interface PGRProfile {
  nome: string;
  cargo: string;
  idade: number; // >= 35 anos (Art. 128, § 1º)
  tempoCarreiraMPF?: number;
  perfil: 'governista' | 'independente' | 'operacionista' | 'rigoroso' | 'garantista' | 'institucionalista';
  mesInicioMandato: number;
  mandatoTerminoMes: number; // Mandato constitucional de 2 anos (24 meses)
  mesesMandatoCumpridos: number; // 0 a 24
  mandatosCumpridos: number; // 1, 2... (permitida a recondução - Art. 128, § 1º)
  origemEscolha: 'lista_triplice_1' | 'lista_triplice_2' | 'lista_triplice_3' | 'fora_da_lista' | 'reconducao';
  posicaoListaTriplice?: number;
  alinhamentoGoverno: number; // 0-100
  autonomia: number; // 0-100
  reputacaoMPF: number; // 0-100
  investigacoesAtivas: PGRInvestigation[];
  foto: string;
  biografia: string;
  acoesPropostasSTFCount: number;
  processoIndicacao?: PGRNominationProcess;
  destituicaoEmAndamento?: {
    motivo: string;
    votosSenadoSim?: number;
    votosSenadoNao?: number;
    aprovada?: boolean;
  };
  historicoPGRs?: Array<{
    nome: string;
    mandatoPeriodo: string;
    origem: string;
    foto: string;
    motivoFim: 'fim_mandato_bienal' | 'destituicao_senado' | 'renuncia';
  }>;
}

export interface SocialPost {
  id: string;
  autor: string;
  arroba: string;
  avatar: string;
  conteudo: string;
  curtidas: string;
  retweets: string;
  horario: string;
  tipo: 'critica' | 'apoio' | 'noticia' | 'meme' | 'declaracao_politica';
  impacto?: string;
}

export interface ComissaoPermanente {
  sigla: string;
  nome: string;
  area: string;
  descricao: string;
  icone: string;
  setorChave?: SpecialGroup;
  partidoPresidente?: string;
}

export interface TramitacaoEtapa {
  comissaoSigla: string;
  comissaoNome: string;
  status: 'concluido' | 'em_andamento' | 'pendente';
  parecer?: 'favoravel' | 'contrario' | 'com_substitutivo';
  relator?: string;
  mesConclusao?: number;
}

export type LegislativeType = 'PEC' | 'PLP' | 'PL' | 'MPV' | 'EMENDA';

export interface SocialIndicators {
  idh: number; // 0.000 to 1.000 (ex: 0.765)
  saudePublica: number; // 0-100 (ex: 58)
  educacaoIdeb: number; // 0-100 (ex: 60)
  criminalidade: number; // 0-100 (ex: 64, menor é melhor)
  meioAmbiente: number; // 0-100 (ex: 52)
  infraestrutura: number; // 0-100 (ex: 48)
  pobrezaExtrema: number; // % (ex: 5.6)
}

export interface LawProject {
  id: string;
  titulo: string;
  tipo: LegislativeType;
  descricao: string;
  // Quórum & Rito Constitucional
  votosNecessariosCamara: number; // 308 for PEC (3/5), 257 for PLP (Absoluta), 257 for PL/MPV (Simples dos presentes)
  votosNecessariosSenado: number; // 49 for PEC, 41 for PLP, 41 for PL
  ritoVotacao?: 'dois_turnos' | 'turno_unico' | 'comissao_mista_plenario';
  turnoAtual?: 1 | 2; // 1º Turno ou 2º Turno (para PECs)
  votosPrimeiroTurno?: { sim: number; nao: number; absten: number };
  quorumPercentualMinimo?: number; // 60% for PEC, 50% for PLP/PL/MPV
  quorumDescricao?: string; // e.g. "Maioria Qualificada (3/5 - 308 votos)", "Maioria Absoluta (257 votos)", "Maioria Simples (50% + 1)"

  // Impactos em todas as esferas solicitadas
  impactoFiscal: number; // R$ Bi (+ or -)
  impactoPIB: number; // % (+ or -)
  impactoPopularidade: number; // % (+ or -)
  impactoIDH?: number; // ex: +0.012 ou -0.005
  impactoSaude?: number; // ex: +14 ou -5
  impactoEducacao?: number; // ex: +16 ou 0
  impactoCriminalidade?: number; // ex: -16 (diminui criminalidade) ou +6
  impactoMeioAmbiente?: number; // ex: +15 ou -10
  impactoInfraestrutura?: number; // ex: +20 ou 0
  impactoMercado: number; // %
  impactoAgro: number;
  impactoEvangelicos: number;
  impactoClasses: Partial<Record<SocialClass, number>>;
  impactoGrupos?: Partial<Record<SpecialGroup, number>>;
  dificuldadeAprovacao: number; // 1-100
  status: 'em_comissao' | 'aguardando_pauta' | 'pronta_votacao' | 'aguardando_sancao' | 'aprovada' | 'rejeitada' | 'vetada' | 'apreciacao_veto' | 'disponivel' | 'arquivada' | 'judicializada_stf' | 'engavetada';
  autor: string;
  origem?: 'executivo' | 'base' | 'centrao' | 'oposicao';
  orientacaoGoverno?: 'favoravel' | 'liberada' | 'contraria'; // Orientação da Bancada do Governo
  comissaoNome?: string;
  comissaoAtual?: string;
  comissoesTramitacao?: string[]; // Array of Commission acronyms, e.g. ['CE', 'CFT', 'CCJC']
  indiceComissaoAtual?: number;
  historicoTramitacao?: TramitacaoEtapa[];
  mesesEmDiscussao?: number;
  mesesNecessariosComissao?: number;
  comissaoAtualAnaliseAtiva?: boolean;
  mesApresentacao?: number;
  motivoVeto?: string;
  tipoVeto?: 'total' | 'parcial';
  vetoDerrubado?: boolean;
  votosApreciacaoVeto?: {
    votosDerrubada: number;
    votosManutencao: number;
    votosAbsten: number;
    quorumNecessario: number;
    resultado: 'mantido' | 'derrubado';
    mesVotado: number;
  };
  votosRegistradosSim?: number;
  votosRegistradosNao?: number;
  votosRegistradosAbsten?: number;
  mesVotada?: number;
  mesArquivamento?: number;
  anoArquivamento?: number;
  motivoArquivamento?: string;
  orcamentoInjetadoPartidario?: number; // R$ Milhões injetados nesta pauta
  judicializada?: boolean;
  d20Rolado?: number; // 1 to 20
  mesesRestantesSTF?: number;
  tipoJudicializacao?: 'veto_presidencial' | 'inconstitucionalidade_direta' | 'derrubada_veto';
  plenarioVotacaoSTF?: {
    placarSim: number;
    placarNao: number;
    detalhesVotos: Array<{ ministroId: number; ministroNome: string; voto: 'sim' | 'nao'; justificativa: string }>;
    resultado: 'procedente' | 'improcedente';
    mesJulgamento: number;
    anoJulgamento: number;
  };
}

export interface MonthlyDecision {
  id: string;
  titulo: string;
  subtitulo: string;
  categoria: 'economia' | 'politica' | 'crise' | 'social' | 'internacional' | 'seguranca';
  descricao: string;
  origem: string;
  urgencia: 'alta' | 'media' | 'baixa';
  opcoes: Array<{
    id: string;
    texto: string;
    efeitoDescricao: string;
    efeitos: {
      orcamento?: number; // R$ Bi
      popularidade?: number;
      rejeicao?: number;
      pib?: number;
      inflacao?: number;
      selic?: number;
      unemployment?: number;
      dolar?: number;
      confiancaEmpresarial?: number;
      baseCongresso?: number;
      relacaoCentrao?: number;
      relacaoSTF?: number;
      mercado?: number;
      agro?: number;
      evangelicos?: number;
      sindicatos?: number;
      servidores?: number;
      militares_seguranca?: number;
      operarios?: number;
      advogados?: number;
      professores?: number;
      empresarios?: number;
      classes?: Partial<Record<SocialClass, number>>;
      regioes?: Partial<Record<RegionId, number>>;
    };
  }>;
}


export type PromiseType = 'pib' | 'desemprego' | 'inflacao' | 'superavit' | 'popularidade' | 'governabilidade' | 'orcamento_livre';

export interface CampaignPromise {
  id: string;
  titulo: string;
  descricao: string;
  tipo: PromiseType;
  alvo: number;
  cumprida?: boolean;
}

export interface ImpeachmentProcess {
  aberto: boolean;
  d6Abertura: number; // Roll 1-6 (opened if < 3, i.e., 1 or 2)
  d12Votacao: number; // Roll 1-12 (months to vote)
  mesesTotais: number;
  mesesRestantes: number;
  mesAbertura: number;
}

export interface AnnualBudgetPlan {
  id: string;
  ano: number; // 1 to 4
  mesApresentacao: number; // Mês 1, 13, 25, 37
  status: 'proposta_executivo' | 'tramitando_cmo' | 'votacao_plenario' | 'aguardando_sancao' | 'apreciacao_vetos' | 'promulgado';
  
  // Executive Proposal Inputs
  aliquotaImposto: number; // % do PIB (ex: 33.0)
  impostoConsumo: number; // % (ex: 15.0)
  impostoIndustria: number; // % (ex: 10.0)
  impostoRenda: number; // % (ex: 8.0)
  impostoUnicoAtivo: boolean; // PEC da Reforma Tributária ativa
  emendasParlamentaresBi: number; // R$ Bi (ex: 45.0)
  pctEmendasObrigatorias?: number; // % (ex: 70)
  pctEmendasDiscricionarias?: number; // % (ex: 30)
  saudeBi: number; // R$ Bi (ex: 55.0)
  educacaoBi: number; // R$ Bi (ex: 45.0)
  segurancaBi: number; // R$ Bi (ex: 38.0)
  infraestruturaBi: number; // R$ Bi (ex: 35.0)
  subsidiosIncentivosBi: number; // R$ Bi (ex: 28.0)
  salarioMinimoProposto: number; // R$ (ex: 1518)
  politicaSalarioMinimo: PoliticaSalarioMinimo;
  orcamentoMinisterios?: Record<string, number>; // Dotação orçamentária dos ministérios fixada na LOA (em R$ Mi)
  
  // Congress (CMO) Substitutive / Modifications
  modificacoesCongresso?: {
    relatorGeralNome: string;
    relatorGeralPartido: string;
    emendasAdicionaisBi: number; // Extra amendments injected by Congress
    saudeAjusteBi: number;
    educacaoAjusteBi: number;
    segurancaAjusteBi: number;
    infraAjusteBi: number;
    subsidiosAjusteBi: number;
    impostoAjustePct: number;
    salarioMinimoAjustado?: number;
    parecerRelator: string;
    pressaoCentrao: number; // 0-100
  };

  // Voting Result in Congress Plenary Session
  votacaoCongresso?: {
    simDeputados: number;
    naoDeputados: number;
    simSenadores: number;
    naoSenadores: number;
    aprovado: boolean;
    dataVotacao: string;
  };

  // Presidential Sanction / Veto Decisions
  vetosPresidenciais?: {
    vetouAumentoEmendas: boolean;
    vetouCortesSociais: boolean;
    vetouSubsidios: boolean;
    vetouTotalmente: boolean;
    motivoVeto?: string;
  };

  // Congress Veto Roll-Call (Sessão Conjunta de Vetos)
  apreciacaoVetos?: {
    vetosMantidos: boolean;
    votosDerrubadaDeputados: number;
    votosManutencaoDeputados: number;
    votosDerrubadaSenadores: number;
    votosManutencaoSenadores: number;
    relatoSessao: string;
  };

  // Final Budget Enacted & Party Allocations
  orcamentoFinal?: {
    aliquotaImposto: number;
    impostoConsumo: number;
    impostoIndustria: number;
    impostoRenda: number;
    impostoUnicoAtivo: boolean;
    emendasTotaisBi: number;
    saudeBi: number;
    educacaoBi: number;
    segurancaBi: number;
    infraestruturaBi: number;
    subsidiosBi: number;
    salarioMinimoFinal: number;
    receitaTotalBi: number;
    despesaTotalBi: number;
    superavitDeficitProjetadoBi: number;
    fundoDistribuidoPartidosBi: number;
    custoGovernoPorVotoMultiplicador: number; // E.g., if amendments > 45Bi, multiplier increases
  };
}

export type SectorCategory = 'primario' | 'secundario' | 'terciario';
export type ConsumerClassTarget = 'classe_ab' | 'classe_c' | 'classe_de' | 'todas';

export interface EconomySegment {
  id: string;
  nome: string;
  setor: SectorCategory;
  icone: string;
  
  // Interconnected Supply Chain Matrix
  produtoGerado: string;             // Main product/service output (e.g. "Calcário Agrícola")
  insumoRequeridoId: string;          // ID of segment producing the key input required
  insumoNome: string;                // Name of the key input product (e.g. "Máquinas Industriais")
  demandaInsumoBi: number;           // Annual input amount needed in R$ Bi
  
  // Efficiency & Production
  eficienciaProducaoPct: number;     // Production efficiency % (affected by input availability & tech)
  producaoAnualBi: number;           // Actual annual production in R$ Bi
  capacidadeMaxBi: number;           // Maximum potential capacity in R$ Bi
  
  // Domestic Demand, Import & Export Trade
  demandaNacionalBi: number;         // Total domestic demand (industry inputs + consumer)
  suprimentoInsumoPct: number;       // % of required input fulfilled domestically
  saldoComercialBi: number;          // Positive = Exported Surplus, Negative = Imported Deficit
  custoImportacaoExtraBi: number;    // Extra cost incurred if importing missing input
  
  // Market & Population Impact
  servicoPopulacao: string;          // End service or good delivered to citizens
  classeConsumidoraPrincipal?: ConsumerClassTarget; // Primary consumer demographic class
  crescimentoMensal: number;         // Base monthly expansion %
  indicePreco: number;               // Price index (100 baseline)
  empregosMilhoes: number;           // Jobs supported in millions
  nivelAtendimentoPopulacao: number; // Satisfaction/Coverage % (0-100%)
  
  // Government Interventions
  subvencaoGovernoBi?: number;
  incentivoFiscalAtivo?: boolean;
  creditoBndesAtivo?: boolean;
  investimentoEstruturanteAtivo?: boolean;
  grupoImpactado?: SpecialGroup | 'trabalhadores';
  insumosImportadosGoverno?: boolean;
  insumosImportadosCustoUSD?: number;
  reservaInsumoEstocadaBRL?: number;
  reservaInsumoEstocadaMesesMax?: number;

  // Ownership & State Spending (Público vs Privado)
  natureza?: 'publico' | 'privado';    // Public/State funded vs Private sector
  custoManutencaoUniaoBi?: number;    // Annual funding bill paid by the Union if public (R$ Bi)
  coberturaGarantidaUniaoPct?: number; // % of Union maintenance budget covered (100% = fully funded)

  // Segment Cash & Labor Market Mechanics
  caixaBi?: number;                   // Segment cash / accumulated reserves in R$ Bi
  salarioMedioSegmento?: number;      // Average monthly wage in R$ for segment workers
}

export interface ActionRollDetails {
  tipo: '2d6' | '1d6+1d12';
  d6_1: number;
  d6_2?: number;
  d12?: number;
  total: number;
}

export interface OponenteReeleicao {
  nome: string;
  sobrenome: string;
  partido: string;
  ideologia: Ideology;
  reputacao: string;
  forcaEleitoral: number;
}

export interface InqueritoMPF {
  id: string;
  titulo: string;
  ministerioId: string;
  ministerioNome: string;
  ministroNome: string;
  partidoId: string;
  partidoSigla: string;
  valorTotalDesviadoMi: number; // R$ Milhões
  mesInicio: number;
  duracaoTotalMeses: number; // 1d20
  mesesRestantes: number;
  deputadosBeneficiadosIds: string[]; // Deputados desbaratados no inquérito
  nomesDeputadosBeneficiados: string[];
  status: 'em_investigacao' | 'denuncia_enviada_stf' | 'julgado_condenado' | 'julgado_absolvido' | 'arquivado';
  faseDescricao: string;
  relatorioEvidencias: string[];
  votosSTF?: {
    condena: number;
    absolve: number;
    detalhes: Array<{ ministroNome: string; voto: 'condena' | 'absolve'; motivo: string }>;
  };
}

export interface GameState {
  id: string;
  lastSavedAt: number;
  mes: number; // 1 to 96
  ano: number; // 1 to 8
  mandatoAtual?: number; // 1 or 2
  reeleicaoAdversario?: OponenteReeleicao;
  presidente: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: Ideology;
    foto: string;
    slogan: string;
    reputacao: string;
    idade?: number;
    profissao?: string;
    corPele?: string;
    genero?: 'masculino' | 'feminino';
  };
  dificuldade: 'facil' | 'realista' | 'hardcore';
  isNegotiatingMinisterios: boolean;
  negotiationState: { pastaId: string; partyId: string | null } | null;
  promessas: CampaignPromise[];
  economia: EconomicIndicators;
  economiaSegmentos?: EconomySegment[];
  indicadoresSociais?: SocialIndicators;
  popularidade: PopularityState;
  congresso: CongressState;
  partidos: PoliticalParty[];
  deputados: Deputado[];
  ministros: Minister[];
  governadores: Governor[];
  stf: {
    ministros: STFJustice[];
    ministrosAposentados?: STFJustice[];
    vagasAbertas?: number;
    climaHarmonia: number; // 0-100
    processoIndicacao?: STFNominationProcess;
  };
  bancoJuristas?: Jurist[];
  pgr: PGRProfile;
  inqueritosMPF?: InqueritoMPF[];
  historicoInqueritosMPF?: InqueritoMPF[];
  inqueritoJulgamentoAtivo?: InqueritoMPF;
  leis: LawProject[];
  decisoesPendentes: MonthlyDecision[];
  decisoesTomadas: Array<{
    mes: number;
    ano: number;
    titulo: string;
    opcaoEscolhida: string;
  }>;
  feedSocial: SocialPost[];
  noticiasRecentes: Array<{
    manchete: string;
    jornal: string;
    tipo: 'boa' | 'ruim' | 'neutra';
  }>;
  acordosBarganha?: BargainAgreement[];
  emendasDisponibilizadasEsteMes: number;
  aliquotaImposto: number; // Standard tax pressure index (e.g. 33%)
  impostoConsumo: number; // % do PIB (ex: 15.0)
  impostoIndustria: number; // % do PIB (ex: 10.0)
  impostoRenda: number; // % do PIB (ex: 8.0)
  impostoUnicoAtivo: boolean; // PEC da Reforma Tributária ativa
  investimentoInfra: number; // R$ Bi per year
  planoOrcamentarioAnual?: AnnualBudgetPlan;
  historicoOrcamentosAnuais?: AnnualBudgetPlan[];
  custoBarganhaMultiplicador?: number; // 1.0 baseline (higher if congress has lots of money)
  acoesMaximasTurno?: number; // 2 to 12 (2d6) or 2 to 18 (1d6+1d12 in impeachment)
  acoesRestantes?: number; // 0 to acoesMaximasTurno
  d6RoladoEsteTurno?: number; // Total de ações roladas
  detalhesRolagemAcoes?: ActionRollDetails;
  processoImpeachment?: ImpeachmentProcess;
  statusJogo: 'jogando' | 'impeachment' | 'reeleito' | 'derrota_eleitoral' | 'mandato_cumprido' | 'aguardando_reeleicao';
  resultadoFinal?: {
    pontuacao: number;
    tituloConquistado: string;
    motivoFim: string;
    destaques: string[];
  };
}


export const AVAILABLE_PROMISES: CampaignPromise[] = [
  { id: 'pib', tipo: 'pib', alvo: 3.5, titulo: 'Milagre Econômico', descricao: 'Promete entregar crescimento do PIB acima de 3.5% ao ano médio.' },
  { id: 'desemprego', tipo: 'desemprego', alvo: 6.0, titulo: 'Pleno Emprego', descricao: 'Promete reduzir a taxa de desemprego para abaixo de 6.0%.' },
  { id: 'inflacao', tipo: 'inflacao', alvo: 3.5, titulo: 'Controle de Preços', descricao: 'Promete manter a inflação controlada abaixo de 3.5%.' },
  { id: 'superavit', tipo: 'superavit', alvo: 10, titulo: 'Responsabilidade Fiscal', descricao: 'Promete superávit primário (cortes de gastos) acima de R$ 10 Bi.' },
  { id: 'popularidade', tipo: 'popularidade', alvo: 60, titulo: 'Presidente do Povo', descricao: 'Promete manter aprovação popular sempre acima de 60%.' },
  { id: 'orcamento_livre', tipo: 'orcamento_livre', alvo: 60, titulo: 'Foco no Social', descricao: 'Promete garantir Orçamento Livre acima de R$ 60 Bi para programas.' },
  { id: 'governabilidade', tipo: 'governabilidade', alvo: 75, titulo: 'Paz Institucional', descricao: 'Promete manter forte relação com Congresso (acima de 75%).' }
];
