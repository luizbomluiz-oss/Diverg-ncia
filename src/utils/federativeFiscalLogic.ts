import { GameState, FederativeEntity } from '../types';
import { BRAZIL_MICROREGIONS_BY_UF, BRAZIL_STATES_LOCATIONS } from '../data/brazilLocationsData';
import { CIDADES_JOGAVEIS_PREFEITO } from '../data/prefeitosData';
import { INDUSTRY_CATALOG_MAP } from '../data/industryCatalog';

export function formatMoedaBR(valorBi: number): string {
  if (Math.abs(valorBi) >= 1) {
    return `R$ ${valorBi.toFixed(2)} Bi`;
  }
  const valorMi = valorBi * 1000;
  if (Math.abs(valorMi) < 1 && Math.abs(valorBi) > 0) {
    return `R$ ${Math.round(valorBi * 1_000_000)} Mil`;
  }
  return `R$ ${Math.round(valorMi)} Mi`;
}

interface MuniAliasInfo {
  canonicalId: string;
  nome: string;
  uf: string;
  pibBi: number;
  aliases: string[];
}

/**
 * Helper: Mapeia cada município para sua microrregião correspondente e indexa todos os aliases
 */
const MUNICIPALITY_TO_MICROREGION_MAP: Record<string, { microId: string; microNome: string; uf: string }> = {};
const MUNICIPALITY_ALIASES_MAP: Record<string, MuniAliasInfo> = {};
const CANONICAL_MUNI_DATA: Record<string, MuniAliasInfo> = {};

export function initMunicipalityMap() {
  if (Object.keys(MUNICIPALITY_TO_MICROREGION_MAP).length > 0) return;
  for (const [uf, microList] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
    for (const micro of microList) {
      for (const muni of micro.municipios) {
        MUNICIPALITY_TO_MICROREGION_MAP[muni.id] = {
          microId: micro.id,
          microNome: micro.nome,
          uf: uf
        };

        const slug = muni.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
        const muniPrefId = `pref-${uf.toLowerCase()}-${slug}`;
        const cleanNome = muni.nome.replace(/\s*\(Capital\)/i, '').trim();
        const cleanSlug = cleanNome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
        const cleanPrefId = `pref-${uf.toLowerCase()}-${cleanSlug}`;

        const aliases = new Set<string>([
          muni.id,
          muni.id.toLowerCase(),
          muniPrefId,
          cleanPrefId,
          muni.nome.toLowerCase(),
          cleanNome.toLowerCase(),
          `${muni.nome.toLowerCase()} - ${uf.toLowerCase()}`,
          `${cleanNome.toLowerCase()} - ${uf.toLowerCase()}`,
          `${cleanNome.toLowerCase()}-${uf.toLowerCase()}`,
        ]);

        const isCapital = muni.nome.toLowerCase().includes('(capital)') || cleanNome.toLowerCase() === 'brasília' || cleanNome.toLowerCase() === 'brasilia';
        if (isCapital) {
          aliases.add(`${uf.toLowerCase()}-capital`);
          aliases.add(`${uf.toUpperCase()}-capital`);
          aliases.add(`pref-${uf.toLowerCase()}-capital`);
        }

        const info: MuniAliasInfo = {
          canonicalId: muni.id,
          nome: muni.nome,
          uf: uf,
          pibBi: muni.pibBi || 1.2,
          aliases: Array.from(aliases)
        };

        CANONICAL_MUNI_DATA[muni.id] = info;
        for (const alias of aliases) {
          MUNICIPALITY_ALIASES_MAP[alias.toLowerCase()] = info;
        }
      }
    }
  }

  // Mapeia também as cidades pré-definidas em CIDADES_JOGAVEIS_PREFEITO
  try {
    for (const c of CIDADES_JOGAVEIS_PREFEITO) {
      const canonicalMatch = MUNICIPALITY_ALIASES_MAP[c.municipioNome.toLowerCase()] || 
                             MUNICIPALITY_ALIASES_MAP[c.id.toLowerCase()] ||
                             MUNICIPALITY_ALIASES_MAP[c.municipioId.toLowerCase()];
      if (canonicalMatch) {
        MUNICIPALITY_ALIASES_MAP[c.id.toLowerCase()] = canonicalMatch;
        MUNICIPALITY_ALIASES_MAP[c.municipioId.toLowerCase()] = canonicalMatch;
        if (!canonicalMatch.aliases.includes(c.id)) canonicalMatch.aliases.push(c.id);
        if (!canonicalMatch.aliases.includes(c.municipioId)) canonicalMatch.aliases.push(c.municipioId);
      }
    }
  } catch (e) {
    // fallback seguro
  }
}

