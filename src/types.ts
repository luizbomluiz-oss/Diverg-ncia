import { OfficeSlot } from './types/politician';
import { PoliticianDNA } from './utils/portraitGenerator';
import type { Trait as TraitObject, CharacterStats } from './types/character';
export * from './types/politician';
export * from './types/office';
export * from './types/trait';
export type { CharacterStats, TraitObject };
export type { PoliticianDNA } from './utils/portraitGenerator';

export interface PhotoLibraryItem {
  id: string;
  name: string;
  url: string;
  tags?: string[];
  gender?: 'masculino' | 'feminino' | 'qualquer';
  category?: 'politico' | 'jurista' | 'ministro' | 'militar' | 'outro';
  addedAt?: number;
  isCustom?: boolean;
}

export type Ideology = 
  | 'extrema_esquerda'
  | 'comunismo'
  | 'esquerda' 
  | 'trabalhismo'
  | 'desenvolvimentismo'
  | 'social_democrata'
  | 'ecologista'
  | 'centro' 
  | 'liberal' 
  | 'libertario'
  | 'anarquismo'
  | 'centro_direita'
  | 'direita'
  | 'nacionalismo'
  | 'conservador' 
  | 'teocracia'
  | 'integralismo'
  | 'extrema_direita'
  | 'fascismo';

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

export interface PerfilConsumoClasses {
  classeE: number;
  classeD: number;
  classeC: number;
  classeB: number;
  classeA: number;
}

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
    | 'Serviços, Educação & Finanças'
    | 'Lazer & Cultura'
    | 'Comércio & Serviços Urbanos';
  icone: string;
  segmentoId: string; // Direct 1-to-1 reference to economy segments
  unidade: string;
  precoBaseUnitario: number;
  perfilConsumo?: PerfilConsumoClasses;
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
  custoCestaConsumoBase?: number; // Base monthly basket value in R$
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
  reservasInternacionaisBi?: number; // USD Billions (alias)
  confiancaEmpresarial: number; // 0-100

  // Salário Mínimo & Política Salarial
  salarioMinimo?: number; // Valor em R$ (ex: 1518)
  politicaSalarioMinimo?: PoliticaSalarioMinimo; // Política oficial adotada
  reajusteSalarioMinimoPct?: number; // % de reajuste applied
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

// ==========================================
// NEW UNIFIED ENTITY MODEL: DIVERGENCIA 2.0
// ==========================================

// 1. Unified ID Base Entity
export interface BaseEntity {
  id: string; // e.g. 'dep_121948', 'party_pt', 'char_001', 'country_usa'
}

// 2. Individual Deputy Entity (Unified with Deputado)
export interface Deputy extends BaseEntity {
  id: string;
  characterId?: number; // Numeric unique entity ID (e.g. 204379)
  titleId?: number; // Numeric Title ID (e.g. 400 for TITLE_DEPUTY)
  name?: string; // Standard (alias of nome, optional for legacy scenarios/generators)
  partyId?: string; // Standard (alias of partidoId, optional for legacy scenarios/generators)
  uf?: string; // Standard (alias of estado, optional for legacy scenarios/generators)
  ideology?: Ideology; // Standard (optional for legacy scenarios/generators)
  fidelidadeGoverno?: number; // 0 a 100 (optional for legacy scenarios/generators)
  corrupcao?: number; // 0 a 100 (optional for legacy scenarios/generators)
  ambicao?: number; // 0 a 100 (optional for legacy scenarios/generators)
  interessesTematicos?: string[]; // e.g., 'agronegocio', 'seguranca', 'saude' (optional for legacy scenarios/generators)
  votoProjetado?: 'FAVOR' | 'CONTRA' | 'ABSTENCAO'; // (optional for legacy scenarios/generators)
  emendasRecebidas?: number; // (optional for legacy scenarios/generators)

  // Legacy compat fields to prevent existing logic/UI compilation breakages:
  nome: string;
  partidoId: string;
  partido?: string;
  estado: string;
  bloco?: 'base' | 'centrao' | 'oposicao' | 'independente';
  lealdade?: number;
  corrupcaoRisco?: number;
  pautaPreferida?: string;
  idade: number;
  competencia: number;
  cadeirasControle: number;
  custoApoio: number;
  experiencia: number;
  traits: Trait[];
  foto: string;
  avatarUrl?: string;
  dna?: PoliticianDNA;
  caixaPessoal?: number;
  lealdadeComprada?: boolean;
  opiniaoPresidente?: number;
  tagAcusadoRoubo?: boolean;
  investigadoPorDesvio?: boolean;
  cassadoPeloSTF?: boolean;
  isSuplenteEmExercicio?: boolean;
  substituiuDeputadoNome?: string;
  currentRole?: string;
}

export type Deputado = Deputy;

// 3. Unified Global Character Entity (Ministers, President, Governors, Justices)
export interface Character extends BaseEntity {
  id: string;
  characterId: number; // Numeric unique integer entity ID (e.g. 1001)
  name: string;
  role: 'PRESIDENTE' | 'MINISTRO' | 'GOVERNADOR' | 'JUIZ_STF' | 'PGR' | string;
  partyId: string;
  lealdadePresidencial: number; // 0 to 100
  lealdadePartidaria: number; // 0 to 100
  autonomia: number; // 0 to 100
  perfilPolitical: string;
  fotoUrl?: string;
  historicoEscandalos: string[];

  // Legacy fields for Ministers, Governors, Justices & PGR compatibility
  nome?: string;
  pasta?: string;
  perfil?: string;
  competencia?: number;
  forcaPolitica?: number;
  lealdade?: number;
  integridade?: number;
  foto?: string;
  biografia?: string;
  salario?: number;
  sobSuspeita?: boolean;
  ultimoProjetoMes?: number;
  traits?: string[];
  partidoId?: string;
  partidoSigla?: string;
  caixaPessoal?: number;
  tagAcusadoRoubo?: boolean;
  sobInvestigacaoMPF?: boolean;
  mesesSobEscandalo?: number;
  orcamentoMinisterioMi?: number;
  cassadoPeloSTF?: boolean;

  uf?: string;
  estado?: string;
  regiao?: RegionId;
  partido?: string;
  aprovacaoLocal?: number;
  afinidadeGoverno?: number;

  indicadoPor?: string;
  idade?: number;
  alinhamento?: number;
  aposentado?: boolean;
  retornouAoBanco?: boolean;
  anoRetornoBanco?: number;
  dataAposentadoria?: { mes: number; ano: number; motivo: 'compulsoria_75' | 'voluntaria' };
  cargoAnterior?: string;
  audienciasRealizadas?: number;
  tempoCarreiraMPF?: number;
}

// 4. Dynamic Political Party Entity (Unified with PoliticalParty)
export interface PartyEscandalo {
  id: string;
  titulo: string;
  descricao: string;
  ano: number;
  valorDesviadoMi?: number;
  statusInvestigacao: 'arquivado' | 'em_apuracao_pf' | 'denuncia_pgr' | 'reu_stf' | 'condenado';
  riscoCassacao: 'baixo' | 'medio' | 'alto' | 'critico';
  envolvidosPrincipais: string[];
}

export interface PartyFaccao {
  nome: string;
  lider: string;
  orientacao: string;
  pesoPct: number; // % do controle da bancada
  descricao: string;
}

export interface PartyFinancas {
  caixaTotal: number; // R$ Milhões
  fundoPartidarioAnual: number; // R$ Milhões (manutenção ordinária)
  fundoEleitoral: number; // R$ Milhões (FEFC - campanha eleitoral)
  caixaParalelo: number; // R$ Milhões (Caixa 2 / propinas / recursos não contabilizados)
  arrecadacaoPrivadaMensal: number; // R$ Milhões (doações, dízimo parlamentar)
  custoOperacionalMensal: number; // R$ Milhões (sedes, advogados, folha, marketing)
  emendasDistribuidasAnoMi?: number; // R$ Milhões em emendas sob tutela partidária
}

export interface Party extends BaseEntity {
  id: string;
  sigla: string;
  memberIds?: number[]; // Array de characterId numéricos dos deputados membros
  nome?: string; // Standard (optional for legacy scenarios/generators)
  ideologia?: Ideology; // Standard (optional for legacy scenarios/generators)
  deputadosIds?: string[]; // Standard (optional for legacy scenarios/generators)
  liderId?: string; // Standard (optional for legacy scenarios/generators)
  caixaParalelo?: number; // Standard (optional for legacy scenarios/generators)
  insatisfacaoOrcamentaria?: boolean; // Standard (optional for legacy scenarios/generators)
  orientacaoBancada?: 'BASE' | 'OPOSICAO' | 'INDEPENDENTE'; // Standard (optional for legacy scenarios/generators)

  // Legacy & Enhanced PoliticalParty compatibility properties
  nomeCompleto: string;
  cor: string;
  simbolo?: string; // Símbolo, emoji ou ícone do partido
  logoUrl?: string; // Imagem ou logotipo customizado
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
  lealdadeNatural?: number;
  pautasPrioritarias: string[];
  alinhamentoEstratos: {
    classe_ab: number;
    classe_c: number;
    classe_de: number;
  };
  alinhamentoSetores: Record<SpecialGroup, number>;
  descricao: string;
  exigenciaMinisterio?: string;
  orcamentoPartidario?: number;
  orcamentoPartidarioMax?: number;
  custoOperacionalAnual?: number;
  liderPatrimonio?: number;

  // Dossiê Partidário & Caixa do Partido
  numeroEleitoral?: number;
  fundacaoAno?: number;
  sedeNacional?: string;
  membrosFiliadosAprox?: number;
  governadoresCount?: number;
  prefeitosCount?: number;
  caixaTotal?: number; // R$ Milhões (Saldo em Caixa do Partido)
  fundoPartidarioAnual?: number; // R$ Milhões
  fundoEleitoral?: number; // R$ Milhões
  arrecadacaoPrivadaMensal?: number; // R$ Milhões
  custoOperacionalMensal?: number; // R$ Milhões
  financas?: PartyFinancas;
  escandalosHistoricos?: PartyEscandalo[];
  faccoesInternas?: PartyFaccao[];
  historiaResumo?: string;
}

