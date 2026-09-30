import { GameState, ConstrucaoEmAndamento, SlotOcupado, IndustryBuilding } from '../types';
import {
  INDUSTRY_CATALOG_MAP,
  calculateBuildingCost,
  MAX_FACTORY_LEVEL,
  calculateFactoryProductionByLevel,
  calculateFactoryInputConsumptionMultiplier,
  calculateFactoryCostByLevel
} from '../data/industryCatalog';
import { BRAZIL_MICROREGIONS_BY_UF } from '../data/brazilLocationsData';
import { getBuildProgressFactor } from './federativeFiscalLogic';
import { applyPACWorkProgress } from './gameEngine';

/**
 * Gera o parque industrial preexistente ativando fábricas iniciais em municípios brasileiros.
 */
export function getInitialPreexistingSlots(): Record<string, SlotOcupado> {
  const slots: Record<string, SlotOcupado> = {};

  const distribution: Array<{ uf: string; microIdx: number; muniIdx: number; industryId: string }> = [
    // SP - São Paulo
    { uf: 'SP', microIdx: 0, muniIdx: 0, industryId: 'escolas' },
    { uf: 'SP', microIdx: 0, muniIdx: 1, industryId: 'hospitais' },
    { uf: 'SP', microIdx: 1, muniIdx: 0, industryId: 'campos_de_cana' },
    { uf: 'SP', microIdx: 1, muniIdx: 1, industryId: 'refinarias_de_cana' },
    { uf: 'SP', microIdx: 2, muniIdx: 0, industryId: 'acougue' },
    { uf: 'SP', microIdx: 3, muniIdx: 0, industryId: 'centros_metalurgicos' },
    // RJ - Rio de Janeiro
    { uf: 'RJ', microIdx: 0, muniIdx: 0, industryId: 'campos_de_petroleo' },
    { uf: 'RJ', microIdx: 0, muniIdx: 1, industryId: 'centros_metalurgicos' },
    { uf: 'RJ', microIdx: 1, muniIdx: 0, industryId: 'confeccoes' },
    // MG - Minas Gerais
    { uf: 'MG', microIdx: 0, muniIdx: 0, industryId: 'minas_de_ferro' },
    { uf: 'MG', microIdx: 0, muniIdx: 1, industryId: 'centros_metalurgicos' },
    { uf: 'MG', microIdx: 1, muniIdx: 0, industryId: 'fazendas_pecuarias' },
    // ES - Espírito Santo
    { uf: 'ES', microIdx: 0, muniIdx: 0, industryId: 'centros_metalurgicos' },
    // RS - Rio Grande do Sul
    { uf: 'RS', microIdx: 0, muniIdx: 0, industryId: 'fazendas_de_graos' },
    { uf: 'RS', microIdx: 0, muniIdx: 1, industryId: 'acougue' },
    // PR - Paraná
    { uf: 'PR', microIdx: 0, muniIdx: 0, industryId: 'fazendas_de_graos' },
    { uf: 'PR', microIdx: 0, muniIdx: 1, industryId: 'campos_madeireiros' },
    // SC - Santa Catarina
    { uf: 'SC', microIdx: 0, muniIdx: 0, industryId: 'confeccoes' },
    { uf: 'SC', microIdx: 1, muniIdx: 0, industryId: 'minas_de_carvao' },
    // MT - Mato Grosso
    { uf: 'MT', microIdx: 0, muniIdx: 0, industryId: 'fazendas_de_graos' },
    { uf: 'MT', microIdx: 0, muniIdx: 1, industryId: 'fazendas_pecuarias' },
    // MS - Mato Grosso do Sul
    { uf: 'MS', microIdx: 0, muniIdx: 0, industryId: 'fazendas_pecuarias' },
    // GO - Goiás
    { uf: 'GO', microIdx: 0, muniIdx: 0, industryId: 'fazendas_de_graos' },
    // BA - Bahia
    { uf: 'BA', microIdx: 0, muniIdx: 0, industryId: 'fazendas_de_graos' },
    // PE - Pernambuco
    { uf: 'PE', microIdx: 0, muniIdx: 0, industryId: 'confeccoes' },
    // PA - Pará
    { uf: 'PA', microIdx: 0, muniIdx: 0, industryId: 'minas_de_ferro' }
  ];

  for (const item of distribution) {
    const microregions = BRAZIL_MICROREGIONS_BY_UF[item.uf] || [];
    const micro = microregions[item.microIdx] || microregions[0];
    if (micro && micro.municipios && micro.municipios.length > 0) {
      const muni = micro.municipios[item.muniIdx] || micro.municipios[0];
      const building = INDUSTRY_CATALOG_MAP[item.industryId];
      if (muni) {
        slots[muni.id] = {
          id: `preexistente_${muni.id}_${item.industryId}`,
          uf: item.uf,
          microrregiaoId: micro.id,
          municipioId: muni.id,
          tipoIndustriaId: item.industryId,
          nomeIndustria: building?.nome || item.industryId,
          produtoFinal: building?.produtoFinal || 'Insumo Industrial',
          mesConclusao: 1,
          anoConclusao: 2026,
          nomeMunicipio: muni.nome,
          microrregiaoNome: micro.nome,
          nivel: 1
        };
      }
    }
  }

  return slots;
}

/**
 * Retorna a capacidade máxima de slots industriais de uma Microrregião.
 * REGRA: O número máximo de slots industriais de uma Microrregião é igual ao seu total de municípios.
 */
export function getMicrorregiaoCapacity(totalMunicipios: number): number {
  return Math.max(1, totalMunicipios);
}