/**
 * Resolve o identificador canônico (IBGE) de um município a partir de qualquer ID, nome ou slug
 */
export function resolveCanonicalMuniId(idOrName?: string, uf?: string): string {
  if (!idOrName) return '3550308';
  initMunicipalityMap();
  const lower = String(idOrName).toLowerCase().trim();
  
  if (MUNICIPALITY_ALIASES_MAP[lower]) {
    return MUNICIPALITY_ALIASES_MAP[lower].canonicalId;
  }
  
  if (MUNICIPALITY_TO_MICROREGION_MAP[idOrName]) {
    return idOrName;
  }

  if (uf) {
    const withUf = `${lower} - ${uf.toLowerCase()}`;
    if (MUNICIPALITY_ALIASES_MAP[withUf]) {
      return MUNICIPALITY_ALIASES_MAP[withUf].canonicalId;
    }
  }
  
  return idOrName;
}

/**
 * Retorna o saldo do caixa municipal em R$ Bilhões, normalizado e com fallback dinâmico
 */
export function getMunicipalityCashBi(state: GameState, idOrName?: string, uf?: string): number {
  if (!state.caixaMunicipal) state.caixaMunicipal = {};
  if (!idOrName) return 0.045;
  initMunicipalityMap();

  const lower = String(idOrName).toLowerCase().trim();
  const aliasInfo = MUNICIPALITY_ALIASES_MAP[lower];
  const canonicalId = aliasInfo?.canonicalId || idOrName;

  // 1. Busca chave direta
  let rawVal = state.caixaMunicipal[idOrName];

  // 2. Busca chave canônica
  if (rawVal === undefined && state.caixaMunicipal[canonicalId] !== undefined) {
    rawVal = state.caixaMunicipal[canonicalId];
  }

  // 3. Busca através de qualquer alias conhecido
  if (rawVal === undefined && aliasInfo) {
    for (const al of aliasInfo.aliases) {
      if (state.caixaMunicipal[al] !== undefined) {
        rawVal = state.caixaMunicipal[al];
        break;
      }
    }
  }

  // 4. Busca em entesMunicipais
  if (rawVal === undefined && state.entesMunicipais?.[canonicalId]?.caixaDisponivel !== undefined) {
    rawVal = state.entesMunicipais[canonicalId].caixaDisponivel;
  }

  const basePib = aliasInfo?.pibBi || state.pibMunicipal?.[canonicalId] || 1.5;

  // 5. Se encontrou, sanitiza eventuais valores gravados em Milhões por código legado
  if (rawVal !== undefined && !isNaN(rawVal)) {
    if (rawVal >= 25 && basePib < 60) {
      rawVal = Number((rawVal / 1000).toFixed(4));
      state.caixaMunicipal[idOrName] = rawVal;
      state.caixaMunicipal[canonicalId] = rawVal;
    }
    return rawVal;
  }

  // 6. Cálculo orçamentário determinístico inicial baseado no PIB municipal (~1.2% do PIB anual)
  const calculatedCash = Number((basePib * 0.012).toFixed(3));
  setMunicipalityCashBi(state, canonicalId, calculatedCash, uf || aliasInfo?.uf);
  return calculatedCash;
}

/**
 * Atualiza o saldo do caixa municipal em R$ Bilhões e sincroniza todos os seus aliases
 */
