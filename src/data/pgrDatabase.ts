import { PGRCandidate, PGRSabatinaPergunta } from '../types';
import { getCachedPoliticianPortrait, fetchPoliticianPortrait, POLITICIAN_WIKI_MAP } from '../utils/politicianApi';

const rawPGRCandidates: PGRCandidate[] = [
  // --- LISTA TRÍPLICE DA ANPR (Associação Nacional dos Procuradores da República) ---
  {
    id: 'pgr_anpr_1',
    nome: 'Dra. Luiza Cristina Fonseca Frischeisen',
    cargoCarreira: 'Subprocuradora-Geral da República',
    idade: 59,
    tempoCarreiraMPF: 32,
    origem: 'lista_triplice_1',
    posicaoListaTriplice: 1,
    votosANPR: 647,
    perfil: 'institucionalista',
    alinhamentoGoverno: 58,
    autonomia: 94,
    reputacaoMPF: 96,
    traits: ['1ª da Lista Tríplice', 'Coord. 2ª CCR', 'Defensora da Autonomia'],
    biografia: 'Mais votada na eleição direta da carreira do MPF (647 votos). Reconhecida por sua liderança na coordenação criminal da 2ª Câmara e firme defesa das prerrogativas constitucionais do Ministério Público.',
    foto: ''
  },
  {
    id: 'pgr_anpr_2',
    nome: 'Dr. Mário Luiz Bonsaglia',
    cargoCarreira: 'Subprocurador-Geral da República',
    idade: 62,
    tempoCarreiraMPF: 33,
    origem: 'lista_triplice_2',
    posicaoListaTriplice: 2,
    votosANPR: 574,
    perfil: 'garantista',
    alinhamentoGoverno: 64,
    autonomia: 90,
    reputacaoMPF: 92,
    traits: ['2º da Lista Tríplice', 'Ex-Conselheiro do CNMP', 'Doutor em Direito Constitucional'],
    biografia: 'Segundo mais votado pelos procuradores da República (574 votos). Doutor pela USP, ex-conselheiro do CNMP, conhecido pela postura técnica, ponderada e de diálogo com o Supremo Tribunal Federal.',
    foto: ''
  },
  {
    id: 'pgr_anpr_3',
    nome: 'Dr. Nicolao Dino de Castro e Costa Neto',
    cargoCarreira: 'Subprocurador-Geral da República',
    idade: 61,
    tempoCarreiraMPF: 32,
    origem: 'lista_triplice_3',
    posicaoListaTriplice: 3,
    votosANPR: 521,
    perfil: 'rigoroso',
    alinhamentoGoverno: 52,
    autonomia: 92,
    reputacaoMPF: 94,
    traits: ['3º da Lista Tríplice', 'Ex-Vice-Procurador-Geral Eleitoral', 'Especialista em Probidade'],
    biografia: 'Terceiro colocado na Lista Tríplice da ANPR (521 votos). Ex-presidente da Associação e ex-vice-procurador eleitoral, respeitado pelo rigor no combate ao abuso do poder econômico e defesa do patrimônio público.',
    foto: ''
  },

  // --- SUBPROCURADORES DE CARREIRA (FORA DA LISTA TRÍPLICE - ESCOLHA DISCRICIONÁRIA CF/88) ---
  {
    id: 'pgr_fora_1',
    nome: 'Dr. Paulo Gustavo Gonet Branco',
    cargoCarreira: 'Subprocurador-Geral da República',
    idade: 63,
    tempoCarreiraMPF: 36,
    origem: 'fora_da_lista',
    perfil: 'institucionalista',
    alinhamentoGoverno: 76,
    autonomia: 84,
    reputacaoMPF: 88,
    traits: ['Fora da Lista Tríplice', 'Doutor em Direito Constitucional', 'Ex-Diretor da ESMPU'],
    biografia: 'Cofundador do IDP e coautor de manual clássico de Direito Constitucional com Gilmar Mendes. Perfil equilibrado, discreto e com amplo trânsito no Senado e no STF, focado na previsibilidade jurídica.',
    foto: ''
  },
  {
    id: 'pgr_fora_2',
    nome: 'Dr. Antônio Augusto Brandão de Aras',
    cargoCarreira: 'Subprocurador-Geral da República',
    idade: 66,
    tempoCarreiraMPF: 37,
    origem: 'fora_da_lista',
    perfil: 'governista',
    alinhamentoGoverno: 88,
    autonomia: 58,
    reputacaoMPF: 68,
    traits: ['Fora da Lista Tríplice', 'Foco em Despolitização do MPF', 'Garantista Econômico'],
    biografia: 'Defensor da desidratação do punitivismo midiático e do alinhamento às prioridades de estabilidade institucional do Executivo. Promete harmonia com o Planalto e redução de atritos desnecessários.',
    foto: ''
  },
  {
    id: 'pgr_fora_3',
    nome: 'Dr. Carlos Frederico Santos',
    cargoCarreira: 'Subprocurador-Geral da República',
    idade: 67,
    tempoCarreiraMPF: 35,
    origem: 'fora_da_lista',
    perfil: 'operacionista',
    alinhamentoGoverno: 62,
    autonomia: 88,
    reputacaoMPF: 82,
    traits: ['Fora da Lista Tríplice', 'Coord. Inquéritos dos Poderes', 'Rigor Processual'],
    biografia: 'Comandou o Grupo Estratégico de Combate aos Atos Antidemocráticos no MPF. Possui longa carreira no Ministério Público Federal, combinando firmeza institucional e celeridade na apresentação de denúncias criminais.',
    foto: ''
  },
  {
    id: 'pgr_fora_4',
    nome: 'Dra. Elizeta Maria de Paiva Ramos',
    cargoCarreira: 'Subprocuradora-Geral da República',
    idade: 69,
    tempoCarreiraMPF: 34,
    origem: 'fora_da_lista',
    perfil: 'garantista',
    alinhamentoGoverno: 70,
    autonomia: 86,
    reputacaoMPF: 85,
    traits: ['Fora da Lista Tríplice', 'Decana do CSMPF', 'Respeito ao Devido Processo'],
    biografia: 'Ex-Corregedora-Geral do MPF e decana no Conselho Superior. Notabilizou-se pela discrição, moderação e compromisso estrito com as regras processuais e o respeito à separação dos Poderes.',
    foto: ''
  }
];