export type PoliticalParty = Party;

// 5. Geopolitical Nation Entity
export interface Country extends BaseEntity {
  id: string;
  nome: string;
  flagCode: string;
  relacaoDiplomatica: number; // -100 to 100
  balancaComercial: number; // in USD Billions
  alinhamentoIdeologico: Ideology | string;
  poderMilitar: number; // index or value
  sancoesAtivas: boolean;
}

// 6. Deterministic Event Engine & Trigger Conditions
export interface TriggerCondition {
  variable: string; // e.g. "pibGrowth", "popularidade.geral", "selic"
  operator: 'GT' | 'LT' | 'EQ' | 'GTE' | 'LTE';
  value: number | string | boolean;
}

// ==========================================
// PRE-EXISTING SECONDARY ENTITIES & LOGIC
// ==========================================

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
    ministroId?: string;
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
  presidenteCamaraOccupantId?: number | null; // e.g. 1016 (Arthur Lira)
  presidenteSenadoOccupantId?: number | null; // e.g. 1015 (Rodrigo Pacheco)
  presidenteCamaraNome?: string;
  presidenteSenadoNome?: string;
  membrosComissoesNomes?: string[];
  governabilidade: number; // 0-100
  emendasPagasAno: number; // R$ Bi paid this year
  emendasOrcamentoTotal: number; // R$ Bi total allocation
  climaCPI: number; // 0-100 (if > 75, CPI is installed!)
  riscoImpeachment: number; // 0-100
}

export type Trait = 'charismatic' | 'pessimistic' | 'honorable' | 'dishonorable' | 'centralizer' | 'populist' | 'technocrat' | 'conciliator' | 'inflexible' | 'austerity_focused' | 'pragmatic' | 'spendthrift' | 'master_orator' | 'radical' | 'paranoid' | 'nationalist' | 'diplomat' | 'corruptible' | 'visionary' | 'reactionary' | string;

export interface Minister {
  id: string;
  characterId?: number; // Numeric unique entity ID
  titleId?: number; // Numeric Title ID (e.g. 600 for TITLE_MINISTER)
  pasta: string;
  nome: string;
  perfil: 'tecnico' | 'politico_centrao' | 'aliado_raiz' | 'empresarial' | 'diplomata';
  competencia: number; // 0-100
  forcaPolitica: number; // Deputados que ele garante no Congresso (e.g. 25)
  lealdade: number; // 0-100
  lealdadePresidencial?: number; // 0-100
  lealdadePartidaria?: number; // 0-100
  integridade: number; // 0-100 (baixa integridade = risco de escândalo)
  foto: string;
  biografia: string;
  salario: number;
  sobSuspeita?: boolean;
  ultimoProjetoMes?: number; // Tracks when a project was last executed for this portfolio
  traits?: Trait[]; // Add traits to Ministers
  partidoId?: string; // Partido do ministro
  partidoSigla?: string;
  politicianId?: string; // ID original do político/deputado para seed de retratos
  caixaPessoal?: number; // R$ Milhões desviados para patrimônio pessoal
  tagAcusadoRoubo?: boolean; // Se foi acusado de roubo/desvio e não foi cassado pelo STF
  sobInvestigacaoMPF?: boolean; // Inquérito ativo no MPF
  mesesSobEscandalo?: number; // Contagem cumulativa de meses sob investigação mantido no cargo
  orcamentoMinisterioMi?: number; // Orçamento anual da pasta em R$ Milhões
  cassadoPeloSTF?: boolean;
}

export interface Suplente {
  id: string;
  characterId?: number; // Numeric unique entity ID
  nome: string;
  partidoId: string;
  estado: string;
  ordem: number; // 1 = 1º Suplente, 2 = 2º Suplente, etc.
  idade: number;
  competencia: number;
  experiencia: number;
  custoApoio: number;
  traits: Trait[];
  foto: string;
  dna?: PoliticianDNA;
  votosEleicao?: number;
  biografia?: string;
  status: 'disponivel' | 'empossado' | 'renunciou';
  historicoPosse?: {
    mes: number;
    ano: number;
    deputadoCassadoNome: string;
    motivoCassacao?: string;
  };
}

export interface PoliticoCassado {
  id: string;
  nome: string;
  cargo: 'Deputado Federal' | 'Ministro de Estado';
  partidoSigla: string;
  foto: string;
  dna?: PoliticianDNA;
  mesCassacao: number;
  anoCassacao: number;
  motivo: string;
  suplenteOuSubstitutoNome?: string;
  valorDesvioMi?: number;
}

export interface MinisterProject {
  id: string;
  nome: string;
  descricao: string;
  custoOrcamento: number;
  efeitoTexto: string;
}

export interface Governor extends BaseEntity {
  id: string; // Persistent ID e.g. 'gov-sp'
  characterId?: number; // Numeric unique entity ID
  titleId?: number; // Numeric Title ID (e.g. 200 for TITLE_GOVERNOR)
  cargo?: string;
  traits?: string[];
  uf: string;
  estado: string;
  regiao: RegionId;
  nome: string;
  partido: string;
  aprovacaoLocal: number; // 0-100
  afinidadeGoverno: number; // 0-100
  relacaoPresidente?: number; // 0-100 (Alinhamento federativo com o Presidente)
  caixaPessoal?: number;
  biografia?: string;
  foto?: string;
  // Crise e governança estadual
  emCrisePolitica?: boolean;
  mesesRestantesCrise?: number;
}

export type Governador = Governor;

export type PlayerCargo = 'PRESIDENTE' | 'GOVERNADOR' | 'PREFEITO';

export interface ObraFederal {
  id: string;
  nome: string;
  tipo: 'rodovia' | 'ferrovia' | 'porto' | 'hospital_regional' | 'saneamento' | 'energia';
  descricao: string;
  valorMi: number;
  mesInicio: number;
  duracaoMeses: number;
  progressoMeses: number;
  bonusAprovacao: number;
  concluida: boolean;
}

export interface JogadorGovernador {
  id: string; // Ex: 'gov-sp'
  characterId?: number;
  titleId?: number;
  cargo?: string;
  nome: string;
  sobrenome?: string;
  partido: string;
  ideologia?: Ideology;
  foto?: string;
  dna?: PoliticianDNA;
  traits?: string[];
  uf: string;
  estado: string;
  regiao: RegionId;
  aprovacaoLocal: number; // 0-100
  relacaoPresidente: number; // 0-100 (Alinhamento e amizade com o Planalto)
  caixaEstadualMi: number; // Tesouro Estadual em Milhões
  reputacaoEstadual: number; // 0-100
  // Mecânica do Termômetro & Crise Política
  emCrisePolitica: boolean;
  mesesRestantesCrise?: number; // Contagem regressiva até queda/impeachment
  motivoCrise?: string;
  historicoRepassesFederaisMi: number;
  obrasFederaisAtivas: ObraFederal[];
}

export interface PrefeitoTermometroInfo {
  id: string;
  characterId?: number;
  nome: string;
  municipioNome: string;
  uf: string;
  partido: string;
  foto?: string;
  dna?: PoliticianDNA;
  relacao: number; // 0-100
  status: 'inimigo' | 'neutro' | 'aliado';
  motivoRelacao?: string;
}

export interface TermometroMacrorregiaoResult {
  macrorregiaoId: RegionId;
  macrorregiaoNome: string;
  totalPrefeitos: number;
  prefeitosInimigos: number;
  prefeitosAliados: number;
  prefeitosNeutros: number;
  percentualInimigos: number; // Ex: 0.60 para 60%
  maioriaOdeia: boolean; // True se percentualInimigos > 0.50 (gatilho de crise)
  mediaRelacao: number; // Média de relação 0-100
  climaGeral: 'hostil' | 'tenso' | 'estavel' | 'favoravel';
  prefeitosDetalhados: PrefeitoTermometroInfo[];
}

export interface Prefeito extends BaseEntity {
  id: string; // Persistent ID e.g. 'pref-sp-capital'
  characterId?: number; // Numeric unique entity ID
  titleId?: number; // Numeric Title ID (e.g. 500 for TITLE_MAYOR)
  cargo?: string;
  traits?: string[];
  nome: string;
  partido: string;
  municipioId: string;
  municipioNome: string;
  uf: string;
  macrorregiaoId?: RegionId;
  macrorregiaoNome?: string;
  alinhamentoGoverno: number; // 0-100
  aprovacaoLocal: number; // 0-100
  foto?: string;
  dna?: PoliticianDNA;
  biografia?: string;
  caixaPessoal?: number;

  // Mecânica Regional: Pontos de Poder & Liderança da Macrorregião
  pontosPoder: number; // Recurso acumulável
  relacaoComJogador?: number; // 0-100 (>=60 aliança/amizade, 40-59 neutro, <40 adversário)
  statusRegional?: 'aliado' | 'neutro' | 'adversario';
  apoiaJogador?: boolean; // Se apoia o jogador para representante da macrorregião
  reputacaoRegional?: number; // 0-100
  influenciaConsorcio?: number; // Peso do município/prestígio na macrorregião
}

export interface JogadorPrefeito {
  id: string;
  characterId?: number;
  titleId?: number;
  traits?: string[];
  cargo?: string;
  nome: string;
  sobrenome?: string;
  partido: string;
  ideologia: Ideology;
  foto?: string;
  dna?: PoliticianDNA;
  localidadeId: string; // Município ID ou Macrorregião ID
  municipioId: string;
  municipioNome: string;
  uf: string;
  macrorregiaoId: RegionId;
  macrorregiaoNome: string;
  pontosPoder: number; // Recurso acumulável do prefeito
  aprovacaoLocal: number; // 0-100
  reputacaoRegional: number; // 0-100
  eleitoLiderRegional?: boolean;
}

export interface DisputaMacrorregiao {
  macrorregiaoId: RegionId;
  macrorregiaoNome: string;
  liderEleitoId?: string;
  liderEleitoNome?: string;
  votosNecessarios: number;
  rodada: number;
  historicoAcoes: Array<{
    id: string;
    mes: number;
    tipo: 'promover' | 'sabotar' | 'articular';
    alvoId: string;
    alvoNome: string;
    custoPontos: number;
    sucesso: boolean;
    descricao: string;
  }>;
}

