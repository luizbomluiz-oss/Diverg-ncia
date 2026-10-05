import { GameState, EconomySegment, IndustryBuilding, SlotOcupado } from '../types';
import { INDUSTRY_CATALOG, INDUSTRY_CATALOG_MAP, calculateBuildingCost } from '../data/industryCatalog';
import { INDUSTRIAL_CONSUMER_PRODUCTS } from '../data/industrialProductsData';
import { ensureEconomySegments } from './economySimulation';
import { 
  BRAZIL_STATES_LOCATIONS, 
  getMicroregionsForState, 
  BrazilStateInfo, 
  BrazilMicroregionInfo, 
  BrazilMuniInfo 
} from '../data/brazilLocationsData';
import { queueIndustryConstruction, isSameMuni } from './industrySlotLogic';
import { MAX_FACTORY_LEVEL } from '../data/industryCatalog';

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
  outraIndustriaNome?: string;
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

  return microregion.municipios.map(muni => {
    let slotAtivo = slots[muni.id];
    if (!slotAtivo) {
      slotAtivo = Object.values(slots).find(s => isSameMuni(s.municipioId, s.nomeMunicipio, muni.id, muni.nome));
    }

    let nivelAtivo = 0;
    if (slotAtivo && slotAtivo.tipoIndustriaId === industryId) {
      nivelAtivo = slotAtivo.nivel || 1;
    }

    const obrasDoMuni = obras.filter(
      o => isSameMuni(o.municipioId, o.nomeMunicipio, muni.id, muni.nome) && o.tipoIndustriaId === industryId
    );
    const nivelEmObras = obrasDoMuni.length;
    const nivelTotal = nivelAtivo + nivelEmObras;

    let mesesRestantesMin: number | null = null;
    if (obrasDoMuni.length > 0) {
      mesesRestantesMin = Math.min(...obrasDoMuni.map(o => o.mesesRestantes));
    }

    let status: MunicipalityFunnelItem['status'] = 'sem_instalacao';

    // Checa se o município tem OUTRA fábrica instalada de tipo diferente
    const temOutraIndustria = slotAtivo !== undefined && slotAtivo.tipoIndustriaId !== industryId;
    const obraOutra = obras.find(
      o => isSameMuni(o.municipioId, o.nomeMunicipio, muni.id, muni.nome) && o.tipoIndustriaId !== industryId
    );
    const temObraOutraIndustria = obraOutra !== undefined;
    const outraIndustriaNome = (temOutraIndustria ? slotAtivo?.nomeIndustria : undefined) || obraOutra?.nomeIndustria;

    // Checa se OUTRA cidade da mesma microrregião possui essa fábrica
    const macroSlotOutro = Object.values(slots).find(
      slot => (slot.microrregiaoId === microregion.id || microregion.municipios.some(m => isSameMuni(m.id, m.nome, slot.municipioId, slot.nomeMunicipio))) &&
              slot.tipoIndustriaId === industryId &&
              !isSameMuni(slot.municipioId, slot.nomeMunicipio, muni.id, muni.nome)
    );
    const macroObraOutro = obras.find(
      obra => (obra.microrregiaoId === microregion.id || microregion.municipios.some(m => isSameMuni(m.id, m.nome, obra.municipioId, obra.nomeMunicipio))) &&
              obra.tipoIndustriaId === industryId &&
              !isSameMuni(obra.municipioId, obra.nomeMunicipio, muni.id, muni.nome)
    );

    const outraCidadeNaMacroPossui = Boolean(macroSlotOutro || macroObraOutro);

    if (nivelTotal >= MAX_FACTORY_LEVEL) {
      status = 'bloqueado_municipio_cheio';
    } else if (nivelAtivo > 0 && nivelEmObras > 0) {
      status = 'em_ampliacao';
    } else if (nivelAtivo > 0) {
      status = 'ativa';
    } else if (nivelEmObras > 0) {
      status = 'em_obras';
    } else if (temOutraIndustria || temObraOutraIndustria) {
      status = 'bloqueado_municipio_cheio';
    } else if (outraCidadeNaMacroPossui) {
      status = 'bloqueado_macrorregiao';
    }

    return {
      municipio: muni,
      nivelAtivo,
      nivelEmObras,
      nivelTotal,
      mesesRestantesMin,
      status,
      outraIndustriaNome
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
  nivelAlocado?: number;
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
 * Suporta 2 Estratégias:
 * - 'distribuir': Prioriza espalhar novas fábricas Nível 1 em municípios livres sem instalação.
 * - 'concentrar': Prioriza expandir +1 Nível nas fábricas já existentes no mesmo município (até Nível 20).
 */
export function runSmartBatchExpansion(
  state: GameState,
  industryId: string,
  requestedQuantity: number,
  focoEstrategia: 'distribuir' | 'concentrar' = 'distribuir'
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

  if (focoEstrategia === 'concentrar') {
    // ESTRATÉGIA: CONCENTRAR / EXPANDIR NO MESMO MUNICÍPIO (ATÉ NÍVEL 20)
    // 1. Procura slots existentes deste tipo e expande seus níveis consecutivamente
    const slots = currentState.slotsOcupados || {};
    const existingSlotsList = Object.values(slots).filter(s => s.tipoIndustriaId === industryId);

    const rankedMap = new Map(allRankedMicroregions.map(r => [r.microregion.id, r]));

    // Ordena slots existentes da microrregião mais produtiva para a menos
    existingSlotsList.sort((a, b) => {
      const scoreA = rankedMap.get(a.microrregiaoId)?.score || 0;
      const scoreB = rankedMap.get(b.microrregiaoId)?.score || 0;
      return scoreB - scoreA;
    });

    for (const slot of existingSlotsList) {
      if (allocatedCount >= requestedQuantity) break;
      const meta = rankedMap.get(slot.microrregiaoId);
      if (!meta) continue;

      while (allocatedCount < requestedQuantity) {
        const res = queueIndustryConstruction(currentState, {
          uf: slot.uf,
          microrregiaoId: slot.microrregiaoId,
          municipioId: slot.municipioId,
          tipoIndustriaId: industryId,
          nomeMunicipio: slot.nomeMunicipio,
          microrregiaoNome: slot.microrregiaoNome
        });

        if (res.success && res.novaObra) {
          currentState = res.updatedState;
          allocatedCount++;
          allocations.push({
            uf: slot.uf,
            stateName: meta.stateName,
            microrregiaoId: slot.microrregiaoId,
            microrregiaoNome: slot.microrregiaoNome || meta.microregion.nome,
            municipioId: slot.municipioId,
            municipioNome: slot.nomeMunicipio || slot.municipioId,
            custoMensalBi: singleCustoMensalBi,
            lucroEstimadoBi: meta.lucroEstimadoBi,
            produtividadePct: meta.produtividadePct,
            nivelAlocado: res.novaObra.nivel || 1
          });
        } else {
          if (res.message.includes('Orçamento') || res.message.includes('insuficiente')) {
            break; // Saldo do orçamento acabou
          }
          break; // Atingiu nível máximo (20) ou limite neste município, vai pro próximo slot
        }
      }
    }

    // 2. Se restar cota (sem instalações prévias ou todas no nível 20), escolhe novos municípios e foca na expansão consecutiva neles
    if (allocatedCount < requestedQuantity) {
      for (const item of allRankedMicroregions) {
        if (allocatedCount >= requestedQuantity) break;

        const muniStatuses = getMunicipalitiesStatusForFunnel(currentState, item.microregion, industryId);
        const freeMuniItems = muniStatuses.filter(m => m.status === 'sem_instalacao' || m.status === 'ativa' || m.status === 'em_obras');

        if (freeMuniItems.length === 0) continue;

        const bestMuni = freeMuniItems.sort((a, b) => b.municipio.pibBi - a.municipio.pibBi)[0].municipio;

        while (allocatedCount < requestedQuantity) {
          const res = queueIndustryConstruction(currentState, {
            uf: item.uf,
            microrregiaoId: item.microregion.id,
            municipioId: bestMuni.id,
            tipoIndustriaId: industryId,
            nomeMunicipio: bestMuni.nome,
            microrregiaoNome: item.microregion.nome,
            totalMunicipiosInMicrorregiao: item.microregion.municipios.length
          });

          if (res.success && res.novaObra) {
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
              produtividadePct: item.produtividadePct,
              nivelAlocado: res.novaObra.nivel || 1
            });
          } else {
            if (res.message.includes('Orçamento') || res.message.includes('insuficiente')) {
              break;
            }
            break; // Passa para a próxima microrregião
          }
        }
      }
    }

  } else {
    // ESTRATÉGIA: DISTRIBUIR EM NOVOS MUNICÍPIOS / MICRORREGIÕES
    for (const item of allRankedMicroregions) {
      if (allocatedCount >= requestedQuantity) break;

      const slots = currentState.slotsOcupados || {};
      const obras = currentState.construcoesEmAndamento || [];

      // Trava de Macrorregião para distribuição: Evita colocar mais de 1 fábrica do mesmo tipo no mesmo município se houver outros livres
      const isTypeInMacroActive = Object.values(slots).some(
        s => s.microrregiaoId === item.microregion.id && s.tipoIndustriaId === industryId
      );
      const isTypeInMacroPending = obras.some(
        o => o.microrregiaoId === item.microregion.id && o.tipoIndustriaId === industryId
      );

      if (isTypeInMacroActive || isTypeInMacroPending) {
        continue;
      }

      const muniStatuses = getMunicipalitiesStatusForFunnel(currentState, item.microregion, industryId);
      const freeMuniItems = muniStatuses.filter(m => m.status === 'sem_instalacao');

      if (freeMuniItems.length === 0) continue;

      const bestMuni = freeMuniItems.sort((a, b) => b.municipio.pibBi - a.municipio.pibBi)[0].municipio;

      const res = queueIndustryConstruction(currentState, {
        uf: item.uf,
        microrregiaoId: item.microregion.id,
        municipioId: bestMuni.id,
        tipoIndustriaId: industryId,
        nomeMunicipio: bestMuni.nome,
        microrregiaoNome: item.microregion.nome,
        totalMunicipiosInMicrorregiao: item.microregion.municipios.length
      });

      if (res.success && res.novaObra) {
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
          produtividadePct: item.produtividadePct,
          nivelAlocado: res.novaObra.nivel || 1
        });
      } else {
        if (res.message.includes('Orçamento') || res.message.includes('insuficiente')) {
          break;
        }
      }
    }

    // Se ainda restarem e todas as microrregiões livres foram preenchidas, faz expansão de níveis nos existentes
    if (allocatedCount < requestedQuantity) {
      for (const item of allRankedMicroregions) {
        if (allocatedCount >= requestedQuantity) break;

        const muniStatuses = getMunicipalitiesStatusForFunnel(currentState, item.microregion, industryId);
        const freeMuniItems = muniStatuses.filter(m => m.status === 'sem_instalacao' || m.status === 'ativa' || m.status === 'em_obras');

        if (freeMuniItems.length === 0) continue;

        const bestMuni = freeMuniItems.sort((a, b) => b.municipio.pibBi - a.municipio.pibBi)[0].municipio;

        const res = queueIndustryConstruction(currentState, {
          uf: item.uf,
          microrregiaoId: item.microregion.id,
          municipioId: bestMuni.id,
          tipoIndustriaId: industryId,
          nomeMunicipio: bestMuni.nome,
          microrregiaoNome: item.microregion.nome,
          totalMunicipiosInMicrorregiao: item.microregion.municipios.length
        });

        if (res.success && res.novaObra) {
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
            produtividadePct: item.produtividadePct,
            nivelAlocado: res.novaObra.nivel || 1
          });
        } else {
          if (res.message.includes('Orçamento') || res.message.includes('insuficiente')) {
            break;
          }
        }
      }
    }
  }

  if (allocatedCount === 0) {
    return {
      success: false,
      requestedCount: requestedQuantity,
      allocatedCount: 0,
      allocations: [],
      message: `Não foi possível agendar nenhuma unidade de ${building.nome}. Verifique o saldo do orçamento ou se os municípios atingiram o nível máximo 20.`,
      updatedState: state,
      industryName: building.nome
    };
  }

  const modoLabel = focoEstrategia === 'concentrar' ? 'focadas na expansão no mesmo município (até Nível 20)' : 'distribuídas em diferentes municípios';
  const message = allocatedCount === requestedQuantity
    ? `⚡ ${allocatedCount} unidade(s) de ${building.nome} agendadas com sucesso (${modoLabel})!`
    : `⚡ ${allocatedCount} de ${requestedQuantity} unidade(s) de ${building.nome} agendadas (${modoLabel}).`;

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

