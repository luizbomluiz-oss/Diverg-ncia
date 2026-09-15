import { GameState, ConstrucaoEmAndamento, SlotOcupado, IndustryBuilding } from '../types';
import { INDUSTRY_CATALOG_MAP, calculateBuildingCost } from '../data/industryCatalog';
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

  const slotsConcluidos = Object.values(state.slotsOcupados || {}).filter(matchesMicro).length;
  const slotsEmObras = (state.construcoesEmAndamento || []).filter(matchesMicro).length;

  return slotsConcluidos + slotsEmObras;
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
 * Obtém o status do slot de um município.
 */
export function getMunicipioSlotStatus(
  state: GameState,
  municipioId: string
): {
  status: 'disponivel' | 'em_construcao' | 'ocupado';
  obraEmAndamento?: ConstrucaoEmAndamento;
  obrasNaFila?: ConstrucaoEmAndamento[];
  slotOcupado?: SlotOcupado;
} {
  const obras = (state.construcoesEmAndamento || []).filter(
    o => String(o.municipioId) === String(municipioId)
  );
  
  const ocupado = state.slotsOcupados && state.slotsOcupados[municipioId];
  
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
}

/**
 * Adiciona uma nova obra à fila de construções (construcoesEmAndamento).
 * Suporta expansão de níveis (+1 Nível por clique).
 */
