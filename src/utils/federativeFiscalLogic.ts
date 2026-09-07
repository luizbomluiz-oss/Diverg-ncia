import { GameState } from '../types';
import { BRAZIL_MICROREGIONS_BY_UF, BRAZIL_STATES_LOCATIONS } from '../data/brazilLocationsData';

/**
 * Helper: Mapeia cada município para sua microrregião correspondente
 */
const MUNICIPALITY_TO_MICROREGION_MAP: Record<string, { microId: string; microNome: string; uf: string }> = {};

function initMunicipalityMap() {
  if (Object.keys(MUNICIPALITY_TO_MICROREGION_MAP).length > 0) return;
  for (const [uf, microList] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
    for (const micro of microList) {
      for (const muni of micro.municipios) {
        MUNICIPALITY_TO_MICROREGION_MAP[muni.id] = {
          microId: micro.id,
          microNome: micro.nome,
          uf: uf
        };
      }
    }
  }
}

/**
 * 1. Cálculo do PIB Territorial Consolidadas por Município, Microrregião e Estado
 */
export function calculateTerritorialGDP(state: GameState): {
  pibMunicipal: Record<string, number>;
  pibMicrorregiao: Record<string, number>;
  pibEstadual: Record<string, number>;
} {
  initMunicipalityMap();

  const pibMunicipal: Record<string, number> = {};
  const pibMicrorregiao: Record<string, number> = {};
  const pibEstadual: Record<string, number> = {};

  // 1. Inicializa o PIB base de cada Estado
  for (const st of BRAZIL_STATES_LOCATIONS) {
    pibEstadual[st.uf] = st.pibBi || 50;
  }

  // 2. Mapeia PIB base de cada município e acumula na sua Microrregião
  for (const [uf, microList] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
    for (const micro of microList) {
      if (!pibMicrorregiao[micro.id]) {
        pibMicrorregiao[micro.id] = 0;
      }
      for (const muni of micro.municipios) {
        const baseMuniPib = muni.pibBi || 1.2;
        pibMunicipal[muni.id] = baseMuniPib;
        pibMicrorregiao[micro.id] = Number((pibMicrorregiao[micro.id] + baseMuniPib).toFixed(2));
      }
    }
  }

  // 3. Adiciona o valor bruto total da produção das indústrias ativas nos slots ocupados
  if (state.slotsOcupados) {
    for (const slot of Object.values(state.slotsOcupados)) {
      if (!slot || !slot.municipioId) continue;

      let valorProducaoBi = 0.8;
      if (state.economiaSegmentos) {
        const seg = state.economiaSegmentos.find(s =>
          s.id === slot.tipoIndustriaId ||
          s.nome.toLowerCase().includes(slot.nomeIndustria?.toLowerCase() || '')
        );
        if (seg && seg.producaoAnualBi) {
          valorProducaoBi = Number((seg.producaoAnualBi * 0.25 * (slot.nivel || 1)).toFixed(2));
        }
      }

      // Garante vínculo com a Microrregião-mãe
      let microId = slot.microrregiaoId;
      if (!microId && MUNICIPALITY_TO_MICROREGION_MAP[slot.municipioId]) {
        microId = MUNICIPALITY_TO_MICROREGION_MAP[slot.municipioId].microId;
        slot.microrregiaoId = microId;
      }

      // Adiciona ao PIB do município, da Microrregião e do Estado
      pibMunicipal[slot.municipioId] = Number(((pibMunicipal[slot.municipioId] || 1.0) + valorProducaoBi).toFixed(2));

      if (microId) {
        pibMicrorregiao[microId] = Number(((pibMicrorregiao[microId] || 5.0) + valorProducaoBi).toFixed(2));
      }

      if (slot.uf) {
        pibEstadual[slot.uf] = Number(((pibEstadual[slot.uf] || 50.0) + valorProducaoBi).toFixed(2));
      }
    }
  }

  return { pibMunicipal, pibMicrorregiao, pibEstadual };
}

/**
 * 2 e 3. Métrica de Endividamento (% do PIB) e Decaimento Composto Assintótico
 */
export function calculateFiscalEfficiency(caixaBi: number, pibBi: number): {
  percentualDivida: number;
  fatorEficiencia: number;
} {
  const pibSeguro = Math.max(0.1, pibBi);
  if (caixaBi >= 0) {
    return { percentualDivida: 0, fatorEficiencia: 1.0 };
  }

  const dividaAbsoluta = Math.abs(caixaBi);
  const percentualDivida = Number(((dividaAbsoluta / pibSeguro) * 100).toFixed(1));

  // Função de Decaimento Composto Assintótico: f(x) = 0.99^x
  const fatorBruto = Math.pow(0.99, percentualDivida);
  // Piso mínimo absoluto de segurança de 10%
  const fatorEficiencia = Math.max(0.10, Number(fatorBruto.toFixed(4)));

  return { percentualDivida, fatorEficiencia };
}

