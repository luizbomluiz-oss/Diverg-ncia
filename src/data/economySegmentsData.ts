import { EconomySegment, SectorCategory } from '../types';
import { INDUSTRY_CATALOG, IndustryBuilding } from './industryCatalog';

// Mapeamento de insumos e encadeamento produtivo para as 37 indústrias oficiais
const INPUT_SUPPLIER_MAP: Record<string, string> = {
  escolas: 'fabricas_de_celulose',
  hospitais: 'drogarias',
  centro_da_cidade: 'centros_metalurgicos',
  fazendas_de_graos: 'fabricas_de_fertilizantes',
  fazendas_pecuarias: 'fazendas_de_graos',
  campos_de_algodao: 'fabricas_de_fertilizantes',
  campos_de_cana: 'fabricas_de_fertilizantes',
  campos_madeireiros: 'fabricas_de_ferramentas',
  minas_de_carvao: 'fabricas_de_ferramentas',
  minas_de_ferro: 'fabricas_de_ferramentas',
  campos_de_petroleo: 'fabrica_de_motores',
  centros_metalurgicos: 'minas_de_ferro',
  fabrica_de_motores: 'centros_metalurgicos',
  refinamento_de_petroleo: 'campos_de_petroleo',
  refinarias_de_cana: 'campos_de_cana',
  engenhos: 'campos_de_cana',
  fabricas_de_quimicos: 'refinamento_de_petroleo',
  fabricas_de_fertilizantes: 'fabricas_de_quimicos',
  fabricas_de_ferramentas: 'centros_metalurgicos',
  fabricas_de_celulose: 'campos_madeireiros',
  courarias: 'fazendas_pecuarias',
  carpintarias: 'campos_madeireiros',
  fabricas_alimenticias: 'fazendas_de_graos',
  acougue: 'fazendas_pecuarias',
  confeccoes: 'campos_de_algodao',
  confeccoes_de_luxo: 'courarias',
  fabricas_automotivas: 'fabrica_de_motores',
  fabricas_de_ti: 'fabricas_de_quimicos',
  drogarias: 'fabricas_de_quimicos',
  alambiques: 'engenhos',
  fabrica_de_explosivos: 'fabricas_de_quimicos',
  laboratorios: 'drogarias',
  usinas_de_energia: 'minas_de_carvao',
  estradas: 'refinamento_de_petroleo',
  teatros_cinemas: 'fabricas_de_ti',
  bancos: 'fabricas_de_ti',
  casa_da_moeda: 'fabricas_de_celulose'
};

/**
 * Constrói a lista dinâmica de segmentos econômicos a partir do catálogo oficial de 37 indústrias,
 * configurando um parque industrial inicial realista com déficits estratégicos deliberados.
 */
