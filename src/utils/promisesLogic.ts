import { GameState, CampaignPromise } from '../types';

export interface PromiseEvaluationResult {
  progress: number;
  currentVal: number;
  targetVal: number;
  displayValue: string;
  isMet: boolean;
  ongoingEffect: string;
}

/**
 * Calculates current progress, display value and target completion for any campaign promise / strategic axis.
 */
export function evaluatePromise(p: CampaignPromise | any, st: GameState): PromiseEvaluationResult {
  let currentVal = 0;
  let targetVal = p.alvo || 1;
  let progress = 0;
  let displayValue = '';
  let ongoingEffect = '';

  const tipo = p.tipo;

  switch (tipo) {
    case 'pib':
      currentVal = st.economia.pibGrowth;
      progress = currentVal / targetVal;
      displayValue = `${currentVal.toFixed(1)}% / ${targetVal.toFixed(1)}%`;
      ongoingEffect = '+0.06% PIB mensal, -0.5 Classe A/B mensal';
      break;

    case 'desemprego':
      currentVal = st.economia.unemployment;
      progress = (20 - currentVal) / (20 - targetVal);
      displayValue = `${currentVal.toFixed(1)}% (Meta: < ${targetVal.toFixed(1)}%)`;
      ongoingEffect = '-0.06% Desemprego mensal, +0.03% Inflação mensal';
      break;

    case 'inflacao':
      currentVal = st.economia.inflation;
      progress = (15 - currentVal) / (15 - targetVal);
      displayValue = `${currentVal.toFixed(1)}% (Meta: < ${targetVal.toFixed(1)}%)`;
      ongoingEffect = '-0.06% Inflação mensal, -1.0 Lealdade Partidária';
      break;

    case 'superavit':
      currentVal = st.economia.superavitDeficit;
      progress = currentVal / targetVal;
      displayValue = `R$ ${currentVal.toFixed(1)} Bi / R$ ${targetVal.toFixed(1)} Bi`;
      ongoingEffect = '+1.2 Mercado mensal, -1.0 Classe D/E mensal';
      break;

    case 'dolar':
      currentVal = st.economia.dolar;
      progress = (8.0 - currentVal) / (8.0 - targetVal);
      displayValue = `R$ ${currentVal.toFixed(2)} (Meta: < R$ ${targetVal.toFixed(2)})`;
      ongoingEffect = '-R$ 0.02 no Dólar mensal, +0.5 Empresários, -0.5 Agro';
      break;

    case 'popularidade':
      currentVal = st.popularidade?.geral ?? 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal}% / ${targetVal}%`;
      ongoingEffect = '+0.8 Aprovação Popular mensal, -1.2 Lealdade Congresso';
      break;

    case 'orcamento_livre':
      currentVal = st.economia.orcamentoLivre;
      progress = currentVal / targetVal;
      displayValue = `R$ ${currentVal.toFixed(1)} Bi / R$ ${targetVal.toFixed(1)} Bi`;
      ongoingEffect = '+1.2 Classe D/E mensal, -0.8 Mercado Financeiro';
      break;

    case 'salario_minimo':
      currentVal = st.economia.salarioMinimo || 1518;
      progress = currentVal / targetVal;
      displayValue = `R$ ${currentVal.toFixed(0)} / R$ ${targetVal.toFixed(0)}`;
      ongoingEffect = '+1.0 Operários mensal, +0.8 Classe D/E, +0.03% Inflação';
      break;

    case 'educacao':
      currentVal = st.popularidade.grupos.professores || 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal.toFixed(0)}% / ${targetVal.toFixed(0)}%`;
      ongoingEffect = '+1.5 Professores mensal, avanço no IDH';
      break;

    case 'saude':
      currentVal = st.popularidade?.classes?.classe_c || 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal.toFixed(0)}% / ${targetVal.toFixed(0)}%`;
      ongoingEffect = '+0.8 Classe C mensal, +0.6 Servidores da Saúde';
      break;

    case 'governabilidade':
      currentVal = st.congresso.relacaoPresidenteCamara || 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal.toFixed(0)}% / ${targetVal.toFixed(0)}%`;
      ongoingEffect = '+1.5 Lealdade Partidária mensal, -0.8 Classe C';
      break;

    case 'anticorrupcao':
      currentVal = Math.round(((st.popularidade.grupos.advogados || 50) + (st.stf?.climaHarmonia || 50)) / 2);
      progress = currentVal / targetVal;
      displayValue = `${currentVal}% (Apoio Jurídico & STF)`;
      ongoingEffect = '+0.8 Classe A/B, +0.8 Advogados, atrito com Centrão';
      break;

    case 'stf_harmonia':
      currentVal = st.stf?.climaHarmonia || 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal}% / ${targetVal}%`;
      ongoingEffect = '+1.2 Harmonia no STF mensal, blindagem constitucional';
      break;

    case 'seguranca':
      currentVal = st.popularidade.grupos.militares_seguranca || 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal}% / ${targetVal}%`;
      ongoingEffect = '+1.5 Caserna/Polícia mensal, +0.5 Classe C, -1.0 Sindicatos';
      break;

    case 'agro':
      currentVal = st.popularidade.grupos.agro || 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal}% / ${targetVal}%`;
      ongoingEffect = '+1.5 Agro mensal, +0.1 Bi USD em Reservas, -0.8 Professores';
      break;

    case 'ecologia':
      currentVal = Math.round((((st.popularidade.grupos.professores || 50) / 60) + ((st.economia.reservaInternacional || 350) / 355)) * 50);
      progress = currentVal / 100;
      displayValue = `${currentVal}% (Docência & Reservas Verdes)`;
      ongoingEffect = '+1.5 Professores mensal, +0.1 Bi USD em Reservas Verdes, -1.0 Agro';
      break;

    // --- NOVOS EIXOS ESTRATÉGICOS ---
    case 'infraestrutura':
      currentVal = st.indicadoresSociais?.infraestrutura || 48;
      progress = currentVal / targetVal;
      displayValue = `${currentVal.toFixed(0)} pts / ${targetVal.toFixed(0)} pts`;
      ongoingEffect = '+0.4 Infraestrutura mensal, +0.03% PIB mensal, -R$ 0.3 Bi orçamento';
      break;

    case 'reforma_tributaria':
      currentVal = st.impostoUnicoAtivo ? 1 : 0;
      progress = st.impostoUnicoAtivo ? 1 : 0.4;
      displayValue = st.impostoUnicoAtivo ? 'Promulgada (PEC Aprovada)' : 'Em Tramitação no Congresso';
      ongoingEffect = st.impostoUnicoAtivo ? 'IVA Dual Estabilizado, alívio industrial total' : '+0.5 Mercado Financeiro mensal';
      break;

    case 'habitacao_saneamento':
      currentVal = st.indicadoresSociais?.pobrezaExtrema || 5.6;
      progress = (10 - currentVal) / (10 - targetVal);
      displayValue = `${currentVal.toFixed(1)}% (Meta: < ${targetVal.toFixed(1)}%)`;
      ongoingEffect = '-0.03% Pobreza Extrema mensal, +0.8 Classe D/E, +0.5 Operários';
      break;

    case 'ciencia_tecnologia':
      currentVal = st.indicadoresSociais?.educacaoIdeb || 60;
      progress = currentVal / targetVal;
      displayValue = `${currentVal.toFixed(0)} pts / ${targetVal.toFixed(0)} pts`;
      ongoingEffect = '+0.3 IDEB/Ciência mensal, +1.2 Professores mensal';
      break;

    case 'reforma_politica':
      currentVal = Math.round(((st.congresso.governabilidade || 50) + (100 - (st.popularidade.rejeicao || 40))) / 2);
      progress = currentVal / targetVal;
      displayValue = `${currentVal}% (Governabilidade & Baixa Rejeição)`;
      ongoingEffect = '+0.8 Opinião Pública mensal, atrito crônico com caciques partidários';
      break;

    case 'defesa_nacional':
      currentVal = st.popularidade.grupos.militares_seguranca || 50;
      progress = currentVal / targetVal;
      displayValue = `${currentVal}% / ${targetVal}%`;
      ongoingEffect = '+1.8 Caserna/Defesa mensal, -0.6 Professores mensal';
      break;

    case 'politica_externa_multilateral':
      currentVal = Number((st.economia.reservaInternacional || 350).toFixed(1));
      progress = currentVal / targetVal;
      displayValue = `USD ${currentVal.toFixed(1)} Bi / USD ${targetVal.toFixed(1)} Bi`;
      ongoingEffect = '+0.2 Bi USD mensal em Reservas, prestígio internacional';
      break;

    case 'povos_indigenas':
      currentVal = st.indicadoresSociais?.meioAmbiente || 52;
      progress = currentVal / targetVal;
      displayValue = `${currentVal.toFixed(0)} pts / ${targetVal.toFixed(0)} pts`;
      ongoingEffect = '+0.4 Meio Ambiente mensal, -1.2 Bancada Ruralista mensal';
      break;

    default:
      currentVal = 50;
      progress = 0.5;
      displayValue = '50%';
      ongoingEffect = 'Efeito em acompanhamento ministerial';
      break;
  }

  const isMet = progress >= 1;

  return {
    progress: Math.max(0, progress),
    currentVal,
    targetVal,
    displayValue,
    isMet,
    ongoingEffect
  };
}

/**
 * Checks whether a promise is fulfilled at the end of the mandate or checkpoint.
 */
export function isPromiseMet(p: CampaignPromise | any, st: GameState): boolean {
  if (p.cumprida !== undefined) return Boolean(p.cumprida);
  return evaluatePromise(p, st).isMet;
}
