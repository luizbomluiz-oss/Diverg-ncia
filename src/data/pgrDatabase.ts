import { PGRCandidate, PGRSabatinaPergunta } from '../types';

export const INITIAL_PGR_CANDIDATES: PGRCandidate[] = [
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
    foto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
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
    foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80'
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
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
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
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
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
    foto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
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
    foto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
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
    foto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  }
];

export const PGR_SABATINA_PERGUNTAS_POOL: Array<{
  tema: string;
  senadorNome: string;
  senadorPartido: string;
  posicaoSenador: 'base' | 'centrao' | 'oposicao';
  foto?: string;
  pergunta: string;
  opcoes: Array<{
    id: string;
    texto: string;
    postura: 'institucional' | 'garantista' | 'operacionista' | 'governista';
    impactoCCJ: number;
    impactoSenado: number;
    impactoAutonomiaMPF?: number;
    descricao: string;
  }>;
}> = [
  {
    tema: 'Foro por Prerrogativa de Função & Inquéritos contra Parlamentares',
    senadorNome: 'Sen. Davi Alcolumbre / Renan Calheiros',
    senadorPartido: 'UNIÃO/MDB',
    posicaoSenador: 'centrao',
    pergunta: 'Doutor(a), o Ministério Público Federal tem, por vezes, promovido investigações genéricas e exposições midiáticas desnecessárias contra membros do Congresso Nacional. Qual será a sua diretriz para os inquéritos de prerrogativa de foro no STF?',
    opcoes: [
      {
        id: 'pgr_sab_1_inst',
        texto: 'A atuação será estritamente pautada nos autos e no sigilo legal. Inquéritos só serão abertos com justa causa comprovada, sem espetacularização midiática.',
        postura: 'institucional',
        impactoCCJ: 18,
        impactoSenado: 10,
        impactoAutonomiaMPF: 4,
        descricao: 'Agrada intensamente o Senado e a CCJ por assegurar garantias processuais e afastar o sensacionalismo.'
      },
      {
        id: 'pgr_sab_1_oper',
        texto: 'A lei é igual para todos. Nenhuma autoridade pública está imune a investigações aprofundadas, doa a quem doer.',
        postura: 'operacionista',
        impactoCCJ: -8,
        impactoSenado: -6,
        impactoAutonomiaMPF: 15,
        descricao: 'Emociona a opinião pública, mas cria apreensão e resistência imediata entre senadores investigados.'
      },
      {
        id: 'pgr_sab_1_gar',
        texto: 'Aplicarei rigorosamente o Artigo 5º da CF/88, arquivando sumariamente denúncias anônimas e pedidos sem respaldo fático substancial.',
        postura: 'garantista',
        impactoCCJ: 14,
        impactoSenado: 7,
        impactoAutonomiaMPF: 0,
        descricao: 'Posicionamento legalista que tranquiliza o parlamento.'
      }
    ]
  },
  {
    tema: 'Independência Funcional & Relação com o Palácio do Planalto',
    senadorNome: 'Sen. Rogério Marinho / Sergio Moro',
    senadorPartido: 'PL/UNIÃO',
    posicaoSenador: 'oposicao',
    pergunta: 'A Constituição de 1988 consagrou o Ministério Público como instituição permanente e essencial à justiça. O senhor(a) terá a independência necessária para denunciar ministros de Estado ou o próprio Presidente da República, caso haja cometimento de crimes?',
    opcoes: [
      {
        id: 'pgr_sab_2_inst',
        texto: 'O Procurador-Geral da República não é advogado do governo nem da oposição; é o Fiscal da Ordem Jurídica. Denunciarei quem violar a lei, com independência incondicional.',
        postura: 'institucional',
        impactoCCJ: 16,
        impactoSenado: 9,
        impactoAutonomiaMPF: 10,
        descricao: 'Firme e republicano. Demonstra altivez constitucional.'
      },
      {
        id: 'pgr_sab_2_gov',
        texto: 'Priorizarei a estabilidade e a harmonia entre os Poderes, evitando crises institucionais que paralisem a economia nacional.',
        postura: 'governista',
        impactoCCJ: -10,
        impactoSenado: -8,
        impactoAutonomiaMPF: -15,
        descricao: 'Desperta duras críticas da oposição e acusações de subserviência política.'
      },
      {
        id: 'pgr_sab_2_gar',
        texto: 'A apuração de crimes funcionais deve obedecer aos prazos legais e às provas periciais irrefutáveis, sem interferências políticas de qualquer espectro.',
        postura: 'garantista',
        impactoCCJ: 12,
        impactoSenado: 6,
        impactoAutonomiaMPF: 5,
        descricao: 'Resposta equilibrada que desarma polêmicas partidárias.'
      }
    ]
  },
  {
    tema: 'Ações de Inconstitucionalidade (ADIs) no STF & Políticas Públicas',
    senadorNome: 'Sen. Jaques Wagner / Humberto Costa',
    senadorPartido: 'PT',
    posicaoSenador: 'base',
    pergunta: 'Muitas leis estruturantes aprovadas pelo Congresso e sancionadas pelo Presidente são judicializadas no STF por entidades civis. Qual critério a PGR adotará na emissão de pareceres e no ajuizamento de Ações Diretas de Inconstitucionalidade?',
    opcoes: [
      {
        id: 'pgr_sab_3_inst',
        texto: 'A presunção de constitucionalidade das deliberações do Parlamento deve ser prestigiada. A PGR só proporá ADI em casos de manifesta afronta ao texto constitucional.',
        postura: 'institucional',
        impactoCCJ: 15,
        impactoSenado: 8,
        impactoAutonomiaMPF: 2,
        descricao: 'Valoriza as leis aprovadas pelo Congresso e diminui a insegurança jurídica.'
      },
      {
        id: 'pgr_sab_3_gar',
        texto: 'A defesa dos direitos sociais e fundamentais da população vulnerável guiará os pareceres da PGR, independentemente de conveniências orçamentárias passageiras.',
        postura: 'garantista',
        impactoCCJ: 10,
        impactoSenado: 5,
        impactoAutonomiaMPF: 8,
        descricao: 'Agrada os setores progressistas da base aliada.'
      },
      {
        id: 'pgr_sab_3_oper',
        texto: 'Combateremos qualquer lei que crie privilégios indevidos, furos no teto orçamentário ou relaxamento de penalidades a fraudadores.',
        postura: 'operacionista',
        impactoCCJ: 6,
        impactoSenado: 3,
        impactoAutonomiaMPF: 12,
        descricao: 'Posição austera com forte repercussão na imprensa de economia.'
      }
    ]
  },
  {
    tema: 'Lista Tríplice da ANPR & Legitimidade Corporativa',
    senadorNome: 'Sen. Alessandro Vieira / Fabiano Contarato',
    senadorPartido: 'MDB/PT',
    posicaoSenador: 'centrao',
    pergunta: 'Embora o Art. 128, § 1º da CF/88 não mencione a Lista Tríplice, a tradição democrática do MPF consagrou a eleição interna. Como Vossa Excelência avalia a legitimidade da sua indicação perante a carreira e o Senado?',
    opcoes: [
      {
        id: 'pgr_sab_4_triplice',
        texto: 'A legitimidade decorre da soberania do voto dos meus pares e do crivo republicano do Senado. Honrarei o voto de cada colega procurador da República.',
        postura: 'institucional',
        impactoCCJ: 16,
        impactoSenado: 9,
        impactoAutonomiaMPF: 12,
        descricao: 'Reforça o respaldo institucional da Lista Tríplice.'
      },
      {
        id: 'pgr_sab_4_cf88',
        texto: 'A Constituição Federal de 1988 é taxativa: a prerrogativa é exclusiva do Presidente da República e do Senado Federal. A legitimação vem do texto magno.',
        postura: 'garantista',
        impactoCCJ: 12,
        impactoSenado: 6,
        impactoAutonomiaMPF: -4,
        descricao: 'Defesa da letra fria do Artigo 128 da CF/88.'
      }
    ]
  }
];