export interface Presidente extends BaseEntity {
  id: string; // Persistent ID e.g. 'pres-001'
  characterId?: number; // Numeric unique entity ID (e.g. 1001)
  titleId?: number;
  cargo?: string;
  traits?: string[];
  nome: string;
  sobrenome?: string;
  partido: string;
  popularidade?: number;
  aprovacao?: number;
  rejeicao?: number;
  foto?: string;
  slogan?: string;
  reputacao?: string;
  biografia?: string;
}

export interface STFJustice {
  id: string | number; // Persistent unique ID e.g. 'stf-barroso' or 1
  characterId?: number; // Numeric unique entity ID (e.g. 1017)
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

export type MinistroSTF = STFJustice;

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
  foto?: string;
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

export interface PGRProfile extends BaseEntity {
  id: string; // Persistent unique ID e.g. 'pgr-paulo-gonet'
  characterId?: number; // Numeric unique entity ID (e.g. 1019)
  titleId?: number;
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
  opiniaoPresidente?: number;
  penalidadeOpiniaoRecusa?: {
    valor: number;
    mesesRestantes: number;
    motivo: string;
  };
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

export type ProcuradorPGR = PGRProfile;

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
  deputadoPresidenteId?: string | number;
  deputadoPresidenteNome?: string;
  deputadoPresidenteFoto?: string;
  caixaPresidenteMi?: number;
  ordemEscolha?: number;
  partidoCor?: string;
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
  votedBy?: number[]; // Array de IDs numéricos de deputados que votaram a favor
  votedAgainst?: number[]; // Array de IDs numéricos de deputados que votaram contra
  votosNecessariosCamara: number; // 308 for PEC (3/5), 257 for PLP (Absoluta), 257 for PL/MPV (Simples dos presentes)
  votosNecessariosSenado: number; // 49 for PEC, 41 for PLP, 41 for PL
  ritoVotacao?: 'dois_turnos' | 'turno_unico' | 'comissao_mista_plenario';
  turnoAtual?: 1 | 2; // 1º Turno ou 2º Turno (para PECs)
  votosPrimeiroTurno?: { sim: number; nao: number; absten: number };
  quorumPercentualMinimo?: number; // 60% for PEC, 50% for PLP/PL/MPV
  quorumDescricao?: string; // e.g. "Maioria Qualificada (3/5 - 308 votos)", "Maioria Absoluta (257 votos)", "Maioria Simples (50% + 1)"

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
  liminarConcedida?: boolean; // Medida Cautelar concedida pelo Relator no STF
  anuladaPeloSTF?: boolean; // Se a lei foi declarada inconstitucional pelo Plenário do STF
  autorJudicializacao?: {
    partidoId: string;
    partidoSigla: string;
    tipoAcao: 'ADI' | 'ADPF';
    lado: 'oposicao' | 'base' | 'centrao' | 'governo';
    motivo: string;
    relacaoComPresidente: number; // Lealdade/relacionamento no momento do ajuizamento
  };
  plenarioVotacaoSTF?: {
    placarSim: number;
    placarNao: number;
    detalhesVotos: Array<{ ministroId: string | number; ministroNome: string; voto: 'sim' | 'nao'; justificativa: string }>;
    resultado: 'procedente' | 'improcedente';
    mesJulgamento: number;
    anoJulgamento: number;
    efeitoPratico?: string;
    autorSigla?: string;
  };
}

export interface GameEventTrigger {
  probabilidade?: number; // 0 a 100%
  mesMin?: number;
  mesMax?: number;
  anoMin?: number;
  anoMax?: number;
  popularidadeMin?: number;
  popularidadeMax?: number;
  governabilidadeMin?: number;
  governabilidadeMax?: number;
  inflacaoMin?: number;
  inflacaoMax?: number;
  pibMin?: number;
  pibMax?: number;
  caixaMin?: number;
  caixaMax?: number;
  tagsExigidas?: string[];
  tagsBloqueadas?: string[];
  eventosPrevios?: string[];
}

export interface GameEventNextTrigger {
  eventoId?: string;
  delayMeses?: number;
  chance?: number; // 0 a 100%
  adicionarFlags?: string[];
  removerFlags?: string[];
}

export interface GameEventOptionEffects {
  orcamento?: number; // R$ Bi
  caixaEstadual?: number; // R$ Bi
  caixaMunicipal?: number; // R$ Bi
  popularidade?: number;
  rejeicao?: number;
  pib?: number;
  inflacao?: number;
  selic?: number;
  unemployment?: number;
  dolar?: number;
  confiancaEmpresarial?: number;
  baseCongresso?: number;
  governabilidade?: number;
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
  zeladoria?: number;
  pontosPoder?: number;
  classes?: Partial<Record<SocialClass, number>>;
  regioes?: Partial<Record<RegionId, number>>;
  efeitoRelacaoPersonagens?: InterpersonalEffect;
  efeitoAcaoFatalPersonagem?: FatalCharacterActionEffect;
  surgirPersonagemEmCargo?: CharacterSpawnEffect;
  mudarPersonagemJogavel?: boolean;
  personagemJogavelAlvoId?: string | number;
  efeitoNotoriedadeGolpe?: NotorietyCoupEffect;
}

export interface NotorietyCoupEffect {
  personagemId?: string | number;
  notoriedadeDelta?: number;
  tentativaGolpeState?: boolean;
  descricaoLegado?: string;
  concederBuffsTracos?: string[];
  removerDebuffsTracos?: string[];
  mudarPrestigio?: number;
  mudarPopularidade?: number;
}

export interface EventCharacterBinding {
  personagemAId?: string | number; // ID ou "aleatorio" ou "presidente" ou "pgr"
  personagemANome?: string;
  personagemARole?: string;
  personagemBId?: string | number; // ID ou "aleatorio" ou "oposicao"
  personagemBNome?: string;
  personagemBRole?: string;
  condicaoAfinidadeMin?: number;
  condicaoAfinidadeMax?: number;
  condicaoLealdadeMin?: number;
}

export interface InterpersonalEffect {
  personagemAId?: string | number;
  personagemBId?: string | number;
  alterarAfeto?: number; // +/- afeto/afinidade entre A e B
  alterarLealdadeA?: number; // +/- lealdade de A
  alterarLealdadeB?: number; // +/- lealdade de B
}

export interface FatalCharacterActionEffect {
  tipoAcao: 'nenhuma' | 'assassinato' | 'morte_misteriosa' | 'prisao' | 'cassacao' | 'demissao' | 'renuncia' | 'afastamento';
  personagemAgenteId?: string | number; // Personagem A
  personagemAlvoId?: string | number;  // Personagem B
  descricaoMotivo?: string;
}

export interface CharacterSpawnEffect {
  cargoAlvo: 'PRESIDENTE' | 'PGR' | 'MINISTRO' | 'GOVERNADOR' | 'DEPUTADO' | 'SENADOR' | 'STF' | 'PREFEITO';
  pastaOuLocalidadeId?: string; // ex: 'fazenda', 'SP', 'pref-sp-sao-paulo'
  modoOrigem: 'selecionar_banco' | 'gerar_aleatorio';
  personagemId?: string | number; // do banco de suplentes / juristas / candidatos
  nomeCustom?: string;
  partidoSigla?: string;
  ideologia?: string;
  fotoCustom?: string;
}

export interface GameEventOption {
  id: string;
  nome?: string;
  texto: string;
  efeitoDescricao: string;
  efeitos: GameEventOptionEffects;
  disparaGatilhos?: GameEventNextTrigger;
}

export interface GameEvent {
  id: string;
  cargo: PlayerCargo | 'GERAL';
  nome: string;
  titulo?: string;
  subtitulo?: string;
  categoria: 'economia' | 'politica' | 'crise' | 'social' | 'internacional' | 'seguranca' | 'educacao' | 'saude' | 'infraestrutura';
  descricao: string;
  origem?: string;
  urgencia?: 'alta' | 'media' | 'baixa';
  gatilhos?: GameEventTrigger;
  vinculoPersonagens?: EventCharacterBinding;
  opcoes: GameEventOption[];
}

export interface MonthlyDecision {
  id: string;
  titulo: string;
  subtitulo: string;
  cargoAlvo?: PlayerCargo;
  categoria: 'economia' | 'politica' | 'crise' | 'social' | 'internacional' | 'seguranca' | 'educacao' | 'saude' | 'infraestrutura';
  descricao: string;
  origem: string;
  urgencia: 'alta' | 'media' | 'baixa';
  opcoes: GameEventOption[];
}

export type PromiseType = 
  | 'pib' 
  | 'desemprego' 
  | 'inflacao' 
  | 'superavit' 
  | 'popularidade' 
  | 'governabilidade' 
  | 'orcamento_livre' 
  | 'dolar' 
  | 'educacao' 
  | 'salario_minimo' 
  | 'saude' 
  | 'anticorrupcao' 
  | 'stf_harmonia' 
  | 'seguranca' 
  | 'agro' 
  | 'ecologia'
  | 'infraestrutura'
  | 'reforma_tributaria'
  | 'habitacao_saneamento'
  | 'ciencia_tecnologia'
  | 'reforma_politica'
  | 'defesa_nacional'
  | 'politica_externa_multilateral'
  | 'povos_indigenas';

export interface CampaignPromise {
  id: string;
  tipo: PromiseType;
  titulo: string;
  subtitulo?: string;
  descricao: string;
  icone: string;
  categoria: 'Economia' | 'Social' | 'Institucional' | 'Segurança & Setorial';
  alvo: number;
  alvoFormatado: string;
  buffs: string[];
  debuffs: string[];
  efeitoImediatoDescricao: string;
  efeitoMensalDescricao: string;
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

  votacaoCongresso?: {
    simDeputados: number;
    naoDeputados: number;
    simSenadores: number;
    naoSenadores: number;
    aprovado: boolean;
    dataVotacao: string;
  };