export function setMunicipalityCashBi(state: GameState, idOrName: string, newCashBi: number, uf?: string): void {
  if (!state.caixaMunicipal) state.caixaMunicipal = {};
  if (!state.percentualDividaMunicipal) state.percentualDividaMunicipal = {};
  if (!state.fatorEficienciaMunicipal) state.fatorEficienciaMunicipal = {};
  if (!state.entesMunicipais) state.entesMunicipais = {};
  initMunicipalityMap();

  const safeVal = Number(newCashBi.toFixed(4));
  const lower = String(idOrName).toLowerCase().trim();
  const aliasInfo = MUNICIPALITY_ALIASES_MAP[lower];
  const canonicalId = aliasInfo?.canonicalId || idOrName;

  state.caixaMunicipal[idOrName] = safeVal;
  state.caixaMunicipal[canonicalId] = safeVal;

  if (aliasInfo) {
    for (const al of aliasInfo.aliases) {
      state.caixaMunicipal[al] = safeVal;
    }
  }

  const pib = aliasInfo?.pibBi || state.pibMunicipal?.[canonicalId] || 1.5;
  const { percentualDivida, fatorEficiencia } = calculateFiscalEfficiency(safeVal, pib);
  state.percentualDividaMunicipal[canonicalId] = percentualDivida;
  state.fatorEficienciaMunicipal[canonicalId] = fatorEficiencia;
  state.percentualDividaMunicipal[idOrName] = percentualDivida;
  state.fatorEficienciaMunicipal[idOrName] = fatorEficiencia;

  const mUf = uf || aliasInfo?.uf || 'BR';
  const mNome = aliasInfo?.nome || idOrName;
  if (!state.entesMunicipais[canonicalId]) {
    const arrecadacaoPropria = Number(((pib / 12) * 0.08).toFixed(3));
    state.entesMunicipais[canonicalId] = {
      id: canonicalId,
      nome: mNome,
      esfera: 'municipio',
      uf: mUf,
      caixaDisponivel: safeVal,
      arrecadacaoPropria,
      repassesEnviados: Number((arrecadacaoPropria * 0.30).toFixed(3)),
      repassesRecebidos: Number((arrecadacaoPropria * 0.15).toFixed(3)),
      capacidadeInvestimento: Number((Math.max(0, safeVal) * 0.70).toFixed(3)),
      despesasObrigatorias: Number(((pib / 12) * 0.055).toFixed(3))
    };
  } else {
    state.entesMunicipais[canonicalId].caixaDisponivel = safeVal;
    state.entesMunicipais[canonicalId].capacidadeInvestimento = Number((Math.max(0, safeVal) * 0.70).toFixed(3));
  }
}

/**
 * Adiciona ou subtrai montante do caixa municipal em R$ Bilhões e retorna o novo saldo
 */
export function addMunicipalityCash(state: GameState, idOrName: string, deltaBi: number, uf?: string): number {
  const current = getMunicipalityCashBi(state, idOrName, uf);
  const updated = Number((current + deltaBi).toFixed(4));
  setMunicipalityCashBi(state, idOrName, updated, uf);
  return updated;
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
      const baseCaixa = Number((pib * 0.012).toFixed(3));
      setMunicipalityCashBi(state, muniId, baseCaixa);
    } else {
      let currentCaixa = state.caixaMunicipal[muniId];
      if (currentCaixa >= 25 && pib < 60) {
        currentCaixa = Number((currentCaixa / 1000).toFixed(4));
        state.caixaMunicipal[muniId] = currentCaixa;
      }
      setMunicipalityCashBi(state, muniId, currentCaixa);
    }

    const caixa = state.caixaMunicipal[muniId];
    const { percentualDivida, fatorEficiencia } = calculateFiscalEfficiency(caixa, pib);

    state.percentualDividaMunicipal[muniId] = percentualDivida;
    state.fatorEficienciaMunicipal[muniId] = fatorEficiencia;
  }

  // Sincroniza Governador se ativo
  if (state.jogadorGovernador && state.jogadorGovernador.uf) {
    const uf = state.jogadorGovernador.uf;
    if (state.caixaEstadual[uf] !== undefined) {
      state.jogadorGovernador.caixaEstadualMi = Math.round(state.caixaEstadual[uf] * 1000);
    } else if (state.jogadorGovernador.caixaEstadualMi !== undefined) {
      state.caixaEstadual[uf] = Number((state.jogadorGovernador.caixaEstadualMi / 1000).toFixed(3));
    }
  }

  // Sincroniza Prefeito se ativo
  if (state.jogadorPrefeito && state.jogadorPrefeito.municipioId) {
    const pMuniId = state.jogadorPrefeito.municipioId;
    const pUf = state.jogadorPrefeito.uf;
    const currentCash = getMunicipalityCashBi(state, pMuniId, pUf);
    setMunicipalityCashBi(state, pMuniId, currentCash, pUf);
  }
}