/**
 * Atualiza o estado da Saúde Fiscal Federativa para Municípios, Microrregiões e Estados
 */
export function updateFederativeFiscalHealth(state: GameState): void {
  const { pibMunicipal, pibMicrorregiao, pibEstadual } = calculateTerritorialGDP(state);

  state.pibMunicipal = pibMunicipal;
  state.pibMicrorregiao = pibMicrorregiao;
  state.pibEstadual = pibEstadual;

  if (!state.caixaMunicipal) state.caixaMunicipal = {};
  if (!state.caixaMicrorregiao) state.caixaMicrorregiao = {};
  if (!state.caixaEstadual) state.caixaEstadual = {};

  if (!state.percentualDividaMunicipal) state.percentualDividaMunicipal = {};
  if (!state.percentualDividaMicrorregiao) state.percentualDividaMicrorregiao = {};
  if (!state.percentualDividaEstadual) state.percentualDividaEstadual = {};

  if (!state.fatorEficienciaMunicipal) state.fatorEficienciaMunicipal = {};
  if (!state.fatorEficienciaMicrorregiao) state.fatorEficienciaMicrorregiao = {};
  if (!state.fatorEficienciaEstadual) state.fatorEficienciaEstadual = {};

  // Processa Caixas Estaduais
  for (const st of BRAZIL_STATES_LOCATIONS) {
    if (state.caixaEstadual[st.uf] === undefined) {
      if (st.uf === 'SP') state.caixaEstadual[st.uf] = 12.5;
      else if (st.uf === 'RJ') state.caixaEstadual[st.uf] = -14.2;
      else if (st.uf === 'RS') state.caixaEstadual[st.uf] = -8.5;
      else if (st.uf === 'MG') state.caixaEstadual[st.uf] = -6.8;
      else state.caixaEstadual[st.uf] = Number(((Math.random() * 8) - 3.5).toFixed(1));
    }

    const caixa = state.caixaEstadual[st.uf];
    const pib = state.pibEstadual[st.uf] || 50;
    const { percentualDivida, fatorEficiencia } = calculateFiscalEfficiency(caixa, pib);

    state.percentualDividaEstadual[st.uf] = percentualDivida;
    state.fatorEficienciaEstadual[st.uf] = fatorEficiencia;
  }

  // Processa Caixas das Microrregiões
  for (const [microId, pib] of Object.entries(pibMicrorregiao)) {
    if (state.caixaMicrorregiao[microId] === undefined) {
      state.caixaMicrorregiao[microId] = Number(((Math.random() * 3) - 0.8).toFixed(2));
    }

    const caixa = state.caixaMicrorregiao[microId];
    const { percentualDivida, fatorEficiencia } = calculateFiscalEfficiency(caixa, pib);

    state.percentualDividaMicrorregiao[microId] = percentualDivida;
    state.fatorEficienciaMicrorregiao[microId] = fatorEficiencia;
  }

  // Processa Caixas Municipais
  for (const [muniId, pib] of Object.entries(pibMunicipal)) {
    if (state.caixaMunicipal[muniId] === undefined) {
      state.caixaMunicipal[muniId] = Number(((Math.random() * 1.5) - 0.5).toFixed(2));
    }

    const caixa = state.caixaMunicipal[muniId];
    const { percentualDivida, fatorEficiencia } = calculateFiscalEfficiency(caixa, pib);

    state.percentualDividaMunicipal[muniId] = percentualDivida;
    state.fatorEficienciaMunicipal[muniId] = fatorEficiencia;
  }
}

/**
 * Simulação Mensal do Fluxo de Caixa Federativo com Repasses de 30%
 * Microrregião -> 30% Repasse para o Estado
 * Estado -> 30% Repasse para a União (Orçamento Livre)
 */