export function queueIndustryConstruction(
  state: GameState,
  params: StartConstructionParams
): { success: boolean; message: string; updatedState: GameState; novaObra?: ConstrucaoEmAndamento } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  if (!next.construcoesEmAndamento) next.construcoesEmAndamento = [];
  if (!next.slotsOcupados) next.slotsOcupados = {};

  const building = INDUSTRY_CATALOG_MAP[params.tipoIndustriaId];
  if (!building) {
    return {
      success: false,
      message: `Indústria '${params.tipoIndustriaId}' não encontrada no catálogo.`,
      updatedState: state
    };
  }

  const existingSlot = next.slotsOcupados[params.municipioId];
  const pendingObrasOnMuni = (next.construcoesEmAndamento || []).filter(
    o => String(o.municipioId) === String(params.municipioId)
  );

  // 1. Regra de Capacidade Máxima da Microrregião
  if (params.totalMunicipiosInMicrorregiao) {
    const occupied = getOccupiedSlotsCountInMicrorregiao(next, params.microrregiaoId);
    const capacity = getMicrorregiaoCapacity(params.totalMunicipiosInMicrorregiao);
    if (occupied >= capacity) {
      return {
        success: false,
        message: `A microrregião ${params.microrregiaoNome || params.microrregiaoId} atingiu sua capacidade máxima de slots (${occupied}/${capacity}).`,
        updatedState: state
      };
    }
  }

  // 2. Regra de Slots por Município (Max 1 por município)
  if (existingSlot || pendingObrasOnMuni.length > 0) {
    return {
      success: false,
      message: `O município ${params.nomeMunicipio || params.municipioId} já possui um slot ocupado ou em obra (1/1).`,
      updatedState: state
    };
  }

  // 3. Trava de Unicidade do Tipo de Indústria por Microrregião
  const isTypeInMacroActive = Object.values(next.slotsOcupados).some(
    slot => slot.microrregiaoId === params.microrregiaoId && slot.tipoIndustriaId === params.tipoIndustriaId
  );
  
  const isTypeInMacroPending = (next.construcoesEmAndamento || []).some(
    obra => obra.microrregiaoId === params.microrregiaoId && obra.tipoIndustriaId === params.tipoIndustriaId
  );

  if (isTypeInMacroActive || isTypeInMacroPending) {
    return {
      success: false,
      message: `A microrregião ${params.microrregiaoNome || params.microrregiaoId} já possui uma indústria do tipo ${building.nome}.`,
      updatedState: state
    };
  }

  // Calcula o nível acumulado atual (Sempre será 1 agora, já que upgrades estão blocked por município)
  const nextLevel = 1;

  // Calcula custo de construção e manutenção mensal
  const custoInfo = calculateBuildingCost(building.tempoConstrucao);
  const custoTotal = building.custoInicial || custoInfo.custo;
  const custoTotalBi = building.custoInicialBi || (custoTotal / 1_000_000_000);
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

  // Verificação de Limites: Caixa Local (70% Obras) ou Orçamento Livre Federativo
  const caixaMuniAtual = next.caixaMunicipal[params.municipioId];
  const saldoFundoObras70 = caixaMuniAtual * 0.70;
  const orcamentoLivreFederativo = next.economia.orcamentoLivre || 0;

  if (saldoFundoObras70 < custoMensalBi && orcamentoLivreFederativo < custoMensalBi) {
    return {
      success: false,
      message: `Saldo insuficiente no Caixa de Obras (70%) do município (R$ ${Math.max(0, saldoFundoObras70).toFixed(2)} Bi) e no Orçamento Livre (R$ ${orcamentoLivreFederativo.toFixed(2)} Bi).`,
      updatedState: state
    };
  }

  // Abatimento Dinâmico do Custo no Saldo do Caixa do Município (e suporte do Orçamento Livre)
  const valorAbatidoLocal = Math.min(caixaMuniAtual, custoMensalBi);
  next.caixaMunicipal[params.municipioId] = Number((caixaMuniAtual - valorAbatidoLocal).toFixed(3));

  if (next.caixaMicrorregiao[params.microrregiaoId] !== undefined) {
    next.caixaMicrorregiao[params.microrregiaoId] = Number(
      (next.caixaMicrorregiao[params.microrregiaoId] - (valorAbatidoLocal * 0.8)).toFixed(3)
    );
  }

  if (next.caixaEstadual[params.uf] !== undefined) {
    next.caixaEstadual[params.uf] = Number(
      (next.caixaEstadual[params.uf] - (valorAbatidoLocal * 0.3)).toFixed(3)
    );
  }

  const saldoRestanteLocal = next.caixaMunicipal[params.municipioId];

  const nomeComNivel = nextLevel > 1 
    ? `${building.nome} (Nível ${nextLevel})` 
    : `${building.nome} (Nível 1)`;

  const novaObra: ConstrucaoEmAndamento = {
    id: `obra_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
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
    nivel: nextLevel
  };

  next.construcoesEmAndamento.push(novaObra);

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `🏗️ NOVA OBRA INICIADA: O Governo Federal iniciou a construção de ${nomeComNivel} em ${params.nomeMunicipio || params.municipioId} (${params.uf}). Prazo: ${meses} meses | Custo: ${building.custoInicialFormatado}.`,
    jornal: 'Diário Oficial da União',
    tipo: 'boa'
  });

  return {
    success: true,
    message: `Construção de ${nomeComNivel} iniciada em ${params.nomeMunicipio || params.municipioId}! R$ ${valorAbatidoLocal.toFixed(2)} Bi/mês abatidos do caixa local (Saldo remanescente: R$ ${saldoRestanteLocal.toFixed(2)} Bi).`,
    updatedState: next,
    novaObra
  };
}

/**
 * Processamento Mensal da Fila de Construções ('Avançar Mês'):
 * 1. Subtrai 1 mês de `mesesRestantes` de todas as obras ativas na fila.
 * 2. Subtrai o custo mensal do Orçamento Federativo.
 * 3. Quando `mesesRestantes === 0`:
 *    - Marca o slot do município como 'ocupado' com a indústria construída.
 *    - Ativa a produção do bem final, atualizando os indicadores de PIB regional e +15% de aprovação local.
 */
export function processMonthlyBuildQueue(state: GameState): {
  state: GameState;
  obrasConcluidas: ConstrucaoEmAndamento[];
  custoTotalMensalBi: number;
} {
  const next = state; // Modifica o estado repassado
  if (!next.construcoesEmAndamento) next.construcoesEmAndamento = [];
  if (!next.slotsOcupados) next.slotsOcupados = {};
  if (!next.aprovacaoMunicipal) next.aprovacaoMunicipal = {};
  if (!next.pibRegional) next.pibRegional = {};

  const obrasConcluidas: ConstrucaoEmAndamento[] = [];
  const obrasRestantes: ConstrucaoEmAndamento[] = [];
  let custoTotalMensalBi = 0;
  
  let obrasAtivasNoBrasil = 0;
  const municipiosComObrasAtivas = new Set<string>();

  for (const obra of next.construcoesEmAndamento) {
    const isUnderLimit = obrasAtivasNoBrasil < 10 && !municipiosComObrasAtivas.has(obra.municipioId);
    
    if (isUnderLimit) {
      obra.status = 'em_obras';
      obrasAtivasNoBrasil++;
      municipiosComObrasAtivas.add(obra.municipioId);
      
      // Subtrai o custo mensal do Orçamento Federativo
      const custoMensalBi = obra.custoManutencaoMensal > 1_000_000
        ? obra.custoManutencaoMensal / 1_000_000_000
        : obra.custoManutencaoMensal;
  
      if (obra.financiamento !== 'local') {
        custoTotalMensalBi += custoMensalBi;
        next.economia.orcamentoLivre = Math.max(
          0,
          Number(((next.economia.orcamentoLivre || 0) - custoMensalBi).toFixed(3))
        );
      }
  
      // Subtrai o avanço mensal ajustado pelo fator de eficiência fiscal do município/microrregião/estado e Visão Estratégica do Presidente (PAC)
      const progressFactor = getBuildProgressFactor(next, obra.municipioId, obra.uf, obra.microrregiaoId);
      const acceleratedProgress = applyPACWorkProgress(progressFactor, next);
      obra.mesesRestantes -= acceleratedProgress;
  
      // Quando mesesRestantes === 0
      if (obra.mesesRestantes <= 0) {
        obrasConcluidas.push(obra);
        const building = INDUSTRY_CATALOG_MAP[obra.tipoIndustriaId];
  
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
          nivel: obra.nivel || 1
        };
  
        // 2. +15% de aprovação local no município
        const currentApp = next.aprovacaoMunicipal[obra.municipioId] ?? 50;
        next.aprovacaoMunicipal[obra.municipioId] = Math.min(100, Math.round(currentApp + 15));
  
        // 3. Bônus para o governador do Estado (+15% de aprovação local estadual e afinidade)
        if (Array.isArray(next.governadores)) {
          const gov = next.governadores.find(g => g.uf === obra.uf);
          if (gov) {
            gov.aprovacaoLocal = Math.min(100, Math.round(gov.aprovacaoLocal + 15));
            gov.afinidadeGoverno = Math.min(100, Math.round(gov.afinidadeGoverno + 8));
  
            // Impacto positivo na região macro
            if (gov.regiao && next.popularidade?.regioes && next.popularidade.regioes[gov.regiao] !== undefined) {
              next.popularidade.regioes[gov.regiao] = Math.min(
                100,
                Number((next.popularidade.regioes[gov.regiao] + 2.5).toFixed(1))
              );
            }
          }
        }
  
        // 4. Atualiza os indicadores de PIB regional
        const pibMult = building?.multiplicadores?.pib || 1.3;
        // Incremento no PIB regional (em % ou pontos percentuais de crescimento local)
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
            s.produtoGerado?.toLowerCase().includes(building.produtoFinal.toLowerCase()) ||
            building.produtoFinal.toLowerCase().includes(s.produtoGerado?.toLowerCase() || '') ||
            s.nome.toLowerCase().includes(building.nome.toLowerCase())
          );
          if (seg) {
            const addedProduction = (building.custoInicialBi || 1.0) * 0.8 * (obra.nivel || 1); // Scale with level
            seg.producaoAnualBi = Number((seg.producaoAnualBi + addedProduction).toFixed(1));
            seg.eficienciaProducaoPct = Math.min(100, seg.eficienciaProducaoPct + 5);
          }
        }
  
        // 6. Notícia no Diário Oficial e Jornais Regionais
        if (!next.noticiasRecentes) next.noticiasRecentes = [];
        next.noticiasRecentes.unshift({
          manchete: `🏭 OBRA CONCLUÍDA: A instalação de ${building?.nome || obra.nomeIndustria || obra.tipoIndustriaId} Nível ${obra.nivel || 1} foi concluída com sucesso em ${obra.nomeMunicipio || obra.municipioId} (${obra.uf}). A produção de ${building?.produtoFinal || 'bens industriais'} foi ativada, gerando empregos e elevando a aprovação local.`,
          jornal: 'Diário Oficial & Gazeta da Indústria',
          tipo: 'boa'
        });
        
        // Remove active municipality block for this turn so another level can't immediately consume cost, it will be active next turn
        municipiosComObrasAtivas.delete(obra.municipioId);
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