/**
 * Helper: Retorna ou inicializa uma FederativeEntity normalizada para Município, Estado ou União
 */
export function getFederativeEntity(
  state: GameState,
  entityId: string,
  esfera: 'municipio' | 'estado' | 'uniao',
  uf?: string,
  nomePlaceholder?: string
): FederativeEntity {
  if (esfera === 'uniao') {
    if (state.enteUniao) return state.enteUniao;
    const caixa = state.economia?.orcamentoLivre ?? 120.0;
    return {
      id: 'uniao-federal',
      nome: 'Governo Federal (União)',
      esfera: 'uniao',
      caixaDisponivel: Number(caixa.toFixed(3)),
      arrecadacaoPropria: Number((caixa * 0.15).toFixed(3)),
      repassesEnviados: Number((caixa * 0.08).toFixed(3)),
      repassesRecebidos: Number((caixa * 0.12).toFixed(3)),
      capacidadeInvestimento: Number((caixa * 0.70).toFixed(3)),
      despesasObrigatorias: Number((caixa * 0.30).toFixed(3))
    };
  }

  if (esfera === 'estado') {
    const ufKey = (uf || entityId).toUpperCase();
    if (state.entesEstaduais?.[ufKey]) return state.entesEstaduais[ufKey];

    const caixaEst = state.caixaEstadual?.[ufKey] ?? (
      ufKey === 'SP' ? 12.5 : ufKey === 'RJ' ? -14.2 : ufKey === 'RS' ? -8.5 : ufKey === 'MG' ? -6.8 : 1.5
    );
    const pibEst = state.pibEstadual?.[ufKey] ?? 50.0;
    const arrecadacaoPropria = Number(((pibEst / 12) * 0.10).toFixed(3));
    const repassesRecebidos = Number((arrecadacaoPropria * 0.40).toFixed(3));
    const repassesEnviados = Number(((arrecadacaoPropria + repassesRecebidos) * 0.30).toFixed(3));
    const caixaLiquido = Math.max(-20, caixaEst);

    const stLoc = BRAZIL_STATES_LOCATIONS.find(s => s.uf === ufKey);
    const nomeEst = stLoc ? `Estado de ${stLoc.nome}` : `Estado de ${ufKey}`;

    return {
      id: ufKey,
      nome: nomeEst,
      esfera: 'estado',
      uf: ufKey,
      caixaDisponivel: Number(caixaEst.toFixed(3)),
      arrecadacaoPropria,
      repassesEnviados,
      repassesRecebidos,
      capacidadeInvestimento: Number((Math.max(0, caixaLiquido) * 0.70).toFixed(3)),
      despesasObrigatorias: Number((pibEst / 12 * 0.085).toFixed(3))
    };
  }

  // esfera === 'municipio'
  if (state.entesMunicipais?.[entityId]) return state.entesMunicipais[entityId];

  const caixaMuni = state.caixaMunicipal?.[entityId] ?? 0.045;
  const pibMuni = state.pibMunicipal?.[entityId] ?? 1.2;
  const arrecadacaoPropria = Number(((pibMuni / 12) * 0.08).toFixed(3));
  const repassesEnviados = Number((arrecadacaoPropria * 0.30).toFixed(3));
  const repassesRecebidos = Number((arrecadacaoPropria * 0.15).toFixed(3));

  return {
    id: entityId,
    nome: nomePlaceholder || `Município (${entityId})`,
    esfera: 'municipio',
    uf: uf || 'BR',
    caixaDisponivel: Number(caixaMuni.toFixed(3)),
    arrecadacaoPropria,
    repassesEnviados,
    repassesRecebidos,
    capacidadeInvestimento: Number((Math.max(0, caixaMuni) * 0.70).toFixed(3)),
    despesasObrigatorias: Number((pibMuni / 12 * 0.055).toFixed(3))
  };
}

