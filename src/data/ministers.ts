import { Minister, MinisterProject } from '../types';

export const INITIAL_MINISTERS: Minister[] = [
  {
    id: 'fazenda',
    pasta: 'Ministério da Fazenda',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 8500
  },
  {
    id: 'casa_civil',
    pasta: 'Casa Civil da Presidência',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 4200
  },
  {
    id: 'saude',
    pasta: 'Ministério da Saúde',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 12000
  },
  {
    id: 'justica',
    pasta: 'Justiça e Segurança Pública',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 7500
  },
  {
    id: 'agro',
    pasta: 'Agricultura e Pecuária (MAPA)',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 9500
  },
  {
    id: 'meio_ambiente',
    pasta: 'Meio Ambiente e Mudança do Clima',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 3800
  },
  {
    id: 'educacao',
    pasta: 'Ministério da Educação (MEC)',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 11000
  },
  {
    id: 'minas_energia',
    pasta: 'Minas e Energia (MME)',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 6500
  },
  {
    id: 'cidades_transportes',
    pasta: 'Cidades e Infraestrutura',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 10500
  },
  {
    id: 'itamaraty',
    pasta: 'Relações Exteriores (Itamaraty)',
    nome: 'A Definir',
    perfil: 'tecnico',
    competencia: 0,
    forcaPolitica: 0,
    lealdade: 0,
    integridade: 0,
    foto: '❓',
    biografia: 'Pasta sem titular definido.',
    salario: 41650,
    orcamentoMinisterioMi: 3200
  }
];

export const CANDIDATE_MINISTERS_POOL: Minister[] = [
  {
    id: 'cand_centrao_1',
    pasta: '',
    nome: 'Arthur Lirista do Agreste',
    perfil: 'politico_centrao',
    competencia: 70,
    forcaPolitica: 55,
    lealdade: 50,
    integridade: 55,
    foto: '💼',
    biografia: 'Líder supremo do bloco fisiológico. Garante maioria folgada em votações, mas exige liberação irrestrita de emendas.',
    salario: 41650
  },
  {
    id: 'cand_liberal_1',
    pasta: '',
    nome: 'Paulo Guedim de Chicago',
    perfil: 'empresarial',
    competencia: 86,
    forcaPolitica: 25,
    lealdade: 60,
    integridade: 80,
    foto: '📈',
    biografia: 'Liberal ortodoxo da Faria Lima. Eleva confiança do mercado e atrai dólares, mas impõe corte severo de gastos sociais.',
    salario: 41650
  },
  {
    id: 'cand_tecnico_1',
    pasta: '',
    nome: 'Dra. Helena de Harvard',
    perfil: 'tecnico',
    competencia: 96,
    forcaPolitica: 10,
    lealdade: 80,
    integridade: 99,
    foto: '🔬',
    biografia: 'Economista e pesquisadora com passagens por Banco Mundial e ONU. Gestão com base em evidências.',
    salario: 41650
  },
  {
    id: 'cand_evangelico_1',
    pasta: '',
    nome: 'Pastor Silas dos Santos',
    perfil: 'aliado_raiz',
    competencia: 65,
    forcaPolitica: 42,
    lealdade: 75,
    integridade: 62,
    foto: '📖',
    biografia: 'Voz influente com grande penetração popular e comando de bancada com dezenas de deputados conservadores.',
    salario: 41650
  },
  {
    id: 'cand_militar_1',
    pasta: '',
    nome: 'General Braga Mourão',
    perfil: 'empresarial',
    competencia: 82,
    forcaPolitica: 30,
    lealdade: 85,
    integridade: 88,
    foto: '🎖️',
    biografia: 'Respeitado pela caserna e pela ordem pública. Traz estabilidade e disciplina logística.',
    salario: 41650
  }
];

