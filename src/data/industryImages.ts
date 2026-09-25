import escolaImg from '../assets/images/escola_publica_card_1790362405117.jpg';
import hospitalImg from '../assets/images/hospital_publico_card_1790362414690.jpg';
import centroImg from '../assets/images/centro_cidade_card_1790362424150.jpg';
import industriaImg from '../assets/images/industria_fabrica_card_1790362436410.jpg';
import agroImg from '../assets/images/fazenda_agro_card_1790362448712.jpg';

export const INDUSTRY_IMAGE_MAP: Record<string, string> = {
  // Serviços Públicos & Sociais / Cidade
  escolas: escolaImg,
  hospitais: hospitalImg,
  centro_da_cidade: centroImg,
  teatros_cinemas: centroImg,
  bancos: centroImg,
  casa_da_moeda: centroImg,
  estradas: centroImg,

  // Setor Primário & Agropecuário
  fazendas_de_graos: agroImg,
  fazendas_pecuarias: agroImg,
  campos_de_algodao: agroImg,
  campos_de_cana: agroImg,
  campos_madeireiros: agroImg,

  // Setor Mineral, Base & Indústria
  minas_de_carvao: industriaImg,
  minas_de_ferro: industriaImg,
  campos_de_petroleo: industriaImg,
  centros_metalurgicos: industriaImg,
  fabrica_de_motores: industriaImg,
  refinamento_de_petroleo: industriaImg,
  refinarias_de_cana: industriaImg,
  engenhos: agroImg,
  fabricas_de_quimicos: industriaImg,
  fabricas_de_fertilizantes: industriaImg,
  fabricas_de_ferramentas: industriaImg,
  fabricas_de_celulose: industriaImg,
  courarias: industriaImg,
  carpintarias: industriaImg,
  fabricas_alimenticias: industriaImg,
  acougue: agroImg,
  confeccoes: industriaImg,
  confeccoes_de_luxo: industriaImg,
  fabricas_automotivas: industriaImg,
  fabricas_de_ti: industriaImg,
  drogarias: hospitalImg,
  alambiques: agroImg,
  fabrica_de_explosivos: industriaImg,
  laboratorios: hospitalImg,
  usinas_de_energia: industriaImg
};

/**
 * Retorna a foto/imagem temática de um segmento ou indústria
 */
export function getIndustryImage(industryIdOrName: string, category?: string): string {
  if (!industryIdOrName) return centroImg;
  const key = industryIdOrName.toLowerCase().trim().replace(/[\s-]+/g, '_');
  
  if (INDUSTRY_IMAGE_MAP[key]) {
    return INDUSTRY_IMAGE_MAP[key];
  }

  // Busca por correspondência parcial
  if (key.includes('escola') || key.includes('educa')) return escolaImg;
  if (key.includes('hospital') || key.includes('saude') || key.includes('drogaria') || key.includes('laboratorio')) return hospitalImg;
  if (key.includes('cidade') || key.includes('urbano') || key.includes('banco') || key.includes('teatro') || key.includes('estrada')) return centroImg;
  if (key.includes('fazenda') || key.includes('campo') || key.includes('grao') || key.includes('gado') || key.includes('agro') || key.includes('cana') || key.includes('madeira')) return agroImg;
  if (key.includes('fabrica') || key.includes('industria') || key.includes('mina') || key.includes('petroleo') || key.includes('metal') || key.includes('usina')) return industriaImg;

  // Categoria fallback
  if (category === 'servicos_sociais') return hospitalImg;
  if (category === 'primario_extrativo') return agroImg;
  if (category === 'industria_base' || category === 'transformacao_bens_finais') return industriaImg;
  if (category === 'infraestrutura_financas') return centroImg;

  return industriaImg;
}
