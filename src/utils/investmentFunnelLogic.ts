import { GameState, EconomySegment, IndustryBuilding } from '../types';
import { INDUSTRY_CATALOG, INDUSTRY_CATALOG_MAP, calculateBuildingCost } from '../data/industryCatalog';
import { ensureEconomySegments } from './economySimulation';
import { 
  BRAZIL_STATES_LOCATIONS, 
  getMicroregionsForState, 
  BrazilStateInfo, 
  BrazilMicroregionInfo, 
  BrazilMuniInfo 
} from '../data/brazilLocationsData';
import { queueIndustryConstruction } from './industrySlotLogic';

export interface DeficitProductItem {
  id: string;
  nome: string;
  categoria: string;
  icone: string;
  produtoGerado: string;
  tempoConstrucao: number;
  custoInicialFormatado: string;
  custoInicialBi: number;
  demandaNacionalBi: number;
  producaoAnualBi: number;
  saldoComercialBi: number;
  suprimentoInsumoPct: number;
  nivelAtendimentoPopulacao: number;
  deficitBi: number;
  deficitScore: number;
  statusDeficit: 'critico' | 'alto' | 'moderado' | 'equilibrado' | 'superavitario';
  tagDestaque: string;
  building: IndustryBuilding;
  segment: EconomySegment;
}

export interface MicroregionProductivityItem {
  microregion: BrazilMicroregionInfo;
  produtividadePct: number;
  lucroEstimadoBi: number;
  sinergias: string[];
  qualidadeLogistica: string;
  capacidadeTotal: number;
  slotsOcupadosCount: number;
  slotsLivresCount: number;
  score: number;
}

export interface MunicipalityFunnelItem {
  municipio: BrazilMuniInfo;
  nivelAtivo: number;
  nivelEmObras: number;
  nivelTotal: number;
  mesesRestantesMin: number | null;
  status: 'sem_instalacao' | 'ativa' | 'em_obras' | 'em_ampliacao' | 'bloqueado_municipio_cheio' | 'bloqueado_macrorregiao';
}

/**
 * Etapa 1: Calcula o ranking nacional de produtos ordenados obrigatoriamente
 * do MAIOR DÉFICIT para o MENOR DÉFICIT nacional.
 */