  vetosPresidenciais?: {
    vetouAumentoEmendas: boolean;
    vetouCortesSociais: boolean;
    vetouSubsidios: boolean;
    vetouTotalmente: boolean;
    motivoVeto?: string;
  };

  apreciacaoVetos?: {
    vetosMantidos: boolean;
    votosDerrubadaDeputados: number;
    votosManutencaoDeputados: number;
    votosDerrubadaSenadores: number;
    votosManutencaoSenadores: number;
    relatoSessao: string;
  };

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
  
  produtoGerado: string;             // Main product/service output (e.g. "Calcário Agrícola")
  insumoRequeridoId: string;          // ID of segment producing the key input required
  insumoNome: string;                // Name of the key input product (e.g. "Máquinas Industriais")
  demandaInsumoBi: number;           // Annual input amount needed in R$ Bi
  
  eficienciaProducaoPct: number;     // Production efficiency % (affected by input availability & tech)
  producaoAnualBi: number;           // Actual annual production in R$ Bi
  capacidadeMaxBi: number;           // Maximum potential capacity in R$ Bi
  
  demandaNacionalBi: number;         // Total domestic demand (industry inputs + consumer)
  suprimentoInsumoPct: number;       // % of required input fulfilled domestically
  saldoComercialBi: number;          // Positive = Exported Surplus, Negative = Imported Deficit
  custoImportacaoExtraBi: number;    // Extra cost incurred if importing missing input
  
  servicoPopulacao: string;          // End service or good delivered to citizens
  classeConsumidoraPrincipal?: ConsumerClassTarget; // Primary consumer demographic class
  perfilConsumo?: PerfilConsumoClasses; // Specific consumer weight distribution per social class
  crescimentoMensal: number;         // Base monthly expansion %
  indicePreco: number;               // Price index (100 baseline)
  empregosMilhoes: number;           // Jobs supported in millions
  nivelAtendimentoPopulacao: number; // Satisfaction/Coverage % (0-100%)
  
  subvencaoGovernoBi?: number;
  incentivoFiscalAtivo?: boolean;
  creditoBndesAtivo?: boolean;
  investimentoEstruturanteAtivo?: boolean;
  grupoImpactado?: SpecialGroup | 'trabalhadores';
  insumosImportadosGoverno?: boolean;
  insumosImportadosCustoUSD?: number;
  reservaInsumoEstocadaBRL?: number;
  reservaInsumoEstocadaMesesMax?: number;

  natureza?: 'publico' | 'privado';    // Public/State funded vs Private sector
  custoManutencaoUniaoBi?: number;    // Annual funding bill paid by the Union if public (R$ Bi)
  coberturaGarantidaUniaoPct?: number; // % of Union maintenance budget covered (100% = fully funded)