/**
 * Retorna a quantidade de slots ocupados (já concluídos ou em obras) em uma Microrregião.
 * Conta o número de municípios distintos ocupados na microrregião.
 */
export function getOccupiedSlotsCountInMicrorregiao(
  state: GameState,
  microrregiaoId: string,
  microregionObj?: { id: string; nome: string; municipios?: { id: string }[] } | null
): number {
  const microId = microrregiaoId;
  const microNome = microregionObj?.nome?.toLowerCase();
  const muniIdsInMicro = microregionObj?.municipios ? new Set(microregionObj.municipios.map(m => m.id)) : null;

  const matchesMicro = (item: { microrregiaoId?: string; microrregiaoNome?: string; municipioId?: string }) => {
    if (item.microrregiaoId && item.microrregiaoId === microId) return true;
    if (microNome && item.microrregiaoNome && item.microrregiaoNome.toLowerCase() === microNome) return true;
    if (muniIdsInMicro && item.municipioId && muniIdsInMicro.has(item.municipioId)) return true;
    return false;
  };

  const occupiedMuniSet = new Set<string>();

  Object.values(state.slotsOcupados || {}).filter(matchesMicro).forEach(s => {
    if (s.municipioId) occupiedMuniSet.add(String(s.municipioId).toLowerCase());
    else if (s.nomeMunicipio) occupiedMuniSet.add(s.nomeMunicipio.toLowerCase());
  });

  (state.construcoesEmAndamento || []).filter(matchesMicro).forEach(o => {
    if (o.municipioId) occupiedMuniSet.add(String(o.municipioId).toLowerCase());
    else if (o.nomeMunicipio) occupiedMuniSet.add(o.nomeMunicipio.toLowerCase());
  });

  return occupiedMuniSet.size;
}

/**
 * Retorna a quantidade de slots disponíveis restantes em uma Microrregião.
 */
export function getAvailableSlotsCountInMicrorregiao(
  state: GameState,
  microrregiaoId: string,
  totalMunicipios: number,
  microregionObj?: { id: string; nome: string; municipios?: { id: string }[] } | null
): number {
  const maxSlots = getMicrorregiaoCapacity(totalMunicipios);
  const ocupados = getOccupiedSlotsCountInMicrorregiao(state, microrregiaoId, microregionObj);
  return Math.max(0, maxSlots - ocupados);
}

/**
 * Verifica se um município individual possui seu slot livre para receber uma indústria.
 * Cada município individual dentro da microrregião representa 1 Slot disponível.
 */
export function isMunicipioSlotAvailable(state: GameState, municipioId: string): boolean {
  if (state.slotsOcupados && state.slotsOcupados[municipioId]) {
    return false;
  }
  const emObras = (state.construcoesEmAndamento || []).some(
    o => String(o.municipioId) === String(municipioId)
  );
  return !emObras;
}

/**
 * Compara dois municípios de forma flexível (por ID, código IBGE ou nome).
 */
export function isSameMuni(
  targetId?: string,
  targetNome?: string,
  queryId?: string,
  queryNome?: string
): boolean {
  if (!targetId && !targetNome) return false;
  if (!queryId && !queryNome) return false;

  const tid = String(targetId || '').toLowerCase().trim();
  const tname = String(targetNome || '').toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const qid = String(queryId || '').toLowerCase().trim();
  const qname = String(queryNome || '').toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (tid && qid && tid === qid) return true;

  // Se ambos possuem códigos numéricos distintos (IBGE), são municípios diferentes
  const isNumTid = /^\d{5,7}$/.test(tid);
  const isNumQid = /^\d{5,7}$/.test(qid);
  if (isNumTid && isNumQid && tid !== qid) {
    return false;
  }

  if (tname && qname && tname === qname) return true;
  if (tid && qname && tid === qname) return true;
  if (tname && qid && tname === qid) return true;

  if (tname && qname && tname.length >= 4 && qname.length >= 4) {
    if (tname === qname || tname.startsWith(qname) || qname.startsWith(tname)) {
      return true;
    }
  }

  return false;
}

/**
 * Obtém o status do slot de um município (busca flexível por ID e Nome).
 */
export function getMunicipioSlotStatus(
  state: GameState,
  municipioId: string,
  municipioNome?: string
): {
  status: 'disponivel' | 'em_construcao' | 'ocupado';
  obraEmAndamento?: ConstrucaoEmAndamento;
  obrasNaFila?: ConstrucaoEmAndamento[];
  slotOcupado?: SlotOcupado;
} {
  const obras = (state.construcoesEmAndamento || []).filter(
    o => isSameMuni(o.municipioId, o.nomeMunicipio, municipioId, municipioNome)
  );
  
  let ocupado: SlotOcupado | undefined = state.slotsOcupados && state.slotsOcupados[municipioId];
  if (!ocupado && state.slotsOcupados) {
    ocupado = Object.values(state.slotsOcupados).find(
      s => isSameMuni(s.municipioId, s.nomeMunicipio, municipioId, municipioNome)
    );
  }
  
  if (ocupado) {
    return {
      status: 'ocupado',
      slotOcupado: ocupado,
      obrasNaFila: obras
    };
  }

  if (obras.length > 0) {
    return {
      status: 'em_construcao',
      obraEmAndamento: obras[0], // the active one or the first in queue
      obrasNaFila: obras
    };
  }

  return { status: 'disponivel' };
}

export interface StartConstructionParams {
  uf: string;
  microrregiaoId: string;
  municipioId: string;
  tipoIndustriaId: string;
  nomeMunicipio?: string;
  microrregiaoNome?: string;
  totalMunicipiosInMicrorregiao?: number;
  allowLevelUpgrade?: boolean;
  esfera?: 'federal' | 'estadual' | 'municipal';
  autorNome?: string;
  autorCargo?: 'Presidente' | 'Governador' | 'Prefeito' | string;
}