export function getRankedDeficitProducts(state: GameState): DeficitProductItem[] {
  const segments = ensureEconomySegments(state);
  const segmentsMap = new Map<string, EconomySegment>();
  segments.forEach(s => segmentsMap.set(s.id, s));

  const items: DeficitProductItem[] = INDUSTRY_CATALOG.map(building => {
    const seg = segmentsMap.get(building.id) || {
      id: building.id,
      nome: building.nome,
      setor: 'secundario',
      icone: building.icone || '🏭',
      producaoAnualBi: 100,
      demandaNacionalBi: 120,
      saldoComercialBi: -20,
      suprimentoInsumoPct: 85,
      nivelAtendimentoPopulacao: 80,
      inflacaoSegmentoPct: 4.5,
      pesoOrcamentoFamiliarPct: 2.0,
      precoMedioConsumidor: 100,
      custoProducaoMedio: 70,
      lucratividadePct: 30,
      empregosGeradosMil: 400,
      participacaoPibPct: 1.2,
      investimentoEstruturanteAcumuladoBi: 0,
      subvencaoAcumuladaBi: 0,
      estoqueReservaEstrategicaMeses: 0,
      isPublic: false,
      isPrimary: false,
      isSecondary: true,
      isTertiary: false,
      isStrategic: true,
      produtoGerado: building.produtoFinal,
      insumoRequeridoNome: 'Insumos Básicos',
      multiplicadores: building.multiplicadores
    } as unknown as EconomySegment;

    const producao = seg.producaoAnualBi || 1;
    const demanda = seg.demandaNacionalBi || producao;
    const saldo = seg.saldoComercialBi || 0;
    const suprimento = seg.suprimentoInsumoPct || 100;
    const atendimento = seg.nivelAtendimentoPopulacao || 100;

    const gapDemanda = Math.max(0, demanda - producao);
    const deficitImportacao = saldo < 0 ? Math.abs(saldo) : 0;
    const gargaloInsumo = Math.max(0, 100 - suprimento);
    const demandaReprimida = Math.max(0, 100 - atendimento);

    // Score composto ponderado:
    // Déficit Comercial (2.5x) + Gap de Demanda (1.8x) + Gargalo de Insumo (0.8x) + Demanda Reprimida (0.6x)
    const deficitScore = (deficitImportacao * 2.5) + (gapDemanda * 1.8) + (gargaloInsumo * 0.8) + (demandaReprimida * 0.6);

    let statusDeficit: DeficitProductItem['statusDeficit'] = 'equilibrado';
    let tagDestaque = 'Equilíbrio de Mercado';

    if (saldo < -15 || deficitScore > 80) {
      statusDeficit = 'critico';
      tagDestaque = `🔴 Déficit Crítico: -R$ ${Math.abs(saldo).toFixed(1)} Bi/ano`;
    } else if (saldo < -5 || deficitScore > 40) {
      statusDeficit = 'alto';
      tagDestaque = `🟠 Déficit Alto: -R$ ${Math.abs(saldo).toFixed(1)} Bi/ano`;
    } else if (suprimento < 80) {
      statusDeficit = 'alto';
      tagDestaque = `⚠️ Gargalo de Insumos: ${suprimento.toFixed(0)}% Sup.`;
    } else if (gapDemanda > 10 || deficitScore > 20) {
      statusDeficit = 'moderado';
      tagDestaque = `📉 Demanda Reprimida: R$ ${gapDemanda.toFixed(1)} Bi`;
    } else if (saldo > 10) {
      statusDeficit = 'superavitario';
      tagDestaque = `🟢 Superávit Comercial: +R$ ${saldo.toFixed(1)} Bi/ano`;
    }

    const custoBi = building.custoInicial ? building.custoInicial / 1_000_000_000 : (building.tempoConstrucao * 0.5);

    return {
      id: building.id,
      nome: building.nome,
      categoria: building.categoria,
      icone: building.icone || '🏭',
      produtoGerado: building.produtoFinal,
      tempoConstrucao: building.tempoConstrucao,
      custoInicialFormatado: building.custoInicialFormatado,
      custoInicialBi: custoBi,
      demandaNacionalBi: demanda,
      producaoAnualBi: producao,
      saldoComercialBi: saldo,
      suprimentoInsumoPct: suprimento,
      nivelAtendimentoPopulacao: atendimento,
      deficitBi: gapDemanda > 0 ? gapDemanda : (deficitImportacao > 0 ? deficitImportacao : 0),
      deficitScore,
      statusDeficit,
      tagDestaque,
      building,
      segment: seg
    };
  });

  // Ordenação OBRIGATÓRIA: do MAIOR DÉFICIT para o MENOR DÉFICIT (deficitScore decrescente)
  items.sort((a, b) => b.deficitScore - a.deficitScore);

  return items;
}

/**
 * Etapa 2: Obtém informações consolidadas dos Estados (UFs)
 */
export function getStatesListWithStats(state: GameState): (BrazilStateInfo & {
  obrasEmAndamentoCount: number;
  industriasAtivasCount: number;
  afinidadeAtual: number;
})[] {
  const obras = state.construcoesEmAndamento || [];
  const slots = Object.values(state.slotsOcupados || {});

  return BRAZIL_STATES_LOCATIONS.map(st => {
    const obrasNoEstado = obras.filter(o => o.uf === st.uf).length;
    const slotsNoEstado = slots.filter(s => s.uf === st.uf).length;
    
    // Afinidade do governador se existir no gameState
    const gov = (state.governadores || []).find(g => g.uf === st.uf);
    const afinidade = gov ? gov.afinidadeGoverno : st.afinidadePadrao;

    return {
      ...st,
      obrasEmAndamentoCount: obrasNoEstado,
      industriasAtivasCount: slotsNoEstado,
      afinidadeAtual: afinidade
    };
  });
}