export function buildEconomySegmentsFromCatalog(catalog: IndustryBuilding[] = INDUSTRY_CATALOG): EconomySegment[] {
  return catalog.map(ind => {
    let setor: SectorCategory = 'secundario';
    if (ind.categoria === 'primario_extrativo') {
      setor = 'primario';
    } else if (ind.categoria === 'servicos_sociais' || ind.categoria === 'infraestrutura_financas') {
      setor = 'terciario';
    }

    const insumoRequeridoId = INPUT_SUPPLIER_MAP[ind.id] || '';
    const isPublic = ind.categoria === 'servicos_sociais' || ind.id === 'casa_da_moeda' || ind.id === 'estradas';

    // Configuração de Produção e Demanda Iniciais para gerar Déficits Estratégicos Reais
    let producaoBase = 60;
    let demandaNacional = 70;

    switch (ind.id) {
      // SETORES EXPORTADORES DE PAÍS RICO EM RECURSOS NATURAIS (Superávit inicial)
      case 'fazendas_de_graos':
        producaoBase = 180;
        demandaNacional = 110;
        break;
      case 'fazendas_pecuarias':
        producaoBase = 140;
        demandaNacional = 90;
        break;
      case 'acougue':
        producaoBase = 130;
        demandaNacional = 95;
        break;
      case 'minas_de_ferro':
        producaoBase = 165;
        demandaNacional = 90;
        break;
      case 'campos_de_cana':
      case 'refinarias_de_cana':
        producaoBase = 110;
        demandaNacional = 75;
        break;
      case 'campos_madeireiros':
        producaoBase = 90;
        demandaNacional = 65;
        break;
      case 'confeccoes':
        producaoBase = 100;
        demandaNacional = 80;
        break;
      case 'campos_de_petroleo':
        producaoBase = 150;
        demandaNacional = 110;
        break;

      // DÉFICITS ESTRATÉGICOS PROPOSITAIS (Insumos, TI, Fertilizantes, Refino, Medicamentos)
      case 'fabricas_de_fertilizantes':
        producaoBase = 25;
        demandaNacional = 135;
        break;
      case 'fabricas_de_quimicos':
        producaoBase = 30;
        demandaNacional = 125;
        break;
      case 'fabricas_de_ti':
        producaoBase = 20;
        demandaNacional = 130;
        break;
      case 'fabrica_de_motores':
        producaoBase = 25;
        demandaNacional = 120;
        break;
      case 'fabricas_de_ferramentas':
        producaoBase = 30;
        demandaNacional = 100;
        break;
      case 'refinamento_de_petroleo':
        producaoBase = 60;
        demandaNacional = 175;
        break;
      case 'drogarias':
      case 'hospitais':
        producaoBase = 30;
        demandaNacional = 95;
        break;

      default:
        producaoBase = ind.tempoConstrucao * 25 + 30;
        demandaNacional = Math.round(producaoBase * 1.15); // Déficit moderado estimulando expansão
        break;
    }

    const capacidadeMax = Math.max(producaoBase * 1.4, demandaNacional * 1.25);
    const saldoComercial = producaoBase - demandaNacional;

    return {
      id: ind.id,
      nome: ind.nome,
      setor,
      icone: ind.icone,
      produtoGerado: ind.produtoFinal,
      insumoRequeridoId,
      insumoNome: ind.insumos.length > 0 ? ind.insumos.join(', ') : 'Nenhum (Extrativo Primário)',
      demandaInsumoBi: ind.insumos.length > 0 ? Math.round(producaoBase * 0.35) : 0,
      eficienciaProducaoPct: 100,
      producaoAnualBi: producaoBase,
      capacidadeMaxBi: capacidadeMax,
      demandaNacionalBi: demandaNacional,
      suprimentoInsumoPct: saldoComercial < 0 ? Math.max(20, Math.round((producaoBase / demandaNacional) * 100)) : 100,
      saldoComercialBi: Number(saldoComercial.toFixed(1)),
      custoImportacaoExtraBi: saldoComercial < 0 ? Number((Math.abs(saldoComercial) * 0.20).toFixed(2)) : 0,
      servicoPopulacao: ind.descricao,
      classeConsumidoraPrincipal: 'todas',
      perfilConsumo: ind.perfilConsumo,
      crescimentoMensal: 0.25,
      indicePreco: saldoComercial < 0 ? 118 : 100,
      empregosMilhoes: Number((ind.multiplicadores.empregos * 1.8).toFixed(1)),
      nivelAtendimentoPopulacao: saldoComercial < 0 ? 60 : 90,
      natureza: isPublic ? 'publico' : 'privado',
      custoManutencaoUniaoBi: isPublic ? ind.tempoConstrucao * 3 : 0,
      caixaBi: Number((ind.custoInicialBi * 0.5).toFixed(1)),
      salarioMedioSegmento: 3200
    };
  });
}

export const INITIAL_ECONOMY_SEGMENTS: EconomySegment[] = buildEconomySegmentsFromCatalog(INDUSTRY_CATALOG);