/**
 * Adiciona uma nova obra à fila de construções (construcoesEmAndamento).
 * Suporta as três esferas federativas: Federal (PAC), Estadual (Governadores) e Municipal (Prefeitos).
 * Suporta expansão de níveis (+1 Nível por clique) até o Nível 20.
 */
export function queueIndustryConstruction(
  state: GameState,
  params: StartConstructionParams
): { success: boolean; message: string; updatedState: GameState; novaObra?: ConstrucaoEmAndamento } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  if (!next.construcoesEmAndamento) next.construcoesEmAndamento = [];
  if (!next.slotsOcupados) next.slotsOcupados = {};

  const esfera = params.esfera || (
    next.cargoJogavel === 'GOVERNADOR' ? 'estadual' :
    next.cargoJogavel === 'PREFEITO' ? 'municipal' : 'federal'
  );

  const building = INDUSTRY_CATALOG_MAP[params.tipoIndustriaId];
  if (!building) {
    return {
      success: false,
      message: `Indústria '${params.tipoIndustriaId}' não encontrada no catálogo.`,
      updatedState: state
    };
  }

  let existingSlot = next.slotsOcupados[params.municipioId];
  if (!existingSlot) {
    existingSlot = Object.values(next.slotsOcupados).find(s => 
      isSameMuni(s.municipioId, s.nomeMunicipio, params.municipioId, params.nomeMunicipio)
    );
  }

  const pendingObrasOnMuni = (next.construcoesEmAndamento || []).filter(
    o => isSameMuni(o.municipioId, o.nomeMunicipio, params.municipioId, params.nomeMunicipio)
  );

  // 1. Identifica se é uma expansão de nível (+1 Nível na mesma fábrica/obra existente) ou nova instalação
  const isExistingSameIndustry = Boolean(existingSlot && existingSlot.tipoIndustriaId === params.tipoIndustriaId);
  const isPendingSameIndustry = pendingObrasOnMuni.length > 0 && pendingObrasOnMuni.every(o => o.tipoIndustriaId === params.tipoIndustriaId);
  const isExpansion = isExistingSameIndustry || isPendingSameIndustry;

  // 2. Regra de Capacidade Máxima da Microrregião (Apenas para NOVOS slots em municípios não ocupados)
  if (!isExpansion && params.totalMunicipiosInMicrorregiao) {
    const occupied = getOccupiedSlotsCountInMicrorregiao(next, params.microrregiaoId, {
      id: params.microrregiaoId,
      nome: params.microrregiaoNome || ''
    });
    const capacity = getMicrorregiaoCapacity(params.totalMunicipiosInMicrorregiao);
    if (occupied >= capacity) {
      return {
        success: false,
        message: `A microrregião ${params.microrregiaoNome || params.microrregiaoId} atingiu sua capacidade máxima de slots (${occupied}/${capacity}).`,
        updatedState: state
      };
    }
  }

  let nextLevel = 1;

  // 3. Regra de Slots e Nível de Expansão por Município (Max 20 por fábrica)
  if (existingSlot) {
    if (existingSlot.tipoIndustriaId === params.tipoIndustriaId) {
      if ((existingSlot.nivel || 1) >= MAX_FACTORY_LEVEL) {
        return {
          success: false,
          message: `A indústria ${building.nome} em ${params.nomeMunicipio || params.municipioId} já atingiu o nível máximo (Nível ${MAX_FACTORY_LEVEL}).`,
          updatedState: state
        };
      }
      nextLevel = (existingSlot.nivel || 1) + 1;
    } else {
      return {
        success: false,
        message: `O município ${params.nomeMunicipio || params.municipioId} já possui um slot ocupado por ${existingSlot.nomeIndustria}. Use a opção de troca para substituir.`,
        updatedState: state
      };
    }
  }

  if (pendingObrasOnMuni.length > 0) {
    const isSameType = pendingObrasOnMuni.every(o => o.tipoIndustriaId === params.tipoIndustriaId);
    if (!isSameType) {
      return {
        success: false,
        message: `O município ${params.nomeMunicipio || params.municipioId} já possui uma obra de outro tipo de indústria em andamento.`,
        updatedState: state
      };
    }
    
    const maxPendingLevel = Math.max(...pendingObrasOnMuni.map(o => o.nivel || 1));
    const maxExistingLevel = existingSlot ? (existingSlot.nivel || 1) : 0;
    const currentMax = Math.max(maxPendingLevel, maxExistingLevel);

    if (currentMax >= MAX_FACTORY_LEVEL) {
      return {
        success: false,
        message: `A indústria em ${params.nomeMunicipio || params.municipioId} já atingiu ou possui obras agendadas até o nível máximo (${MAX_FACTORY_LEVEL}).`,
        updatedState: state
      };
    }
    nextLevel = currentMax + 1;
  }

  // 4. Trava de Unicidade do Tipo de Indústria por Microrregião:
  // Apenas verifica se OUTRO município diferente na microrregião já possui esta mesma indústria se NÃO for uma expansão
  if (!isExpansion) {
    const isTypeInOtherMuniActive = Object.values(next.slotsOcupados).some(
      slot => (slot.microrregiaoId === params.microrregiaoId || (params.microrregiaoNome && slot.microrregiaoNome === params.microrregiaoNome)) &&
              slot.tipoIndustriaId === params.tipoIndustriaId &&
              !isSameMuni(slot.municipioId, slot.nomeMunicipio, params.municipioId, params.nomeMunicipio)
    );

    const isTypeInOtherMuniPending = (next.construcoesEmAndamento || []).some(
      obra => (obra.microrregiaoId === params.microrregiaoId || (params.microrregiaoNome && obra.microrregiaoNome === params.microrregiaoNome)) &&
              obra.tipoIndustriaId === params.tipoIndustriaId &&
              !isSameMuni(obra.municipioId, obra.nomeMunicipio, params.municipioId, params.nomeMunicipio)
    );

    if (isTypeInOtherMuniActive || isTypeInOtherMuniPending) {
      return {
        success: false,
        message: `Outro município na microrregião ${params.microrregiaoNome || params.microrregiaoId} já possui ou está construindo uma indústria do tipo ${building.nome}.`,
        updatedState: state
      };
    }
  }

  // Calcula custo de construção e manutenção mensal progressivo
  const custoTotalBi = calculateFactoryCostByLevel(building.custoInicialBi || 1.0, nextLevel);
  const custoTotal = Math.round(custoTotalBi * 1_000_000_000);
  const meses = building.tempoConstrucao;
  const custoManutencaoMensal = Math.round(custoTotal / meses);
  const custoMensalBi = custoManutencaoMensal / 1_000_000_000;

  // Garantia de Inicialização do Caixa das Esferas Federativas
  if (!next.caixaMunicipal) next.caixaMunicipal = {};
  if (!next.caixaMicrorregiao) next.caixaMicrorregiao = {};
  if (!next.caixaEstadual) next.caixaEstadual = {};

  if (next.caixaMunicipal[params.municipioId] === undefined) {
    const basePibMuni = next.pibMunicipal?.[params.municipioId] || 1.2;
    next.caixaMunicipal[params.municipioId] = Number((basePibMuni * 0.4).toFixed(2));
  }
  if (next.caixaMicrorregiao[params.microrregiaoId] === undefined) {
    const basePibMicro = next.pibMicrorregiao?.[params.microrregiaoId] || 5.0;
    next.caixaMicrorregiao[params.microrregiaoId] = Number((basePibMicro * 0.35).toFixed(2));
  }
  if (next.caixaEstadual[params.uf] === undefined) {
    const basePibState = next.pibEstadual?.[params.uf] || 50.0;
    next.caixaEstadual[params.uf] = Number((basePibState * 0.2).toFixed(2));
  }

  let autorNome = params.autorNome;
  let autorCargo = params.autorCargo || 'Presidente';
  let mensagemSucesso = '';

  // 5. Dedução Orçamentária por Esfera Governamental
  if (esfera === 'estadual') {
    const caixaEstadualAtual = next.caixaEstadual[params.uf] ?? 10.0;
    const orcamentoLivre = next.economia.orcamentoLivre || 0;
    if (caixaEstadualAtual >= custoMensalBi) {
      next.caixaEstadual[params.uf] = Number((caixaEstadualAtual - custoMensalBi).toFixed(3));
      const gov = (next.governadores || []).find(g => g.uf === params.uf);
      autorCargo = 'Governador';
      autorNome = autorNome || (gov ? `Governador ${gov.nome} (${params.uf})` : `Governo do Estado de ${params.uf}`);
      mensagemSucesso = `Obra Estadual de ${building.nome} (Nível ${nextLevel}) licitada pelo Governo de ${params.uf} em ${params.nomeMunicipio || params.municipioId}! (Custeio: R$ ${custoMensalBi.toFixed(2)} Bi/mês).`;
    } else if (orcamentoLivre >= custoMensalBi) {
      next.economia.orcamentoLivre = Number((orcamentoLivre - custoMensalBi).toFixed(3));
      autorCargo = 'Governo Federal / Estadual';
      autorNome = autorNome || `Parceria Federativa (${params.uf})`;
      mensagemSucesso = `Obra de ${building.nome} (Nível ${nextLevel}) em ${params.nomeMunicipio || params.municipioId} co-financiada pelo PAC Federal em auxílio ao Estado de ${params.uf}!`;
    } else {
      return {
        success: false,
        message: `Saldo insuficiente no Caixa Estadual de ${params.uf} (R$ ${caixaEstadualAtual.toFixed(2)} Bi) e na União (R$ ${orcamentoLivre.toFixed(2)} Bi) para custeio de R$ ${custoMensalBi.toFixed(2)} Bi/mês.`,
        updatedState: state
      };
    }
  } else if (esfera === 'municipal') {
    const caixaMuniAtual = next.caixaMunicipal[params.municipioId] ?? 0.50;
    const orcamentoLivre = next.economia.orcamentoLivre || 0;
    if (caixaMuniAtual >= custoMensalBi) {
      next.caixaMunicipal[params.municipioId] = Number((caixaMuniAtual - custoMensalBi).toFixed(3));
      autorCargo = 'Prefeito';
      autorNome = autorNome || `Prefeitura Municipal de ${params.nomeMunicipio || params.municipioId}`;
      mensagemSucesso = `Obra Municipal de ${building.nome} (Nível ${nextLevel}) iniciada pela Prefeitura de ${params.nomeMunicipio || params.municipioId}! (Custeio: R$ ${custoMensalBi.toFixed(2)} Bi/mês).`;
    } else if (orcamentoLivre >= custoMensalBi) {
      next.economia.orcamentoLivre = Number((orcamentoLivre - custoMensalBi).toFixed(3));
      autorCargo = 'Governo Federal (PAC)';
      autorNome = autorNome || `PAC Federal em ${params.nomeMunicipio || params.municipioId}`;
      mensagemSucesso = `Obra de ${building.nome} (Nível ${nextLevel}) assumida pelo PAC Federal em ${params.nomeMunicipio || params.municipioId}!`;
    } else {
      return {
        success: false,
        message: `Saldo insuficiente no Caixa Municipal de ${params.nomeMunicipio || params.municipioId}: R$ ${caixaMuniAtual.toFixed(2)} Bi disponíveis vs R$ ${custoMensalBi.toFixed(2)} Bi/mês exigidos.`,
        updatedState: state
      };
    }
  } else {
    // Esfera Federal (PAC)
    const orcamentoLivre = next.economia.orcamentoLivre || 0;
    const caixaMuniAtual = next.caixaMunicipal[params.municipioId] ?? 0.50;
    const fundoObrasMuni70 = caixaMuniAtual * 0.70;
    const caixaEstadualAtual = next.caixaEstadual[params.uf] ?? 5.0;

    if (orcamentoLivre >= custoMensalBi) {
      next.economia.orcamentoLivre = Number((orcamentoLivre - custoMensalBi).toFixed(3));
    } else if (fundoObrasMuni70 >= custoMensalBi) {
      next.caixaMunicipal[params.municipioId] = Number((caixaMuniAtual - custoMensalBi).toFixed(3));
    } else if (caixaEstadualAtual >= custoMensalBi) {
      next.caixaEstadual[params.uf] = Number((caixaEstadualAtual - custoMensalBi).toFixed(3));
    } else if (orcamentoLivre > 0) {
      next.economia.orcamentoLivre = Number((orcamentoLivre - custoMensalBi).toFixed(3));
    } else {
      return {
        success: false,
        message: `Saldo orçamentário insuficiente: R$ ${custoMensalBi.toFixed(2)} Bi/mês necessários (Orçamento Livre Federal: R$ ${orcamentoLivre.toFixed(2)} Bi).`,
        updatedState: state
      };
    }

    autorCargo = 'Presidente';
    autorNome = autorNome || 'Governo Federal (PAC)';
    mensagemSucesso = `Obra Federal (PAC) de ${building.nome} (Nível ${nextLevel}) iniciada em ${params.nomeMunicipio || params.municipioId}!`;
  }

  const nomeComNivel = nextLevel > 1 
    ? `${building.nome} (Nível ${nextLevel})` 
    : `${building.nome} (Nível 1)`;

  const novaObra: ConstrucaoEmAndamento = {
    id: `obra_${esfera}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    uf: params.uf,
    microrregiaoId: params.microrregiaoId,
    municipioId: params.municipioId,
    tipoIndustriaId: params.tipoIndustriaId,
    mesesRestantes: meses,
    custoManutencaoMensal,
    nomeIndustria: nomeComNivel,
    nomeMunicipio: params.nomeMunicipio,
    microrregiaoNome: params.microrregiaoNome,
    produtoFinal: building.produtoFinal,
    custoInicial: custoTotal,
    nivel: nextLevel,
    esfera: esfera,
    financiamento: esfera === 'federal' ? 'federal' : 'local',
    autorNome,
    autorCargo
  };

  next.construcoesEmAndamento.push(novaObra);

  const prefixoManchete = esfera === 'estadual'
    ? `🏢 GOVERNO ESTADUAL INICIA OBRA: ${autorNome}`
    : esfera === 'municipal'
      ? `🏘️ PREFEITURA INICIA OBRA: ${autorNome}`
      : `🏗️ PAC FEDERAL INICIA OBRA: Governo Federal`;

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `${prefixoManchete} iniciou a construção de ${nomeComNivel} em ${params.nomeMunicipio || params.municipioId} (${params.uf}). Prazo: ${meses} meses | Custo: ${building.custoInicialFormatado}.`,
    jornal: esfera === 'estadual' ? `Diário Oficial de ${params.uf}` : esfera === 'municipal' ? `Gazeta de ${params.nomeMunicipio || params.municipioId}` : 'Diário Oficial da União',
    tipo: 'boa'
  });

  return {
    success: true,
    message: mensagemSucesso,
    updatedState: next,
    novaObra
  };
}

/**
 * Conclui uma obra na fila e ativa operacionalmente a fábrica no slot ocupado do município,
 * aplicando bônus de aprovação local, PIB regional, expansão do segmento e notícia.
 */
export function completeWorkAndActivateFactory(
  obra: ConstrucaoEmAndamento,
  next: GameState,
  obrasConcluidas?: ConstrucaoEmAndamento[]
): void {
  if (obrasConcluidas) obrasConcluidas.push(obra);
  if (!next.slotsOcupados) next.slotsOcupados = {};
  if (!next.aprovacaoMunicipal) next.aprovacaoMunicipal = {};
  if (!next.pibRegional) next.pibRegional = {};

  const building = INDUSTRY_CATALOG_MAP[obra.tipoIndustriaId];
  const esfera = obra.esfera || (obra.financiamento === 'local' ? 'municipal' : 'federal');

  // 1. Marca o slot do município como 'ocupado' com a indústria construída
  next.slotsOcupados[obra.municipioId] = {
    id: obra.id,
    uf: obra.uf,
    microrregiaoId: obra.microrregiaoId,
    municipioId: obra.municipioId,
    tipoIndustriaId: obra.tipoIndustriaId,
    nomeIndustria: building?.nome || obra.nomeIndustria || obra.tipoIndustriaId,
    produtoFinal: building?.produtoFinal || obra.produtoFinal || 'Bens Industriais',
    mesConclusao: next.mes,
    anoConclusao: next.ano,
    nomeMunicipio: obra.nomeMunicipio,
    microrregiaoNome: obra.microrregiaoNome,
    nivel: obra.nivel || 1,
    esferaOriginal: esfera,
    construtorNome: obra.autorNome || (
      esfera === 'estadual' ? `Governo de ${obra.uf}` :
      esfera === 'municipal' ? `Prefeitura de ${obra.nomeMunicipio || obra.municipioId}` : 'Governo Federal (PAC)'
    )
  };

  // 2. +15% de aprovação local no município
  const currentApp = next.aprovacaoMunicipal[obra.municipioId] ?? 50;
  next.aprovacaoMunicipal[obra.municipioId] = Math.min(100, Math.round(currentApp + 15));

  // 3. Bônus para o governador do Estado (+15% de aprovação estadual se obra estadual ou +8% se federal/municipal)
  if (Array.isArray(next.governadores)) {
    const gov = next.governadores.find(g => g.uf === obra.uf);
    if (gov) {
      const bonusGov = esfera === 'estadual' ? 18 : 8;
      gov.aprovacaoLocal = Math.min(100, Math.round(gov.aprovacaoLocal + bonusGov));
      gov.afinidadeGoverno = Math.min(100, Math.round(gov.afinidadeGoverno + 8));

      // Impacto positivo na região macro
      if (gov.regiao && next.popularidade?.regioes && next.popularidade.regioes[gov.regiao] !== undefined) {
        next.popularidade.regioes[gov.regiao] = Math.min(
          100,
          Number((next.popularidade.regioes[gov.regiao] + 2.0).toFixed(1))
        );
      }
    }
  }

  // 4. Atualiza os indicadores de PIB regional
  const pibMult = building?.multiplicadores?.pib || 1.3;
  const pibRegionalBonus = Number(((pibMult - 1.0) * 1.5 * (obra.nivel || 1)).toFixed(2));
  next.pibRegional[obra.uf] = Number(
    ((next.pibRegional[obra.uf] || 0) + pibRegionalBonus).toFixed(2)
  );

  // Leve impulso positivo no PIB Nacional proporcional
  const pibNacionalBonus = Number((pibRegionalBonus * 0.05).toFixed(3));
  next.economia.pibGrowth = Math.min(
    8.5,
    Number((next.economia.pibGrowth + pibNacionalBonus).toFixed(2))
  );

  // 5. Ativa a produção do bem final na cadeia de suprimentos / segmentos econômicos
  if (Array.isArray(next.economiaSegmentos) && building) {
    const seg = next.economiaSegmentos.find(s =>
      s.id === building.id ||
      s.produtoGerado?.toLowerCase() === building.produtoFinal.toLowerCase() ||
      s.nome.toLowerCase() === building.nome.toLowerCase()
    );
    if (seg) {
      const levelUnitsMonthly = calculateFactoryProductionByLevel(obra.nivel || 1);
      seg.producaoAnualBi = Number((seg.producaoAnualBi + levelUnitsMonthly * 12).toFixed(1));
      seg.eficienciaProducaoPct = Math.min(100, seg.eficienciaProducaoPct + 5);
    }
  }

  // 6. Notícia no Diário Oficial e Jornais Regionais com atribuição à esfera correta
  const construtorFormatado = obra.autorNome || (
    esfera === 'estadual' ? `Governo Estadual de ${obra.uf}` :
    esfera === 'municipal' ? `Prefeitura de ${obra.nomeMunicipio || obra.municipioId}` : 'Governo Federal (PAC)'
  );

  const prefixoConclusao = esfera === 'estadual'
    ? `🏢 OBRA ESTADUAL ENTREGUE:`
    : esfera === 'municipal'
      ? `🏘️ OBRA MUNICIPAL CONCLUÍDA:`
      : `🏭 OBRA FEDERAL (PAC) CONCLUÍDA:`;

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `${prefixoConclusao} ${construtorFormatado} concluiu as obras de ${building?.nome || obra.nomeIndustria || obra.tipoIndustriaId} Nível ${obra.nivel || 1} em ${obra.nomeMunicipio || obra.municipioId} (${obra.uf}). Produção de ${building?.produtoFinal || 'bens industriais'} foi ativada.`,
    jornal: esfera === 'estadual' ? `Diário Oficial de ${obra.uf}` : esfera === 'municipal' ? `Gazeta de ${obra.nomeMunicipio || obra.municipioId}` : 'Diário Oficial da União',
    tipo: 'boa'
  });
}

/**
 * Processamento Mensal da Fila de Construções ('Avançar Mês'):
 * Gerencia paralelamente as 3 Filas Federativas:
 * 1. Fila Federal (PAC): Até 10 obras simultâneas no Brasil, debitadas do Orçamento Livre da União.
 * 2. Fila Estadual: Até 3 obras simultâneas por Estado, debitadas do Caixa Estadual (caixaEstadual[uf]).
 * 3. Fila Municipal: Até 1 obra simultânea por MICRORREGIÃO, debitada do Caixa Municipal (caixaMunicipal[muniId]).
 */
export function processMonthlyBuildQueue(state: GameState): {
  state: GameState;
  obrasConcluidas: ConstrucaoEmAndamento[];
  custoTotalMensalBi: number;
} {
  const next = state;
  if (!next.construcoesEmAndamento) next.construcoesEmAndamento = [];
  if (!next.slotsOcupados) next.slotsOcupados = {};
  if (!next.aprovacaoMunicipal) next.aprovacaoMunicipal = {};
  if (!next.pibRegional) next.pibRegional = {};
  if (!next.caixaEstadual) next.caixaEstadual = {};
  if (!next.caixaMunicipal) next.caixaMunicipal = {};

  const obrasConcluidas: ConstrucaoEmAndamento[] = [];
  const obrasRestantes: ConstrucaoEmAndamento[] = [];
  let custoTotalMensalBi = 0;
  
  let obrasAtivasFederal = 0;
  const obrasAtivasEstaduaisPorUf: Record<string, number> = {};
  const municipiosComObrasAtivas = new Set<string>();
  const microrregioesComObrasMunicipaisAtivas = new Set<string>();

  for (const obra of next.construcoesEmAndamento) {
    // Se a obra já atingiu 0 meses restantes (ou menor), conclui imediatamente!
    if (obra.mesesRestantes <= 0) {
      completeWorkAndActivateFactory(obra, next, obrasConcluidas);
      continue;
    }

    const esfera = obra.esfera || (obra.financiamento === 'local' ? 'municipal' : 'federal');

    // Auto-identifica a microrregião se ainda não estiver vinculada
    let microId = obra.microrregiaoId;
    if (!microId && obra.uf) {
      const microList = BRAZIL_MICROREGIONS_BY_UF[obra.uf] || [];
      const foundMicro = microList.find(m => m.municipios?.some(mun => isSameMuni(mun.id, mun.nome, obra.municipioId, obra.nomeMunicipio)));
      if (foundMicro) {
        microId = foundMicro.id;
        obra.microrregiaoId = microId;
        if (!obra.microrregiaoNome) obra.microrregiaoNome = foundMicro.nome;
      }
    }

    const isMuniFree = !Array.from(municipiosComObrasAtivas).some(activeMId => isSameMuni(activeMId, undefined, obra.municipioId, obra.nomeMunicipio));
    const microKey = microId ? `${obra.uf}_${microId}` : (obra.uf ? `${obra.uf}_muni_${obra.municipioId}` : obra.municipioId);
    const isMicroFreeForMuni = !microrregioesComObrasMunicipaisAtivas.has(microKey);

    let canBeActive = false;

    if (isMuniFree) {
      if (esfera === 'federal') {
        if (obrasAtivasFederal < 10) {
          canBeActive = true;
          obrasAtivasFederal++;
        }
      } else if (esfera === 'estadual') {
        const stateCount = obrasAtivasEstaduaisPorUf[obra.uf] || 0;
        if (stateCount < 3) {
          canBeActive = true;
          obrasAtivasEstaduaisPorUf[obra.uf] = stateCount + 1;
        }
      } else if (esfera === 'municipal') {
        // REGRA REQUISITADA: Limita 1 construção municipal ativa por vez por microrregião!
        if (isMicroFreeForMuni) {
          canBeActive = true;
          microrregioesComObrasMunicipaisAtivas.add(microKey);
        }
      }
    }
    
    if (canBeActive) {
      obra.status = 'em_obras';
      municipiosComObrasAtivas.add(obra.municipioId);
      if (obra.nomeMunicipio) municipiosComObrasAtivas.add(obra.nomeMunicipio);
      
      const custoMensalBi = obra.custoManutencaoMensal > 1_000_000
        ? obra.custoManutencaoMensal / 1_000_000_000
        : obra.custoManutencaoMensal;
  
      // Dedução orçamentária mensal por esfera
      if (esfera === 'estadual') {
        const currentCash = next.caixaEstadual[obra.uf] ?? 10.0;
        next.caixaEstadual[obra.uf] = Number(Math.max(0, currentCash - custoMensalBi).toFixed(3));
      } else if (esfera === 'municipal') {
        const currentCash = next.caixaMunicipal[obra.municipioId] ?? 0.50;
        next.caixaMunicipal[obra.municipioId] = Number(Math.max(0, currentCash - custoMensalBi).toFixed(3));
      } else {
        // Federal
        custoTotalMensalBi += custoMensalBi;
        next.economia.orcamentoLivre = Math.max(
          0,
          Number(((next.economia.orcamentoLivre || 0) - custoMensalBi).toFixed(3))
        );
      }
  
      // Avanço mensal ajustado pela eficiência e Visão Estratégica (mínimo de 1 mês de progresso por virada de tempo)
      const progressFactor = getBuildProgressFactor(next, obra.municipioId, obra.uf, obra.microrregiaoId);
      const acceleratedProgress = applyPACWorkProgress(progressFactor, next);
      const stepProgresso = Math.max(0.75, acceleratedProgress || 1.0);
      obra.mesesRestantes = Number(Math.max(0, obra.mesesRestantes - stepProgresso).toFixed(2));
  
      // Quando mesesRestantes <= 0
      if (obra.mesesRestantes <= 0) {
        completeWorkAndActivateFactory(obra, next, obrasConcluidas);
        municipiosComObrasAtivas.delete(obra.municipioId);
        if (obra.nomeMunicipio) municipiosComObrasAtivas.delete(obra.nomeMunicipio);
        if (esfera === 'municipal') {
          microrregioesComObrasMunicipaisAtivas.delete(microKey);
        }
      } else {
        obrasRestantes.push(obra);
      }
    } else {
      obra.status = 'na_fila';
      obrasRestantes.push(obra);
    }
  }

  next.construcoesEmAndamento = obrasRestantes;

  return {
    state: next,
    obrasConcluidas,
    custoTotalMensalBi
  };
}

/**
 * Diminui o nível de uma fábrica em um município, com prioridade para cancelar a obra em andamento primeiro.
 * Regra:
 * 1. Se houver obra em andamento/na fila para o município (ex: construindo nível 6 para fábrica nível 5), o '-' CANCELA a obra na fila primeiro.
 * 2. Se não houver obra pendente e a fábrica estiver ativa (ex: nível 5), o '-' diminui 1 nível (passa para nível 4).
 * 3. Se for nível 1, desativa e remove a fábrica do município.
 */
export function decreaseOrCancelIndustryLevel(
  state: GameState,
  municipioId: string,
  municipioNome?: string
): {
  success: boolean;
  message: string;
  updatedState: GameState;
  actionTaken: 'construction_cancelled' | 'level_decreased' | 'factory_removed' | 'none';
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  if (!next.construcoesEmAndamento) next.construcoesEmAndamento = [];
  if (!next.slotsOcupados) next.slotsOcupados = {};

  const pendingObrasIdx = next.construcoesEmAndamento
    .map((o, idx) => ({ o, idx }))
    .filter(item => isSameMuni(item.o.municipioId, item.o.nomeMunicipio, municipioId, municipioNome));

  // Prioridade 1: Cancela a obra de maior nível pendente/em andamento para este município
  if (pendingObrasIdx.length > 0) {
    // Ordena do maior nível para o menor nível para cancelar a última expansão adicionada
    pendingObrasIdx.sort((a, b) => (b.o.nivel || 1) - (a.o.nivel || 1));
    const targetItem = pendingObrasIdx[0];
    const removedObra = next.construcoesEmAndamento.splice(targetItem.idx, 1)[0];

    return {
      success: true,
      message: `Obra de ${removedObra.nomeIndustria} em ${removedObra.nomeMunicipio || municipioNome || municipioId} foi cancelada e removida da fila.`,
      updatedState: next,
      actionTaken: 'construction_cancelled'
    };
  }

  // Prioridade 2: Se não há obras pendentes, reduz o nível da fábrica ativa
  let existingKey = municipioId;
  let existingSlot = next.slotsOcupados[municipioId];
  if (!existingSlot) {
    const foundKey = Object.keys(next.slotsOcupados).find(k => 
      isSameMuni(next.slotsOcupados[k].municipioId, next.slotsOcupados[k].nomeMunicipio, municipioId, municipioNome)
    );
    if (foundKey) {
      existingKey = foundKey;
      existingSlot = next.slotsOcupados[foundKey];
    }
  }

  if (existingSlot) {
    const building = INDUSTRY_CATALOG_MAP[existingSlot.tipoIndustriaId];
    const currentLevel = existingSlot.nivel || 1;

    if (currentLevel > 1) {
      existingSlot.nivel = currentLevel - 1;
      const baseName = building?.nome || existingSlot.tipoIndustriaId;
      existingSlot.nomeIndustria = existingSlot.nivel > 1 
        ? `${baseName} (Nível ${existingSlot.nivel})` 
        : baseName;

      return {
        success: true,
        message: `Fábrica de ${baseName} em ${existingSlot.nomeMunicipio || municipioNome || municipioId} teve seu nível reduzido para Nível ${existingSlot.nivel}.`,
        updatedState: next,
        actionTaken: 'level_decreased'
      };
    } else {
      // Se nível é 1, remove/desativa a fábrica do município
      const name = existingSlot.nomeIndustria;
      delete next.slotsOcupados[existingKey];

      return {
        success: true,
        message: `Fábrica de ${name} em ${existingSlot.nomeMunicipio || municipioNome || municipioId} foi desativada e removida do município.`,
        updatedState: next,
        actionTaken: 'factory_removed'
      };
    }
  }

  return {
    success: false,
    message: 'Nenhuma fábrica ativa ou obra em andamento encontrada para este município.',
    updatedState: state,
    actionTaken: 'none'
  };
}

/**
 * Cancela uma obra específica pelo ID na fila de construções.
 */
export function cancelObraById(
  state: GameState,
  obraId: string
): {
  success: boolean;
  message: string;
  updatedState: GameState;
} {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  if (!next.construcoesEmAndamento) next.construcoesEmAndamento = [];

  const idx = next.construcoesEmAndamento.findIndex(o => o.id === obraId);
  if (idx !== -1) {
    const removedObra = next.construcoesEmAndamento.splice(idx, 1)[0];
    return {
      success: true,
      message: `Obra de ${removedObra.nomeIndustria} em ${removedObra.nomeMunicipio || removedObra.municipioId} cancelada com sucesso.`,
      updatedState: next
    };
  }

  return {
    success: false,
    message: 'Obra não encontrada na fila de construções.',
    updatedState: state
  };
}

/**
 * Substitui a fábrica existente ou obra em andamento em um município por uma nova fábrica de Nível 1.
 * Cancela a fila anterior do município, remove a fábrica antiga e inicia a nova licitação Nível 1.
 */
export function swapIndustryInMunicipality(
  state: GameState,
  params: StartConstructionParams
): { success: boolean; message: string; updatedState: GameState; novaObra?: ConstrucaoEmAndamento } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  if (!next.construcoesEmAndamento) next.construcoesEmAndamento = [];
  if (!next.slotsOcupados) next.slotsOcupados = {};

  // 1. Remove todas as obras pendentes do município (por id ou nome)
  next.construcoesEmAndamento = next.construcoesEmAndamento.filter(
    o => !isSameMuni(o.municipioId, o.nomeMunicipio, params.municipioId, params.nomeMunicipio)
  );

  // 2. Remove a fábrica instalada no slot ocupado do município
  delete next.slotsOcupados[params.municipioId];
  for (const k of Object.keys(next.slotsOcupados)) {
    if (isSameMuni(next.slotsOcupados[k].municipioId, next.slotsOcupados[k].nomeMunicipio, params.municipioId, params.nomeMunicipio)) {
      delete next.slotsOcupados[k];
    }
  }

  // 3. Adiciona a nova fábrica nível 1 na fila de construções
  const res = queueIndustryConstruction(next, params);
  if (res.success) {
    return {
      ...res,
      message: `Fábrica substituída com sucesso! Nova obra Nível 1 iniciada em ${params.nomeMunicipio || params.municipioId}.`
    };
  }

  return res;
}