export const INITIAL_PGR_CANDIDATES: PGRCandidate[] = rawPGRCandidates.map(cand => {
  return new Proxy(cand, {
    get(target, prop) {
      if (prop === 'foto') {
        return getCachedPoliticianPortrait(target.id);
      }
      return (target as any)[prop];
    }
  });
});

export const PGR_SABATINA_PERGUNTAS_POOL: PGRSabatinaPergunta[] = [
  {
    id: 'pgr_sab_q1',
    senadorNome: 'Sen. Omar Aziz',
    senadorPartido: 'PSD/AM',
    posicaoSenador: 'base',
    tema: 'Controle de Atos Administrativos',
    pergunta: 'Senador, qual deve ser o limite da atuação do Ministério Público Federal no controle de atos discricionários do Poder Executivo?',
    opcoesResposta: [
      {
        id: 'opt_1_1',
        texto: 'O Ministério Público deve fiscalizar estritamente a legalidade e a moralidade administrativa, sem substituir a discricionariedade técnica do gestor público.',
        postura: 'institucional',
        impactoCCJ: 10,
        impactoSenado: 8,
        impactoAutonomiaMPF: 5,
        descricao: 'Resposta ponderada que agradou a base governista e senadores moderados, valorizando a segurança jurídica.'
      },
      {
        id: 'opt_1_2',
        texto: 'O Ministério Público não pode recuar diante de nenhuma suspeita de desvio, cabendo ao parquet anular atos sempre que houver indícios de imoralidade.',
        postura: 'operacionista',
        impactoCCJ: -5,
        impactoSenado: -8,
        impactoAutonomiaMPF: 10,
        descricao: 'Firmeza vista com bons olhos por defensores do rigor punitivo, mas gerou apreensão em líderes partidários no Senado.'
      },
      {
        id: 'opt_1_3',
        texto: 'A primordial diretriz da PGR sob minha gestão será a harmonia institucional, privilegiando o diálogo prévio antes de qualquer medida drástica.',
        postura: 'governista',
        impactoCCJ: 12,
        impactoSenado: 15,
        impactoAutonomiaMPF: -5,
        descricao: 'Demonstrou forte alinhamento com as expectativas do Planalto, facilitando articulações para a sabatina.'
      }
    ]
  },
  {
    id: 'pgr_sab_q2',
    senadorNome: 'Sen. Flávio Bolsonaro',
    senadorPartido: 'PL/RJ',
    posicaoSenador: 'oposicao',
    tema: 'Autonomia do MPF e Investigação Criminal',
    pergunta: 'Como o senhor avalia a autonomia do Ministério Público e qual sua visão sobre excessos em investigações sem o crivo do Judiciário?',
    opcoesResposta: [
      {
        id: 'opt_2_1',
        texto: 'A autonomia do MPF é cláusula pétrea, mas o respeito às garantias individuais e ao devido processo legal é inegociável contra abusos.',
        postura: 'garantista',
        impactoCCJ: 8,
        impactoSenado: 6,
        impactoAutonomiaMPF: 8,
        descricao: 'Posicionamento equilibrado que reduziu resistências da oposição.'
      },
      {
        id: 'opt_2_2',
        texto: 'O Ministério Público deve atuar sempre em estrita obediência às leis e cooperação com o Judiciário, coibindo desvios funcionais.',
        postura: 'institucional',
        impactoCCJ: 10,
        impactoSenado: 10,
        impactoAutonomiaMPF: 6,
        descricao: 'Discurso institucional que transitou bem entre governistas e oposição.'
      }
    ]
  },
  {
    id: 'pgr_sab_q3',
    senadorNome: 'Sen. Renan Calheiros',
    senadorPartido: 'MDB/AL',
    posicaoSenador: 'centrao',
    tema: 'Delação Premiada e Acordos',
    pergunta: 'Em relação aos acordos de delação premiada e leniência celebrados no passado, qual deve ser a diretriz da Procuradoria-Geral da República?',
    opcoesResposta: [
      {
        id: 'opt_3_1',
        texto: 'Os acordos firmados devem ser rigorosamente cumpridos, garantindo a segurança jurídica dos colaboradores e o ressarcimento aos cofres públicos.',
        postura: 'institucional',
        impactoCCJ: 8,
        impactoSenado: 8,
        impactoAutonomiaMPF: 5,
        descricao: 'Equilíbrio elogiado pelo Senado e por juristas preocupados com a estabilidade dos acordos.'
      },
      {
        id: 'opt_3_2',
        texto: 'Deve haver revisão crítica e rigorosa de acordos que tenham extrapolado os limites legais ou ferido garantias constitucionais.',
        postura: 'garantista',
        impactoCCJ: 5,
        impactoSenado: 5,
        impactoAutonomiaMPF: 8,
        descricao: 'Abordagem que encontrou eco em setores garantistas do Congresso.'
      }
    ]
  }
];
