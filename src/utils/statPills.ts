/**
 * Utility to parse complex buff/debuff strings into beautiful, scannable strategy-game stat pills.
 * E.g., "🤝 Mestre do Parlamento: +20 de relação inicial com o Presidente da Câmara..."
 * becomes: { label: "+20 Relação Congresso", icon: "🤝", original: "..." }
 */

export interface StatPillInfo {
  label: string;
  icon?: string;
  original: string;
}

export function parseToStatPill(text: string, type: 'buff' | 'debuff'): StatPillInfo {
  // Extract emoji at the start if present
  const emojiRegex = /^([\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}✊🚩🌹🤝💵📜📉💼📈🏢🛡️🚚🇧🇷🎓⚖️⚡🔍👮🚜💵💰🌱🗳️✊🏛️🌳🩺🚀🎯🏗️✈️🛒🛒🧬🌾📦🛒])\s*/u;
  const matchEmoji = text.match(emojiRegex);
  const emoji = matchEmoji ? matchEmoji[1] : undefined;
  
  // Clean text from leading emoji and whitespace
  let cleanText = text;
  if (emoji) {
    cleanText = cleanText.replace(emojiRegex, '').trim();
  }

  // Split by colon if present
  let title = '';
  let description = '';
  if (cleanText.includes(':')) {
    const parts = cleanText.split(':');
    title = parts[0].trim();
    description = parts.slice(1).join(':').trim();
  } else {
    title = cleanText;
  }

  // Look for numeric modifiers like "+20", "-15%", "+15", "+5%", "+0.2%", etc.
  const numberRegex = /([+-]?\d+(?:[.,]\d+)?%?)/;
  const matchNumber = description.match(numberRegex) || title.match(numberRegex);
  const numberStr = matchNumber ? matchNumber[1] : '';

  // Core subject extraction based on keywords
  let subject = title; // default to title
  const descLower = description.toLowerCase();
  const titleLower = title.toLowerCase();

  if (titleLower.includes('mestre do parlamento') || titleLower.includes('relação inicial') || descLower.includes('relação inicial') || descLower.includes('relação com o presidente')) {
    subject = 'Relação Congresso';
  } else if (titleLower.includes('fisiologia') || descLower.includes('emendas') || descLower.includes('negociação de emendas')) {
    subject = 'Custo de Emendas';
  } else if (titleLower.includes('trâmite') || descLower.includes('leis prioritárias') || descLower.includes('projetos de lei')) {
    subject = 'Aprovação de Leis';
  } else if (titleLower.includes('estigma') || titleLower.includes('rejeição') || descLower.includes('rejeição') || descLower.includes('popular base')) {
    subject = 'Rejeição Popular';
  } else if (titleLower.includes('faturas') || titleLower.includes('cargos') || descLower.includes('exigem cargos') || descLower.includes('ministérios')) {
    subject = 'Exigência de Cargos';
  } else if (titleLower.includes('confiança') || descLower.includes('mercado financeiro') || descLower.includes('faria lima')) {
    subject = 'Confiança do Mercado';
  } else if (titleLower.includes('eficiência') || descLower.includes('crescimento natural') || descLower.includes('pib')) {
    subject = 'Crescimento PIB';
  } else if (titleLower.includes('investimento') || descLower.includes('parcerias') || descLower.includes('ppp')) {
    subject = 'Atração de PPPs';
  } else if (titleLower.includes('tensão trabalhista') || descLower.includes('sindicatos')) {
    subject = 'Resistência Sindical';
  } else if (titleLower.includes('vigilância') || descLower.includes('fiscalizam') || descLower.includes('mpf')) {
    subject = 'Fiscalização de Contratos';
  } else if (titleLower.includes('lealdade da caserna') || descLower.includes('militares') || descLower.includes('segurança')) {
    subject = 'Apoio Militar';
  } else if (titleLower.includes('logística') || descLower.includes('desastres') || descLower.includes('crises')) {
    subject = 'Logística Federal';
  } else if (titleLower.includes('sentimento') || descLower.includes('interior') || descLower.includes('patriótico')) {
    subject = 'Adesão Regional';
  } else if (titleLower.includes('academia') || descLower.includes('professores') || descLower.includes('universidades')) {
    subject = 'Tensão com Academia';
  } else if (titleLower.includes('relação fria') || descLower.includes('stf') || descLower.includes('suprema corte')) {
    subject = 'Harmonia STF';
  } else if (titleLower.includes('esquerda') || descLower.includes('oposição') || descLower.includes('progressistas')) {
    subject = 'Frente Oposicionista';
  } else if (titleLower.includes('blindagem') || descLower.includes('sindicatos') || descLower.includes('operários')) {
    subject = 'Blindagem Sindical';
  } else if (titleLower.includes('justiça') || descLower.includes('classe d/e')) {
    subject = 'Apoio Popular (D/E)';
  } else if (titleLower.includes('imunidade') || descLower.includes('paralisações') || descLower.includes('greves')) {
    subject = 'Imunidade a Greves';
  } else if (titleLower.includes('pânico') || descLower.includes('faria lima') || descLower.includes('investidores')) {
    subject = 'Pânico do Mercado';
  } else if (titleLower.includes('hostilidade') || descLower.includes('agro') || descLower.includes('agronegócio')) {
    subject = 'Resistência do Agro';
  } else if (titleLower.includes('isolamento') || descLower.includes('parlamentar') || descLower.includes('congresso')) {
    subject = 'Governabilidade Inicial';
  } else if (titleLower.includes('base social') || descLower.includes('populares')) {
    subject = 'Apoio Popular';
  } else if (titleLower.includes('funcionalismo') || descLower.includes('servidores')) {
    subject = 'Apoio do Funcionalismo';
  } else if (titleLower.includes('estímulo') || descLower.includes('emprego') || descLower.includes('vagas')) {
    subject = 'Geração de Emprego';
  } else if (titleLower.includes('desconfiança') || descLower.includes('fiscal') || descLower.includes('contas')) {
    subject = 'Desconfiança Fiscal';
  } else if (titleLower.includes('fricção') || descLower.includes('ruralista')) {
    subject = 'Fricção com Agro';
  } else if (titleLower.includes('pressão orçamentária') || descLower.includes('reajustes') || descLower.includes('benefícios')) {
    subject = 'Pressão de Custeio';
  } else if (titleLower.includes('diálogo') || descLower.includes('advogados') || descLower.includes('governadores')) {
    subject = 'Pacto Federativo';
  } else if (titleLower.includes('frente ampla') || descLower.includes('coalizões') || descLower.includes('centro')) {
    subject = 'Coalizão do Centro';
  } else if (titleLower.includes('fogo cruzado') || descLower.includes('concessões')) {
    subject = 'Crítica de Extremos';
  } else if (titleLower.includes('teto fiscal') || descLower.includes('contas') || descLower.includes('orçamento')) {
    subject = 'Controle do Teto';
  } else if (titleLower.includes('cautela') || descLower.includes('agro')) {
    subject = 'Alinhamento com Agro';
  } else if (titleLower.includes('governabilidade de ferro') || descLower.includes('base fiel')) {
    subject = 'Governabilidade Fiel';
  } else if (titleLower.includes('fidelidade cega') || descLower.includes('ministérios')) {
    subject = 'Fidelidade de Base';
  } else if (titleLower.includes('lealdade do centrão') || descLower.includes('barganha')) {
    subject = 'Estabilidade Centrão';
  } else if (titleLower.includes('rejeição ideológica') || descLower.includes('esquerda') || descLower.includes('direita')) {
    subject = 'Resistência Oposicionista';
  } else if (titleLower.includes('auditoria permanente') || descLower.includes('mpf') || descLower.includes('tcu')) {
    subject = 'Auditoria MPF/TCU';
  } else if (titleLower.includes('dependência fiscal') || descLower.includes('receita') || descLower.includes('arrecadação')) {
    subject = 'Dependência Arrecadação';
  } else if (titleLower.includes('apoio das elites') || descLower.includes('classe a/b')) {
    subject = 'Apoio Elites (A/B)';
  } else if (titleLower.includes('responsabilidade') || descLower.includes('inflação') || descLower.includes('selic')) {
    subject = 'Controle de Juros';
  } else if (titleLower.includes('revolução digital') || descLower.includes('tecnologia') || descLower.includes('startups')) {
    subject = 'Apoio Startups/TI';
  } else if (titleLower.includes('rejeição das bases') || descLower.includes('sindicatos')) {
    subject = 'Aversão Sindical';
  } else if (titleLower.includes('risco de recessão') || descLower.includes('crédito')) {
    subject = 'Risco de Liquidez';
  } else if (titleLower.includes('custo de governabilidade') || descLower.includes('frente ampla')) {
    subject = 'Custo Frente Ampla';
  } else if (titleLower.includes('rejeição conservadora') || descLower.includes('evangélicos')) {
    subject = 'Oposição Conservadora';
  } else if (titleLower.includes('resistência empresarial') || descLower.includes('impostos')) {
    subject = 'Resistência Empresarial';
  } else if (titleLower.includes('fuga de capitais') || descLower.includes('juros') || descLower.includes('capital')) {
    subject = 'Risco Fuga de Capitais';
  } else if (titleLower.includes('rejeição progressista') || descLower.includes('academia') || descLower.includes('direitos')) {
    subject = 'Oposição Progressista';
  } else if (titleLower.includes('resistência sindical') || descLower.includes('privatizações')) {
    subject = 'Tensão Sindical';
  } else if (titleLower.includes('risco de greves') || descLower.includes('servidores')) {
    subject = 'Ameaça de Greves';
  } else if (titleLower.includes('diplomacia') || descLower.includes('chancelarias') || descLower.includes('exterior')) {
    subject = 'Relações Exteriores';
  } else if (titleLower.includes('fundo constitucional') || descLower.includes('segurança')) {
    subject = 'Orçamento Segurança';
  } else if (titleLower.includes('rigidez') || descLower.includes('ministros')) {
    subject = 'Rigidez de Gestão';
  } else if (titleLower.includes('fome de emendas') || descLower.includes('centrão')) {
    subject = 'Demanda de Emendas';
  } else if (titleLower.includes('patrimonialismo') || descLower.includes('cargos')) {
    subject = 'Pressão por Cargos';
  } else if (titleLower.includes('fidelidade comprada') || descLower.includes('voto')) {
    subject = 'Custo do Voto Base';
  } else if (titleLower.includes('fidelidade ideológica') || descLower.includes('base')) {
    subject = 'Lealdade de Bancada';
  } else if (titleLower.includes('desconfiança do centrão') || descLower.includes('parlamento')) {
    subject = 'Fricção com Centrão';
  } else if (titleLower.includes('pressão sindical') || descLower.includes('greves')) {
    subject = 'Risco de Greve Geral';
  } else if (titleLower.includes('defesa do consumidor') || descLower.includes('preços')) {
    subject = 'Estabilidade de Preços';
  } else if (titleLower.includes('desoneração') || descLower.includes('imposto')) {
    subject = 'Desoneração Geral';
  } else if (titleLower.includes('risco inflacionário') || descLower.includes('crédito')) {
    subject = 'Risco de Inflação';
  } else if (titleLower.includes('burocracia') || descLower.includes('licenciamento') || descLower.includes('obras')) {
    subject = 'Custo de Licenciamento';
  } else if (titleLower.includes('fuga de cérebros') || descLower.includes('pesquisa')) {
    subject = 'Fuga de Talentos';
  } else if (titleLower.includes('responsabilidade fiscal') || descLower.includes('teto')) {
    subject = 'Controle do Teto';
  } else if (titleLower.includes('credibilidade') || descLower.includes('investidores') || descLower.includes('rating')) {
    subject = 'Atração de Investimentos';
  } else if (titleLower.includes('concessões de infraestrutura') || descLower.includes('concessões')) {
    subject = 'Concessões Privadas';
  } else if (titleLower.includes('austeridade rígida') || descLower.includes('serviços')) {
    subject = 'Austeridade Pública';
  } else if (titleLower.includes('desigualdade') || descLower.includes('pobreza')) {
    subject = 'Fricção de Desigualdade';
  } else if (titleLower.includes('tensão federativa') || descLower.includes('governadores')) {
    subject = 'Tensão Federativa';
  } else if (titleLower.includes('diálogo federativo') || descLower.includes('governadores')) {
    subject = 'Pacto Federativo';
  } else if (titleLower.includes('crédito subsidiado') || descLower.includes('bndes')) {
    subject = 'Crédito BNDES';
  } else if (titleLower.includes('mobilização') || descLower.includes('rua') || descLower.includes('manifestações')) {
    subject = 'Mobilização de Rua';
  } else if (titleLower.includes('exigência') || descLower.includes('centrão')) {
    subject = 'Exigência de Cargos';
  }

  // Create clean label matching exact strategic game requirements
  let finalLabel = '';
  if (numberStr) {
    // Combine number with the matched subject
    finalLabel = `${numberStr} ${subject}`;
  } else {
    // If no explicit number, prefix with +/- to indicate state direction
    const cleanLower = text.toLowerCase();
    const isNegativeEffect = cleanLower.includes('reduz') || cleanLower.includes('menos') || cleanLower.includes('queda') || cleanLower.includes('dificuldade') || cleanLower.includes('rejeição') || cleanLower.includes('tensão') || cleanLower.includes('isolamento') || cleanLower.includes('desconfiança') || cleanLower.includes('fricção') || cleanLower.includes('fuga') || cleanLower.includes('risco');
    
    if (type === 'buff') {
      if (isNegativeEffect) {
        finalLabel = `-${subject}`;
      } else {
        finalLabel = `+${subject}`;
      }
    } else {
      // Debuff
      if (isNegativeEffect) {
        finalLabel = `+${subject}`;
      } else {
        finalLabel = `-${subject}`;
      }
    }
  }

  // Clean double signs if they happen
  finalLabel = finalLabel.replace(/^[+-]{2,}/, (m) => m[0]);

  // Trim to keep elegant in dense game interfaces
  if (finalLabel.length > 25) {
    finalLabel = finalLabel.slice(0, 23) + '...';
  }

  return {
    label: finalLabel,
    icon: emoji,
    original: text
  };
}
