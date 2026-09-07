import { GameState, GameEvent, TriggerCondition } from '../types';

export const STATIC_EVENTS: GameEvent[] = [
  {
    id: 'crise_fiscal_2026',
    title: 'Crise Fiscal de Meio de Mandato',
    description: 'A dívida pública atingiu patamares preocupantes e o déficit primário está pressionando a cotação do dólar. O mercado financeiro exige reformas estruturais imediatas.',
    category: 'economia',
    triggers: [
      { variable: 'economia.dividaPib', operator: 'GT', value: 78 },
      { variable: 'economia.superavitDeficit', operator: 'LT', value: -15 }
    ],
    options: [
      {
        id: 'opt_austeridade_forte',
        texto: 'Austeridade Máxima: Congelar o salário mínimo e cortar 15% do orçamento de infraestrutura.',
        custoOrcamento: -20, // economiza 20 Bi
        impactoVariaveis: {
          'economia.dividaPib': -1.5,
          'popularidade.geral': -10,
          'popularidade.rejeicao': 8,
          'economia.inflation': -1.2,
          'economia.pibGrowth': -0.8,
          'economia.confiancaEmpresarial': 15,
          'congresso.governabilidade': 5
        },
        consequenciaDescricao: 'O mercado aplaude a responsabilidade fiscal, mas a popularidade derrete com o arrocho salarial.'
      },
      {
        id: 'opt_manter_investimento',
        texto: 'Manter Investimentos: Financiar o desenvolvimento via emissão de dívida e aceitar déficit temporário.',
        custoOrcamento: 15, // gasta 15 Bi
        impactoVariaveis: {
          'economia.dividaPib': 2.0,
          'popularidade.geral': 5,
          'popularidade.rejeicao': -4,
          'economia.inflation': 1.5,
          'economia.pibGrowth': 0.6,
          'economia.confiancaEmpresarial': -12,
          'economia.dolar': 0.35
        },
        consequenciaDescricao: 'A população agradece o dinamismo econômico, mas a inflação e o dólar disparam sob desconfiança.'
      }
    ]
  },
  {
    id: 'greve_geral_trabalhadores',
    title: 'Greve Geral de Transportes e Serviços',
    description: 'Sindicatos e operários se mobilizam em protesto contra o desemprego elevado e a perda do poder de compra real dos salários.',
    category: 'social',
    triggers: [
      { variable: 'economia.unemployment', operator: 'GT', value: 9.0 },
      { variable: 'popularidade.geral', operator: 'LT', value: 42 }
    ],
    options: [
      {
        id: 'opt_ceder_sindicatos',
        texto: 'Negociar com os Sindicatos: Conceder aumento real forte para o salário mínimo e injetar subsídios nas passagens.',
        custoOrcamento: 18,
        impactoVariaveis: {
          'popularidade.geral': 12,
          'popularidade.rejeicao': -10,
          'economia.unemployment': -0.5,
          'economia.inflation': 0.9,
          'economia.confiancaEmpresarial': -8
        },
        consequenciaDescricao: 'Os protestos cessam de imediato e o poder de compra da base sobe, gerando ônus fiscal relevante.'
      },
      {
        id: 'opt_linha_dura',
        texto: 'Postura de Linha Dura: Declarar a paralisação ilegal e reprimir judicialmente os bloqueios.',
        custoOrcamento: 2,
        impactoVariaveis: {
          'popularidade.geral': -8,
          'popularidade.rejeicao': 12,
          'economia.confiancaEmpresarial': 8,
          'congresso.governabilidade': -5
        },
        consequenciaDescricao: 'Preserva a autoridade executiva perante investidores, mas inflama a oposição e tensiona a relação social.'
      }
    ]
  },
  {
    id: 'escandalo_coalizao_centrao',
    title: 'Escândalo de Desvios na Base Aliada',
    description: 'Um vazamento de áudios aponta que emendas orçamentárias foram superfaturadas para irrigar caixas partidários do Centrão. A pressão por uma CPI é imensa.',
    category: 'politica',
    triggers: [
      { variable: 'congresso.climaCPI', operator: 'GT', value: 65 }
    ],
    options: [
      {
        id: 'opt_abafar_cpi',
        texto: 'Blindagem Política: Liberar R$ 5 Bilhões adicionais em emendas para aliados e abafar a comissão.',
        custoOrcamento: 5,
        impactoVariaveis: {
          'congresso.climaCPI': -25,
          'congresso.governabilidade': 15,
          'popularidade.geral': -12,
          'popularidade.rejeicao': 15,
          'pgr.reputacaoMPF': -10
        },
        consequenciaDescricao: 'A governabilidade é salva no curto prazo, mas a opinião pública pune severamente o fisiologismo explícito.'
      },
      {
        id: 'opt_demitir_envolvidos',
        texto: 'Apoiar Investigações: Demitir ministros suspeitos e cortar a cota partidária das emendas aliadas.',
        custoOrcamento: -3,
        impactoVariaveis: {
          'congresso.climaCPI': 15,
          'congresso.governabilidade': -20,
          'popularidade.geral': 8,
          'popularidade.rejeicao': -6,
          'pgr.reputacaoMPF': 12
        },
        consequenciaDescricao: 'Fortalece o discurso ético do governo, mas causa uma revolta generalizada no Congresso.'
      }
    ]
  },
  {
    id: 'crise_soberania_cambial',
    title: 'Ataque Especulativo ao Real',
    description: 'O dólar rompeu tetos históricos devido a incertezas globais e fuga de capitais. O Banco Central cogita subir drasticamente os juros básicos.',
    category: 'economia',
    triggers: [
      { variable: 'economia.dolar', operator: 'GT', value: 5.75 }
    ],
    options: [
      {
        id: 'opt_subir_selic',
        texto: 'Subir Juros: Apoiar elevação agressiva da taxa SELIC para conter a fuga de dólares.',
        custoOrcamento: 0,
        impactoVariaveis: {
          'economia.selic': 2.5,
          'economia.dolar': -0.45,
          'economia.inflation': -0.8,
          'economia.pibGrowth': -1.2,
          'economia.confiancaEmpresarial': -10,
          'popularidade.geral': -5
        },
        consequenciaDescricao: 'O real ganha força, mas o encarecimento do crédito asfixia o PIB e desacelera o emprego.'
      },
      {
        id: 'opt_controles_cambiais',
        texto: 'Controle de Reservas: Queimar USD 15 Bilhões das reservas internacionais para segurar o câmbio sem subir juros.',
        custoOrcamento: 0,
        impactoVariaveis: {
          'economia.reservaInternacional': -15,
          'economia.dolar': -0.30,
          'economia.pibGrowth': 0.2,
          'economia.confiancaEmpresarial': 5,
          'popularidade.geral': 3
        },
        consequenciaDescricao: 'Preserva a atividade econômica de curto prazo, mas consome o colchão de segurança soberano do país.'
      }
    ]
  }
];