export interface SegmentFactoryInfo {
  slotId: string;
  municipioId: string;
  nomeMunicipio: string;
  uf: string;
  microrregiaoNome?: string;
  nivel: number;
  esferaOriginal?: string;
  construtorNome?: string;
  producaoAnualBi: number;
  lucroEstimadoMi: number;
  arrecadacaoImpostoMi: number;
}

/**
 * Localiza todas as indústrias/fábricas operacionais instaladas para um determinado segmento/produto no Brasil,
 * ordenadas da MAIS LUCRATIVA / MAIOR PRODUÇÃO para a menor.
 */
export function getInstalledFactoriesForSegment(
  state: GameState,
  segmentId: string,
  segmentName?: string,
  produtoGerado?: string
): SegmentFactoryInfo[] {
  if (!state.slotsOcupados) return [];

  const slots = Object.values(state.slotsOcupados);
  const building = INDUSTRY_CATALOG_MAP[segmentId];
  const multArrec = building?.multiplicadores?.arrecadacao || 1.0;
  const multProd = building?.multiplicadores?.produtividade || 1.2;

  const matchesSegment = (slot: SlotOcupado) => {
    if (!slot) return false;
    if (slot.tipoIndustriaId === segmentId) return true;
    if (building && slot.tipoIndustriaId === building.id) return true;
    if (segmentName && slot.nomeIndustria?.toLowerCase().includes(segmentName.toLowerCase())) return true;
    if (segmentName && segmentName.toLowerCase().includes(slot.nomeIndustria?.toLowerCase() || '')) return true;
    if (produtoGerado && slot.produtoFinal?.toLowerCase().includes(produtoGerado.toLowerCase())) return true;
    if (produtoGerado && produtoGerado.toLowerCase().includes(slot.produtoFinal?.toLowerCase() || '')) return true;
    return false;
  };

  const matchingSlots = slots.filter(matchesSegment);
  const totalLevels = matchingSlots.reduce((sum, s) => sum + (s.nivel || 1), 0);

  const segObj = state.economiaSegmentos?.find(s => s.id === segmentId);
  const totalSegmentProducaoBi = segObj?.producaoAnualBi || 50.0;
  const segPriceIndex = segObj?.indicePreco || 100;

  const results: SegmentFactoryInfo[] = matchingSlots.map(slot => {
    const lvl = slot.nivel || 1;
    
    // Leitura dos parâmetros customizados do Modo Debug
    const customParams = state.parametrosFabricasCustom?.[segmentId] || state.parametrosFabricasCustom?.[building?.id || ''];
    
    // Busca do produto atrelado
    const prodObj = INDUSTRIAL_CONSUMER_PRODUCTS.find(p => p.segmentoId === segmentId || p.id === segmentId);
    const customProd = prodObj ? state.customProdutosParametros?.[prodObj.id] : undefined;

    const baseProdPerLevel = customParams?.producaoBasePorNivelBi || state.fatorProducaoGlobalPorNivel || 0.20;
    const profitMarginPct = customParams?.fatorLucratividadeMargemPct || customProd?.margemLucroPct || state.fatorMargemLucroGlobal || 18;
    const taxRatePct = customParams?.fatorArrecadacaoImpostoPct || state.fatorArrecadacaoImpostoGlobal || 4.5;
    const prodMult = customParams?.multiplicadorProdutividadeGlobal || multProd;

    // Cálculo Atrelado ao Produto (Preço Unitário x Volume por Nível x Disponibilidade)
    let productDerivedProdBi: number | null = null;
    if (state.modoCalculoPibFabrica === 'atrelado_ao_produto' || customProd) {
      const uPrice = customProd?.precoBaseUnitario ?? (prodObj?.precoBaseUnitario || 100);
      const uVolume = customProd?.volumeUnidadesPorNivelAnual ?? 100000;
      const uDisp = (customProd?.disponibilidadeSuprimentoPct ?? (segObj?.suprimentoInsumoPct || 100)) / 100;
      productDerivedProdBi = Number(((uVolume * uPrice * uDisp * lvl * prodMult) / 1000000000).toFixed(2));
    }

    // Produção proporcional ou direta da fábrica por nível
    const producaoAnualBi = customParams?.producaoBasePorNivelBi
      ? Number((customParams.producaoBasePorNivelBi * lvl * prodMult).toFixed(2))
      : productDerivedProdBi !== null
      ? productDerivedProdBi
      : totalLevels > 0
      ? Number(((totalSegmentProducaoBi * lvl) / totalLevels).toFixed(2))
      : Number((baseProdPerLevel * lvl * prodMult).toFixed(2));

    // Lucro Estimado Anual em R$ Mi (Margem operacional sobre faturamento)
    const lucroEstimadoMi = Math.round((producaoAnualBi * 1000) * (profitMarginPct / 100) * (segPriceIndex / 100));

    // Arrecadação de Imposto em R$ Mi
    const arrecadacaoImpostoMi = Math.round((taxRatePct / 100) * lvl * multArrec * 1000);

    const nomeMuni = slot.nomeMunicipio || slot.municipioId;

    return {
      slotId: slot.id,
      municipioId: slot.municipioId,
      nomeMunicipio: nomeMuni,
      uf: slot.uf,
      microrregiaoNome: slot.microrregiaoNome,
      nivel: lvl,
      esferaOriginal: slot.esferaOriginal,
      construtorNome: slot.construtorNome,
      producaoAnualBi,
      lucroEstimadoMi,
      arrecadacaoImpostoMi
    };
  });

  // Ordena por Lucro Estimado (e Nível) da MAIOR para a MENOR
  results.sort((a, b) => b.lucroEstimadoMi - a.lucroEstimadoMi || b.nivel - a.nivel);

  return results;
}

export function getPendingFactoriesForSegment(
  state: GameState,
  segmentId: string,
  segmentName?: string
): Array<{ municipioNome: string; uf: string; mesesRestantes: number; nivel: number }> {
  if (!state.construcoesEmAndamento) return [];

  const building = INDUSTRY_CATALOG_MAP[segmentId];
  return state.construcoesEmAndamento
    .filter(o => {
      if (!o) return false;
      if (o.tipoIndustriaId === segmentId) return true;
      if (building && o.tipoIndustriaId === building.id) return true;
      if (segmentName && o.nomeIndustria?.toLowerCase().includes(segmentName.toLowerCase())) return true;
      if (segmentName && segmentName.toLowerCase().includes(o.nomeIndustria?.toLowerCase() || '')) return true;
      return false;
    })
    .map(o => ({
      municipioNome: o.nomeMunicipio || o.municipioId,
      uf: o.uf,
      mesesRestantes: o.mesesRestantes,
      nivel: (o as any).nivelDestino || (o as any).nivelNovo || 1
    }));
}