export const MINISTER_PROJECTS: MinisterProject[] = [
  {
    id: 'fazenda',
    nome: 'Auditoria & Ajuste de Gastos',
    descricao: 'Realiza uma varredura minuciosa nos contratos da União e despesas operacionais supérfluas para combater o desperdício fiscal.',
    custoOrcamento: 2.0,
    efeitoTexto: 'Melhora o Resultado Primário em R$ 6.0 a 10.0 Bi de forma imediata (com base na competência).'
  },
  {
    id: 'casa_civil',
    nome: 'Mutirão de Obras do PAC',
    descricao: 'Destrava gargalos de licenciamento ambiental e orçamentários para acelerar grandes obras de rodovias, ferrovias e infraestrutura.',
    custoOrcamento: 5.0,
    efeitoTexto: 'Gera empregos em massa (-0.3% Desemprego) e eleva a atividade econômica (+0.25% PIB Growth).'
  },
  {
    id: 'saude',
    nome: 'Mutirão de Cirurgias do SUS',
    descricao: 'Zera as filas de espera para exames de alta complexidade e cirurgias eletivas remarcadas através de credenciamento e incentivos médicos.',
    custoOrcamento: 3.5,
    efeitoTexto: 'Alívio social imediato: +4% de popularidade na classe D/E e +2% na classe C.'
  },
  {
    id: 'justica',
    nome: 'Operação Policial Integrada',
    descricao: 'Integra os serviços de inteligência federais com as polícias civis e militares para asfixiar o crime organizado e roubo de cargas.',
    custoOrcamento: 2.5,
    efeitoTexto: 'Eleva a segurança pública e confere +3% de popularidade geral e +2% de apoio empresarial.'
  },
  {
    id: 'agro',
    nome: 'Fomento ao Plano Safra Recorde',
    descricao: 'Disponibiliza linhas especiais de crédito subsidiado e seguro agrícola de ponta para a safra de grãos e exportação agropecuária.',
    custoOrcamento: 4.0,
    efeitoTexto: 'Eleva exportações em +R$ 5.0 Bi na Balança (o que desinfla o dólar) e agrada os ruralistas/empresários (+8% satisfação).'
  },
  {
    id: 'meio_ambiente',
    nome: 'Operação Amazônia Verde',
    descricao: 'Financia brigadas móveis do IBAMA, fiscalização satelitária e patrulhas da PF para sufocar o garimpo e desmatamento criminoso.',
    custoOrcamento: 1.5,
    efeitoTexto: 'Zera focos de queima, atrai +US$ 2.5 Bi em doações verdes estrangeiras (Reservas cambiais) e eleva prestígio diplomático.'
  },
  {
    id: 'educacao',
    nome: 'Escolas de Tempo Integral',
    descricao: 'Reforma e moderniza escolas públicas de ensino médio em regiões vulneráveis para o modelo integral com ensino técnico acoplado.',
    custoOrcamento: 3.0,
    efeitoTexto: 'Melhora a qualificação técnica nacional (+3.0%) e gera forte aprovação social (+3% nas classes C e D/E).'
  },
  {
    id: 'minas_energia',
    nome: 'Estabilização de Tarifas',
    descricao: 'Saneia os canais de geração energética e subsidia a conta de luz social de famílias de baixa renda e do gás liquefeito (GLP).',
    custoOrcamento: 3.0,
    efeitoTexto: 'Derruba a inflação mensal em -0.25% de forma imediata e melhora o apoio da classe D/E (+3%).'
  },
  {
    id: 'cidades_transportes',
    nome: 'Sanear & Pavimentar Periferias',
    descricao: 'Canaliza água encanada, asfalta ruas e conecta redes de esgoto pluvial em favelas e aglomerados urbanos habitacionais.',
    custoOrcamento: 4.0,
    efeitoTexto: 'Combate endemias básicas, gera empregos locais e concede +5% de aprovação direta da classe D/E.'
  },
  {
    id: 'itamaraty',
    nome: 'Missão Diplomática Comercial',
    descricao: 'Lidera comitiva de empresários aos mercados da Ásia, UE e Oriente Médio para formalizar novos tratados de exportação de manufaturados.',
    custoOrcamento: 1.0,
    efeitoTexto: 'Gera contratos bilionários: +R$ 6.0 Bi no saldo de exportações, diminuindo diretamente a cotação do dólar.'
  }
];