export function getValueByPath(obj: any, path: string): any {
  // Direct dot-path resolution
  const value = path.split('.').reduce((acc, part) => {
    return acc && acc[part] !== undefined ? acc[part] : undefined;
  }, obj);

  if (value !== undefined) return value;

  // Fallbacks for direct fields inside sub-objects
  if (obj) {
    if (obj.economia && obj.economia[path] !== undefined) {
      return obj.economia[path];
    }
    if (obj.congresso && obj.congresso[path] !== undefined) {
      return obj.congresso[path];
    }
    if (obj.popularidade && obj.popularidade[path] !== undefined) {
      return obj.popularidade[path];
    }
    if (obj.pgr && obj.pgr[path] !== undefined) {
      return obj.pgr[path];
    }
  }
  return undefined;
}

export function evaluateCondition(state: GameState, cond: TriggerCondition): boolean {
  const val = getValueByPath(state, cond.variable);
  if (val === undefined) return false;

  const compareVal = cond.value;

  switch (cond.operator) {
    case 'GT':
      return Number(val) > Number(compareVal);
    case 'LT':
      return Number(val) < Number(compareVal);
    case 'GTE':
      return Number(val) >= Number(compareVal);
    case 'LTE':
      return Number(val) <= Number(compareVal);
    case 'EQ':
      return val === compareVal || String(val) === String(compareVal);
    default:
      return false;
  }
}

export function checkEventTriggers(state: GameState): GameState {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  if (!next.activeEvents) next.activeEvents = [];

  STATIC_EVENTS.forEach(event => {
    // Check if already active
    if (next.activeEvents!.includes(event.id)) {
      return;
    }

    // Check if triggers are satisfied
    const allSatisfied = event.triggers.every(cond => evaluateCondition(next, cond));

    if (allSatisfied) {
      next.activeEvents!.push(event.id);
      
      if (!next.noticiasRecentes) next.noticiasRecentes = [];
      next.noticiasRecentes.unshift({
        manchete: `🚨 CRISE NACIONAL: ${event.title.toUpperCase()} - ${event.description.substring(0, 90)}...`,
        jornal: 'Folha de Brasília',
        tipo: 'ruim'
      });
    }
  });

  return next;
}
