import { SabatinaPergunta, Jurist } from '../types';

export const POOL_SABATINA_PERGUNTAS: Array<{
  tema: string;
  senadorNome: string;
  senadorPartido: string;
  posicaoSenador: 'base' | 'centrao' | 'oposicao';
  foto?: string;
  pergunta: string;
  opcoes: Array<{
    id: string;
    texto: string;
    postura: 'tecnica' | 'garantista' | 'institucional' | 'governista' | 'punitivista';
    impactoCCJ: number;
    impactoSenado: number;
    impactoHarmoniaSTF?: number;
    descricao: string;
  }>;
}> = [
  {
    tema: 'Separação de Poderes & Decisões Monocráticas',
    senadorNome: 'Sen. Eduardo Girão / Sergio Moro',
    senadorPartido: 'NOVO/UNIÃO',
    posicaoSenador: 'oposicao',
    pergunta: 'Excelência, o Congresso Nacional tem manifestado profunda preocupação com o ativismo judicial e decisões monocráticas de ministros que suspendem leis aprovadas pelo Parlamento. Qual é o seu posicionamento sobre os limites da atuação da Suprema Corte perante a soberania do Legislativo?',
    opcoes: [
      {
        id: 'op_ativismo_1',
        texto: 'Defendo a máxima autocontenção judicial. O STF deve respeitar a presunção de constitucionalidade das leis e limitar decisões monocráticas estritamente ao Plenário.',
        postura: 'institucional',
        impactoCCJ: 18,
        impactoSenado: 8,
        impactoHarmoniaSTF: 5,
        descricao: 'Agrada fortemente a Oposição e o Centrão do Senado por defender a soberania do Congresso.'
      },
      {
        id: 'op_ativismo_2',
        texto: 'A jurisdição constitucional é contramajoritária por essência para proteger minorias e cláusulas pétreas quando o Parlamento incorrer em inconstitucionalidade manifesta.',
        postura: 'garantista',
        impactoCCJ: -6,
        impactoSenado: -4,
        impactoHarmoniaSTF: 12,
        descricao: 'Postura progressista/garantista; incomoda a oposição conservadora mas reforça o prestígio da magistratura.'
      },
      {
        id: 'op_ativismo_3',
        texto: 'A harmonia entre os Poderes exige diálogo institucional contínuo, aplicando os estritos termos da Lei nº 9.868/99 e dos precedentes consolidados.',
        postura: 'tecnica',
        impactoCCJ: 12,
        impactoSenado: 5,
        impactoHarmoniaSTF: 8,
        descricao: 'Resposta diplomática e técnica que tranquiliza senadores moderados.'
      }
    ]
  },
  {
    tema: 'Garantismo Penal & Prisão em Segunda Instância',
    senadorNome: 'Sen. Fabiano Contarato / Renan Calheiros',
    senadorPartido: 'PT/MDB',
    posicaoSenador: 'base',
    pergunta: 'Doutor(a), o Artigo 5º, inciso LVII da nossa Constituição estabelece expressamente a presunção de inocência até o trânsito em julgado. Como Vossa Excelência enxerga o cumprimento de pena antes do esgotamento de todos os recursos?',
    opcoes: [
      {
        id: 'op_penal_1',
        texto: 'O texto constitucional é inequívoco e cláusula pétrea: a presunção de inocência impede a execução provisória da pena antes do trânsito em julgado definitivo.',
        postura: 'garantista',
        impactoCCJ: 15,
        impactoSenado: 6,
        impactoHarmoniaSTF: 10,
        descricao: 'Conquista a bancada garantista e juristas tradicionais com apego ao texto literal da Carta Magna.'
      },
      {
        id: 'op_penal_2',
        texto: 'O combate à impunidade exige eficácia penal. A decisão colegiada de 2º Grau esgota a matéria fática e deve autorizar a prisão para crimes graves.',
        postura: 'punitivista',
        impactoCCJ: -4,
        impactoSenado: 4,
        impactoHarmoniaSTF: -8,
        descricao: 'Agrada a bancada da segurança e oposição punitivista, mas gera atrito com a base governista.'
      },
      {
        id: 'op_penal_3',
        texto: 'Trata-se de matéria decidida pelo STF nas ADCs 43, 44 e 54, cabendo ao magistrado respeitar a segurança jurídica e a jurisprudência pacificada da Corte.',
        postura: 'tecnica',
        impactoCCJ: 10,
        impactoSenado: 5,
        impactoHarmoniaSTF: 8,
        descricao: 'Resposta jurídica neutra pautada na estabilidade dos precedentes.'
      }
    ]
  },
  {
    tema: 'Segurança Jurídica, Precatórios & Responsabilidade Fiscal',
    senadorNome: 'Sen. Ciro Nogueira / Tereza Cristina',
    senadorPartido: 'PP',
    posicaoSenador: 'centrao',
    pergunta: 'Candidato(a), decisões judiciais têm impacto direto sobre o orçamento da União, o equilíbrio fiscal e a segurança jurídica de contratos e do agronegócio. Qual é a sua visão sobre a análise de impacto econômico das decisões da Suprema Corte?',
    opcoes: [
      {
        id: 'op_fiscal_1',
        texto: 'A Lei de Introdução às Normas do Direito Brasileiro (LINDB) impõe ao juiz avaliar as consequências práticas e financeiras das decisões de direito público.',
        postura: 'institucional',
        impactoCCJ: 16,
        impactoSenado: 7,
        impactoHarmoniaSTF: 6,
        descricao: 'Muito bem recebida pelo Centrão, setor empresarial e bancada do Agro.'
      },
      {
        id: 'op_fiscal_2',
        texto: 'A Constituição coloca a dignidade humana e os direitos sociais como prioridades incondicionais que não podem ser sacrificadas por conveniências contábeis.',
        postura: 'garantista',
        impactoCCJ: -2,
        impactoSenado: 2,
        impactoHarmoniaSTF: 10,
        descricao: 'Defende os direitos sociais, agradando a bancada de esquerda e movimentos de servidores.'
      },
      {
        id: 'op_fiscal_3',
        texto: 'O STF deve atuar como fiador da previsibilidade dos contratos e do equilíbrio orçamentário, evitando sobressaltos que afugentem investimentos.',
        postura: 'tecnica',
        impactoCCJ: 14,
        impactoSenado: 6,
        impactoHarmoniaSTF: 6,
        descricao: 'Posição técnica equilibrada focada no ambiente de negócios.'
      }
    ]
  },
  {
    tema: 'Pautas de Costumes, Liberdade Religiosa & Família',
    senadorNome: 'Sen. Magno Malta / Carlos Portinho',
    senadorPartido: 'PL',
    posicaoSenador: 'oposicao',
    pergunta: 'Ilustre indicado(a), a bancada evangélica e cristã exige respeito à soberania dos valores da família e à liberdade de culto. O STF deve descriminalizar condutas como aborto e porte de drogas sem aprovação prévia do Congresso Nacional?',
    opcoes: [
      {
        id: 'op_costumes_1',
        texto: 'A tipificação de condutas penais e matéria de costumes é competência privativa e soberana do Congresso Nacional eleito pelo povo brasileiro.',
        postura: 'institucional',
        impactoCCJ: 18,
        impactoSenado: 9,
        impactoHarmoniaSTF: 2,
        descricao: 'Excelente impacto com a bancada conservadora e evangélica do Senado.'
      },
      {
        id: 'op_costumes_2',
        texto: 'O STF analisa tais temas sob a ótica da saúde pública, da autonomia individual e da não discriminação, como já feito em precedentes históricos.',
        postura: 'garantista',
        impactoCCJ: -8,
        impactoSenado: -5,
        impactoHarmoniaSTF: 12,
        descricao: 'Defende teses progressistas; pode gerar votos contrários na bancada conservadora.'
      },
      {
        id: 'op_costumes_3',
        texto: 'Compete à Corte examinar caso a caso a compatibilidade das normas com o catálogo de direitos fundamentais, sempre aberta a audiências públicas plurais.',
        postura: 'tecnica',
        impactoCCJ: 8,
        impactoSenado: 4,
        impactoHarmoniaSTF: 7,
        descricao: 'Resposta moderada que preserva a independência e reduz a tensão ideológica.'
      }
    ]
  },
  {
    tema: 'Independência da Magistratura & Relação com o Planalto',
    senadorNome: 'Sen. Davi Alcolumbre (Presidente da CCJ)',
    senadorPartido: 'UNIÃO',
    posicaoSenador: 'centrao',
    pergunta: 'Para encerrar os trabalhos desta Comissão: uma vez empossado na Suprema Corte com o predicado da vitaliciedade (Art. 95 da CF), qual será a sua conduta diante de eventuais pressões políticas ou pedidos vindos do Palácio do Planalto que o indicou?',
    opcoes: [
      {
        id: 'op_indep_1',
        texto: 'A indicação presidencial é a chancela de confiança, mas no momento da posse a lealdade exclusiva do Ministro passa a ser com a Constituição e com o povo.',
        postura: 'institucional',
        impactoCCJ: 20,
        impactoSenado: 10,
        impactoHarmoniaSTF: 12,
        descricao: 'Declaração republicana exemplar que coroa a aprovação na CCJ por aclamação dos senadores.'
      },
      {
        id: 'op_indep_2',
        texto: 'Atuarei com estrita obediência aos autos e às provas, impermeável a qualquer ingerência externa, venha do Executivo, do Legislativo ou da imprensa.',
        postura: 'tecnica',
        impactoCCJ: 16,
        impactoSenado: 8,
        impactoHarmoniaSTF: 10,
        descricao: 'Firmeza técnica inquestionável que garante ampla maioria favorável.'
      },
      {
        id: 'op_indep_3',
        texto: 'Manterei canal de interlocução aberto e harmônico com o Chefe do Poder Executivo para garantir a estabilidade do pacto federativo.',
        postura: 'governista',
        impactoCCJ: 4,
        impactoSenado: 0,
        impactoHarmoniaSTF: -5,
        descricao: 'A oposição vê com desconfiança o excesso de alinhamento com o Planalto.'
      }
    ]
  }
];

export function generateSabatinaQuestionsForJurist(jurist: Jurist): SabatinaPergunta[] {
  // Retorna as 5 perguntas constitucionais estruturadas da CCJ
  return POOL_SABATINA_PERGUNTAS.map((p, idx) => ({
    id: `sab_q_${idx + 1}`,
    senadorNome: p.senadorNome,
    senadorPartido: p.senadorPartido,
    posicaoSenador: p.posicaoSenador,
    tema: p.tema,
    pergunta: p.pergunta,
    opcoesResposta: p.opcoes.map(op => ({
      ...op,
      // Ajuste fino caso o jurista tenha perfil muito específico
      impactoCCJ: jurist.competencia >= 90 ? op.impactoCCJ + 2 : op.impactoCCJ,
      impactoSenado: jurist.reputacao >= 90 ? op.impactoSenado + 1 : op.impactoSenado
    }))
  }));
}