  caixaBi?: number;                   // Segment cash / accumulated reserves in R$ Bi
  salarioMedioSegmento?: number;      // Average monthly wage in R$ for segment workers
}

export interface ActionRollDetails {
  type?: '2d6' | '1d6+1d12'; // compat
  tipo: '2d6' | '1d6+1d12';
  d6_1: number;
  d6_2?: number;
  d12?: number;
  total: number;
}

export interface OponenteReeleicao {
  characterId?: number; // Numeric unique entity ID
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
  ministroId?: string;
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
  delacaoOcorrida?: boolean;
}

export interface DelacaoPremiadaData {
  id: string;
  inqueritoId: string;
  inqueritoTitulo: string;
  delatorId: string;
  delatorNome: string;
  delatorCargo: string;
  delatorPartido: string;
  delatorFoto?: string;
  delatorCharacterId?: number;
  delatadoPrincipalNome: string;
  delatadoPrincipalCargo: string;
  delatadosNomes: string[];
  ministerioNome: string;
  partidoSigla: string;
  fraseContexto: string;
  status: 'pendente' | 'ignorado' | 'falou_com_pgr';
}

export interface ConversaPGRData {
  id: string;
  inqueritoId: string;
  inqueritoTitulo: string;
  delatorNome: string;
  delatadoPrincipalNome: string;
  ministerioNome: string;
  partidoSigla: string;
  pgrNome: string;
  pgrFoto: string;
  pgrPerfil: string;
  alinhamentoGoverno: number;
  autonomia: number;
}

export interface RecusaPGRData {
  pgrNome: string;
  pgrFoto: string;
  motivo: string;
  penalidadeOpiniao: number;
  duracaoMeses: number;
}

export interface InterferenciaPGRData {
  pgrNome: string;
  pgrFoto: string;
  opcaoTentada: string;
  descricaoTentativa: string;
  perdaPopularidade: number;
}

export interface CargoSlotsState {
  presidencia: OfficeSlot;
  presidenciaCamara: OfficeSlot;
  presidenciaSenado: OfficeSlot;
  pgr: OfficeSlot;
  presidenciaSTF: OfficeSlot;
  ministerios?: Record<string, OfficeSlot>;
  [key: string]: any;
}

export interface FactoryLevelParameters {
  producaoBasePorNivelBi?: number; // Produção em R$ Bi/ano por nível (ex: 0.20 Bi/nível)
  fatorCrescimentoNivelPct?: number; // % de ganho por nível adicional (ex: 65%)
  fatorLucratividadeMargemPct?: number; // Margem de lucro estimada % (ex: 18%)
  fatorArrecadacaoImpostoPct?: number; // Impostos gerados % (ex: 4.5%)
  multiplicadorProdutividadeGlobal?: number; // Multiplicador de produção (ex: 1.0)
  custoConstrucaoBi?: number; // Custo de construção R$ Bi
  tempoConstrucaoMeses?: number; // Meses de obras
}

export interface CustomEconomicFormulas {
  sensibilidadePibInfra?: number; // Multiplicador de crescimento do PIB por obras/PAC (padrão 1.0)
  sensibilidadePibConsumo?: number; // Elasticidade do consumo no PIB (padrão 1.0)
  sensibilidadeInflacaoDolar?: number; // Transmissão de alta do dólar para IPCA (padrão 1.0)
  sensibilidadeInflacaoSelic?: number; // Damping de alta da Selic na inflação (padrão 1.0)
  multiplicadorArrecadacaoImpostos?: number; // Eficiência de arrecadação fiscal (padrão 1.0)
  crescimentoOrganicoInercialPibBi?: number; // Crescimento base inercial do PIB R$ Bi/mês (padrão 5.0)
  sensibilidadeEmpregoPib?: number; // Geração de empregos por alta do PIB (padrão 1.0)
  fatorImpactoCargaTributaria?: number; // Freada no investimento por impostos altos (padrão 1.0)
}

export interface CustomSymbolItem {
  id: string;
  char: string;
  name: string;
  category: 'virtude' | 'ideologia' | 'gestao' | 'instituicao' | 'obscuro' | 'partido' | 'bandeira' | 'outro';
  isCustom?: boolean;
}

export interface GameState {
  id: string;
  debugMode?: boolean; // Global debug & inspection mode toggle
  lastSavedAt: number;
  mes: number; // 1 to 96
  ano: number; // 1 to 8
  mandatoAtual?: number; // 1 or 2
  reeleicaoAdversario?: OponenteReeleicao;
  presidente: {
    id?: string;
    characterId?: number;
    titleId?: number; // e.g. 100 for TITLE_PRESIDENT
    cargo?: string;
    traits?: string[]; // e.g. ['orador_populista', 'lider']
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
    dna?: PoliticianDNA;
    caixaPessoal?: number;
    patrimonioDeclarado?: number;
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
  senadores?: Deputado[];
  deputadosLicenciados?: Deputado[];
  cargoSlots?: CargoSlotsState;
  ministros: Minister[];
  governadores: Governor[];
  prefeitos?: Record<string, Prefeito>;
  cargoJogavel?: PlayerCargo;
  localidadeId?: string; // ID do município ou macrorregião jogável
  municipioId?: string;
  municipioNome?: string;
  macrorregiaoId?: string;
  macrorregiaoNome?: string;
  pontosPoder?: number; // Pontos de Poder acumuláveis
  jogadorPrefeito?: JogadorPrefeito;
  jogadorGovernador?: JogadorGovernador;
  disputaMacrorregiao?: DisputaMacrorregiao;
  stf: {
    ministros: STFJustice[];
    ministrosAposentados?: STFJustice[];
    vagasAbertas?: number;
    climaHarmonia: number; // 0-100
    processoIndicacao?: STFNominationProcess;
  };
  bancoJuristas?: Jurist[];
  bancoSuplentes?: Suplente[];
  bancoDeputados?: any[];
  bancoSenadores?: any[];
  bancoGovernadores?: any[];
  bancoPrefeitos?: any[];
  bancoMinistraveis?: any[];
  customTraits?: Record<string, TraitObject>;
  deletedTraitIds?: string[];
  deletedEntityIds?: string[];
  deletedPhotoIds?: string[];
  deletedSymbolIds?: string[];
  customEntities?: any[];
  photoLibrary?: PhotoLibraryItem[];
  customSymbols?: CustomSymbolItem[];
  countryFlag?: string; // Flag do país (emoji ou imagem URL)
  countryName?: string; // Nome do país (ex: Brasil)
  countryCoatOfArms?: string; // Brasão da república (URL)
  parametrosFabricasCustom?: Record<string, FactoryLevelParameters>;
  formulasEconomicasCustom?: CustomEconomicFormulas;
  fatorProducaoGlobalPorNivel?: number;
  fatorMargemLucroGlobal?: number;
  fatorArrecadacaoImpostoGlobal?: number;
  fatorCrescimentoPibBase?: number;
  fatorSensibilidadeSelicPib?: number;
  fatorSensibilidadeInflacaoPib?: number;
  fatorSensibilidadeImpostosPib?: number;
  dividaPublicaPctPib?: number;
  riscoPaisEmbi?: number;
  salarioMinimoProposto?: number;
  polarizacaoPolitica?: number;
  riscoGolpeInsubordinacao?: number;
  espectroParametrosCustom?: Record<string, any>;
  customProdutosParametros?: Record<string, {
    precoBaseUnitario?: number;
    volumeUnidadesPorNivelAnual?: number;
    disponibilidadeSuprimentoPct?: number;
    custoUnitarioProducao?: number;
    margemLucroPct?: number;
    perfilConsumo?: PerfilConsumoClasses;
    consumoMensalPorClasse?: {
      classe_e: number;
      classe_d: number;
      classe_c: number;
      classe_b: number;
      classe_a: number;
    };
  }>;
  modoCalculoPibFabrica?: 'atrelado_ao_produto' | 'taxa_base_nivel';
  legadosPoliticos?: any[];
  pgr: PGRProfile;
  inqueritosMPF?: InqueritoMPF[];
  historicoInqueritosMPF?: InqueritoMPF[];
  inqueritoJulgamentoAtivo?: InqueritoMPF;
  eventoDelacaoPremiadaAtivo?: DelacaoPremiadaData | null;
  conversaPGRDelacaoAtiva?: boolean;
  eventoConversaPGRAtivo?: ConversaPGRData | null;
  eventoRecusaPGRAtivo?: RecusaPGRData | null;
  eventoInterferenciaPGRAtivo?: InterferenciaPGRData | null;
  eventoAtivoPopup?: MonthlyDecision | null;
  politicosCassados?: PoliticoCassado[];
  comissoesPermanentes?: ComissaoPermanente[];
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
  impostoUnicoAtivo: boolean; // PEC da Reforma Tributária activa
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

  // Divergencia 2.0 - Entity Registry Records
  deputies?: Record<string, Deputy>;
  characters?: Record<string, Character>;
  parties_registry?: Record<string, Party>;
  countries?: Record<string, Country>;
  activeEvents?: string[];
  eventosAtivosFlags?: string[];
  eventosAgendados?: Array<{
    eventoId: string;
    mesAlvo: number;
    anoAlvo: number;
    cargo: PlayerCargo;
    chance?: number;
  }>;
  eventosConcluidos?: Array<{
    eventoId: string;
    opcaoId: string;
    mes: number;
    ano: number;
    titulo: string;
    opcaoTexto: string;
  }>;
  historyLog?: string[];

  // Fila de Construções (Build Queue) & Slots Industriais por Microrregião
  construcoesEmAndamento: ConstrucaoEmAndamento[];
  slotsOcupados?: Record<string, SlotOcupado>; // chave: municipioId
  aprovacaoMunicipal?: Record<string, number>; // chave: municipioId -> % aprovação local
  pibRegional?: Record<string, number>; // chave: UF -> bônus acumulado de PIB

  // Saúde Fiscal Federativa (Caixas Independentes, PIB Territorial & Eficiência Fiscal)
  caixaMunicipal?: Record<string, number>;            // chave: municipioId -> Caixa local em R$ Bi (pode ser negativo)
  caixaMicrorregiao?: Record<string, number>;         // chave: microrregiaoId -> Caixa da Microrregião em R$ Bi (pode ser negativo)
  caixaEstadual?: Record<string, number>;             // chave: UF -> Caixa estadual em R$ Bi (pode ser negativo)
  pibMunicipal?: Record<string, number>;              // chave: municipioId -> PIB Territorial em R$ Bi
  pibMicrorregiao?: Record<string, number>;            // chave: microrregiaoId -> PIB Territorial em R$ Bi
  pibEstadual?: Record<string, number>;               // chave: UF -> PIB Territorial em R$ Bi
  percentualDividaMunicipal?: Record<string, number>; // chave: municipioId -> % Dívida/PIB
  percentualDividaMicrorregiao?: Record<string, number>; // chave: microrregiaoId -> % Dívida/PIB
  percentualDividaEstadual?: Record<string, number>;  // chave: UF -> % Dívida/PIB
  fatorEficienciaMunicipal?: Record<string, number>; // chave: municipioId -> Fator 0.10 a 1.00 (Decaimento Assintótico)
  fatorEficienciaMicrorregiao?: Record<string, number>; // chave: microrregiaoId -> Fator 0.10 a 1.00 (Decaimento Assintótico)
  fatorEficienciaEstadual?: Record<string, number>;  // chave: UF -> Fator 0.10 a 1.00 (Decaimento Assintótico)

  // Entes Federativos Autônomos (Motor Descentralizado para Expansão Governador/Prefeito)
  entesMunicipais?: Record<string, FederativeEntity>; // chave: municipioId
  entesEstaduais?: Record<string, FederativeEntity>;  // chave: UF
  enteUniao?: FederativeEntity;                        // Ente Federativo Central
  vicePresident?: VicePresident;
  campanhaEleitoral?: ElectionCampaignState;
}

export interface VicePresident {
  nome: string;
  sobrenome: string;
  partido: string;
  ideologia: Ideology;
  traco: 'Articulador' | 'Radical' | 'Tecno-burocrata' | 'Moderado' | 'Carismático' | 'Pragmático';
  apoioCongressoBonus: number;
  apoioRegiaoId: RegionId;
  apoioRegiaoBonus: number;
  lealdade: number; // 0-100
  descricao: string;
}

export interface PollResults {
  player: number;
  opponent: number;
  undecided: number;
}

export interface ElectionCampaignState {
  active: boolean;
  budget: number; // R$ Milhões de Fundo Eleitoral
  allocated: {
    tvRadio: number;
    socialMedia: number;
    comicios: number;
    debates: number;
  };
  alliances: string[];
  promises: string[];
  opponent: OponenteReeleicao;
  rejectionPlayer: number;
  rejectionOpponent: number;
  debatesOccurred: number;
  polls: {
    regions: Record<RegionId, PollResults>;
    classes: Record<SocialClass, PollResults>;
    general: PollResults;
  };
}

export interface FederativeEntity {
  id: string;                      // Ex: "SP", "sp-capital", "brasil-uniao"
  nome: string;                    // Ex: "Estado de São Paulo", "São Paulo (Capital)", "Governo Federal (União)"
  esfera: 'municipio' | 'estado' | 'uniao';
  uf?: string;                     // Ex: "SP"
  caixaDisponivel: number;         // Saldo acumulado em R$ Bi
  arrecadacaoPropria: number;      // Impostos locais recolhidos no mês/ciclo em R$ Bi
  repassesEnviados: number;        // Valores repassados para a esfera superior: 30% em R$ Bi
  repassesRecebidos: number;       // Valores recebidos da esfera inferior/superior em R$ Bi
  capacidadeInvestimento: number;  // Valor livre após despesas obrigatórias para obras/PAC em R$ Bi
  despesasObrigatorias?: number;   // Custeio operacional e folha básica em R$ Bi
}

export interface EstadoUFData {
  uf: string;
  nome: string;
  caixaAtual: number; // Saldo financeiro do Estado em R$ Bi (ex: 1.5 = R$ 1.5 Bi)
  repasseLOA: number; // Repasse orçamentário mensal/anual em R$ Bi
  percentualRecursosProprios70: number; // 70% Recursos Próprios
  percentualFundoFederal30: number; // 30% Fundo de Liberação / PAC
}

export interface MunicipioData {
  id: string;
  name: string;
  uf: string;
  caixaAtual: number; // Saldo financeiro do Município em R$ Bi (ex: 0.045 = R$ 45 Mi)
  repasseLOA: number; // Repasse orçamentário mensal/anual em R$ Bi
  percentualRecursosProprios70: number; // 70% Recursos Próprios
  percentualFundoFederal30: number; // 30% Fundo de Liberação / PAC
}



export const AVAILABLE_PROMISES: CampaignPromise[] = [
  // --- ECONOMIA & PRODUÇÃO ---
  {
    id: 'pib',
    tipo: 'pib',
    alvo: 3.5,
    alvoFormatado: 'PIB > 3.5% ao ano',
    titulo: 'Milagre Econômico',
    subtitulo: 'Crescimento Acelerado & Reindustrialização',
    categoria: 'Economia',
    icone: '📈',
    descricao: 'Prioriza o destravamento de investimentos, crédito produtivo e reformas estruturais para acelerar o crescimento do PIB acima de 3.5% ao ano.',
    buffs: [
      '📈 +20 de largada com Mercado Financeiro e Empresários.',
      '⚡ Aceleração contínua de +0.06% no PIB a cada mês.',
      '🏭 Maior atração de capitais privados e projetos de infraestrutura.'
    ],
    debuffs: [
      '👥 -10 na Classe D/E no início por receio de foco em grandes grupos econômicos.',
      '📉 Cobrança implacável da Classe A/B caso o ritmo de crescimento recue.'
    ],
    efeitoImediatoDescricao: '+20 Mercado, +20 Empresários, -10 Classe D/E',
    efeitoMensalDescricao: '+0.06% de crescimento no PIB todo mês.'
  },
  {
    id: 'desemprego',
    tipo: 'desemprego',
    alvo: 6.0,
    alvoFormatado: 'Desemprego < 6.0%',
    titulo: 'Pleno Emprego Nacional',
    subtitulo: 'Frentes de Trabalho & Contratações',
    categoria: 'Economia',
    icone: '👷',
    descricao: 'Compromisso formal de reduzir a taxa de desemprego para patamares históricos abaixo de 6%, dinamizando a contratação de mão de obra formal.',
    buffs: [
      '👷 +15 de aprovação imediata na Classe C e entre Operários.',
      '📉 Queda mensal adicional de -0.06% na taxa de desemprego.',
      '🛒 Fortalecimento do mercado consumidor doméstico.'
    ],
    debuffs: [
      '🏷️ +0.03% na inflação mensal devido ao aquecimento do mercado de trabalho.',
      '💼 Empresários cobram redução de encargos e flexibilização de regras.'
    ],
    efeitoImediatoDescricao: '+15 Classe C, +15 Operários, +10 Sindicatos',
    efeitoMensalDescricao: '-0.06% no desemprego mensal, com leve pressão de +0.03% na inflação.'
  },
  {
    id: 'inflacao',
    tipo: 'inflacao',
    alvo: 3.5,
    alvoFormatado: 'IPCA < 3.5% ao ano',
    titulo: 'Controle Rígido da Inflação',
    subtitulo: 'Cesta Básica Acessível & Juros Racionais',
    categoria: 'Economia',
    icone: '🏷️',
    descricao: 'Disciplina monetária e combate implacável à carestia para garantir que a inflação oficial (IPCA) feche o mandato abaixo do teto de 3.5%.',
    buffs: [
      '🛒 Preservação do poder de compra real dos trabalhadores (+10 Classe D/E).',
      '📉 Redução de -0.06% na taxa de inflação a cada mês.',
      '🏦 Previsibilidade econômica e estabilidade de preços nos supermercados.'
    ],
    debuffs: [
      '🏛️ -1.0 na fidelidade partidária mensal por frear gastos e emendas eleitoreiras.',
      '⚡ Resistência de ministérios que demandam expansão descontrolada de despesas.'
    ],
    efeitoImediatoDescricao: '+10 Classe D/E, +10 Mercado Financeiro',
    efeitoMensalDescricao: '-0.06% na inflação mensal, com atrito moderado no Congresso por controle de gastos.'
  },
  {
    id: 'superavit',
    tipo: 'superavit',
    alvo: 10,
    alvoFormatado: 'Superávit > R$ 10 Bi',
    titulo: 'Responsabilidade Fiscal & Déficit Zero',
    subtitulo: 'Corte de Privilégios & Sanidade das Contas',
    categoria: 'Economia',
    icone: '⚖️',
    descricao: 'Compromisso com o equilíbrio orçamentário e a entrega de superávit primário superior a R$ 10 Bi, contendo a dívida pública bruta.',
    buffs: [
      '🏦 +25 imediato no Mercado Financeiro e +15 na Confiança Empresarial.',
      '📉 Alívio estrutural nas taxas de juros futuros do país.',
      '🌟 Reconhecimento internacional e atração de agências de rating.'
    ],
    debuffs: [
      '👥 -15 de aprovação inicial na Classe D/E e -1.0 mensal por restrição de gastos.',
      '🚩 -20 com Servidores Públicos e Sindicatos que temem contingenciamentos.'
    ],
    efeitoImediatoDescricao: '+25 Mercado, +15 Confiança, -15 Classe D/E, -20 Servidores',
    efeitoMensalDescricao: '+1.2 na satisfação do mercado, com tensão contínua na base vulnerável.'
  },
  {
    id: 'dolar',
    tipo: 'dolar',
    alvo: 5.0,
    alvoFormatado: 'Dólar < R$ 5,00',
    titulo: 'Estabilidade Cambial & Câmbio Forte',
    subtitulo: 'Aporte de Reservas & Soberania Monetária',
    categoria: 'Economia',
    icone: '💵',
    descricao: 'Atuação coordenada de política cambial e credibilidade institucional para manter a moeda norte-americana abaixo de R$ 5,00.',
    buffs: [
      '🏭 +15 imediato com a Indústria e Empresários por baratear insumos importados.',
      '📉 Contenção natural do dólar (-R$ 0.02/mês sob condições estáveis).',
      '✈️ +15 na Classe A/B pela facilidade de viagens e consumo importado.'
    ],
    debuffs: [
      '🌾 -10 com o Agronegócio exportador (setor prefere moeda desvalorizada para faturar mais).',
      '🏦 Exige manutenção de taxas de juros atraentes para conter fuga de capitais.'
    ],
    efeitoImediatoDescricao: '+15 Empresários, +15 Classe A/B, -10 Agro',
    efeitoMensalDescricao: 'Tendência de arrefecimento cambial mensal e proteção contra choques externos.'
  },

  // --- SOCIAL & DEMOGRAFIA ---
  {
    id: 'orcamento_livre',
    tipo: 'orcamento_livre',
    alvo: 60,
    alvoFormatado: 'Orçamento Livre > R$ 60 Bi',
    titulo: 'Foco no Social & Erradicação da Pobreza',
    subtitulo: 'Transferência de Renda & Amparo às Famílias',
    categoria: 'Social',
    icone: '🤝',
    descricao: 'Blindagem de recursos sociais e manutenção de espaço orçamentário superior a R$ 60 Bi para programas de combate à miséria.',
    buffs: [
      '❤️ +20 de largada na Classe D/E e +15 com Movimentos Sociais e Sindicatos.',
      '📈 Elevação mensal de +1.2 no apoio das famílias de baixa renda.',
      '🌟 Aceleração da ascensão social e redução do número de vulneráveis.'
    ],
    debuffs: [
      '🏦 -15 com o Mercado Financeiro por desconfiança na sustentabilidade fiscal.',
      '👥 -10 na Classe A/B que reclama do volume de transferências assistenciais.'
    ],
    efeitoImediatoDescricao: '+20 Classe D/E, +15 Sindicatos, -15 Mercado',
    efeitoMensalDescricao: '+1.2 na Classe D/E mensal, com vigilância severa da Faria Lima.'
  },
  {
    id: 'salario_minimo',
    tipo: 'salario_minimo',
    alvo: 1650,
    alvoFormatado: 'Salário Mínimo > R$ 1.650',
    titulo: 'Aumento Real do Salário Mínimo',
    subtitulo: 'Valorização do Trabalho & Renda das Famílias',
    categoria: 'Social',
    icone: '💰',
    descricao: 'Política permanente de ganhos reais acima da inflação para o piso salarial nacional, garantindo piso digno aos trabalhadores e aposentados.',
    buffs: [
      '✊ +25 com Operários e +20 na Classe D/E no lançamento do mandato.',
      '🛒 Estímulo direto às vendas do comércio e supermercados em todo o Brasil.',
      '📈 Aumento do poder de compra médio das classes trabalhadoras.'
    ],
    debuffs: [
      '💼 -15 com Empresários por aumento do custo da folha de pagamento.',
      '🏷️ Leve pressão de +0.03% na inflação mensal por aumento da demanda.'
    ],
    efeitoImediatoDescricao: '+25 Operários, +20 Classe D/E, -15 Empresários',
    efeitoMensalDescricao: '+1.0 de popularidade entre trabalhadores e aposentados todo mês.'
  },
  {
    id: 'educacao',
    tipo: 'educacao',
    alvo: 65,
    alvoFormatado: 'Aprovação Docente > 65%',
    titulo: 'Pacto pela Educação Pública & Ciência',
    subtitulo: 'Piso do Magistério & Universidades Fortes',
    categoria: 'Social',
    icone: '🎓',
    descricao: 'Valorização estruturante da carreira dos professores, cumprimento integral do piso salarial e financiamento contínuo da pesquisa e inovação.',
    buffs: [
      '🎓 +30 imediato com a categoria dos Professores e universidades.',
      '🌟 Aceleração contínua do IDH e avanço das matrículas escolares.',
      '📜 Maior facilidade para aprovar reformas curriculares e bolsas científicas.'
    ],
    debuffs: [
      '🏛️ Pressão de prefeitos e governadores por compensações financeiras da União.',
      '💵 Compromisso rígido de verbas do MEC que não podem ser remanejadas.'
    ],
    efeitoImediatoDescricao: '+30 Professores, +10 Servidores, +10 Classe C',
    efeitoMensalDescricao: '+1.5 contínuo com a categoria docente e avanço no indicador educacional.'
  },
  {
    id: 'saude',
    tipo: 'saude',
    alvo: 60,
    alvoFormatado: 'Aprovação Classe C > 60%',
    titulo: 'Saúde Universal & SUS Resiliente',
    subtitulo: 'Filas Zeradas, Mais Médicos & Remédio Acessível',
    categoria: 'Social',
    icone: '🏥',
    descricao: 'Investimento pesado na atenção básica, farmácia popular e mutirões cirúrgicos para zerar filas e garantir excelência no SUS.',
    buffs: [
      '🏥 +15 na Classe C e +15 com Servidores da Saúde e médicos.',
      '📉 Queda acentuada em crises hospitalares e epidemias regionais.',
      '❤️ Aprovação sólida das famílias que dependem do sistema público.'
    ],
    debuffs: [
      '💵 Consumo mensal de R$ 0.3 Bi de orçamento discricionário para manutenção de redes.',
      '⚡ Cobrança constante da opinião pública a cada falta pontual de leitos.'
    ],
    efeitoImediatoDescricao: '+15 Classe C, +15 Servidores da Saúde, +10 Classe D/E',
    efeitoMensalDescricao: '+0.8 contínuo na Classe C e proteção reforçada contra surtos sanitários.'
  },
  {
    id: 'popularidade',
    tipo: 'popularidade',
    alvo: 60,
    alvoFormatado: 'Aprovação Geral > 60%',
    titulo: 'Presidente do Povo & Voz Direta',
    subtitulo: 'Transparência, Mobilização & Presença Popular',
    categoria: 'Social',
    icone: '📢',
    descricao: 'Compromisso de governar dialogando diretamente com a população, mantendo índices de aprovação popular consagrados acima de 60%.',
    buffs: [
      '📢 +15 de aprovação geral imediata e escudo poderoso contra impeachment.',
      '📈 Ganhos constantes de +0.8 de aprovação nas classes C e D/E mensalmente.',
      '🇧🇷 Grande poder de veto moral sobre as decisões do parlamento.'
    ],
    debuffs: [
      '🏛️ -1.5 na lealdade dos partidos do Congresso que se sentem contornados pela comunicação direta.',
      '⚡ Ataques ferozes da oposição e colunistas nas redes sociais.'
    ],
    efeitoImediatoDescricao: '+15 Aprovação Geral, +10 Classe C, -10 Relação Congresso',
    efeitoMensalDescricao: '+0.8 na aprovação popular mensal, sob ciúme constante do parlamento.'
  },

  // --- INSTITUCIONAL & JUSTIÇA ---
  {
    id: 'governabilidade',
    tipo: 'governabilidade',
    alvo: 75,
    alvoFormatado: 'Apoio no Congresso > 75%',
    titulo: 'Paz Institucional & Grande Coalizão',
    subtitulo: 'Diálogo Federativo & Maioria Estável',
    categoria: 'Institucional',
    icone: '🤝',
    descricao: 'Construção de uma base aliada coesa e estável no Congresso Nacional, mantendo apoio superior a 75% para blindar reformas e pacificar o país.',
    buffs: [
      '🏛️ +20 na relação com o Presidente da Câmara e do Senado de saída.',
      '⚡ Projetos de Lei e PECs do governo avançam com 20% mais agilidade.',
      '🛡️ Risco de abertura de processo de impeachment praticamente anulado.'
    ],
    debuffs: [
      '📉 -10 na opinião pública geral por acusações de pragmatismo excessivo com o Centrão.',
      '💼 Cobrança periódica de emendas parlamentares e cargos na Esplanada.'
    ],
    efeitoImediatoDescricao: '+20 Câmara, +20 Senado, -10 Opinião Pública',
    efeitoMensalDescricao: '+1.5 contínuo na lealdade dos líderes do Congresso.'
  },
  {
    id: 'anticorrupcao',
    tipo: 'anticorrupcao',
    alvo: 65,
    alvoFormatado: 'Zero Inquéritos & Clima STF > 65%',
    titulo: 'Tolerância Zero & Moralidade Pública',
    subtitulo: 'PGR Autônomo & Compliance na Esplanada',
    categoria: 'Institucional',
    icone: '🔍',
    descricao: 'Garantia de autonomia absoluta aos órgãos de controle (CGU, TCU e MPF), combate sem tréguas a desvios e demissão imediata de ministros suspeitos.',
    buffs: [
      '⚖️ +20 com a Classe A/B, +20 com Advogados e apoio firme da opinião pública esclarecida.',
      '🏛️ Relação harmoniosa e transparente com os procuradores da República e PGR (+15).',
      '🛡️ Esmagamento de esquemas clandestinos nos ministérios com maior antecedência.'
    ],
    debuffs: [
      '🏛️ -20 de lealdade inicial entre partidos do Centrão que temem investigações e operações.',
      '💼 Maior custo político para articular votações sem negociar vantagens paroquiais.'
    ],
    efeitoImediatoDescricao: '+20 Classe A/B, +20 Advogados, -20 Centrão, +15 PGR Harmonia',
    efeitoMensalDescricao: 'Operações anticorrupção ocorrem com transparência, gerando atrito com raposas políticas.'
  },
  {
    id: 'stf_harmonia',
    tipo: 'stf_harmonia',
    alvo: 70,
    alvoFormatado: 'Clima no STF > 70%',
    titulo: 'Harmonia Jurídica & Diálogo Republicano',
    subtitulo: 'Respeito à Constituição & Segurança Jurídica',
    categoria: 'Institucional',
    icone: '⚖️',
    descricao: 'Construção de uma relação republicana serena e estável com a Suprema Corte, pacificando litígios e afastando crises constitucionais.',
    buffs: [
      '⚖️ +25 de harmonia imediata com os 11 ministros do STF.',
      '🛡️ Risco de judicializações e declarações de inconstitucionalidade reduzido pela metade.',
      '📜 Sabatinas no Senado para novas vagas na Corte tramitam com altíssima aprovação.'
    ],
    debuffs: [
      '⚡ -15 com a bancada conservadora e anti-sistema que prega embates contra o Judiciário.',
      '👥 Críticas de setores radicais por suposto alinhamento corporativo.'
    ],
    efeitoImediatoDescricao: '+25 Clima STF, +15 Advogados, -15 Setores Anti-Sistema',
    efeitoMensalDescricao: '+1.2 mensal de estabilidade institucional com a mais alta corte do país.'
  },

  // --- SEGURANÇA, DEFESA & SETORIAL ---
  {
    id: 'seguranca',
    tipo: 'seguranca',
    alvo: 70,
    alvoFormatado: 'Apoio da Segurança > 70%',
    titulo: 'Segurança Total & Combate ao Crime',
    subtitulo: 'Fronteiras Blindadas, Lei & Ordem',
    categoria: 'Segurança & Setorial',
    icone: '🛡️',
    descricao: 'Endurecimento no combate ao crime organizado, integração das polícias e investimentos maciços em inteligência e defesa nacional.',
    buffs: [
      '🎖️ +35 imediato com Militares, Policiais e Forças de Segurança Pública.',
      '🛡️ +10 de aprovação na Classe C pelo aumento da percepção de segurança nas ruas.',
      '🇧🇷 Apoio maciço nas regiões de fronteira e interior dos estados.'
    ],
    debuffs: [
      '⚡ -20 com Sindicatos e Movimentos de Direitos Humanos por receio de truculência.',
      '🎓 -15 com a categoria dos Professores e universidades públicas.'
    ],
    efeitoImediatoDescricao: '+35 Segurança & Caserna, +10 Classe C, -20 Direitos Humanos',
    efeitoMensalDescricao: '+1.5 mensal no moral das forças de segurança, com críticas da esquerda.'
  },
  {
    id: 'agro',
    tipo: 'agro',
    alvo: 75,
    alvoFormatado: 'Apoio do Agro > 75%',
    titulo: 'Potência Agroexportadora',
    subtitulo: 'Plano Safra Recorde & Logística do Campo',
    categoria: 'Segurança & Setorial',
    icone: '🌾',
    descricao: 'Fortalecimento do agronegócio nacional, crédito rural abundante, modernização de escoamento e abertura de novos mercados internacionais.',
    buffs: [
      '🌾 +35 de apoio imediato da Bancada Ruralista e produtores do agronegócio.',
      '💵 Fortalecimento do superávit comercial (+0.1 Bi USD mensal em reservas).',
      '🚜 Hegemonia política sólida no Centro-Oeste e Sul do país (+15).'
    ],
    debuffs: [
      '🌳 -20 com Ambientalistas, Professores e defensores da causa ecológica.',
      '⚡ Atritos recorrentes em temas de terras indígenas e preservação de biomas.'
    ],
    efeitoImediatoDescricao: '+35 Agronegócio, +15 Centro-Oeste/Sul, -20 Ambientalistas',
    efeitoMensalDescricao: '+1.5 de lealdade no campo e influxo contínuo de divisas de exportação.'
  },
  {
    id: 'ecologia',
    tipo: 'ecologia',
    alvo: 60,
    alvoFormatado: 'Professores > 60% & Reservas > USD 355 Bi',
    titulo: 'Transição Ecológica & Futuro Verde',
    subtitulo: 'Descarbonização, Amazônia Viva & Créditos Verdes',
    categoria: 'Segurança & Setorial',
    icone: '🌳',
    descricao: 'Protagonismo global na agenda climática, combate ao desmatamento ilegal, energias renováveis e captação de fundos verdes internacionais.',
    buffs: [
      '🌳 +30 com Professores, Ambientalistas e a juventude universitária.',
      '💵 Atração de fundos verdes internacionais (+0.1 Bi USD mensal em reservas).',
      '🌟 Imagem positiva no cenário diplomático internacional (+15 Diplomacia).'
    ],
    debuffs: [
      '🌾 -25 de relação com a bancada do Agronegócio e setores tradicionais.',
      '🏭 Queixas do setor industrial sobre exigências de licenciamento ambiental.'
    ],
    efeitoImediatoDescricao: '+30 Professores/Ambientalistas, +15 Diplomacia, -25 Ruralistas',
    efeitoMensalDescricao: '+0.1 Bi USD em reservas verdes por mês, com resistência no Congresso ruralista.'
  },

  // --- NOVAS DIRETRIZES ESTRATÉGICAS EXPANDIDAS ---
  {
    id: 'infraestrutura',
    tipo: 'infraestrutura',
    alvo: 65,
    alvoFormatado: 'Infraestrutura > 65 pts',
    titulo: 'Grande Salto na Infraestrutura & Logística',
    subtitulo: 'Ferrovias, Portos, Rodovias & PAC Nacional',
    categoria: 'Economia',
    icone: '🏗️',
    descricao: 'Retomada de grandes obras estratégicas de transporte, energia e escoamento produtivo para destravar o custo Brasil e integrar o território nacional.',
    buffs: [
      '🏗️ +20 de largada com Empresários e Operários da Construção Civil.',
      '📈 Avanço contínuo de +0.4 no índice de Infraestrutura e +0.03% no PIB mensal.',
      '🚚 Redução gradual do custo logístico e modernização do escoamento industrial.'
    ],
    debuffs: [
      '💵 Consumo mensal de R$ 0.3 Bi do orçamento discricionário para canteiros de obras.',
      '🔍 Vigilância severa do TCU sobre licitações e contratos de empreiteiras.'
    ],
    efeitoImediatoDescricao: '+20 Empresários, +20 Operários, +15 Confiança Empresarial',
    efeitoMensalDescricao: '+0.4 Infraestrutura e +0.03% PIB todo mês, consumindo R$ 0.3 Bi em obras.'
  },
  {
    id: 'reforma_tributaria',
    tipo: 'reforma_tributaria',
    alvo: 1,
    alvoFormatado: 'Promulgar PEC Tributária',
    titulo: 'Reforma Tributária & Justiça Fiscal',
    subtitulo: 'IVA Dual, Simplificação & Desoneração dos Pobres',
    categoria: 'Economia',
    icone: '🧾',
    descricao: 'Substituição do manicômio tributário por um modelo moderno e simplificado, com cashback aos mais vulneráveis e corte de impostos sobre o consumo popular.',
    buffs: [
      '🏢 +25 no Mercado Financeiro e Confiança Empresarial pela segurança jurídica.',
      '🛒 +15 na Classe C e D/E pela promessa de cesta básica desonerada de impostos.',
      '⚡ Aceleração da produtividade e corte nos custos de conformidade fiscal.'
    ],
    debuffs: [
      '🏛️ -15 na relação com Governadores e Prefeitos que temem perda de arrecadação.',
      '👥 -15 na Classe A/B por tributação de heranças e patrimônios elevados.'
    ],
    efeitoImediatoDescricao: '+25 Mercado, +15 Classe C, -15 Governadores, -15 Classe A/B',
    efeitoMensalDescricao: '+0.5 no Mercado mensal, sob constante pressão federativa dos estados.'
  },
  {
    id: 'habitacao_saneamento',
    tipo: 'habitacao_saneamento',
    alvo: 4.0,
    alvoFormatado: 'Pobreza Extrema < 4.0%',
    titulo: 'Moradia Digna & Saneamento Universal',
    subtitulo: 'Fim das Favelas, Água Tratada & Esgoto Coletado',
    categoria: 'Social',
    icone: '🏠',
    descricao: 'Garantia de habitação social para as famílias desamparadas, urbanização de periferias e universalização dos serviços de saneamento básico.',
    buffs: [
      '🏠 +25 na Classe D/E e +20 com Operários e Movimentos de Moradia.',
      '📉 Queda mensal adicional na taxa de pobreza extrema (-0.03% ao mês).',
      '💧 Redução de internações hospitalares infantis por saneamento básico precário.'
    ],
    debuffs: [
      '🏦 -10 com o Mercado Financeiro por expansão de subsídios habitacionais públicos.',
      '🏛️ Prefeituras cobram repasses federais volumosos para obras de drenagem e esgoto.'
    ],
    efeitoImediatoDescricao: '+25 Classe D/E, +20 Operários, -10 Mercado Financeiro',
    efeitoMensalDescricao: '-0.03% na pobreza extrema todo mês, com suporte maciço da base popular.'
  },
  {
    id: 'ciencia_tecnologia',
    tipo: 'ciencia_tecnologia',
    alvo: 68,
    alvoFormatado: 'Educação / IDEB > 68 pts',
    titulo: 'Soberania Digital & Complexo Científico',
    subtitulo: 'Semicondutores, IA Soberana & Bolsas de Pesquisa',
    categoria: 'Social',
    icone: '🔬',
    descricao: 'Elevação dos investimentos em inovação de ponta, data centers soberanos, transição digital e reajuste histórico das bolsas CNPq e CAPES.',
    buffs: [
      '🔬 +35 com Professores, Cientistas e centros de pesquisa universitários.',
      '🚀 +15 com Empresários de Tecnologia e startups nacionais.',
      '🌟 Avanço mensal do IDEB (+0.3 pts/mês) e retenção de cérebros no país.'
    ],
    debuffs: [
      '🎖️ -10 com setores militares conservadores por priorizar laboratórios civis.',
      '💵 Necessidade de dotações orçamentárias permanentes sem possibilidade de contingência.'
    ],
    efeitoImediatoDescricao: '+35 Professores/Pesquisadores, +15 Startups/TI, -10 Militares',
    efeitoMensalDescricao: '+0.3 mensal no IDEB/Ciência e fortalecimento do complexo tecnológico.'
  },
  {
    id: 'reforma_politica',
    tipo: 'reforma_politica',
    alvo: 65,
    alvoFormatado: 'Governabilidade > 65% & Rejeição < 30%',
    titulo: 'Moralidade Política & Fim do Fisiologismo',
    subtitulo: 'Transparência nas Emendas, Fim do Balcão & Ética',
    categoria: 'Institucional',
    icone: '🗳️',
    descricao: 'Combate implacável ao toma-lá-dá-cá, transparência total sobre o orçamento do Congresso e valorização do mérito republicano nas indicações.',
    buffs: [
      '🌟 +25 na Opinião Pública Geral e Classe A/B pelo fim de privilégios políticos.',
      '🛡️ Risco de escândalos de corrupção ministerial reduzido substancialmente.',
      '⚖️ Apoio caloroso do STF, CGU e Tribunais de Contas da República.'
    ],
    debuffs: [
      '🏛️ -25 de lealdade de largada em todos os partidos do Centrão e oposição.',
      '⚡ Resistência severa das mesas diretoras e ameaças de abertura de CPIs de retaliação.'
    ],
    efeitoImediatoDescricao: '+25 Opinião Geral, +20 Classe A/B, -25 Centrão/Oposição',
    efeitoMensalDescricao: '+0.8 na aprovação pública mensal, sob constante sabotagem parlamentar.'
  },
  {
    id: 'defesa_nacional',
    tipo: 'defesa_nacional',
    alvo: 80,
    alvoFormatado: 'Apoio Caserna/Segurança > 80%',
    titulo: 'Soberania Estratégica & Defesa Nacional',
    subtitulo: 'Submarino Nuclear, Caças Gripen & Indústria Bélica',
    categoria: 'Segurança & Setorial',
    icone: '🎖️',
    descricao: 'Modernização das Forças Armadas, garantia da soberania no Atlântico Sul, vigilância aeroespacial e fortalecimento da base industrial de defesa.',
    buffs: [
      '🎖️ +40 imediato com Militares e Forças de Defesa, pacificando a caserna.',
      '🏭 +15 com a Indústria Bélica, Naval e Aeroespacial brasileira.',
      '🇧🇷 Reconhecimento da liderança geopolítica brasileira na América do Sul.'
    ],
    debuffs: [
      '🎓 -20 com Professores e -15 na Classe D/E por desviar recursos de áreas sociais.',
      '💵 Pressão periódica dos comandantes de força por compras de equipamentos bélicos.'
    ],
    efeitoImediatoDescricao: '+40 Militares/Segurança, +15 Indústria Pesada, -20 Professores, -15 Classe D/E',
    efeitoMensalDescricao: '+1.8 mensal na lealdade militar, sob protestos de movimentos sindicais.'
  },
  {
    id: 'politica_externa_multilateral',
    tipo: 'politica_externa_multilateral',
    alvo: 365,
    alvoFormatado: 'Reservas > USD 365 Bi',
    titulo: 'Diplomacia Ativa & Integração Multipolar',
    subtitulo: 'Liderança no Sul Global, Brics & Mercados Emergentes',
    categoria: 'Segurança & Setorial',
    icone: '🌐',
    descricao: 'Inserção internacional soberana e altiva, aproximação comercial com os países do Brics, mediação global de conflitos e atração de investimentos soberanos.',
    buffs: [
      '🌐 +25 de prestígio diplomático global e abertura de mercados na Ásia e Oriente Médio.',
      '💵 Influxo mensal robusto de +0.2 Bi USD em reservas cambiais soberanas.',
      '🤝 Maior facilidade para firmar acordos bilaterais de comércio sem tarifas.'
    ],
    debuffs: [
      '⚡ Desconfiança de setores alinhados ao eixo norte-americano e Mercado Financeiro (-10).',
      '📉 -10 na Classe A/B por retórica externa antagônica aos países do G7.'
    ],
    efeitoImediatoDescricao: '+25 Diplomacia Externa, +10 Exportadores, -10 Mercado Financeiro',
    efeitoMensalDescricao: '+0.2 Bi USD em reservas todo mês e prestígio geopolítico ampliado.'
  },
  {
    id: 'povos_indigenas',
    tipo: 'povos_indigenas',
    alvo: 70,
    alvoFormatado: 'Meio Ambiente > 70 pts',
    titulo: 'Direitos Originários & Proteção aos Biomas',
    subtitulo: 'Demarcação de Terras, Desintrusão & Fim do Garimpo',
    categoria: 'Segurança & Setorial',
    icone: '🏹',
    descricao: 'Cumprimento estrito dos preceitos constitucionais originários, demarcação física de reservas ancestrais e eliminação do garimpo predatório na Amazônia.',
    buffs: [
      '🏹 +35 com Ambientalistas, Movimentos Indígenas e aclamação na ONU.',
      '🌿 Avanço contínuo de +0.4 no índice de Meio Ambiente e biomas preservados.',
      '🌟 Blindagem do agronegócio legal contra boicotes e sanções ecológicas internacionais.'
    ],
    debuffs: [
      '🌾 -30 de relação imediata com a Bancada Ruralista e setores de mineração.',
      '🏛️ Tentativas agressivas da oposição no Congresso de reverter demarcações por decreto.'
    ],
    efeitoImediatoDescricao: '+35 Indígenas/Ambientalistas, +20 Juventude, -30 Bancada Ruralista',
    efeitoMensalDescricao: '+0.4 mensal em Meio Ambiente, sob retaliação de parlamentares do campo.'
  }
];

// ============================================================================
// MODELO DE SLOTS INDUSTRIAIS & CATÁLOGO DE CONSTRUÇÕES
// ============================================================================

export type IndustryCategory = 
  | 'servicos_sociais'
  | 'primario_extrativo'
  | 'industria_base'
  | 'transformacao_bens_finais'
  | 'infraestrutura_financas';

export interface IndustryMultipliers {
  pib: number;
  empregos: number;
  arrecadacao: number;
  produtividade: number;
}

export interface IndustryBuilding {
  id: string;
  nome: string;
  categoria: IndustryCategory;
  produtoFinal: string;
  insumos: string[];
  tempoConstrucao: number; // em meses (2, 4 ou 6)
  custoInicial: number; // em R$ (ex: 500_000_000, 1_500_000_000, 3_000_000_000)
  custoInicialBi: number; // em bilhões de R$ (0.5, 1.5, 3.0)
  custoInicialFormatado: string;
  consumoFinal: boolean;
  perfilConsumo?: PerfilConsumoClasses;
  multiplicadores: IndustryMultipliers;
  icone?: string;
  descricao?: string;
}

export type EsferaConstrucao = 'federal' | 'estadual' | 'municipal';

export interface ConstrucaoEmAndamento {
  id: string;
  uf: string;
  microrregiaoId: string;
  municipioId: string;
  tipoIndustriaId: string;
  mesesRestantes: number;
  custoManutencaoMensal: number;
  nomeIndustria?: string;
  nomeMunicipio?: string;
  microrregiaoNome?: string;
  produtoFinal?: string;
  custoInicial?: number;
  nivel?: number;
  status?: 'em_obras' | 'na_fila';
  financiamento?: 'local' | 'federal';
  esfera?: EsferaConstrucao;
  autorNome?: string;
  autorCargo?: 'Presidente' | 'Governador' | 'Prefeito' | string;
}

export interface SlotOcupado {
  id: string;
  uf: string;
  microrregiaoId: string;
  municipioId: string;
  tipoIndustriaId: string;
  nomeIndustria: string;
  produtoFinal: string;
  mesConclusao: number;
  anoConclusao: number;
  nomeMunicipio?: string;
  microrregiaoNome?: string;
  nivel?: number;
  esferaOriginal?: EsferaConstrucao;
  construtorNome?: string;
}