/**
 * Etapa 3: Calcula e lista as Microrregiões da UF selecionada ordenadas da
 * MAIS PRODUTIVA/LUCRATIVA para a MENOS LUCRATIVA.
 */
export function getRankedMicroregionsForIndustry(
  state: GameState,
  uf: string,
  industryId: string
): MicroregionProductivityItem[] {
  const building = INDUSTRY_CATALOG_MAP[industryId];
  const microregions = getMicroregionsForState(uf);
  const slots = Object.values(state.slotsOcupados || {});
  const obras = state.construcoesEmAndamento || [];

  const items: MicroregionProductivityItem[] = microregions.map(micro => {
    let baseProd = 100;
    const sinergias: string[] = [];

    // 1. Insumos Locais & Recursos Naturais
    const recursos = micro.recursosLocais.map(r => r.toLowerCase());
    const indName = (building?.nome || '').toLowerCase();
    const prodFinal = (building?.produtoFinal || '').toLowerCase();

    if (
      (indName.includes('alimento') || indName.includes('açougue') || indName.includes('grãos')) &&
      recursos.some(r => r.includes('grão') || r.includes('soja') || r.includes('pecuária') || r.includes('agro'))
    ) {
      baseProd += 35;
      sinergias.push('🌱 Insumos Agropecuários Abundantes');
    }

    if (
      (indName.includes('petróleo') || indName.includes('química') || indName.includes('fertilizante') || indName.includes('explosivos')) &&
      recursos.some(r => r.includes('petróleo') || r.includes('química') || r.includes('refino') || r.includes('gás'))
    ) {
      baseProd += 40;
      sinergias.push('⛽ Cadeia Petroquímica & Refino Integrado');
    }

    if (
      (indName.includes('siderurgia') || indName.includes('metal') || indName.includes('ferro') || indName.includes('motores')) &&
      recursos.some(r => r.includes('minério') || r.includes('aço') || r.includes('metalmecânico') || r.includes('siderurgia'))
    ) {
      baseProd += 35;
      sinergias.push('⛏️ Proximidade de Minério & Aço');
    }

    if (
      (indName.includes('celulose') || indName.includes('carpintaria') || indName.includes('madeira')) &&
      recursos.some(r => r.includes('celulose') || r.includes('madeira') || r.includes('eucalipto') || r.includes('papel'))
    ) {
      baseProd += 35;
      sinergias.push('🌲 Maciço Florestal & Celulose');
    }

    if (
      (indName.includes('cana') || indName.includes('engenho') || indName.includes('alambique')) &&
      recursos.some(r => r.includes('cana') || r.includes('etanol') || r.includes('açúcar'))
    ) {
      baseProd += 35;
      sinergias.push('🌾 Cinturão Canavieiro & Bioenergia');
    }

    if (
      (indName.includes('ti') || indName.includes('escola') || indName.includes('banco') || indName.includes('laboratório')) &&
      recursos.some(r => r.includes('tecnologia') || r.includes('ti') || r.includes('educação') || r.includes('finanças'))
    ) {
      baseProd += 30;
      sinergias.push('💡 Polo Tecnológico & Capital Humano');
    }

    if (
      (indName.includes('automot') || indName.includes('motores')) &&
      recursos.some(r => r.includes('automotivo') || r.includes('metalmecânico'))
    ) {
      baseProd += 35;
      sinergias.push('🚗 Polo Automobilístico Integrado');
    }

    // 2. Qualidade Logística
    if (micro.qualidadeLogistica === 'Excelente') {
      baseProd += 25;
      sinergias.push('🚢 Porto & Malha Rodoviária Excelente');
    } else if (micro.qualidadeLogistica === 'Alta') {
      baseProd += 15;
      sinergias.push('🛣️ Corredor Rodoviário Estratégico');
    }

    // 3. Capacidade de Slots
    const totalMuni = micro.municipios.length;
    
    // Lista de IDs de municípios ocupados (ativos ou em obra)
    const ocupadosSet = new Set<string>();
    
    slots.forEach(s => {
      if (s.microrregiaoId === micro.id || micro.municipios.some(m => m.id === s.municipioId)) {
        ocupadosSet.add(s.municipioId);
      }
    });
    
    obras.forEach(o => {
      if (o.microrregiaoId === micro.id || micro.municipios.some(m => m.id === o.municipioId)) {
        ocupadosSet.add(o.municipioId);
      }
    });

    const ocupadosTotal = ocupadosSet.size;
    
    // Se a macrorregião já possui essa indústria, os slots livres para ela são ZERO.
    const isTypeInMacroActive = slots.some(
      s => (s.microrregiaoId === micro.id || micro.municipios.some(m => m.id === s.municipioId)) && s.tipoIndustriaId === industryId
    );
    const isTypeInMacroPending = obras.some(
      o => (o.microrregiaoId === micro.id || micro.municipios.some(m => m.id === o.municipioId)) && o.tipoIndustriaId === industryId
    );
    const isMacroBlocked = isTypeInMacroActive || isTypeInMacroPending;

    const slotsLivres = isMacroBlocked ? 0 : Math.max(0, totalMuni - ocupadosTotal);

    if (sinergias.length === 0) {
      sinergias.push('📍 Mercado Regional & Logística de Suporte');
    }

    // Lucro Anual Estimado (Bi)
    const multProd = building?.multiplicadores?.produtividade || 1.2;
    const multPib = building?.multiplicadores?.pib || 1.1;
    const lucroEstimado = Number(((baseProd / 100) * multProd * multPib * 1.8).toFixed(2));

    // Score de ordenação (Produtividade + Lucro + Disponibilidade)
    const score = (baseProd * 1.5) + (lucroEstimado * 20) + (slotsLivres * 5);

    return {
      microregion: micro,
      produtividadePct: baseProd,
      lucroEstimadoBi: lucroEstimado,
      sinergias,
      qualidadeLogistica: micro.qualidadeLogistica,
      capacidadeTotal: totalMuni,
      slotsOcupadosCount: ocupadosTotal,
      slotsLivresCount: slotsLivres,
      score
    };
  });

  // Ordenação: DA MAIS PRODUTIVA/LUCRATIVA PARA A MENOS LUCRATIVA
  items.sort((a, b) => b.score - a.score);

  return items;
}