export function simulateMonthlyFederativeCashflow(state: GameState): void {
  updateFederativeFiscalHealth(state);
  initMunicipalityMap();

  const repassesEstaduaisBi: Record<string, number> = {};
  let totalRepasseUniaoBi = 0;

  // 1. Processamento Fiscal das Microrregiões e Municípios componentes
  if (state.pibMicrorregiao && state.caixaMicrorregiao && state.fatorEficienciaMicrorregiao) {
    for (const [uf, microList] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
      if (!repassesEstaduaisBi[uf]) repassesEstaduaisBi[uf] = 0;

      for (const micro of microList) {
        const microId = micro.id;
        const pibMicro = state.pibMicrorregiao[microId] || 5.0;
        const effMicro = state.fatorEficienciaMicrorregiao[microId] ?? 1.0;

        // Arrecadação mensal bruta na Microrregião
        const impostoBrutoBi = (pibMicro / 12) * 0.08;
        const impostoEfetivoBi = impostoBrutoBi * effMicro;

        // Repasse obrigatório de 30% para o Estado
        const repasseEstadoBi = impostoEfetivoBi * 0.30;
        repassesEstaduaisBi[uf] += repasseEstadoBi;

        // 70% retido na Microrregião / Municípios locais
        const impostoRetidoLocalBi = impostoEfetivoBi - repasseEstadoBi;
        const despesasLocaisBi = (pibMicro / 12) * 0.055;

        const saldoMensalLocal = impostoRetidoLocalBi - despesasLocaisBi;
        state.caixaMicrorregiao[microId] = Number(((state.caixaMicrorregiao[microId] || 0) + saldoMensalLocal).toFixed(3));

        // Atualiza proporcionalmente o caixa dos municípios componentes
        const numMunis = micro.municipios?.length || 1;
        const saldoPorMuni = saldoMensalLocal / numMunis;
        for (const muni of micro.municipios) {
          if (state.caixaMunicipal) {
            state.caixaMunicipal[muni.id] = Number(((state.caixaMunicipal[muni.id] || 0) + saldoPorMuni).toFixed(3));
          }
        }
      }
    }
  }

  // 2. Processamento Fiscal dos Estados + Repasse de 30% para a União
  if (state.pibEstadual && state.caixaEstadual && state.fatorEficienciaEstadual) {
    for (const [uf, pib] of Object.entries(state.pibEstadual)) {
      const effState = state.fatorEficienciaEstadual[uf] ?? 1.0;

      // Imposto Estadual Próprio + Repasses recebidos das Microrregiões do Estado
      const impostoProprioBi = (pib / 12) * 0.10;
      const repasseRecebidoMicroBi = repassesEstaduaisBi[uf] || 0;
      const arrecadacaoBrutaEstadualBi = impostoProprioBi + repasseRecebidoMicroBi;

      const arrecadacaoEfetivaEstadualBi = arrecadacaoBrutaEstadualBi * effState;

      // Repasse de 30% da arrecadação estadual para a União
      const repasseUniaoBi = arrecadacaoEfetivaEstadualBi * 0.30;
      totalRepasseUniaoBi += repasseUniaoBi;

      // 70% retido pelo Estado
      const retidoEstadoBi = arrecadacaoEfetivaEstadualBi - repasseUniaoBi;
      const despesasEstaduaisBi = (pib / 12) * 0.085;

      const saldoMensalEstado = retidoEstadoBi - despesasEstaduaisBi;
      state.caixaEstadual[uf] = Number(((state.caixaEstadual[uf] || 0) + saldoMensalEstado).toFixed(3));
    }
  }

  // 3. Injeta o Repasse da União no Orçamento Federativo Livre
  if (state.economia) {
    state.economia.orcamentoLivre = Number(((state.economia.orcamentoLivre || 0) + totalRepasseUniaoBi).toFixed(3));
  }

  // Recalcula indicadores finais pós-fluxo
  updateFederativeFiscalHealth(state);
}

/**
 * 4. Penalizador de Velocidade nas Obras do PAC por Baixa Eficiência Fiscal Local
 */
export function getBuildProgressFactor(
  state: GameState,
  muniId: string,
  uf: string,
  microrregiaoId?: string
): number {
  const effMuni = state.fatorEficienciaMunicipal?.[muniId] ?? 1.0;

  let microId = microrregiaoId;
  if (!microId) {
    initMunicipalityMap();
    microId = MUNICIPALITY_TO_MICROREGION_MAP[muniId]?.microId;
  }

  const effMicro = microId ? (state.fatorEficienciaMicrorregiao?.[microId] ?? 1.0) : 1.0;
  const effState = state.fatorEficienciaEstadual?.[uf] ?? 1.0;

  const minEff = Math.min(effMuni, effMicro, effState);

  // Se minEff = 1.0 -> 1.0 (velocidade 100%)
  // Se minEff = 0.10 -> 0.667 (66.7% velocidade, estendendo o tempo de obra em até +50%)
  return Math.max(0.667, minEff);
}