/**
 * Simulação Mensal do Fluxo de Caixa Federativo com Repasses de 30% em Cascata
 * Cascata Tributária:
 * 1. Município arrecada imposto industrial/local -> Retém 70% e Repassa 30% para o Estado.
 * 2. Estado consolida repasses municipais + imposto estadual -> Retém 70% e Repassa 30% para a União.
 * 3. União recebe os repasses de todos os Estados e re-injeta via FPM/PAC e investimento suplementar.
 */
export function simulateMonthlyFederativeCashflow(state: GameState): void {
  updateFederativeFiscalHealth(state);
  initMunicipalityMap();

  if (!state.entesMunicipais) state.entesMunicipais = {};
  if (!state.entesEstaduais) state.entesEstaduais = {};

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

        // Atualiza proporcionalmente cada Município com base em seu PIB individual e eficiência fiscal
        for (const muni of micro.municipios) {
          const mId = muni.id;
          const pibMuni = state.pibMunicipal?.[mId] ?? muni.pibBi ?? (pibMicro / (micro.municipios?.length || 1));
          
          const impostoMuniBi = (pibMuni / 12) * 0.08 * effMicro;
          const repasseMuniBi = impostoMuniBi * 0.30; // 30% vai ao Estado
          const retidoMuniBi = impostoMuniBi - repasseMuniBi; // 70% retido
          const repasseRecebidoMuniBi = impostoMuniBi * 0.15; // Repasses da União (FPM) e do Estado (ICMS/IPVA)
          const despesasMuniBi = (pibMuni / 12) * 0.055; // Custeio, servidores e UBS/escolas
          
          const saldoMensalMuni = (retidoMuniBi + repasseRecebidoMuniBi) - despesasMuniBi;
          const novoCaixaMuni = addMunicipalityCash(state, mId, saldoMensalMuni, uf);

          state.entesMunicipais[mId] = {
            id: mId,
            nome: muni.nome,
            esfera: 'municipio',
            uf: uf,
            caixaDisponivel: Number(novoCaixaMuni.toFixed(3)),
            arrecadacaoPropria: Number(impostoMuniBi.toFixed(3)),
            repassesEnviados: Number(repasseMuniBi.toFixed(3)),
            repassesRecebidos: Number(repasseRecebidoMuniBi.toFixed(3)),
            capacidadeInvestimento: Number((Math.max(0, novoCaixaMuni) * 0.70).toFixed(3)),
            despesasObrigatorias: Number(despesasMuniBi.toFixed(3))
          };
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

      const novoCaixaEstadual = state.caixaEstadual[uf];
      const stLoc = BRAZIL_STATES_LOCATIONS.find(s => s.uf === uf);
      const nomeEstadual = stLoc ? `Estado de ${stLoc.nome}` : `Estado de ${uf}`;

      state.entesEstaduais[uf] = {
        id: uf,
        nome: nomeEstadual,
        esfera: 'estado',
        uf: uf,
        caixaDisponivel: Number(novoCaixaEstadual.toFixed(3)),
        arrecadacaoPropria: Number(impostoProprioBi.toFixed(3)),
        repassesEnviados: Number(repasseUniaoBi.toFixed(3)),
        repassesRecebidos: Number(repasseRecebidoMicroBi.toFixed(3)),
        capacidadeInvestimento: Number((Math.max(0, novoCaixaEstadual) * 0.70).toFixed(3)),
        despesasObrigatorias: Number(despesasEstaduaisBi.toFixed(3))
      };

      if (state.jogadorGovernador && state.jogadorGovernador.uf === uf) {
        state.jogadorGovernador.caixaEstadualMi = Math.round(novoCaixaEstadual * 1000);
      }
    }
  }

  // 3. ARRECADAÇÃO DIRETA E DINÂMICA DE IMPOSTOS DAS FÁBRICAS OPERACIONAIS
  // Regra Federativa:
  // - 70% do imposto pago pela fábrica fica com o MUNICÍPIO onde ela está instalada.
  // - 30% vai para o ESTADO.
  // - O ESTADO retém 70% desses 30% (21% do total).
  // - O ESTADO repassa 30% desse valor restante para a UNIÃO (9% do total).
  if (state.slotsOcupados && typeof state.slotsOcupados === 'object') {
    const aliquotaRate = (state.aliquotaImposto || 33.0) / 33.0;

    for (const slot of Object.values(state.slotsOcupados)) {
      if (!slot) continue;
      const building = INDUSTRY_CATALOG_MAP[slot.tipoIndustriaId];
      const lvl = slot.nivel || 1;
      const multArrecadacao = building?.multiplicadores?.arrecadacao || 1.0;

      // Imposto mensal total gerado pela fábrica operacional (proporcional ao nível)
      const impostoFabricaTotalBi = Number((0.045 * lvl * multArrecadacao * aliquotaRate).toFixed(4));

      // 1. Parcela do Município (70%)
      const muniShareBi = Number((impostoFabricaTotalBi * 0.70).toFixed(4));
      addMunicipalityCash(state, slot.municipioId, muniShareBi, slot.uf);

      // 2. Parcela repassada ao Estado (30%)
      const estadoTotalChunkBi = impostoFabricaTotalBi * 0.30;

      // Estado retém 70% desses 30% (21% do total da fábrica)
      const estadoRetidoBi = Number((estadoTotalChunkBi * 0.70).toFixed(4));
      state.caixaEstadual[slot.uf] = Number(((state.caixaEstadual[slot.uf] || 0) + estadoRetidoBi).toFixed(4));

      // Estado repassa 30% desses 30% para a União (9% do total da fábrica)
      const uniaoRepasseBi = Number((estadoTotalChunkBi * 0.30).toFixed(4));
      totalRepasseUniaoBi += uniaoRepasseBi;
    }
  }

  // Sincroniza Prefeito se ativo
  if (state.jogadorPrefeito && state.jogadorPrefeito.municipioId) {
    const pCash = getMunicipalityCashBi(state, state.jogadorPrefeito.municipioId, state.jogadorPrefeito.uf);
    setMunicipalityCashBi(state, state.jogadorPrefeito.municipioId, pCash, state.jogadorPrefeito.uf);
  }

  // 4. Injeta o Repasse da União no Orçamento Federativo Livre & constrói Ente União
  if (state.economia) {
    state.economia.orcamentoLivre = Number(((state.economia.orcamentoLivre || 0) + totalRepasseUniaoBi).toFixed(3));
  }

  const caixaUniao = state.economia?.orcamentoLivre || 120.0;
  state.enteUniao = {
    id: 'uniao-federal',
    nome: 'Governo Federal (União)',
    esfera: 'uniao',
    caixaDisponivel: Number(caixaUniao.toFixed(3)),
    arrecadacaoPropria: Number((caixaUniao * 0.20).toFixed(3)),
    repassesEnviados: Number((totalRepasseUniaoBi * 0.40).toFixed(3)), // Transferências constitucionais/PAC
    repassesRecebidos: Number(totalRepasseUniaoBi.toFixed(3)),
    capacidadeInvestimento: Number((Math.max(0, caixaUniao) * 0.70).toFixed(3)),
    despesasObrigatorias: Number((caixaUniao * 0.30).toFixed(3))
  };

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