/**
 * Etapa 4: Obtém a lista dos municípios com seus status e níveis acumulados (+1 Nível)
 */
export function getMunicipalitiesStatusForFunnel(
  state: GameState,
  microregion: BrazilMicroregionInfo,
  industryId: string
): MunicipalityFunnelItem[] {
  const slots = state.slotsOcupados || {};
  const obras = state.construcoesEmAndamento || [];

  // Check if macroregion already has this industry type
  const isTypeInMacroActive = Object.values(slots).some(
    slot => slot.microrregiaoId === microregion.id && slot.tipoIndustriaId === industryId
  );
  
  const isTypeInMacroPending = obras.some(
    obra => obra.microrregiaoId === microregion.id && obra.tipoIndustriaId === industryId
  );

  const isMacroBlocked = isTypeInMacroActive || isTypeInMacroPending;

  return microregion.municipios.map(muni => {
    const slotAtivo = slots[muni.id];
    let nivelAtivo = 0;
    if (slotAtivo && slotAtivo.tipoIndustriaId === industryId) {
      nivelAtivo = slotAtivo.nivel || 1;
    }

    const obrasDoMuni = obras.filter(
      o => String(o.municipioId) === String(muni.id) && o.tipoIndustriaId === industryId
    );
    const nivelEmObras = obrasDoMuni.length;
    const nivelTotal = nivelAtivo + nivelEmObras;

    let mesesRestantesMin: number | null = null;
    if (obrasDoMuni.length > 0) {
      mesesRestantesMin = Math.min(...obrasDoMuni.map(o => o.mesesRestantes));
    }

    let status: MunicipalityFunnelItem['status'] = 'sem_instalacao';
    
    // Identifica se o município já está preenchido (qualquer indústria)
    const pendingAnyMuni = obras.some(o => String(o.municipioId) === String(muni.id));
    const isMuniBlocked = slotAtivo !== undefined || pendingAnyMuni;

    if (nivelAtivo > 0 && nivelEmObras > 0) {
      status = 'em_ampliacao';
    } else if (nivelAtivo > 0) {
      status = 'ativa';
    } else if (nivelEmObras > 0) {
      status = 'em_obras';
    } else if (isMacroBlocked) {
      status = 'bloqueado_macrorregiao';
    } else if (isMuniBlocked) {
      status = 'bloqueado_municipio_cheio';
    }

    return {
      municipio: muni,
      nivelAtivo,
      nivelEmObras,
      nivelTotal,
      mesesRestantesMin,
      status
    };
  });
}

