import { MonthlyDecision } from '../types';

export const POOL_DECISIONS: MonthlyDecision[] = [
  {
    id: 'crise_combustiveis',
    titulo: 'Disparada do Petróleo e Preço do Diesel',
    subtitulo: 'Petrobras anuncia reajuste de +18% após tensão no Oriente Médio',
    categoria: 'economia',
    origem: 'Ministério de Minas e Energia & Lideranças de Caminhoneiros',
    urgencia: 'alta',
    descricao: 'O barril de petróleo atingiu US$ 95. A alta do diesel ameaça inflacionar o frete dos alimentos e os caminhoneiros ameaçam travar as rodovias federais. O que fazer?',
    opcoes: [
      {
        id: 'subsídio_combustivel',
        texto: 'Criar subsídio federal temporário e zerar impostos federais sobre o diesel',
        efeitoDescricao: 'Custo fiscal de R$ 12 bilhões; agrada caminhoneiros e reduz inflação imediata, mas estressa o Tesouro e a Faria Lima.',
        efeitos: {
          orcamento: -12,
          inflacao: -0.6,
          popularidade: 5,
          mercado: -6,
          empresarios: 4,
          operarios: 6,
          agro: 8,
          classes: { classe_c: 6, classe_de: 8, classe_ab: -4 }
        }
      },
      {
        id: 'interferir_petrobras',
        texto: 'Pressionar o Conselho da Petrobras a congelar preços e mudar a diretoria',
        efeitoDescricao: 'Ações da Petrobras despencam (-15%); o mercado entra em pânico, mas os preços na bomba não sobem.',
        efeitos: {
          inflacao: -0.8,
          popularidade: 8,
          mercado: -18,
          empresarios: -12,
          operarios: 10,
          advogados: -6,
          dolar: 0.18,
          classes: { classe_c: 8, classe_de: 12, classe_ab: -10 }
        }
      },
      {
        id: 'livre_mercado',
        texto: 'Manter a paridade internacional de preços (PPI) e deixar o mercado ajustar',
        efeitoDescricao: 'Mercado elogia ortodoxia fiscal; a inflação sobe +1.2%, popularidade cai e caminhoneiros protestam.',
        efeitos: {
          inflacao: 1.2,
          popularidade: -8,
          mercado: 12,
          empresarios: 6,
          operarios: -10,
          agro: -6,
          classes: { classe_c: -8, classe_de: -12, classe_ab: 6 }
        }
      }
    ]
  },
  {
    id: 'pressao_centrao_ministerio',
    titulo: 'Ultimato do Bloco Parlamentar do Centrão',
    subtitulo: 'Líderes da Câmara exigem comando da Caixa Econômica e do Ministério da Saúde',
    categoria: 'politica',
    origem: 'Presidência da Câmara dos Deputados',
    urgencia: 'alta',
    descricao: 'O Presidente da Câmara avisa nos bastidores: ou o governo entrega a vice-presidência de fundos e a pasta da Saúde para os indicados partidários, ou nenhuma MP do governo será votada.',
    opcoes: [
      {
        id: 'ceder_centrao',
        texto: 'Entregar os cargos pedidos e selar aliança formal com o Centrão',
        efeitoDescricao: 'Garante +45 votos fiéis no plenário; melhora governabilidade, mas a imprensa denuncia loteamento e a ala ideológica protesta.',
        efeitos: {
          baseCongresso: 45,
          relacaoCentrao: 25,
          popularidade: -4,
          orcamento: -6,
          classes: { classe_ab: -8 }
        }
      },
      {
        id: 'contraproposta_emendas',
        texto: 'Recusar a Saúde, mas liberar R$ 8 bilhões em Emendas Parlamentares Extras',
        efeitoDescricao: 'Mantém ministros técnicos; custa caro aos cofres públicos, mas apazigua temporariamente a Câmara.',
        efeitos: {
          orcamento: -8,
          baseCongresso: 25,
          relacaoCentrao: 10,
          mercado: -4
        }
      },
      {
        id: 'peitar_congresso',
        texto: 'Fazer pronunciamento em cadeia nacional denunciando a chantagem política',
        efeitoDescricao: 'Gera comoção popular nas redes sociais (+10% aprovação), mas a Câmara paralisa todas as votações e ameaça CPI.',
        efeitos: {
          popularidade: 10,
          baseCongresso: -35,
          relacaoCentrao: -40,
          classes: { classe_ab: 6, classe_c: 10, classe_de: 12 }
        }
      }
    ]
  },
  {
    id: 'seca_queimadas_amazonia',
    titulo: 'Crise Climática e Queimadas no Pantanal e Amazônia',
    subtitulo: 'União Europeia ameaça suspender acordo comercial com o Mercosul',
    categoria: 'crise',
    origem: 'Ministério do Meio Ambiente & Itamaraty',
    urgencia: 'alta',
    descricao: 'Seca histórica e queimadas criminosas cobrem capitais com fumaça tóxica. O chanceler alemão e o presidente francês exigem medidas imediatas sob pena de boicote à carne e soja brasileiras.',
    opcoes: [
      {
        id: 'operacao_exercito_ibama',
        texto: 'Decretar Garantia da Lei e da Ordem (GLO) com Exército e multas pesadas do Ibama',
        efeitoDescricao: 'Custo de R$ 3,5 bilhões; estanca desmatamento, salva imagem internacional no exterior, mas irrita produtores rurais.',
        efeitos: {
          orcamento: -3.5,
          popularidade: 4,
          agro: -12,
          mercado: 6,
          regioes: { norte: -4, centro_oeste: -8, sudeste: 6 }
        }
      },
      {
        id: 'fundo_internacional',
        texto: 'Cobrar R$ 20 bilhões do Fundo Amazônia e pedir doações aos países ricos',
        efeitoDescricao: 'Atrai recursos externos; alivia orçamento federal e projeta liderança diplomática global.',
        efeitos: {
          orcamento: 5,
          popularidade: 6,
          dolar: -0.10,
          regioes: { norte: 8 }
        }
      },
      {
        id: 'minimizar_criticas',
        texto: 'Afirmar que as queimadas são fenômeno natural de estiagem e defender soberania',
        efeitoDescricao: 'Agrada a base conservadora e o agronegócio, mas o acordo Mercosul-UE é travado e atrai sanções europeias.',
        efeitos: {
          agro: 15,
          evangelicos: 8,
          popularidade: -6,
          mercado: -8,
          classes: { classe_ab: -10 }
        }
      }
    ]
  },
  {
    id: 'reajuste_servidores_greve',
    titulo: 'Ameaça de Greve Geral dos Servidores Federais',
    subtitulo: 'Auditores da Receita, PF, Banco Central e professores das federais exigem +15%',
    categoria: 'social',
    origem: 'Ministério da Gestão e Inovação em Serviços Públicos',
    urgencia: 'media',
    descricao: 'Os sindicatos do funcionalismo público federal exigem recomposição salarial imediata das perdas inflacionárias acumuladas. O impacto estimado na folha é de R$ 22 bilhões ao ano.',
    opcoes: [
      {
        id: 'conceder_reajuste_integral',
        texto: 'Conceder reajuste integral de 15% parcelado em 2 anos',
        efeitoDescricao: 'Evita paralisação dos serviços públicos e agrada servidores e sindicatos; aumenta despesa obrigatória e estressa o teto fiscal.',
        efeitos: {
          orcamento: -22,
          sindicatos: 25,
          servidores: 30,
          mercado: -10,
          popularidade: 2
        }
      },
      {
        id: 'aumento_moderado_beneficios',
        texto: 'Oferecer reajuste linear de 6% e aumento de 50% no auxílio-alimentação',
        efeitoDescricao: 'Solução de compromisso (custo de R$ 8 bi); a maioria das categorias aceita com ressalvas.',
        efeitos: {
          orcamento: -8,
          servidores: 10,
          sindicatos: 8,
          mercado: 2,
          popularidade: 1
        }
      },
      {
        id: 'negar_aumento',
        texto: 'Negar qualquer reajuste alegando teto orçamentário e responsabilidade fiscal',
        efeitoDescricao: 'Mercado financeiro aplaude a austeridade; os auditores e professores entram em greve e filas travam alfândegas e aeroportos.',
        efeitos: {
          mercado: 14,
          servidores: -35,
          sindicatos: -30,
          popularidade: -7,
          pib: -0.2
        }
      }
    ]
  },
  {
    id: 'embate_banco_central_selic',
    titulo: 'Conflito Institucional sobre a Taxa de Juros (Selic)',
    subtitulo: 'Banco Central mantém juros em 12,5% e o governo quer aceleração da economia',
    categoria: 'economia',
    origem: 'Palácio do Planalto vs Diretoria do Banco Central',
    urgencia: 'media',
    descricao: 'Com a inflação controlada em 4%, a taxa de juros real do Brasil é uma das mais altas do mundo. A Fazenda quer corte imediato para estimular o emprego, mas o presidente do BC prega cautela.',
    opcoes: [
      {
        id: 'atacar_bc_publicamente',
        texto: 'Criticar publicamente a diretoria do BC em discursos e comícios',
        efeitoDescricao: 'Mobiliza eleitores contra o "rentismo"; causa ruído no câmbio (dólar sobe), mas coloca o Copom sob pressão popular.',
        efeitos: {
          popularidade: 6,
          mercado: -12,
          dolar: 0.15,
          classes: { classe_de: 8, classe_c: 4 }
        }
      },
      {
        id: 'negociar_meta_inflacao',
        texto: 'Alinhar com o Conselho Monetário Nacional uma meta de inflação contínua de 3%',
        efeitoDescricao: 'Medida técnica e institucional; o BC sinaliza queda gradual de 0,50 p.p. na próxima reunião sem solavancos.',
        efeitos: {
          mercado: 10,
          selic: -0.5,
          pib: 0.3,
          dolar: -0.08
        }
      },
      {
        id: 'indicar_diretores_desenvolvimentistas',
        texto: 'Aproveitar vacâncias para indicar economistas heterodoxos na diretoria do BC',
        efeitoDescricao: 'Altera correlação de forças interna no Copom a médio prazo; o Senado aprova após sabatina tensa.',
        efeitos: {
          baseCongresso: -5,
          mercado: -5,
          selic: -0.75,
          pib: 0.4
        }
      }
    ]
  },
  {
    id: 'escandalo_corrupcao_estatal',
    titulo: 'Operação da Polícia Federal em Empresa Estatal',
    subtitulo: 'Investigação aponta desvio em contratos de obras geridos por indicados do Centrão',
    categoria: 'crise',
    origem: 'Superintendência da Polícia Federal & Procuradoria Geral da República',
    urgencia: 'alta',
    descricao: 'A PF cumpre mandados de busca e apreensão na sede da estatal e na casa do diretor indicado por partido da base. A oposição na Câmara colhe assinaturas para abrir uma CPI urgente.',
    opcoes: [
      {
        id: 'demitir_todos_investigados',
        texto: 'Demitir sumariamente todos os envolvidos e apoiar publicamente a apuração da PF',
        efeitoDescricao: 'Preserva a biografia do governo (+8% aprovação geral), mas enfurece o partido do Centrão atingido (-25 votos).',
        efeitos: {
          popularidade: 8,
          baseCongresso: -25,
          relacaoCentrao: -20,
          classes: { classe_ab: 12, classe_c: 8 }
        }
      },
      {
        id: 'abafar_cpi_com_emendas',
        texto: 'Negociar com os líderes partidários para retirar assinaturas da CPI usando emendas',
        efeitoDescricao: 'Custo de R$ 4 bilhões em liberação de emendas; a CPI é barrada, mas a imprensa publica que o governo blindou corruptos.',
        efeitos: {
          orcamento: -4,
          popularidade: -8,
          baseCongresso: 15,
          classes: { classe_ab: -14, classe_c: -8 }
        }
      },
      {
        id: 'trocar_comando_pf',
        texto: 'Trocar o delegado da diretoria de combate à corrupção da PF',
        efeitoDescricao: 'Crise institucional gravíssima; o STF reage, a OAB publica nota de repúdio e o risco de impeachment dispara.',
        efeitos: {
          popularidade: -15,
          relacaoSTF: -30,
          mercado: -14,
          classes: { classe_ab: -20, classe_c: -15, classe_de: -10 }
        }
      }
    ]
  },
  {
    id: 'crise_hospitais_dengue',
    titulo: 'Epidemia Nacional de Dengue e Sobrecarga do SUS',
    subtitulo: 'Casos batem recorde em 18 estados; leitos de UTI e UPAs em colapso',
    categoria: 'crise',
    origem: 'Ministério da Saúde & Conselho Nacional de Secretários de Saúde (CONASS)',
    urgencia: 'alta',
    descricao: 'Com as temperaturas elevadas e chuvas fortes, o mosquito transmissor se espalhou por capitais e interior. Governadores pedem socorro federal urgente.',
    opcoes: [
      {
        id: 'compra_em_massa_vacinas',
        texto: 'Liberar crédito extraordinário de R$ 5 bilhões para compra global de vacinas e UPAs móveis',
        efeitoDescricao: 'Socorre rapidamente a população; vacinação é acelerada e a popularidade na saúde sobe fortemente.',
        efeitos: {
          orcamento: -5,
          popularidade: 9,
          classes: { classe_de: 14, classe_c: 10 },
          regioes: { sudeste: 8, centro_oeste: 8, sul: 6 }
        }
      },
      {
        id: 'campanha_fumace_exercito',
        texto: 'Convocar as Forças Armadas para mutirão de combate aos focos e distribuição de repelentes',
        efeitoDescricao: 'Custo baixo (R$ 800 milhões); boa repercussão visual na TV, com alívio gradual nos postos de saúde.',
        efeitos: {
          orcamento: -0.8,
          popularidade: 4,
          militares_seguranca: 10,
          classes: { classe_de: 6, classe_c: 4 }
        }
      },
      {
        id: 'repassar_responsabilidade_estados',
        texto: 'Declarar que o controle de vetores é competência exclusiva dos prefeitos e governadores',
        efeitoDescricao: 'Economiza recursos do Tesouro, mas os prefeitos e governadores atacam o Planalto e a oposição ganha discurso.',
        efeitos: {
          popularidade: -10,
          classes: { classe_de: -12, classe_c: -8 },
          regioes: { sudeste: -10, centro_oeste: -12 }
        }
      }
    ]
  },
  {
    id: 'acordo_comercial_brics_china',
    titulo: 'Megaprojeto de Investimento Ferroviário com a China',
    subtitulo: 'Pequim oferece US$ 25 bilhões para financiar a Ferrovia Transoceânica',
    categoria: 'internacional',
    origem: 'Embaixada Chinesa & Ministério dos Transportes',
    urgencia: 'media',
    descricao: 'A ferrovia ligará o Centro-Oeste brasileiro ao litoral peruano, barateando o escoamento de grãos para a Ásia. No entanto, o governo dos Estados Unidos adverte contra o aumento da influência chinesa.',
    opcoes: [
      {
        id: 'assinar_megaprojeto',
        texto: 'Assinar o memorando bilateral integral com transferência de tecnologia',
        efeitoDescricao: 'Boom de investimentos de US$ 25 bi em infraestrutura; agrada agro e gera empregos, mas gera atrito diplomático com Washington.',
        efeitos: {
          pib: 1.2,
          unemployment: -0.8,
          agro: 18,
          mercado: 8,
          popularidade: 7
        }
      },
      {
        id: 'fazer_leilao_internacional',
        texto: 'Abrir concessão via leilão na B3 com concorrência para consórcios ocidentais e asiáticos',
        efeitoDescricao: 'Equilíbrio geopolítico; processo mais demorado, mas com ampla segurança jurídica e aprovação do mercado financeiro.',
        efeitos: {
          mercado: 12,
          pib: 0.6,
          confiancaEmpresarial: 10
        }
      },
      {
        id: 'recusar_projeto',
        texto: 'Recusar o acordo para priorizar o alinhamento exclusivo com EUA e OCDE',
        efeitoDescricao: 'Elogiado por investidores americanos; perde oportunidade de ouro na infraestrutura e desaponta os produtores de soja.',
        efeitos: {
          agro: -15,
          pib: -0.3,
          popularidade: -4,
          empresarios: -6,
          operarios: -8
        }
      }
    ]
  },
  {
    id: 'piso_nacional_professores',
    titulo: 'Piso Salarial do Magistério & Verbas Universitárias',
    subtitulo: 'Sindicatos de Professores e Reitores exigem cumprimento da Lei do Piso e 10% do PIB na Educação',
    categoria: 'social',
    origem: 'Ministério da Educação & CNTE',
    urgencia: 'alta',
    descricao: 'Educadores de todo o Brasil organizam caravana em Brasília exigindo reajuste do piso da educação básica e desbloqueio de bolsas de pesquisa (Capes e CNPq). Governadores alertam que quebrarão sem repasses federais.',
    opcoes: [
      {
        id: 'reajuste_educacao_integral',
        texto: 'Garantir reajuste integral de 18% do piso e criar Fundo Extraordinário para o Fundeb',
        efeitoDescricao: 'Custo de R$ 16 bilhões; euforia total entre professores e estudantes (+28% apoio), mas pressiona as contas públicas.',
        efeitos: {
          orcamento: -16,
          professores: 28,
          servidores: 15,
          popularidade: 9,
          mercado: -8,
          classes: { classe_c: 12, classe_de: 14, classe_ab: -6 }
        }
      },
      {
        id: 'valorizacao_meritocracia',
        texto: 'Vincular novos repasses ao IDEB e premiar escolas com melhor desempenho',
        efeitoDescricao: 'Agrada empresários da educação e classe média (+10%), mas sindicatos de professores acusam o modelo de punitivo.',
        efeitos: {
          orcamento: -6,
          professores: -12,
          empresarios: 15,
          mercado: 6,
          classes: { classe_ab: 10, classe_c: 6 }
        }
      },
      {
        id: 'contingenciar_educacao',
        texto: 'Congelar novos repasses e priorizar estritamente o cumprimento do superávit primário',
        efeitoDescricao: 'Faria Lima aplaude responsabilidade fiscal; universidades anunciam cortes e protestos tomam avenidas.',
        efeitos: {
          professores: -35,
          servidores: -20,
          popularidade: -12,
          mercado: 14,
          classes: { classe_c: -10, classe_de: -15, classe_ab: 8 }
        }
      }
    ]
  },
  {
    id: 'regulamentacao_aplicativos_trabalhistas',
    titulo: 'Regulamentação do Trabalho em Aplicativos e Plataformas',
    subtitulo: 'Entregadores e motoristas exigem previdência e remuneração mínima por hora trabalhada',
    categoria: 'social',
    origem: 'Ministério do Trabalho & Centrais Sindicais',
    urgencia: 'media',
    descricao: 'Mais de 1,5 milhão de brasileiros trabalham em plataformas digitais sem qualquer cobertura do INSS ou seguro acidente. As Big Techs ameaçam suspender serviços se houver vínculo CLT estrito.',
    opcoes: [
      {
        id: 'regime_especial_inss',
        texto: 'Criar regime previdenciário específico com contribuição compartilhada (empresas 20%, trabalhador 7.5%)',
        efeitoDescricao: 'Solução equilibrada de consenso; garante direitos previdenciários aos operários e trabalhadores autônomos.',
        efeitos: {
          operarios: 22,
          sindicatos: 18,
          empresarios: -5,
          popularidade: 8,
          classes: { classe_c: 8, classe_de: 12 }
        }
      },
      {
        id: 'enquadramento_clt_rigido',
        texto: 'Exigir registro em carteira profissional CLT plena com férias, 13º e FGTS',
        efeitoDescricao: 'Sindicatos e operários celebram conquista histórica (+28%), mas plataformas aumentam tarifas em 40% e classe média reclama.',
        efeitos: {
          operarios: 28,
          sindicatos: 25,
          empresarios: -22,
          mercado: -12,
          classes: { classe_de: 10, classe_c: -8, classe_ab: -14 }
        }
      },
      {
        id: 'livre_contratacao_autonoma',
        texto: 'Manter modelo de microempreendedor autônomo sem ônus regulatório para as empresas',
        efeitoDescricao: 'Mercado e empresas de tecnologia comemoram (+18%), mas movimentos trabalhistas e operários convocam greve geral.',
        efeitos: {
          empresarios: 20,
          mercado: 12,
          operarios: -25,
          sindicatos: -30,
          classes: { classe_ab: 10, classe_de: -12 }
        }
      }
    ]
  },
  {
    id: 'crise_constitucional_stf_oab',
    titulo: 'Pacto Institucional pela Segurança Jurídica e Estado de Direito',
    subtitulo: 'OAB e STF pedem diálogo com o Planalto após projetos no Congresso que limitam decisões monocráticas',
    categoria: 'politica',
    origem: 'Conselho Federal da OAB & Supremo Tribunal Federal',
    urgencia: 'alta',
    descricao: 'Tensão entre os Três Poderes atinge pico histórico. Juristas, advogados e ministros do STF cobram postura firme do Presidente da República em defesa das garantias constitucionais e respeito às prerrogativas.',
    opcoes: [
      {
        id: 'firmar_pacto_republicano',
        texto: 'Convidar chefes de Poderes e a OAB para assinar o Pacto da Estabilidade Democrática',
        efeitoDescricao: 'Advogados, juízes e mercado elogiam a maturidade política (+28% apoio jurídico); reduz risco-país.',
        efeitos: {
          advogados: 28,
          relacaoSTF: 25,
          mercado: 10,
          popularidade: 6,
          classes: { classe_ab: 12, classe_c: 8 }
        }
      },
      {
        id: 'apoiar_freios_congresso',
        texto: 'Apoiar publicamente a PEC do Congresso que limita decisões de ministros do Supremo',
        efeitoDescricao: 'Garante simpatia da base parlamentar e conservadora (+25 deputados), mas entra em rota de colisão direta com a OAB e STF.',
        efeitos: {
          baseCongresso: 25,
          advogados: -24,
          relacaoSTF: -35,
          evangelicos: 14,
          classes: { classe_ab: -8 }
        }
      },
      {
        id: 'neutralidade_prudente',
        texto: 'Adotar posição neutra declarando que o Congresso é soberano para legislar',
        efeitoDescricao: 'Evita desgastes imediatos, mas passa imagem de governo omisso perante as tensões institucionais.',
        efeitos: {
          advogados: 2,
          relacaoSTF: 0,
          popularidade: -2
        }
      }
    ]
  },
  {
    id: 'guerra_fria_tecnologica',
    titulo: 'Guerra Fria Tecnológica: EUA vs China',
    subtitulo: 'Tensão geopolítica exige posicionamento do Brasil sobre a infraestrutura do 5G/6G',
    categoria: 'internacional',
    origem: 'Itamaraty e Ministério das Comunicações',
    urgencia: 'alta',
    descricao: 'Os Estados Unidos pressionam o governo brasileiro a banir equipamentos de telecomunicação chineses por motivos de segurança. A China avisa que o veto cancelará contratos bilaterais de compra de soja e carne.',
    opcoes: [
      {
        id: 'alinhamento_eua_chips',
        texto: 'Alinhar-se aos EUA: banir fornecedores chineses das redes estratégicas',
        efeitoDescricao: 'Melhora relação com Washington (+25 EUA), mas reduz com a China (-35 China) e derruba PIB de commodities agro (-0.4%).',
        efeitos: {
          popularidade: -3,
          pib: -0.4,
          mercado: 4,
          agro: -8,
          classes: { classe_ab: 4 }
        }
      },
      {
        id: 'alinhamento_china_infra',
        texto: 'Alinhar-se à China: rejeitar pressão americana e acolher tecnologia chinesa',
        efeitoDescricao: 'Fortalece comércio com Pequim (+25 China), mas abala a confiança de Washington (-30 EUA) e causa estresse no mercado.',
        efeitos: {
          pib: 0.3,
          popularidade: -2,
          mercado: -8,
          agro: 10,
          classes: { classe_ab: -6 }
        }
      },
      {
        id: 'neutralidade_republicana',
        texto: 'Neutralidade Pragmática: manter licitações abertas a todos com fiscalização técnica',
        efeitoDescricao: 'Diplomacia elogia equilíbrio (+10 com ambos), mas desagrada facções radicais pró-EUA e pró-China no agronegócio.',
        efeitos: {
          popularidade: 2,
          pib: 0.1,
          agro: 2
        }
      }
    ]
  },
  {
    id: 'crise_cambial_argentina',
    titulo: 'Crise Cambial e Hiperinflação na Argentina',
    subtitulo: 'Parceiro comercial vizinho solicita linha de crédito emergencial e suspensão de tarifas',
    categoria: 'internacional',
    origem: 'Embaixada da Argentina em Brasília',
    urgencia: 'alta',
    descricao: 'A Argentina enfrenta escassez brutal de reservas internacionais e solicita financiamento do BNDES para exportadores brasileiros. Industriais paulistas pressionam por auxílio para evitar falências no polo automotivo.',
    opcoes: [
      {
        id: 'socorrer_argentina',
        texto: 'Liberar linha de crédito do BNDES de R$ 3 bilhões para garantir exportações brasileiras',
        efeitoDescricao: 'Salva indústrias nacionais exportadoras (+8 confiança), mas o mercado critica a aventura fiscal e a oposição denuncia "financiamento de ditaduras".',
        efeitos: {
          orcamento: -3,
          baseCongresso: -10,
          mercado: -6,
          empresarios: 10,
          popularidade: -2
        }
      },
      {
        id: 'priorizar_industria_interna',
        texto: 'Negar ajuda internacional e focar na concessão de incentivos fiscais internos',
        efeitoDescricao: 'Agradará o mercado por cautela fiscal (+12 mercado), mas destrói pontes diplomáticas com Buenos Aires (-30 Argentina).',
        efeitos: {
          mercado: 12,
          popularidade: 4,
          pib: -0.1,
          classes: { classe_ab: 6 }
        }
      }
    ]
  },
  {
    id: 'embargo_verde_europa',
    titulo: 'Ultimato Verde da União Europeia',
    subtitulo: 'Bruxelas ameaça embargar importações de carne e soja por pendências ambientais',
    categoria: 'internacional',
    origem: 'Comissão Europeia',
    urgencia: 'alta',
    descricao: 'A União Europeia ativou uma cláusula de barreira alegando que o Brasil descumpriu metas de desmatamento na Amazônia e no Cerrado. O agronegócio brasileiro exige retaliação tarifária imediata.',
    opcoes: [
      {
        id: 'dobrar_fiscalizacao_ambiental',
        texto: 'Ceder às exigências: lançar pacote de tolerância zero ao desmatamento com R$ 1.5 Bi de custeio',
        efeitoDescricao: 'Melhora relação com a Europa (+30 UE), mas enfurece a bancada do agro no Congresso (-30 deputados de apoio).',
        efeitos: {
          orcamento: -1.5,
          baseCongresso: -30,
          popularidade: 5,
          classes: { classe_ab: 8, classe_c: 2 }
        }
      },
      {
        id: 'retaliar_tarifas_europa',
        texto: 'Retaliar: aplicar tarifaço alfandegário de 20% sobre produtos industriais europeus importados',
        efeitoDescricao: 'Agradará produtores nacionais e a bancada ruralista (+15 deputados), mas eleva inflação de importados (+0.6%) e inicia guerra comercial (-40 UE).',
        efeitos: {
          baseCongresso: 15,
          inflacao: 0.6,
          popularidade: -4,
          mercado: -8,
          classes: { classe_ab: -10 }
        }
      }
    ]
  }
];