export interface BatchExpansionAllocation {
  uf: string;
  stateName: string;
  microrregiaoId: string;
  microrregiaoNome: string;
  municipioId: string;
  municipioNome: string;
  custoMensalBi: number;
  lucroEstimadoBi: number;
  produtividadePct: number;
}

export interface BatchExpansionResult {
  success: boolean;
  requestedCount: number;
  allocatedCount: number;
  allocations: BatchExpansionAllocation[];
  message: string;
  updatedState: GameState;
  industryName: string;
}

/**
 * Algoritmo de Alocação Otimizada (Expansão Automática em Lote Nacional):
 * Varre o mapa nacional buscando as microrregiões ordenadas da MAIOR PRODUTIVIDADE/LUCRATIVIDADE para a MENOR.
 * Respeita travas de slots por município (0/1), macrorregião (max 1 por tipo) e capacidade orçamentária.
 */
export function runSmartBatchExpansion(
  state: GameState,
  industryId: string,
  requestedQuantity: number
): BatchExpansionResult {
  let currentState = JSON.parse(JSON.stringify(state)) as GameState;
  const building = INDUSTRY_CATALOG_MAP[industryId];
  if (!building) {
    return {
      success: false,
      requestedCount: requestedQuantity,
      allocatedCount: 0,
      allocations: [],
      message: `Indústria '${industryId}' não encontrada no catálogo.`,
      updatedState: state,
      industryName: 'Desconhecida'
    };
  }

  // 1. Varre o mapa nacional calculando o score de produtividade/lucratividade para todas as microrregiões
  const allRankedMicroregions: {
    uf: string;
    stateName: string;
    microregion: BrazilMicroregionInfo;
    score: number;
    lucroEstimadoBi: number;
    produtividadePct: number;
  }[] = [];

  for (const stateLoc of BRAZIL_STATES_LOCATIONS) {
    const microList = getRankedMicroregionsForIndustry(currentState, stateLoc.uf, industryId);
    microList.forEach(m => {
      allRankedMicroregions.push({
        uf: stateLoc.uf,
        stateName: stateLoc.nome,
        microregion: m.microregion,
        score: m.score,
        lucroEstimadoBi: m.lucroEstimadoBi,
        produtividadePct: m.produtividadePct
      });
    });
  }

  // Ordena nacionalmente: da MAIOR PRODUTIVIDADE/LUCRATIVIDADE para a MENOR
  allRankedMicroregions.sort((a, b) => b.score - a.score);

  const allocations: BatchExpansionAllocation[] = [];

  // Custo por fábrica
  const custoInfo = calculateBuildingCost(building.tempoConstrucao);
  const custoTotal = building.custoInicial || custoInfo.custo;
  const meses = building.tempoConstrucao;
  const custoManutencaoMensal = Math.round(custoTotal / meses);
  const singleCustoMensalBi = custoManutencaoMensal / 1_000_000_000;

  let allocatedCount = 0;

  for (const item of allRankedMicroregions) {
    if (allocatedCount >= requestedQuantity) break;

    const slots = currentState.slotsOcupados || {};
    const obras = currentState.construcoesEmAndamento || [];

    // Trava de Macrorregião: Não alocar mais de 1 fábrica do mesmo tipo na mesma macrorregião
    const isTypeInMacroActive = Object.values(slots).some(
      s => s.microrregiaoId === item.microregion.id && s.tipoIndustriaId === industryId
    );
    const isTypeInMacroPending = obras.some(
      o => o.microrregiaoId === item.microregion.id && o.tipoIndustriaId === industryId
    );

    if (isTypeInMacroActive || isTypeInMacroPending) {
      continue;
    }

    // Status dos municípios
    const muniStatuses = getMunicipalitiesStatusForFunnel(currentState, item.microregion, industryId);
    // Filtra municípios com slot livre (0/1)
    const freeMuniItems = muniStatuses.filter(m => m.status === 'sem_instalacao');

    if (freeMuniItems.length === 0) {
      continue;
    }

    // Escolhe o melhor município da microrregião (maior PIB / desenvolvimento)
    const bestMuni = freeMuniItems.sort((a, b) => b.municipio.pibBi - a.municipio.pibBi)[0].municipio;

    // Tenta agendar obra na fila do PAC
    const res = queueIndustryConstruction(currentState, {
      uf: item.uf,
      microrregiaoId: item.microregion.id,
      municipioId: bestMuni.id,
      tipoIndustriaId: industryId,
      nomeMunicipio: bestMuni.nome,
      microrregiaoNome: item.microregion.nome,
      totalMunicipiosInMicrorregiao: item.microregion.municipios.length
    });

    if (res.success) {
      currentState = res.updatedState;
      allocatedCount++;
      allocations.push({
        uf: item.uf,
        stateName: item.stateName,
        microrregiaoId: item.microregion.id,
        microrregiaoNome: item.microregion.nome,
        municipioId: bestMuni.id,
        municipioNome: bestMuni.nome,
        custoMensalBi: singleCustoMensalBi,
        lucroEstimadoBi: item.lucroEstimadoBi,
        produtividadePct: item.produtividadePct
      });
    } else {
      // Se falhou por limite de orçamento, interrompe o lote
      if (res.message.includes('Orçamento Federativo Livre insuficiente')) {
        break;
      }
    }
  }

  if (allocatedCount === 0) {
    return {
      success: false,
      requestedCount: requestedQuantity,
      allocatedCount: 0,
      allocations: [],
      message: `Não foi possível agendar nenhuma unidade de ${building.nome}. Verifique o Orçamento Federativo Livre ou se todas as microrregiões mais lucrativas já possuem essa indústria.`,
      updatedState: state,
      industryName: building.nome
    };
  }

  const message = allocatedCount === requestedQuantity
    ? `⚡ ${allocatedCount} ${building.nome}(s) agendadas com sucesso nas ${allocatedCount} microrregiões mais lucrativas do país!`
    : `⚡ ${allocatedCount} de ${requestedQuantity} ${building.nome}(s) agendadas (atingiu o limite do orçamento federativo ou de microrregiões disponíveis).`;

  return {
    success: true,
    requestedCount: requestedQuantity,
    allocatedCount,
    allocations,
    message,
    updatedState: currentState,
    industryName: building.nome
  };
}
