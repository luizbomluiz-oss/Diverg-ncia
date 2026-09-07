import React, { useState, useMemo, useEffect } from 'react';
import { GameState, Governor, RegionId } from '../types';
import { sound } from '../utils/audio';
import { BRAZIL_MAP_PATHS, BrazilStateSvgData } from '../data/brazilMapData';
import { Avatar } from './Avatar';
import { GOVERNOR_PORTRAITS } from '../data/governorPortraits';
import { geoMercator, geoPath, geoArea } from 'd3-geo';
import { feature } from 'topojson-client';

/**
 * Normaliza polígonos GeoJSON (IBGE v3) para garantir a ordem dos anéis (Right-Hand Rule)
 * Se geoArea(feature) for maior que metade da esfera (2*PI), as coordenadas estão invertidas,
 * o que faria o D3 projetar o planeta inteiro e cobrir o mapa com um bloco gigante.
 */
export const normalizeGeoJson = (geoData: any) => {
  if (!geoData || !Array.isArray(geoData.features)) return geoData;
  geoData.features.forEach((feat: any) => {
    if (!feat || !feat.geometry) return;
    try {
      if (geoArea(feat) > 2 * Math.PI) {
        const geom = feat.geometry;
        if (geom.type === 'Polygon' && Array.isArray(geom.coordinates)) {
          geom.coordinates = geom.coordinates.map((ring: any[]) => ring.slice().reverse());
        } else if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates)) {
          geom.coordinates = geom.coordinates.map((poly: any[]) =>
            poly.map((ring: any[]) => ring.slice().reverse())
          );
        }
      }
    } catch {
      // noop
    }
  });
  return geoData;
};
import { 
  Globe2, 
  MapPin, 
  Building, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Info,
  Layers,
  ChevronRight,
  Handshake,
  Vote,
  Compass,
  SlidersHorizontal,
  Search,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Crosshair,
  Building2,
  Plane,
  Landmark,
  ArrowLeft,
  Globe,
  Factory,
  Hammer,
  Clock,
  Coins,
  HardHat,
  X
} from 'lucide-react';
import { 
  INDUSTRY_CATALOG, 
  INDUSTRY_CATEGORIES_INFO, 
  INDUSTRY_CATALOG_MAP, 
  calculateBuildingCost 
} from '../data/industryCatalog';
import { 
  queueIndustryConstruction, 
  getMunicipioSlotStatus, 
  getOccupiedSlotsCountInMicrorregiao, 
  getAvailableSlotsCountInMicrorregiao, 
  getMicrorregiaoCapacity 
} from '../utils/industrySlotLogic';
import { IndustryCategory } from '../types';
import { PainelDetalhesRegiao } from './PainelDetalhesRegiao';

interface MapaBrasilPopularidadeProps {
  state: GameState;
  onUpdateGameState?: (newState: GameState) => void;
}

export type MetricViewMode = 'aprovacao' | 'rejeicao' | 'afinidade_gov' | 'aprovacao_gov';

export const STATE_BASE_PIB: Record<string, number> = {
  AC: 22.5, AL: 76.2, AP: 23.1, AM: 140.4, BA: 420.5, CE: 210.8, DF: 310.2, ES: 185.3, GO: 330.6,
  MA: 130.2, MT: 250.4, MS: 160.8, MG: 925.7, PA: 290.5, PB: 88.2, PR: 610.4, PE: 240.3, PI: 67.4,
  RJ: 1050.5, RN: 80.2, RS: 590.3, RO: 58.1, RR: 19.5, SC: 480.2, SP: 3200.5, SE: 52.3, TO: 56.4
};

export interface StatePopularityInfo {
  uf: string;
  nome: string;
  regiao: RegionId;
  capital: string;
  deputadosCount: number;
  popularidade: number;
  rejeicao: number;
  saldoAprovacao: number;
  governador: Governor;
  statusLabel: 'Alta' | 'Moderada' | 'Crítica';
  svgData: BrazilStateSvgData;
  fillColor: string;
  strokeColor: string;
  badgeBg: string;
  badgeText: string;
}

export interface GeopoliticalCountry {
  id: string;
  name: string;
  capital: string;
  pib: string;
  status: string;
  stance: string;
  affinity: number;
  d: string;
  colorClass: string;
  badgeBg: string;
}

export const GEOPOLITICAL_COUNTRIES: GeopoliticalCountry[] = [
  {
    id: 'BR',
    name: 'Brasil',
    capital: 'Brasília (Sede)',
    pib: 'R$ 10.9 Tri',
    status: 'Sede de Governo Presidencial',
    stance: 'Sua Administração',
    affinity: 100,
    d: 'M 235,185 C 242,185 248,190 252,192 C 258,193 264,191 268,195 C 272,199 274,204 276,210 C 274,216 268,220 266,225 C 263,230 262,235 258,238 C 253,241 249,245 245,250 C 242,255 241,260 238,266 C 235,272 233,278 231,284 L 227,288 L 224,282 C 223,275 220,270 216,266 C 213,262 208,258 206,252 C 203,246 200,242 195,240 C 193,236 193,232 196,228 L 198,223 C 196,218 195,214 198,210 C 201,206 204,202 208,198 C 212,195 215,190 220,188 L 228,186 Z',
    colorClass: 'fill-emerald-600/90 stroke-emerald-300 hover:fill-emerald-500/95 hover:stroke-amber-400',
    badgeBg: 'bg-emerald-950/90 border-emerald-500/60 text-emerald-300'
  },
  {
    id: 'US',
    name: 'Estados Unidos',
    capital: 'Washington D.C.',
    pib: 'R$ 143.5 Tri',
    status: 'Superpotência Hemisférica',
    stance: 'Comercial & Tecnológico',
    affinity: 75,
    d: 'M 55,60 C 65,58 75,55 85,55 C 95,50 105,48 115,50 C 125,52 135,48 145,52 C 150,55 155,60 160,65 C 163,70 166,75 168,82 C 165,88 158,92 154,98 C 150,104 145,108 138,110 C 132,112 125,110 118,110 C 112,110 108,112 102,110 C 96,108 92,105 88,102 C 82,98 78,95 72,92 C 68,90 62,88 58,85 L 50,78 L 48,70 Z',
    colorClass: 'fill-slate-800/80 stroke-slate-600 hover:fill-sky-950/90 hover:stroke-sky-400',
    badgeBg: 'bg-sky-950/90 border-sky-500/60 text-sky-300'
  },
  {
    id: 'CN',
    name: 'China',
    capital: 'Pequim',
    pib: 'R$ 98.2 Tri',
    status: 'Gigante Manufatureiro',
    stance: 'Balança Comercial Ativa',
    affinity: 65,
    d: 'M 440,100 C 450,105 460,110 470,112 C 480,110 490,108 500,112 C 510,115 520,112 530,115 C 540,118 550,122 555,128 C 558,135 554,142 550,148 C 545,154 540,160 535,166 C 528,172 520,178 512,182 L 504,185 C 496,182 488,178 480,175 C 472,172 464,170 456,168 L 448,162 C 442,156 438,150 435,142 Z',
    colorClass: 'fill-slate-800/80 stroke-slate-600 hover:fill-rose-950/90 hover:stroke-rose-400',
    badgeBg: 'bg-rose-950/90 border-rose-500/60 text-rose-300'
  },
  {
    id: 'EU',
    name: 'União Europeia',
    capital: 'Bruxelas',
    pib: 'R$ 85.1 Tri',
    status: 'Bloco Diplomático Ocidental',
    stance: 'Acordos de Carbono & Clima',
    affinity: 80,
    d: 'M 310,80 C 315,75 320,70 325,68 C 330,65 335,62 342,65 C 348,68 352,72 355,78 C 358,84 362,88 368,90 C 374,92 380,90 386,92 C 392,95 396,100 398,106 C 395,112 388,116 382,120 C 376,124 370,128 364,130 L 355,128 C 348,126 342,122 336,118 C 330,114 324,110 318,106 L 312,98 Z',
    colorClass: 'fill-slate-800/80 stroke-slate-600 hover:fill-blue-950/90 hover:stroke-blue-400',
    badgeBg: 'bg-blue-950/90 border-blue-500/60 text-blue-300'
  },
  {
    id: 'RU',
    name: 'Rússia',
    capital: 'Moscou',
    pib: 'R$ 11.2 Tri',
    status: 'Potência Militar Energética',
    stance: 'Tratado de Fertilizantes',
    affinity: 50,
    d: 'M 390,65 C 410,55 430,50 450,52 C 470,48 490,45 510,48 C 530,50 550,48 570,52 C 580,55 585,60 590,66 L 595,72 L 590,78 C 580,84 570,90 560,94 C 550,98 540,102 530,100 C 520,98 510,96 500,98 C 490,100 480,102 470,100 C 460,98 450,95 440,92 C 430,90 420,88 410,85 Z',
    colorClass: 'fill-slate-800/80 stroke-slate-600 hover:fill-purple-950/90 hover:stroke-purple-400',
    badgeBg: 'bg-purple-950/90 border-purple-500/60 text-purple-300'
  },
  {
    id: 'AR',
    name: 'Argentina & Mercosul',
    capital: 'Buenos Aires',
    pib: 'R$ 3.2 Tri',
    status: 'Parceiro de Fronteira',
    stance: 'Acordo Aduaneiro do Mercosul',
    affinity: 70,
    d: 'M 195,240 C 185,242 178,245 172,250 C 168,255 162,260 158,266 C 154,272 152,278 155,285 C 158,292 165,296 168,302 C 172,308 175,315 178,322 L 180,335 C 178,342 175,350 172,358 L 168,366 L 172,364 L 176,358 C 180,350 182,342 185,335 L 188,322 C 192,315 195,308 198,302 L 202,295 C 205,290 208,285 212,282 L 216,276 L 220,270 L 224,264 L 228,258 L 224,254 C 220,250 216,246 212,244 Z',
    colorClass: 'fill-slate-800/80 stroke-slate-600 hover:fill-amber-950/90 hover:stroke-amber-400',
    badgeBg: 'bg-amber-950/90 border-amber-500/60 text-amber-300'
  },
  {
    id: 'AF',
    name: 'Bloco Africano',
    capital: 'Adis Abeba',
    pib: 'R$ 18.4 Tri',
    status: 'Fronteira Comercial em Expansão',
    stance: 'Cooperação Agro-Científica',
    affinity: 60,
    d: 'M 310,140 C 320,135 330,132 342,135 C 348,138 352,142 356,148 C 362,154 368,158 375,162 C 382,166 388,172 392,180 C 395,188 398,196 401,204 C 404,212 405,220 408,228 L 406,236 L 402,244 C 398,252 392,260 386,268 L 378,274 C 372,270 366,264 362,258 C 358,252 354,246 350,240 L 342,232 L 336,224 C 330,216 324,208 318,200 L 312,188 L 308,176 L 304,162 L 306,148 Z',
    colorClass: 'fill-slate-850/80 stroke-slate-700 hover:fill-teal-950/90 hover:stroke-teal-400',
    badgeBg: 'bg-teal-950/90 border-teal-500/60 text-teal-300'
  },
  {
    id: 'AU',
    name: 'Austrália & Oceania',
    capital: 'Camberra',
    pib: 'R$ 9.8 Tri',
    status: 'Parceiro do Indo-Pacífico',
    stance: 'Intercâmbio de Mineração & Agro',
    affinity: 58,
    d: 'M 500,230 C 510,228 520,225 530,228 C 540,230 550,228 560,232 C 565,236 568,242 570,248 C 572,254 570,260 568,266 C 562,272 554,278 546,282 L 538,285 C 530,282 522,278 514,275 C 508,272 502,268 498,262 L 494,250 Z',
    colorClass: 'fill-slate-850/80 stroke-slate-700 hover:fill-orange-950/90 hover:stroke-orange-400',
    badgeBg: 'bg-orange-950/90 border-orange-500/60 text-orange-300'
  }
];

export const getCountryGroupId = (f: any): string => {
  const name = f.properties?.name || '';
  const id = String(f.id || f.properties?.iso_a3 || '');

  // Brazil standard codes
  if (name === "Brazil" || id === "076" || id === "BRA") return "BR";
  
  // US and North America (Estados Unidos, Canadá, México, Groenlândia, América Central e Caribe)
  const northAmericaNames = [
    "United States of America", "United States", "Canada", "Mexico", "Greenland", 
    "Cuba", "Haiti", "Dominican Rep.", "Dominican Republic", "Jamaica", "Bahamas", 
    "Guatemala", "Belize", "El Salvador", "Honduras", "Nicaragua", "Costa Rica", 
    "Panama", "Puerto Rico", "Trinidad and Tobago"
  ];
  if (
    northAmericaNames.includes(name) || 
    id === "840" || id === "124" || id === "484" || id === "304" ||
    id === "USA" || id === "CAN" || id === "MEX" || id === "GRL"
  ) {
    return "US";
  }
  
  // China & Bloco Asiático (China, Índia, Japão, Coreias, Mongólia, Sudeste Asiático, Oriente Médio, etc.)
  const asiaNames = [
    "China", "India", "Japan", "South Korea", "Dem. Rep. Korea", "North Korea", "Mongolia", 
    "Vietnam", "Thailand", "Indonesia", "Philippines", "Malaysia", "Taiwan", "Myanmar", 
    "Cambodia", "Laos", "Bangladesh", "Pakistan", "Nepal", "Bhutan", "Sri Lanka", 
    "Kazakhstan", "Uzbekistan", "Turkmenistan", "Kyrgyzstan", "Tajikistan", "Afghanistan", 
    "Iran", "Iraq", "Saudi Arabia", "Yemen", "Oman", "United Arab Emirates", "Qatar", 
    "Kuwait", "Jordan", "Syria", "Lebanon", "Israel", "Palestine", "Georgia", "Armenia", 
    "Azerbaijan", "Turkey", "Singapore", "Timor-Leste"
  ];
  if (
    asiaNames.includes(name) || 
    id === "156" || id === "356" || id === "392" || id === "410" ||
    id === "CHN" || id === "IND" || id === "JPN" || id === "KOR" || id === "TUR"
  ) {
    return "CN";
  }
  
  // Russia
  if (name === "Russia" || id === "643" || id === "RUS") return "RU";
  
  // European Union & European countries
  const europeNames = [
    "France", "Germany", "United Kingdom", "Italy", "Spain", "Poland", "Sweden", "Norway", 
    "Finland", "Ukraine", "Romania", "Belarus", "Greece", "Portugal", "Austria", "Hungary", 
    "Switzerland", "Netherlands", "Belgium", "Czechia", "Slovakia", "Ireland", "Denmark", 
    "Lithuania", "Latvia", "Estonia", "Iceland", "Moldova", "Bulgaria", "Albania", 
    "Macedonia", "North Macedonia", "Serbia", "Montenegro", "Kosovo", "Bosnia and Herz.", 
    "Croatia", "Slovenia", "Luxembourg", "Cyprus"
  ];
  if (europeNames.includes(name) || id === "FRA" || id === "DEU" || id === "GBR" || id === "ITA" || id === "ESP") {
    return "EU";
  }
  
  // South American neighbors (Argentina, Mercosul & Vizinhos)
  const mercosulNames = [
    "Argentina", "Uruguay", "Paraguay", "Bolivia", "Chile", "Peru", "Colombia", "Venezuela", 
    "Ecuador", "Guyana", "Suriname", "Falkland Is.", "French Guiana", "Fr. Guiana"
  ];
  if (mercosulNames.includes(name) || id === "032" || id === "ARG" || id === "COL" || id === "VEN" || id === "CHL") {
    return "AR";
  }
  
  // Africa (Totalidade do continente)
  const africaNames = [
    "South Africa", "Nigeria", "Egypt", "Algeria", "Morocco", "Angola", "Ethiopia", "Kenya", 
    "Ghana", "Tanzania", "Sudan", "Libya", "Tunisia", "Congo", "Democratic Republic of the Congo", 
    "Somalia", "Mali", "Niger", "Chad", "Zimbabwe", "Zambia", "Mozambique", "Madagascar", 
    "Botswana", "Namibia", "Mauritania", "Senegal", "Gambia", "Guinea-Bissau", "Guinea", 
    "Sierra Leone", "Liberia", "Cote d'Ivoire", "Côte d'Ivoire", "Burkina Faso", "Togo", 
    "Benin", "Cameroon", "Central African Rep.", "Gabon", "Eq. Guinea", "Uganda", "Rwanda", 
    "Burundi", "Eritrea", "Djibouti", "S. Sudan", "South Sudan", "Malawi", "Lesotho", 
    "Swaziland", "Eswatini", "Western Sahara"
  ];
  if (africaNames.includes(name) || id === "ZAF" || id === "EGY" || id === "NGA" || id === "DZA" || id === "ETH") {
    return "AF";
  }
  
  // Oceania
  const oceaniaNames = [
    "Australia", "New Zealand", "Papua New Guinea", "Fiji", "Solomon Islands", "Vanuatu", 
    "New Caledonia", "Solomon Is."
  ];
  if (oceaniaNames.includes(name) || id === "036" || id === "AUS" || id === "NZL") {
    return "AU";
  }

  // Antarctica
  if (name.toLowerCase().includes("antarctica") || id === "010" || id === "ATA") {
    return "AN";
  }

  return ""; // default / unaligned / other
};

export const getMuniRegionIndex = (
  muniFeature: any, 
  pathGenerator: any,
  stateCentroid: [number, number] = [400, 300],
  width: number = 800,
  height: number = 600
): number => {
  if (!pathGenerator || !muniFeature) return 0;
  const muniCentroid = pathGenerator.centroid(muniFeature);
  if (!muniCentroid || isNaN(muniCentroid[0]) || isNaN(muniCentroid[1])) {
    return 0; // fallback to Metropolitana
  }

  const [x, y] = muniCentroid;
  const dx = x - stateCentroid[0];
  const dy = y - stateCentroid[1];

  const dist = Math.sqrt(dx*dx + dy*dy);
  const maxDist = Math.sqrt(width*width + height*height) / 2;
  
  if (dist < maxDist * 0.18) {
    return 0; // Metropolitana (Capital)
  }

  if (dx >= 0 && dy < 0) {
    return 1; // Industrial
  } else if (dx < 0) {
    return 2; // Rural
  } else {
    return 3; // Coast
  }
};

export interface Municipality {
  id: string;
  name: string;
  profile: string;
  population: string;
  demand: string;
  mayor: string;
  party: string;
  initialApproval: number;
  pibRegional: string;
  deputadosRegionais: number;
  alinhamentoPrefeito: number;
}

export const PARTY_INFO: Record<string, { bg: string; text: string; border: string }> = {
  PSD: { bg: 'bg-sky-950/80', text: 'text-sky-300', border: 'border-sky-500/50' },
  MDB: { bg: 'bg-emerald-950/80', text: 'text-emerald-300', border: 'border-emerald-500/50' },
  PL: { bg: 'bg-blue-950/80', text: 'text-blue-300', border: 'border-blue-500/50' },
  PT: { bg: 'bg-rose-950/80', text: 'text-rose-300', border: 'border-rose-500/50' },
  UNIÃO: { bg: 'bg-indigo-950/80', text: 'text-indigo-300', border: 'border-indigo-500/50' },
  PP: { bg: 'bg-cyan-950/80', text: 'text-cyan-300', border: 'border-cyan-500/50' },
  REPUBLICANOS: { bg: 'bg-blue-900/80', text: 'text-blue-200', border: 'border-blue-400/50' },
  PSB: { bg: 'bg-amber-950/80', text: 'text-amber-300', border: 'border-amber-500/50' },
  PDT: { bg: 'bg-red-950/80', text: 'text-red-300', border: 'border-red-500/50' },
  PSDB: { bg: 'bg-blue-950/80', text: 'text-amber-300', border: 'border-amber-400/50' },
  PODE: { bg: 'bg-teal-950/80', text: 'text-teal-300', border: 'border-teal-500/50' }
};

export const getMunicipalitiesForState = (uf: string, stateName: string): Municipality[] => {
  return [
    { 
      id: `${uf}-capital`, 
      name: `Metrópole de ${stateName} (Capital)`, 
      profile: 'Grande Centro Administrativo', 
      population: '8.4M', 
      demand: 'Modernização de Hospitais e Linhas de Ônibus', 
      mayor: 'Prefeito Ricardo Albuquerque', 
      party: 'PSD',
      initialApproval: 48,
      pibRegional: 'R$ 145.2 Bi',
      deputadosRegionais: 18,
      alinhamentoPrefeito: 80
    },
    { 
      id: `${uf}-industrial`, 
      name: `Pólo Industrial de ${stateName}`, 
      profile: 'Polo Industrial & Tecnológico', 
      population: '3.1M', 
      demand: 'Zonas Especiais de Incentivo Fiscal e Logística', 
      mayor: 'Prefeita Sônia Moraes', 
      party: 'MDB',
      initialApproval: 52,
      pibRegional: 'R$ 92.4 Bi',
      deputadosRegionais: 11,
      alinhamentoPrefeito: 55
    },
    { 
      id: `${uf}-rural`, 
      name: `Interior Produtivo de ${stateName}`, 
      profile: 'Cinturão de Agronegócio', 
      population: '1.7M', 
      demand: 'Recuperação de Estradas Rurais e Conectividade', 
      mayor: 'Prefeito Arnaldo Barbosa', 
      party: 'PL',
      initialApproval: 63,
      pibRegional: 'R$ 44.8 Bi',
      deputadosRegionais: 6,
      alinhamentoPrefeito: 92
    },
    { 
      id: `${uf}-coast`, 
      name: `Zona Portuária / Litoral de ${stateName}`, 
      profile: 'Exportadora & Litoral', 
      population: '1.2M', 
      demand: 'Controle de Marés, Turismo e Saneamento Básico', 
      mayor: 'Prefeito Marcelo Ribeiro', 
      party: 'UNIÃO',
      initialApproval: 44,
      pibRegional: 'R$ 31.5 Bi',
      deputadosRegionais: 4,
      alinhamentoPrefeito: 35
    }
  ];
};

export const getLocalLeadership = (
  muniId: string,
  muniName: string,
  uf: string,
  fallbackModel: Municipality
): { mayor: string; party: string; pibRegional: string; population: string } => {
  if (muniId.endsWith('-capital') || muniId.endsWith('-industrial') || muniId.endsWith('-rural') || muniId.endsWith('-coast')) {
    return {
      mayor: fallbackModel.mayor,
      party: fallbackModel.party || 'PSD',
      pibRegional: fallbackModel.pibRegional,
      population: fallbackModel.population
    };
  }

  // Deterministic calculation for any municipality from IBGE
  let hash = 0;
  const seed = `${muniId}-${muniName}-${uf}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const posHash = Math.abs(hash);

  const parties = ['PSD', 'MDB', 'PP', 'PL', 'UNIÃO', 'REPUBLICANOS', 'PT', 'PSB', 'PDT', 'PSDB'];
  const party = parties[posHash % parties.length];

  const firstNames = ['Ricardo', 'Eduardo', 'Marcelo', 'Sônia', 'Arnaldo', 'Fernanda', 'Carlos', 'Mariana', 'Roberto', 'Juliana', 'Rodrigo', 'Beatriz', 'Paulo', 'Patrícia', 'Fernando', 'Guilherme', 'Cláudia'];
  const lastNames = ['Silva', 'Albuquerque', 'Oliveira', 'Santos', 'Ribeiro', 'Pereira', 'Carvalho', 'Moraes', 'Martins', 'Barbosa', 'Lima', 'Castro', 'Mendes', 'Vieira', 'Costa'];
  const mayor = `Prefeito(a) ${firstNames[posHash % firstNames.length]} ${lastNames[(posHash >> 2) % lastNames.length]}`;

  const statePib = STATE_BASE_PIB[uf] || 100;
  let pibNum: number;
  let popStr: string;

  if (posHash % 100 < 8) {
    pibNum = Number((statePib * 0.12 + (posHash % 12) + 2.5).toFixed(1));
    popStr = `${((posHash % 40) / 10 + 0.6).toFixed(1)}M`;
  } else if (posHash % 100 < 35) {
    pibNum = Number(((posHash % 16) + 2.1).toFixed(1));
    popStr = `${(posHash % 250 + 60)} mil`;
  } else {
    pibNum = Number(((posHash % 4) + 0.5).toFixed(1));
    popStr = `${(posHash % 50 + 10)} mil`;
  }

  const pibRegional = pibNum >= 1 ? `R$ ${pibNum} Bi` : `R$ ${Math.round(pibNum * 1000)} Mi`;

  return {
    mayor,
    party,
    pibRegional,
    population: popStr
  };
};

export const MapaBrasilPopularidade: React.FC<MapaBrasilPopularidadeProps> = ({
  state,
  onUpdateGameState
}) => {
  const [mapLevel, setMapLevel] = useState<'world' | 'country' | 'state'>('world');
  const [countryZoomScale, setCountryZoomScale] = useState<number>(1);
  const [isWorldZooming, setIsWorldZooming] = useState<boolean>(false);
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<RegionId | 'todos'>('todos');
  const [selectedStateUf, setSelectedStateUf] = useState<string>('SP');
  const [hoveredStateUf, setHoveredStateUf] = useState<string | null>(null);
  const [metricMode, setMetricMode] = useState<MetricViewMode>('aprovacao');
  const [viewLayout, setViewLayout] = useState<'mapa' | 'grade' | 'industrias'>('mapa');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hoveredCountryId, setHoveredCountryId] = useState<string | null>(null);
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState<string | null>(null);
  const [hoveredMuniId, setHoveredMuniId] = useState<string | null>(null);
  const [localMunicipalApprovals, setLocalMunicipalApprovals] = useState<Record<string, number>>({});
  const [localMunicipalAlignments, setLocalMunicipalAlignments] = useState<Record<string, number>>({});
  const [localToast, setLocalToast] = useState<string | null>(null);

  // Modal de Construção de Indústrias & Fila de Obras
  const [isBuildModalOpen, setIsBuildModalOpen] = useState<boolean>(false);
  const [isBuildQueueModalOpen, setIsBuildQueueModalOpen] = useState<boolean>(false);
  const [buildCategoryFilter, setBuildCategoryFilter] = useState<IndustryCategory | 'todos'>('todos');

  // Dynamic IBGE and State Map Navigation & Zoom Controls
  const [subdivisionType, setSubdivisionType] = useState<'municipio' | 'microrregiao'>('municipio');
  const [stateZoom, setStateZoom] = useState<number>(1);
  const [statePan, setStatePan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingStateMap, setIsDraggingStateMap] = useState<boolean>(false);
  const [dragStartPos, setDragStartPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [muniSearchTerm, setMuniSearchTerm] = useState<string>('');
  const [muniMetadata, setMuniMetadata] = useState<Record<string, { id: number; nome: string; microrregiao?: string; mesorregiao?: string }>>({});
  const [countryFocusTarget, setCountryFocusTarget] = useState<{ x: number; y: number; scale: number } | null>(null);
  const [isCountryTransitioning, setIsCountryTransitioning] = useState<boolean>(false);

  // Memory caches to prevent redundant network downloads
  const geoMeshCache = React.useRef<Record<string, any>>({});
  const geoMetaCache = React.useRef<Record<string, any>>({});

  // GeoJSON and loading states
  const [worldGeoJson, setWorldGeoJson] = useState<any>(null);
  const [brazilGeoJson, setBrazilGeoJson] = useState<any>(null);
  const [stateGeoJson, setStateGeoJson] = useState<any>(null);
  const [loadingWorld, setLoadingWorld] = useState<boolean>(true);
  const [loadingBrazil, setLoadingBrazil] = useState<boolean>(true);
  const [loadingStateGeo, setLoadingStateGeo] = useState<boolean>(false);

  // D3 Projections
  const worldProjection = useMemo(() => {
    return geoMercator()
      .scale(85)
      .center([0, 20])
      .translate([325, 190]);
  }, []);

  const worldPathGenerator = useMemo(() => {
    return geoPath().projection(worldProjection);
  }, [worldProjection]);

  const brazilProjection = useMemo(() => {
    return geoMercator()
      .scale(550)
      .center([-55, -15]) // Center of Brazil
      .translate([310, 310]); // Center in the 620x620 viewBox
  }, []);

  const brazilPathGenerator = useMemo(() => {
    return geoPath().projection(brazilProjection);
  }, [brazilProjection]);

  const stateProjection = useMemo(() => {
    if (stateGeoJson && stateGeoJson.features && stateGeoJson.features.length > 0) {
      try {
        const proj = geoMercator().fitSize([800, 600], stateGeoJson);
        const sc = proj.scale();
        if (sc && !isNaN(sc) && sc > 0) {
          return proj;
        }
      } catch {
        // Fallback below
      }
    }
    if (brazilGeoJson && brazilGeoJson.features && brazilGeoJson.features.length > 0) {
      const stFeat = brazilGeoJson.features.find((f: any) => {
        const uf = (f.properties?.sigla || f.properties?.state || f.properties?.UF || '').toUpperCase();
        return uf === selectedStateUf;
      });
      if (stFeat) {
        try {
          const proj = geoMercator().fitSize([800, 600], stFeat);
          const sc = proj.scale();
          if (sc && !isNaN(sc) && sc > 0) {
            return proj;
          }
        } catch {
          // Fallback below
        }
      }
    }
    return geoMercator().center([-55, -15]).translate([400, 300]).scale(800);
  }, [stateGeoJson, brazilGeoJson, selectedStateUf]);

  const statePathGenerator = useMemo(() => {
    return geoPath().projection(stateProjection);
  }, [stateProjection]);
  const pathGenerator = statePathGenerator;

  // Load World Atlas and Brazil states GeoJSON from CDNs
  useEffect(() => {
    // 1. Fetch World TopoJSON
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(res => {
        if (!res.ok) throw new Error('World map fetch failed');
        return res.json();
      })
      .then(data => {
        const countriesGeoJson = feature(data, data.objects.countries);
        setWorldGeoJson(countriesGeoJson);
        setLoadingWorld(false);
      })
      .catch(err => {
        console.error('Error loading world map:', err);
        setLoadingWorld(false);
      });

    // 2. Fetch Brazil states GeoJSON
    fetch('https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson')
      .then(res => {
        if (!res.ok) throw new Error('Brazil map fetch failed');
        return res.json();
      })
      .then(data => {
        setBrazilGeoJson(data);
        setLoadingBrazil(false);
      })
      .catch(err => {
        console.error('Error loading Brazil states GeoJSON:', err);
        setLoadingBrazil(false);
      });
  }, []);

  // Load IBGE municipalities/microrregiões GeoJSON & metadata for selected state
  useEffect(() => {
    if (mapLevel !== 'state') return;
    
    // Reset zoom and pan on state entry
    setStateZoom(1);
    setStatePan({ x: 0, y: 0 });
    setMuniSearchTerm('');

    const cacheKey = `${selectedStateUf}-${subdivisionType}`;
    if (geoMeshCache.current[cacheKey]) {
      setStateGeoJson(geoMeshCache.current[cacheKey]);
      if (geoMetaCache.current[cacheKey] || geoMetaCache.current[selectedStateUf]) {
        setMuniMetadata(geoMetaCache.current[cacheKey] || geoMetaCache.current[selectedStateUf]);
      }
      setLoadingStateGeo(false);
      return;
    }

    setLoadingStateGeo(true);

    const isMicro = subdivisionType === 'microrregiao';

    // 1. Fetch metadata (names, microrregioes) from IBGE Localidades
    const metaEndpoint = isMicro
      ? `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedStateUf}/microrregioes`
      : `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedStateUf}/municipios`;

    const metaPromise = geoMetaCache.current[cacheKey]
      ? Promise.resolve(geoMetaCache.current[cacheKey])
      : fetch(metaEndpoint)
          .then(res => (res.ok ? res.json() : []))
          .then((list: any[]) => {
            const map: Record<string, any> = {};
            if (Array.isArray(list)) {
              list.forEach(item => {
                map[String(item.id)] = {
                  id: item.id,
                  nome: item.nome,
                  microrregiao: item.microrregiao?.nome || item.nome,
                  mesorregiao: item.mesorregiao?.nome || ''
                };
              });
            }
            geoMetaCache.current[cacheKey] = map;
            return map;
          })
          .catch(() => ({}));

    // 2. Reliable GeoJSON by State (IBGE code) using tbrugz/geodata-br CDN
    const ufIbgeCodes: Record<string, string> = {
      SC: '42', SP: '35', RJ: '33', MG: '31', RS: '43', PR: '41', BA: '29', PE: '26', CE: '23', PA: '15',
      MA: '21', GO: '52', AM: '13', PB: '25', RN: '24', AL: '27', PI: '22', MT: '51', MS: '50', DF: '53',
      ES: '32', SE: '28', RO: '11', TO: '17', AC: '12', AP: '16', RR: '14'
    };

    const code = ufIbgeCodes[selectedStateUf.toUpperCase()] || '42';
    const primaryUrl = `https://raw.githubusercontent.com/tbrugz/geodata-br/master/geojson/geojs-${code}-mun.json`;
    const fallbackCdnUrl = `https://cdn.jsdelivr.net/gh/tbrugz/geodata-br@master/geojson/geojs-${code}-mun.json`;
    const ibgeMicroUrl = `https://servicodados.ibge.gov.br/api/v3/malhas/estados/${selectedStateUf}?formato=application/vnd.geo+json&intrarregiao=microrregiao&qualidade=minima`;
    const ibgeMuniUrl = `https://servicodados.ibge.gov.br/api/v3/malhas/estados/${selectedStateUf}?formato=application/vnd.geo+json&intrarregiao=municipio&qualidade=minima`;

    const malhaPromise = isMicro
      ? fetch(ibgeMicroUrl)
          .then(res => {
            if (!res.ok) throw new Error(`IBGE micro status ${res.status}`);
            return res.json();
          })
          .then(json => normalizeGeoJson(json))
          .catch(() => {
            return fetch(primaryUrl)
              .then(r => r.json())
              .then(json => normalizeGeoJson(json));
          })
      : fetch(primaryUrl)
          .then(res => {
            if (!res.ok) throw new Error(`Primary status ${res.status}`);
            return res.json();
          })
          .then(json => normalizeGeoJson(json))
          .catch(() => {
            return fetch(fallbackCdnUrl)
              .then(res => {
                if (!res.ok) throw new Error(`Fallback CDN status ${res.status}`);
                return res.json();
              })
              .then(json => normalizeGeoJson(json))
              .catch(() => {
                return fetch(ibgeMuniUrl)
                  .then(r => r.json())
                  .then(json => normalizeGeoJson(json));
              });
          });

    Promise.all([malhaPromise, metaPromise])
      .then(([rawGeoData, metaData]) => {
        const geoData = normalizeGeoJson(rawGeoData);
        if (geoData && geoData.features && geoData.features.length > 0) {
          geoMeshCache.current[cacheKey] = geoData;
          setStateGeoJson(geoData);

          // Populate muniMetadata directly from features for instantaneous name resolution
          const featureMap: Record<string, any> = {};
          geoData.features.forEach((f: any) => {
            const cod = String(f.properties?.id || f.id || f.properties?.codarea || '');
            const metaItem = metaData?.[cod];
            const nome = metaItem?.nome || f.properties?.name || f.properties?.nome || f.properties?.description || (isMicro ? 'Microrregião' : 'Município');
            featureMap[cod] = {
              id: cod,
              nome,
              microrregiao: metaItem?.microrregiao || f.properties?.microrregiao?.nome || f.properties?.microrregiao || '',
              mesorregiao: metaItem?.mesorregiao || f.properties?.mesorregiao?.nome || f.properties?.mesorregiao || ''
            };
          });

          setMuniMetadata(prev => ({
            ...featureMap,
            ...(metaData || {})
          }));

          // Default select the first municipality
          const firstId = String(geoData.features[0].properties?.id || geoData.features[0].id || geoData.features[0].properties?.codarea || '0');
          setSelectedMunicipalityId(firstId);
        } else {
          setStateGeoJson(null);
        }
        setLoadingStateGeo(false);
      })
      .catch(err => {
        console.error('Failed to load state subdivisions:', err);
        setStateGeoJson(null);
        setLoadingStateGeo(false);
      });
  }, [selectedStateUf, subdivisionType, mapLevel]);

  const showLocalToast = (msg: string) => {
    setLocalToast(msg);
    setTimeout(() => setLocalToast(null), 3500);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  // Zoom & Pan state navigation handlers
  const handleResetStateView = () => {
    sound.playClick();
    setStateZoom(1);
    setStatePan({ x: 0, y: 0 });
  };

  const handleZoomInState = () => {
    sound.playClick();
    setStateZoom(prev => Math.min(10, +(prev * 1.35).toFixed(2)));
  };

  const handleZoomOutState = () => {
    sound.playClick();
    setStateZoom(prev => Math.max(0.7, +(prev / 1.35).toFixed(2)));
  };

  const handleWheelStateMap = (e: React.WheelEvent) => {
    const delta = e.deltaY < 0 ? 1.15 : 0.85;
    setStateZoom(prev => Math.max(0.7, Math.min(10, +(prev * delta).toFixed(2))));
  };

  const handleMouseDownStateMap = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDraggingStateMap(true);
    setDragStartPos({ x: e.clientX - statePan.x, y: e.clientY - statePan.y });
  };

  const handleMouseMoveStateMap = (e: React.MouseEvent) => {
    handleMouseMove(e);
    if (isDraggingStateMap) {
      setStatePan({
        x: e.clientX - dragStartPos.x,
        y: e.clientY - dragStartPos.y
      });
    }
  };

  const handleMouseUpStateMap = () => {
    setIsDraggingStateMap(false);
  };

  // Select municipality with auto-zoom and auto-pan to its centroid
  const handleSelectMunicipality = (muniOrFeature: any, featureObj?: any) => {
    sound.playClick();
    let targetFeature = featureObj;
    let muniId = '';
    if (typeof muniOrFeature === 'object' && muniOrFeature !== null) {
      targetFeature = muniOrFeature;
      muniId = String(targetFeature.properties?.id || targetFeature.id || targetFeature.properties?.codarea || targetFeature.properties?.name || '');
    } else {
      muniId = String(muniOrFeature || '');
      targetFeature = featureObj || (stateGeoJson?.features?.find((f: any) => 
        String(f.properties?.id || f.id || f.properties?.codarea || f.properties?.name) === muniId
      ));
    }
    setSelectedMunicipalityId(muniId);

    if (targetFeature) {
      const centroid = statePathGenerator.centroid(targetFeature);
      if (centroid && !isNaN(centroid[0]) && !isNaN(centroid[1])) {
        // Center the municipality smoothly at [400, 300]
        const targetZoom = Math.max(stateZoom, 2.5);
        const panX = (400 - centroid[0]) * targetZoom;
        const panY = (300 - centroid[1]) * targetZoom;
        setStateZoom(targetZoom);
        setStatePan({ x: panX, y: panY });
      }
    }
  };

  // Optical zoom and transition from Brazil country map to state
  const handleTransitionToState = (uf: string, featureObj?: any) => {
    sound.playClick();
    setSelectedStateUf(uf);

    if (featureObj) {
      const centroid = brazilPathGenerator.centroid(featureObj);
      if (centroid && !isNaN(centroid[0]) && !isNaN(centroid[1])) {
        setCountryFocusTarget({
          x: centroid[0],
          y: centroid[1],
          scale: 3.2
        });
        setIsCountryTransitioning(true);
        setTimeout(() => {
          setMapLevel('state');
          setIsCountryTransitioning(false);
          setCountryFocusTarget(null);
        }, 420);
        return;
      }
    }
    setMapLevel('state');
  };

  // Helper para calcular métricas e cores estaduais dinâmicas
  const stateDataList: StatePopularityInfo[] = useMemo(() => {
    return BRAZIL_MAP_PATHS.map(svgState => {
      const gov = state.governadores.find(g => g.uf === svgState.uf) || {
        uf: svgState.uf,
        estado: svgState.nome,
        regiao: svgState.regiao,
        nome: `Governador de ${svgState.nome}`,
        partido: 'Centro',
        aprovacaoLocal: 55,
        afinidadeGoverno: 50
      };

      const regPop = state.popularidade.regioes[svgState.regiao] ?? state.popularidade.geral;
      // Modificador de afinidade do governador (+/- 8% na aprovação local)
      const affinityMod = (gov.afinidadeGoverno - 50) * 0.16;
      const pop = Math.max(8, Math.min(96, Math.round(regPop + affinityMod)));
      const rej = Math.max(4, Math.min(92, Math.round((100 - pop) * 0.88)));
      const saldo = pop - rej;

      let statusLabel: 'Alta' | 'Moderada' | 'Crítica' = 'Moderada';
      if (pop >= 55) statusLabel = 'Alta';
      else if (pop < 43) statusLabel = 'Crítica';

      // Cálculo da cor baseado no modo da métrica
      let fillColor = '#d97706'; // Amber default
      let strokeColor = '#f59e0b';
      let badgeBg = 'bg-amber-950/80 border-amber-600/50';
      let badgeText = 'text-amber-300';

      if (metricMode === 'aprovacao') {
        if (pop >= 65) {
          fillColor = '#059669'; // Emerald-600
          strokeColor = '#34d399';
          badgeBg = 'bg-emerald-950/90 border-emerald-500/60';
          badgeText = 'text-emerald-300';
        } else if (pop >= 55) {
          fillColor = '#0d9488'; // Teal-600
          strokeColor = '#2dd4bf';
          badgeBg = 'bg-teal-950/90 border-teal-500/60';
          badgeText = 'text-teal-300';
        } else if (pop >= 45) {
          fillColor = '#d97706'; // Amber-600
          strokeColor = '#fbbf24';
          badgeBg = 'bg-amber-950/90 border-amber-500/60';
          badgeText = 'text-amber-300';
        } else if (pop >= 35) {
          fillColor = '#ea580c'; // Orange-600
          strokeColor = '#fb923c';
          badgeBg = 'bg-orange-950/90 border-orange-500/60';
          badgeText = 'text-orange-300';
        } else {
          fillColor = '#e11d48'; // Rose-600
          strokeColor = '#f43f5e';
          badgeBg = 'bg-rose-950/90 border-rose-500/60';
          badgeText = 'text-rose-300';
        }
      } else if (metricMode === 'rejeicao') {
        if (rej >= 60) {
          fillColor = '#be123c'; // Rose-700
          strokeColor = '#fb7185';
          badgeBg = 'bg-rose-950/90 border-rose-500/60';
          badgeText = 'text-rose-300';
        } else if (rej >= 45) {
          fillColor = '#c2410c'; // Orange-700
          strokeColor = '#fdba74';
          badgeBg = 'bg-orange-950/90 border-orange-500/60';
          badgeText = 'text-orange-300';
        } else if (rej >= 35) {
          fillColor = '#b45309'; // Amber-700
          strokeColor = '#fde68a';
          badgeBg = 'bg-amber-950/90 border-amber-500/60';
          badgeText = 'text-amber-300';
        } else {
          fillColor = '#047857'; // Emerald-700
          strokeColor = '#6ee7b7';
          badgeBg = 'bg-emerald-950/90 border-emerald-500/60';
          badgeText = 'text-emerald-300';
        }
      } else if (metricMode === 'afinidade_gov') {
        if (gov.afinidadeGoverno >= 70) {
          fillColor = '#0284c7'; // Sky-600
          strokeColor = '#38bdf8';
          badgeBg = 'bg-sky-950/90 border-sky-500/60';
          badgeText = 'text-sky-300';
        } else if (gov.afinidadeGoverno >= 50) {
          fillColor = '#0d9488'; // Teal-600
          strokeColor = '#2dd4bf';
          badgeBg = 'bg-teal-950/90 border-teal-500/60';
          badgeText = 'text-teal-300';
        } else if (gov.afinidadeGoverno >= 35) {
          fillColor = '#ca8a04'; // Yellow-600
          strokeColor = '#facc15';
          badgeBg = 'bg-yellow-950/90 border-yellow-500/60';
          badgeText = 'text-yellow-300';
        } else {
          fillColor = '#9333ea'; // Purple-600
          strokeColor = '#c084fc';
          badgeBg = 'bg-purple-950/90 border-purple-500/60';
          badgeText = 'text-purple-300';
        }
      } else {
        // Aprovacao gov
        if (gov.aprovacaoLocal >= 65) {
          fillColor = '#16a34a';
          strokeColor = '#4ade80';
          badgeBg = 'bg-emerald-950/90 border-emerald-500/60';
          badgeText = 'text-emerald-300';
        } else if (gov.aprovacaoLocal >= 45) {
          fillColor = '#d97706';
          strokeColor = '#fbbf24';
          badgeBg = 'bg-amber-950/90 border-amber-500/60';
          badgeText = 'text-amber-300';
        } else {
          fillColor = '#dc2626';
          strokeColor = '#f87171';
          badgeBg = 'bg-rose-950/90 border-rose-500/60';
          badgeText = 'text-rose-300';
        }
      }

      return {
        uf: svgState.uf,
        nome: svgState.nome,
        regiao: svgState.regiao,
        capital: svgState.capital,
        deputadosCount: svgState.deputadosCount,
        popularidade: pop,
        rejeicao: rej,
        saldoAprovacao: saldo,
        governador: gov,
        statusLabel,
        svgData: svgState,
        fillColor,
        strokeColor,
        badgeBg,
        badgeText
      };
    });
  }, [state.popularidade, state.governadores, metricMode]);

  // Estado ativo selecionado
  const activeSelectedState = useMemo(() => {
    return stateDataList.find(s => s.uf === selectedStateUf) || stateDataList[0];
  }, [stateDataList, selectedStateUf]);

  const activeHoveredState = useMemo(() => {
    if (!hoveredStateUf) return null;
    return stateDataList.find(s => s.uf === hoveredStateUf) || null;
  }, [stateDataList, hoveredStateUf]);

  // Filtros aplicados
  const filteredStates = useMemo(() => {
    return stateDataList.filter(s => {
      const matchesRegion = selectedRegionFilter === 'todos' || s.regiao === selectedRegionFilter;
      const matchesSearch = !searchTerm || 
        s.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.uf.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.governador.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.governador.partido.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesRegion && matchesSearch;
    });
  }, [stateDataList, selectedRegionFilter, searchTerm]);

  // Estatísticas e Destaques Nacionais
  const statsOverview = useMemo(() => {
    const sorted = [...stateDataList].sort((a, b) => b.popularidade - a.popularidade);
    const topState = sorted[0];
    const bottomState = sorted[sorted.length - 1];
    const altaCount = stateDataList.filter(s => s.popularidade >= 55).length;
    const mediaCount = stateDataList.filter(s => s.popularidade >= 43 && s.popularidade < 55).length;
    const baixaCount = stateDataList.filter(s => s.popularidade < 43).length;

    return {
      topState,
      bottomState,
      altaCount,
      mediaCount,
      baixaCount
    };
  }, [stateDataList]);

  // Médias Regionais
  const getRegionAverage = (reg: RegionId) => {
    const list = stateDataList.filter(s => s.regiao === reg);
    if (!list.length) return 50;
    return Math.round(list.reduce((acc, curr) => acc + curr.popularidade, 0) / list.length);
  };

  const getMetricValueDisplay = (st: StatePopularityInfo) => {
    if (metricMode === 'aprovacao') return `${st.popularidade}%`;
    if (metricMode === 'rejeicao') return `${st.rejeicao}%`;
    if (metricMode === 'afinidade_gov') return `${st.governador.afinidadeGoverno}%`;
    return `${st.governador.aprovacaoLocal}%`;
  };

  const getMetricLabel = () => {
    if (metricMode === 'aprovacao') return 'Aprovação Presidencial';
    if (metricMode === 'rejeicao') return 'Rejeição Presidencial';
    if (metricMode === 'afinidade_gov') return 'Afinidade do Governador';
    return 'Aprovação do Governador';
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 sm:p-6 space-y-6 shadow-2xl">
      {/* Header & Subtitle */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-inner">
              <Globe2 size={22} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-cinzel text-slate-100 flex items-center gap-2">
                Mapa Interativo do Brasil & Popularidade nos 27 Estados
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Clique nos estados no mapa vetorial para inspecionar aprovação popular, bancadas federais e articulação com governadores.
              </p>
            </div>
          </div>
        </div>

        {/* View Toggle & Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar estado, UF ou gov..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-44 sm:w-56"
            />
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                sound.playClick();
                setViewLayout('mapa');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewLayout === 'mapa'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass size={14} />
              Mapa SVG
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setViewLayout('grade');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewLayout === 'grade'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers size={14} />
              Grade de UFs
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setViewLayout('industrias');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewLayout === 'industrias'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Factory size={14} />
              Indústrias do PAC (37)
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Map Level Breadcrumbs & Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-850 shadow-sm">
        <div className="flex items-center gap-1.5 text-xs font-mono flex-wrap">
          <button
            id="breadcrumb-mundo"
            onClick={() => {
              sound.playClick();
              setMapLevel('world');
            }}
            className={`px-2.5 py-1 rounded-lg hover:bg-slate-900 transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
              mapLevel === 'world' 
                ? 'text-amber-300 bg-slate-900 border border-amber-500/40 shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🌍 Mundo
          </button>
          
          <ChevronRight size={14} className="text-slate-600 shrink-0" />
          
          <button
            id="breadcrumb-brasil"
            onClick={() => {
              sound.playClick();
              setMapLevel('country');
            }}
            className={`px-2.5 py-1 rounded-lg hover:bg-slate-900 transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
              mapLevel === 'country' 
                ? 'text-emerald-400 bg-slate-900 border border-emerald-500/40 shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🇧🇷 Brasil
          </button>

          {mapLevel === 'state' && (
            <>
              <ChevronRight size={14} className="text-slate-600 shrink-0" />
              <span 
                id="breadcrumb-estado"
                className="px-2.5 py-1 rounded-lg bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 font-bold flex items-center gap-1.5 shadow-sm"
              >
                📍 {activeSelectedState.nome} ({activeSelectedState.uf})
              </span>
            </>
          )}
        </div>

        {/* Action Button: Retornar ao nível do Brasil quando em estado */}
        <div className="flex items-center gap-2">
          {mapLevel === 'state' && (
            <button
              id="btn-retornar-nivel-brasil"
              onClick={() => {
                sound.playClick();
                setMapLevel('country');
              }}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 hover:text-white border border-emerald-600/60 text-xs font-bold transition-all cursor-pointer font-mono shadow-md hover:scale-[1.02] active:scale-[0.98]"
              title="Retornar ao nível do Brasil"
            >
              <ArrowLeft size={14} className="text-emerald-400" />
              <span>Retornar ao Brasil</span>
            </button>
          )}

          {mapLevel === 'country' && (
            <button
              id="btn-retornar-mundo"
              onClick={() => {
                sound.playClick();
                setMapLevel('world');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition-all cursor-pointer font-mono"
              title="Visualizar mapa geopolítico mundial"
            >
              <Globe size={14} />
              <span>Ver Mapa Mundi</span>
            </button>
          )}

          {mapLevel === 'world' && (
            <button
              id="btn-ir-brasil"
              onClick={() => {
                sound.playClick();
                setMapLevel('country');
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 hover:text-white border border-emerald-700/60 text-xs font-bold transition-all cursor-pointer font-mono shadow-sm"
            >
              <span>Foco: Brasil</span>
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Local Toast Alert for Immersive Feedback */}
      {localToast && (
        <div className="bg-emerald-900 text-emerald-100 border border-emerald-600 rounded-xl px-4 py-3 text-xs font-semibold shadow-2xl flex items-center gap-2.5 animate-bounce font-mono">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0 animate-pulse" />
          <span>{localToast}</span>
        </div>
      )}

      {/* Control Bar: Metric Selector & Regional Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs">
        {/* Metric Mode Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase mr-1 flex items-center gap-1">
            <SlidersHorizontal size={13} /> Métrica:
          </span>
          <button
            onClick={() => {
              sound.playClick();
              setMetricMode('aprovacao');
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              metricMode === 'aprovacao'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <TrendingUp size={13} className="text-emerald-300" />
            Aprovação Presidencial
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setMetricMode('rejeicao');
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              metricMode === 'rejeicao'
                ? 'bg-rose-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <TrendingDown size={13} className="text-rose-300" />
            Rejeição Local
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setMetricMode('afinidade_gov');
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              metricMode === 'afinidade_gov'
                ? 'bg-sky-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Handshake size={13} className="text-sky-300" />
            Alinhamento Gov.
          </button>
        </div>

        {/* Region Filter - Only relevant at country level */}
        {mapLevel === 'country' && (
          <div className="flex flex-wrap items-center gap-1">
            {(['todos', 'sudeste', 'sul', 'nordeste', 'centro_oeste', 'norte'] as const).map(reg => (
              <button
                key={reg}
                onClick={() => {
                  sound.playClick();
                  setSelectedRegionFilter(reg);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedRegionFilter === reg
                    ? 'bg-slate-700 text-white border border-slate-500'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                {reg === 'todos' ? 'Todas Regiões' : reg.replace('_', '-')}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Regional Quick Summary Bar - Only at Country Level */}
      {mapLevel === 'country' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          {(['sudeste', 'sul', 'nordeste', 'centro_oeste', 'norte'] as const).map(reg => {
            const avgPop = getRegionAverage(reg);
            const isSelected = selectedRegionFilter === reg;
            return (
              <button
                key={reg}
                onClick={() => {
                  sound.playClick();
                  setSelectedRegionFilter(isSelected ? 'todos' : reg);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected 
                    ? 'bg-emerald-950/60 border-emerald-500 shadow-lg' 
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                    {reg.replace('_', '-')}
                  </span>
                  <span className={`text-xs font-mono font-bold ${
                    avgPop >= 55 ? 'text-emerald-400' : avgPop >= 43 ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {avgPop}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className={`h-full ${avgPop >= 55 ? 'bg-emerald-500' : avgPop >= 43 ? 'bg-amber-500' : 'bg-rose-500'}`}
                    style={{ width: `${avgPop}%` }} 
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* MAIN VIEW: INTERACTIVE SVG MAP + STATE DOSSIER */}
      {viewLayout === 'mapa' ? (
        mapLevel === 'world' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SVG Interactive World Map (7 cols) */}
            <div className="lg:col-span-7 bg-slate-950/90 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[480px]">
              {/* Background Map Grid Effect */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

              {/* Compass Rose / North Indicator */}
              <div className="absolute top-3 left-3 bg-slate-900/90 px-2.5 py-1.5 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center gap-1.5 pointer-events-none z-10">
                <Compass size={14} className="text-emerald-400 animate-spin-slow" />
                <span>Geopolítica Global</span>
              </div>

              {/* Heatmap Legend Overlay */}
              <div className="absolute bottom-3 left-3 bg-slate-950/95 p-2 rounded-xl border border-slate-800 text-[10px] space-y-1.5 pointer-events-none z-10 shadow-lg">
                <span className="font-bold text-slate-400 uppercase block font-mono">
                  Legenda:
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-emerald-500 ring-2 ring-emerald-400/50 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                  <span className="text-slate-200 font-medium">Sede do Planalto (Brasil)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#090d16] border border-slate-700/60"></span>
                  <span className="text-slate-400">Outros Blocos Mundiais</span>
                </div>
              </div>

              {/* SVG Interactive World Map */}
              <div 
                onMouseMove={handleMouseMove}
                className="w-full max-w-[560px] aspect-[16/10] flex items-center justify-center relative"
              >
                <svg
                  viewBox="0 0 650 380"
                  className="w-full h-full filter drop-shadow-[0_10px_25px_rgba(0,0,0,0.7)] select-none origin-center"
                  style={{
                    transform: isWorldZooming ? 'scale(3.8)' : 'scale(1)',
                    transformOrigin: (() => {
                      const dfCoords = worldProjection([-47.8828, -15.7938]) || [235, 225];
                      return `${dfCoords[0]}px ${dfCoords[1]}px`;
                    })(),
                    transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s ease-out',
                    opacity: isWorldZooming ? 0 : 1,
                    pointerEvents: isWorldZooming ? 'none' : 'auto'
                  }}
                >
                  <line x1="0" y1="190" x2="650" y2="190" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="325" y1="0" x2="325" y2="380" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />

                  {/* Country geographic paths from dynamic GeoJSON */}
                  {worldGeoJson && worldGeoJson.features.map((feature: any, index: number) => {
                    const groupId = getCountryGroupId(feature);
                    const countryObj = GEOPOLITICAL_COUNTRIES.find(c => c.id === groupId);
                    const isBrazil = groupId === 'BR';
                    const isHovered = hoveredCountryId === groupId && groupId !== '';
                    
                    let colorClass = 'fill-[#090d16] stroke-slate-700/40 hover:fill-slate-900/90 hover:stroke-slate-500/60';
                    if (isBrazil) {
                      colorClass = 'fill-emerald-500 stroke-emerald-300 filter drop-shadow-[0_0_12px_rgba(16,185,129,0.9)] hover:fill-emerald-400';
                    }

                    const dPath = worldPathGenerator(feature);
                    if (!dPath) return null;

                    return (
                      <path
                        key={feature.id || feature.properties?.name || index}
                        d={dPath}
                        className={`transition-all duration-200 stroke-1 cursor-pointer ${colorClass} ${
                          isBrazil ? 'stroke-[2] stroke-emerald-400' : ''
                        } ${isHovered ? 'brightness-110 saturate-110' : ''}`}
                        style={{
                          strokeDasharray: isBrazil ? 'none' : '4,1',
                          transform: isHovered ? 'scale(1.02)' : 'none',
                          transformOrigin: (() => {
                            const dfCoords = worldProjection([-47.8828, -15.7938]) || [235, 225];
                            return `${dfCoords[0]}px ${dfCoords[1]}px`;
                          })()
                        }}
                        onMouseEnter={() => {
                          if (!isWorldZooming && groupId) {
                            setHoveredCountryId(groupId);
                          }
                        }}
                        onMouseLeave={() => {
                          if (groupId) {
                            setHoveredCountryId(null);
                          }
                        }}
                        onClick={() => {
                          if (isWorldZooming) return;
                          sound.playClick();
                          if (isBrazil) {
                            setIsWorldZooming(true);
                            setTimeout(() => {
                              setMapLevel('country');
                              setIsWorldZooming(false);
                            }, 580);
                          } else if (countryObj) {
                            showLocalToast(`Geopolítica: ${countryObj.name} está sob monitoramento diplomático permanente.`);
                          }
                        }}
                      />
                    );
                  })}

                  {/* Fixed Green Point with static soft glow */}
                  {(() => {
                    const dfCoords = worldProjection([-47.8828, -15.7938]);
                    if (!dfCoords) return null;
                    const [cx, cy] = dfCoords;
                    return (
                      <g className="pointer-events-none">
                        {/* Static Soft Glow */}
                        <circle cx={cx} cy={cy} r="10" className="fill-emerald-400/35 filter blur-[1.5px]" />
                        {/* Fixed Green Central Point */}
                        <circle cx={cx} cy={cy} r="4.5" className="fill-emerald-400 stroke-slate-950 stroke-1" />
                      </g>
                    );
                  })()}
                </svg>
              </div>
            </div>

            {/* World Geopolitical Details Card (5 cols) */}
            <div className="lg:col-span-5 bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-5 shadow-xl">
              {/* World Header */}
              <div className="border-b border-slate-800 pb-4">
                <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider block font-mono">Painel de Alinhamento Global</span>
                <h3 className="text-lg font-bold text-slate-100 font-cinzel mt-1">Geopolítica Externa</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Monitore o posicionamento das principais potências em relação ao Palácio do Planalto. O Brasil atua como o centro de governabilidade neste cenário.
                </p>
              </div>

              {/* Country List & Hover Inspector */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Potências Globais</span>
                
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                  {GEOPOLITICAL_COUNTRIES.map((country) => {
                    const isHovered = hoveredCountryId === country.id;
                    const isBrazil = country.id === 'BR';
                    
                    return (
                      <div
                        key={country.id}
                        onMouseEnter={() => setHoveredCountryId(country.id)}
                        onMouseLeave={() => setHoveredCountryId(null)}
                        onClick={() => {
                          sound.playClick();
                          if (isBrazil) {
                            setMapLevel('country');
                          } else {
                            showLocalToast(`Análise: Pacto Comercial com ${country.name} está ativo.`);
                          }
                        }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isHovered 
                            ? 'bg-slate-900 border-amber-500/40 shadow-lg' 
                            : isBrazil 
                            ? 'bg-emerald-950/20 border-emerald-800/60 hover:border-emerald-700' 
                            : 'bg-slate-900/40 border-slate-850 hover:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">
                            {country.id === 'BR' ? '🇧🇷' : 
                             country.id === 'US' ? '🇺🇸' : 
                             country.id === 'CN' ? '🇨🇳' : 
                             country.id === 'EU' ? '🇪🇺' : 
                             country.id === 'RU' ? '🇷🇺' : 
                             country.id === 'AR' ? '🇦🇷' : 
                             country.id === 'AF' ? '🌍' : '🇦🇺'}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-xs font-bold text-slate-200">{country.name}</h4>
                              {isBrazil && (
                                <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-amber-500 text-slate-950">
                                  Sede
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 block">{country.status}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[9px] text-slate-500 block font-mono">Afinidade</span>
                          <strong className={`text-xs font-mono ${
                            country.affinity >= 75 ? 'text-emerald-400' : country.affinity >= 55 ? 'text-amber-400' : 'text-rose-400'
                          }`}>
                            {isBrazil ? `${state.popularidade.geral}%` : `${country.affinity}%`}
                          </strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Country Details Detail Dossier */}
              {(() => {
                const activeCountry = GEOPOLITICAL_COUNTRIES.find(c => c.id === hoveredCountryId) || GEOPOLITICAL_COUNTRIES[0];
                const isBrazil = activeCountry.id === 'BR';
                return (
                  <div className="bg-slate-900 rounded-xl p-4 border border-slate-850 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-amber-400 font-cinzel uppercase">{activeCountry.name}</span>
                      <span className="text-[10px] font-mono text-slate-400">{activeCountry.capital}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="bg-slate-950 p-2 rounded border border-slate-800/40">
                        <span className="text-slate-500 block">PIB Estimado</span>
                        <strong className="text-slate-200">{activeCountry.pib}</strong>
                      </div>
                      <div className="bg-slate-950 p-2 rounded border border-slate-800/40">
                        <span className="text-slate-500 block">Posicionamento</span>
                        <strong className="text-slate-200 truncate block">{activeCountry.stance}</strong>
                      </div>
                    </div>
                    {isBrazil ? (
                      <button
                        onClick={() => {
                          sound.playClick();
                          setMapLevel('country');
                        }}
                        className="w-full py-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer text-center font-mono"
                      >
                        Entrar no Território Nacional (Foco) &rarr;
                      </button>
                    ) : (
                      <p className="text-[9px] text-slate-500 italic text-center">
                        * Este bloco opera de forma geopolítica macro; sua governabilidade interna é focada no território brasileiro.
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        ) : mapLevel === 'state' ? (() => {
          const municipalities = getMunicipalitiesForState(activeSelectedState.uf, activeSelectedState.nome);
          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: State Municipality Map (7 cols) */}
            <div className="lg:col-span-7 bg-slate-950/95 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl min-h-[520px]">
              {/* Background Map Grid Effect */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-35 pointer-events-none" />

              {/* Top Header Controls: Mode Toggle & Current State Info */}
              <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-auto">
                <div className="flex items-center gap-2 bg-slate-900/95 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono shadow-md backdrop-blur-sm">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setMapLevel('country');
                    }}
                    className="text-slate-400 hover:text-emerald-300 transition-colors flex items-center gap-1 pr-2 border-r border-slate-800 cursor-pointer"
                    title="Retornar ao nível do Brasil"
                  >
                    <ArrowLeft size={13} className="text-emerald-400" />
                    <span>Brasil</span>
                  </button>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold text-slate-200">{activeSelectedState.nome} ({activeSelectedState.uf})</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-400 text-[11px]">
                    {stateGeoJson?.features?.length ? `${stateGeoJson.features.length} ${subdivisionType === 'municipio' ? 'municípios' : 'microrregiões'}` : 'Carregando IBGE...'}
                  </span>
                </div>

                {/* Subdivision Switcher: Municípios vs Microrregiões */}
                <div className="flex items-center bg-slate-900/95 p-1 rounded-xl border border-slate-800 shadow-md backdrop-blur-sm">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setSubdivisionType('municipio');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      subdivisionType === 'municipio'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Municípios (IBGE)
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setSubdivisionType('microrregiao');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      subdivisionType === 'microrregiao'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Microrregiões
                  </button>
                </div>

                {/* Fila de Obras Federais Button */}
                <button
                  id="btn-fila-obras-header"
                  onClick={() => {
                    sound.playClick();
                    setIsBuildQueueModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 border border-amber-500/40 rounded-xl text-[11px] font-mono font-bold text-amber-300 transition-all shadow cursor-pointer"
                >
                  <HardHat size={14} className="text-amber-400" />
                  <span>Fila de Obras ({state.construcoesEmAndamento?.length || 0})</span>
                </button>
              </div>

              {/* Floating Interactive Canvas Controls (Top Right Overlay) */}
              <div className="absolute top-16 right-3 flex flex-col items-center gap-1.5 z-20 pointer-events-auto bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 shadow-xl backdrop-blur-sm">
                <button
                  onClick={handleZoomInState}
                  title="Aproximar Zoom (+)"
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-all cursor-pointer border border-slate-700 hover:scale-105"
                >
                  <ZoomIn size={16} />
                </button>
                <button
                  onClick={handleZoomOutState}
                  title="Afastar Zoom (-)"
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-all cursor-pointer border border-slate-700 hover:scale-105"
                >
                  <ZoomOut size={16} />
                </button>
                <button
                  onClick={() => {
                    const targetFeature = stateGeoJson?.features?.find((f: any) => 
                      String(f.id || f.properties?.codarea || f.properties?.name || f.properties?.nome) === selectedMunicipalityId
                    );
                    if (targetFeature) {
                      handleSelectMunicipality(selectedMunicipalityId || '', targetFeature);
                    } else {
                      handleResetStateView();
                    }
                  }}
                  title="Focar no Município Selecionado"
                  className="w-8 h-8 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-emerald-300 flex items-center justify-center transition-all cursor-pointer border border-emerald-700/60 hover:scale-105"
                >
                  <Crosshair size={16} />
                </button>
                <button
                  onClick={handleResetStateView}
                  title="Resetar Visão Geral do Estado"
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-all cursor-pointer border border-slate-700 hover:scale-105"
                >
                  <RotateCcw size={15} />
                </button>
                <span className="text-[9px] font-mono text-slate-400 font-bold px-1 pt-0.5">
                  {Math.round(stateZoom * 100)}%
                </span>
              </div>

              {/* Popularity Heatmap Legend Overlay (Bottom Left) */}
              <div className="absolute bottom-3 left-3 bg-slate-900/95 p-2.5 rounded-xl border border-slate-800 text-[10px] space-y-1 pointer-events-none z-20 shadow-xl backdrop-blur-sm">
                <span className="font-bold text-slate-400 uppercase block font-mono">
                  Popularidade Municipal:
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-300">Alta (&gt;55%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-300">Moderada (45-54%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="text-slate-300">Crítica (&lt;45%)</span>
                </div>
              </div>

              {/* Helper hint Overlay (Bottom Right) */}
              <div className="absolute bottom-3 right-3 bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-800 text-[10px] font-mono text-slate-400 pointer-events-none z-20 hidden sm:block">
                Arraste para mover • Scroll para zoom
              </div>

              {/* Interactive SVG Region Map Canvas */}
              <div 
                className={`w-full max-w-[800px] aspect-[4/3] flex items-center justify-center relative overflow-hidden select-none ${
                  isDraggingStateMap ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                onMouseDown={handleMouseDownStateMap}
                onMouseMove={handleMouseMoveStateMap}
                onMouseUp={handleMouseUpStateMap}
                onMouseLeave={handleMouseUpStateMap}
                onWheel={handleWheelStateMap}
              >
                {(() => {
                  if (loadingStateGeo || !stateGeoJson || !stateGeoJson.features || stateGeoJson.features.length === 0) {
                    return (
                      <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-3 p-8">
                        <div className="w-10 h-10 border-4 border-slate-800 border-t-emerald-500 rounded-full animate-spin" />
                        <span className="text-sm font-mono text-slate-300 font-bold animate-pulse">
                          {subdivisionType === 'microrregiao' ? 'Carregando malha regional...' : 'Carregando malha municipal...'}
                        </span>
                      </div>
                    );
                  }

                  let projection;
                  try {
                    projection = geoMercator().fitSize([800, 600], stateGeoJson);
                  } catch {
                    projection = null;
                  }

                  const scale = projection?.scale();
                  const translate = projection?.translate();

                  if (!projection || !scale || isNaN(scale) || !translate || isNaN(translate[0]) || isNaN(translate[1]) || scale <= 0) {
                    return (
                      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 space-y-2 text-center">
                        <span className="text-sm font-mono text-amber-400 font-bold">
                          Erro ao projetar coordenadas da malha {subdivisionType === 'microrregiao' ? 'regional' : 'municipal'}.
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          Dados cartográficos não puderam ser enquadrados adequadamente.
                        </span>
                      </div>
                    );
                  }

                  const pathGenerator = geoPath().projection(projection);

                  const getRegionColor = (feature: any, idx: number) => {
                    const featId = String(feature.properties?.id || feature.id || feature.properties?.codarea || feature.properties?.name || feature.properties?.nome || `feat_${idx}`);
                    if (selectedMunicipalityId && selectedMunicipalityId === featId) {
                      return '#38bdf8'; // Cyan highlight for selected municipality
                    }

                    // Check if municipality has an occupied industrial slot
                    if (state.slotsOcupados && state.slotsOcupados[featId]) {
                      return '#10b981'; // Emerald highlight for completed industry
                    }

                    // Check if municipality is currently under construction
                    const isBuilding = (state.construcoesEmAndamento || []).some(o => String(o.municipioId) === featId);
                    if (isBuilding) {
                      return '#f59e0b'; // Amber highlight for under construction
                    }

                    const regionIdx = getMuniRegionIndex(feature, pathGenerator, [400, 300], 800, 600);
                    const muniModel = municipalities[regionIdx] || municipalities[0];
                    const mApp = localMunicipalApprovals[featId] ?? muniModel.initialApproval;
                    if (mApp >= 55) return '#059669';
                    if (mApp >= 45) return '#d97706';
                    return '#e11d48';
                  };

                  return (
                    <svg viewBox="0 0 800 600" className="w-full h-full bg-transparent">
                      <g
                        style={{
                          transform: `translate(${statePan.x}px, ${statePan.y}px) scale(${stateZoom})`,
                          transformOrigin: '400px 300px',
                          transition: isDraggingStateMap ? 'none' : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
                        }}
                      >
                        {stateGeoJson.features.map((feature: any, idx: number) => {
                          const d = pathGenerator(feature);
                          if (!d || d.includes('NaN')) return null;
                          const featId = String(feature.properties?.id || feature.id || feature.properties?.codarea || feature.properties?.name || feature.properties?.nome || `feat_${idx}`);
                          const isSelected = selectedMunicipalityId && selectedMunicipalityId === featId;
                          const ocupado = state.slotsOcupados && state.slotsOcupados[featId];
                          
                          let cx = 0, cy = 0;
                          if (ocupado) {
                            const centroid = pathGenerator.centroid(feature);
                            if (centroid) {
                              [cx, cy] = centroid;
                            }
                          }
                          
                          return (
                            <g key={featId}>
                              <path
                                d={d}
                                fill={getRegionColor(feature, idx)}
                                stroke={isSelected ? '#ffffff' : '#0f172a'}
                                strokeWidth={isSelected ? 1.8 : 0.6}
                                className="cursor-pointer transition-all hover:opacity-80 hover:stroke-white"
                                onClick={() => handleSelectMunicipality(feature)}
                              />
                              {ocupado && !isNaN(cx) && !isNaN(cy) && (
                                <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
                                  <circle r="5" fill="#022c22" stroke="#10b981" strokeWidth="1" />
                                  <text fill="#34d399" fontSize="6" fontWeight="bold" textAnchor="middle" dominantBaseline="central" fontFamily="monospace">
                                    {ocupado.nivel || 1}
                                  </text>
                                </g>
                              )}
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                  );
                })()}
              </div>
            </div>

            {/* Right Column: Municipality Details & PAC Actions (PainelDetalhesRegiao) */}
            <PainelDetalhesRegiao
              state={state}
              onUpdateGameState={onUpdateGameState}
              activeSelectedState={activeSelectedState}
              selectedMunicipalityId={selectedMunicipalityId}
              stateGeoJson={stateGeoJson}
              muniMetadata={muniMetadata}
              muniSearchTerm={muniSearchTerm}
              setMuniSearchTerm={setMuniSearchTerm}
              handleSelectMunicipality={handleSelectMunicipality}
              localMunicipalApprovals={localMunicipalApprovals}
              setLocalMunicipalApprovals={setLocalMunicipalApprovals}
              localMunicipalAlignments={localMunicipalAlignments}
              setLocalMunicipalAlignments={setLocalMunicipalAlignments}
              showLocalToast={showLocalToast}
              onOpenBuildModal={() => setIsBuildModalOpen(true)}
              onBackToCountry={() => setMapLevel("country")}
              statePathGenerator={statePathGenerator}
            />
          </div>
        );
        })() : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SVG Map Canvas (7 cols on large screens) */}
            <div className="lg:col-span-7 bg-slate-950/90 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[480px]">
              {/* Background Map Grid Effect */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

              {/* Compass Rose / North Indicator */}
              <div className="absolute top-3 left-3 bg-slate-900/90 px-2.5 py-1.5 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center gap-1.5 pointer-events-none z-10">
                <Compass size={14} className="text-emerald-400 animate-spin-slow" />
                <span>Norte Magnético</span>
              </div>

              {/* Interactive Zoom Controls & Navigation Overlays */}
              <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
                {/* Voltar para o Mapa-Múndi Button */}
                <button
                  onClick={() => {
                    sound.playClick();
                    setMapLevel('world');
                    setCountryZoomScale(1);
                  }}
                  className="bg-slate-900/90 hover:bg-slate-850 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl border border-slate-800 text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all shadow-lg cursor-pointer"
                >
                  <Globe2 size={13} className="text-emerald-400 animate-pulse" />
                  <span>Voltar ao Mapa-Múndi</span>
                </button>

                {/* Vertical Divider */}
                <span className="h-5 w-[1px] bg-slate-800" />

                {/* Zoom Controls */}
                <div className="bg-slate-900/90 p-1 rounded-xl border border-slate-800 flex items-center gap-1 shadow-lg">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setCountryZoomScale(prev => Math.min(2.5, prev + 0.25));
                    }}
                    title="Aumentar Zoom"
                    className="w-7 h-7 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-200 hover:text-white flex items-center justify-center font-bold text-xs cursor-pointer transition-colors"
                  >
                    +
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setCountryZoomScale(prev => Math.max(0.75, prev - 0.25));
                    }}
                    title="Diminuir Zoom"
                    className="w-7 h-7 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-200 hover:text-white flex items-center justify-center font-bold text-xs cursor-pointer transition-colors"
                  >
                    -
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setCountryZoomScale(1);
                    }}
                    title="Resetar Zoom"
                    className="px-1.5 h-7 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 flex items-center justify-center text-[9px] font-mono cursor-pointer transition-colors"
                  >
                    100%
                  </button>
                </div>
              </div>

              {/* Heatmap Legend Overlay */}
              <div className="absolute bottom-3 left-3 bg-slate-900/95 p-2 rounded-xl border border-slate-800 text-[10px] space-y-1 pointer-events-none z-10 shadow-lg">
                <span className="font-bold text-slate-400 uppercase block font-mono">
                  Legenda ({getMetricLabel()}):
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span className="text-slate-300">Alta (&gt;55%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span className="text-slate-300">Moderada (45-54%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  <span className="text-slate-300">Baixa (&lt;45%)</span>
                </div>
              </div>

              {/* SVG Interactive Brazil Map */}
              <div 
                onMouseMove={handleMouseMove}
                className="w-full max-w-[560px] aspect-square flex items-center justify-center relative overflow-hidden rounded-xl border border-slate-900/40"
              >
                <svg
                  viewBox="0 0 620 620"
                  className="w-full h-full filter drop-shadow-[0_10px_25px_rgba(0,0,0,0.7)] select-none origin-center"
                  style={{
                    transform: countryFocusTarget
                      ? `translate(${310 - countryFocusTarget.x * countryFocusTarget.scale}px, ${310 - countryFocusTarget.y * countryFocusTarget.scale}px) scale(${countryFocusTarget.scale})`
                      : `scale(${countryZoomScale})`,
                    transformOrigin: '310px 310px',
                    transition: isCountryTransitioning 
                      ? 'transform 0.42s cubic-bezier(0.2, 0.8, 0.2, 1)' 
                      : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                >
                  <defs>
                    {/* Glow filter for selected state */}
                    <filter id="state-glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3.5" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                    <filter id="state-shadow" x="-10%" y="-10%" width="120%" height="120%">
                      <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.4" />
                    </filter>
                  </defs>

                  {/* Dynamic State GeoJSON Paths from fetched source */}
                  {brazilGeoJson && brazilGeoJson.features.map((feature: any, index: number) => {
                    const geoUf = (feature.properties?.sigla || feature.properties?.state || feature.properties?.UF || '').toUpperCase();
                    const st = stateDataList.find(s => s.uf === geoUf);
                    if (!st) return null;

                    const isSelected = selectedStateUf === st.uf;
                    const isHovered = hoveredStateUf === st.uf;
                    const isDimmed = selectedRegionFilter !== 'todos' && st.regiao !== selectedRegionFilter;

                    const dPath = brazilPathGenerator(feature);
                    if (!dPath) return null;

                    // Compute dynamic label coordinates using the real path centroid
                    const centroid = brazilPathGenerator.centroid(feature);
                    const [labelX, labelY] = centroid && !isNaN(centroid[0]) && !isNaN(centroid[1]) ? centroid : [0, 0];

                    return (
                      <g
                        key={st.uf}
                        id={`map-state-${st.uf}`}
                        className="cursor-pointer transition-all duration-150"
                        onClick={() => {
                          handleTransitionToState(st.uf, feature);
                        }}
                        onMouseEnter={() => {
                          setHoveredStateUf(st.uf);
                        }}
                        onMouseLeave={() => {
                          setHoveredStateUf(null);
                        }}
                      >
                        <path
                          d={dPath}
                          fill={st.fillColor}
                          stroke={isSelected ? '#ffffff' : isHovered ? '#38bdf8' : '#090d16'}
                          strokeWidth={isSelected ? 2.5 : isHovered ? 1.8 : 0.8}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          opacity={isDimmed ? 0.22 : 1}
                          filter={isSelected ? 'url(#state-glow)' : 'url(#state-shadow)'}
                          className={`transition-all duration-150 ${
                            isSelected 
                              ? 'brightness-125 saturate-125' 
                              : isHovered 
                                ? 'brightness-110 saturate-110' 
                                : 'hover:brightness-105'
                          }`}
                        />

                        {/* State UF Label placed dynamically at the center of the polygon */}
                        {labelX !== 0 && labelY !== 0 && (
                          <text
                            x={labelX}
                            y={labelY}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={['DF', 'SE', 'AL', 'PB', 'RN', 'ES', 'RJ'].includes(st.uf) ? 8 : 10}
                            fontWeight="900"
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                            fill={isSelected ? '#ffffff' : '#090d16'}
                            stroke={isSelected ? '#090d16' : 'rgba(255,255,255,0.85)'}
                            strokeWidth={isSelected ? 1.8 : 0.6}
                            paintOrder="stroke"
                            pointerEvents="none"
                            opacity={isDimmed ? 0.25 : 1}
                          >
                            {st.uf}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Floating Tooltip when hovering over a state */}
                {activeHoveredState && (() => {
                  const basePib = STATE_BASE_PIB[activeHoveredState.uf] || 50;
                  const pibGrowthFactor = 1 + (state.economia.pibGrowth / 100);
                  const dynamicPib = (basePib * pibGrowthFactor).toFixed(1);
                  
                  // Keep tooltip inside bounds: relative container is 560px wide/high
                  const tooltipX = mousePos.x + 18 > 340 ? mousePos.x - 225 : mousePos.x + 18;
                  const tooltipY = mousePos.y + 18 > 420 ? mousePos.y - 180 : mousePos.y + 18;

                  return (
                    <div 
                      className="absolute bg-slate-950/95 border border-slate-800 rounded-xl p-3 shadow-2xl text-xs space-y-2 pointer-events-none z-50 animate-fadeIn min-w-[210px] backdrop-blur-md"
                      style={{
                        left: `${tooltipX}px`,
                        top: `${tooltipY}px`,
                      }}
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between gap-2.5 pb-1.5 border-b border-slate-850">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] text-amber-400 font-black px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                            {activeHoveredState.uf}
                          </span>
                          <span className="font-cinzel text-xs font-bold text-slate-100">
                            {activeHoveredState.nome}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">
                          {activeHoveredState.regiao.replace('_', '-')}
                        </span>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-1 gap-1.5 text-[11px] font-mono">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">PIB Estimado:</span>
                          <strong className="text-sky-400 font-black">R$ {dynamicPib} Bi</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Aprovação:</span>
                          <strong className="text-emerald-400 font-black">{activeHoveredState.popularidade}%</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Bancada Federal:</span>
                          <strong className="text-cyan-400 font-black">{activeHoveredState.deputadosCount} Dep.</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Capital:</span>
                          <span className="text-slate-300 font-semibold">{activeHoveredState.capital}</span>
                        </div>
                      </div>

                      {/* Governor info */}
                      <div className="pt-1.5 border-t border-slate-850 text-[10px] flex flex-col text-slate-400">
                        <span className="text-slate-500 text-[8px] uppercase font-bold tracking-wider">Liderança Local</span>
                        <span className="text-slate-200 font-semibold mt-0.5 truncate">
                          Gov. {activeHoveredState.governador.nome}
                        </span>
                        <span className="text-slate-500 text-[9px] font-semibold font-mono mt-0.5">
                          Partido: {activeHoveredState.governador.partido} &bull; Afinidade: {activeHoveredState.governador.afinidadeGoverno}%
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* State Dossier / Inspector Panel (5 cols on large screens) */}
            <div className="lg:col-span-5 bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-5 shadow-xl animate-fadeIn">
              {/* Dossier Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl font-mono font-black text-xl flex items-center justify-center border shadow-lg ${activeSelectedState.badgeBg} ${activeSelectedState.badgeText}`}>
                    {activeSelectedState.uf}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-100 font-cinzel">
                        {activeSelectedState.nome}
                      </h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-900 text-slate-400 border border-slate-800">
                        {activeSelectedState.regiao.replace('_', '-')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Capital: <strong className="text-slate-200">{activeSelectedState.capital}</strong> &bull; Bancada: <strong className="text-cyan-300 font-mono">{activeSelectedState.deputadosCount} Deputados</strong>
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                  activeSelectedState.popularidade >= 55 
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-700' 
                    : activeSelectedState.popularidade >= 43 
                      ? 'bg-amber-950 text-amber-300 border-amber-700' 
                      : 'bg-rose-950 text-rose-300 border-rose-700'
                }`}>
                  {activeSelectedState.statusLabel}
                </span>
              </div>

              {/* Popularity & Rejection Meters */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Aprovação Presidencial</span>
                  <div className="flex items-baseline justify-between">
                    <strong className="text-2xl font-mono font-black text-emerald-400">
                      {activeSelectedState.popularidade}%
                    </strong>
                    <TrendingUp size={16} className="text-emerald-400" />
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 mt-1">
                    <div 
                      className="h-full bg-emerald-500 transition-all duration-500" 
                      style={{ width: `${activeSelectedState.popularidade}%` }} 
                    />
                  </div>
                </div>

                <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Rejeição Local Estimada</span>
                  <div className="flex items-baseline justify-between">
                    <strong className="text-2xl font-mono font-black text-rose-400">
                      {activeSelectedState.rejeicao}%
                    </strong>
                    <TrendingDown size={16} className="text-rose-400" />
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 mt-1">
                    <div 
                      className="h-full bg-rose-500 transition-all duration-500" 
                      style={{ width: `${activeSelectedState.rejeicao}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Governor Dossier Card */}
              <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={GOVERNOR_PORTRAITS[activeSelectedState.uf]}
                      name={activeSelectedState.governador.nome}
                      className="w-12 h-12 rounded-xl shadow-md border border-teal-500/40"
                      fallbackIcon="🏛️"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-100 line-clamp-1">
                        Gov. {activeSelectedState.governador.nome}
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        Partido: <strong className="text-cyan-300 font-mono">{activeSelectedState.governador.partido}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Afinidade com o Planalto</span>
                    <strong className={`text-sm font-mono font-bold ${
                      activeSelectedState.governador.afinidadeGoverno >= 70 ? 'text-emerald-400' :
                      activeSelectedState.governador.afinidadeGoverno >= 45 ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {activeSelectedState.governador.afinidadeGoverno}%
                    </strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-800/80">
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                    <span className="text-[10px] text-slate-400 block">Aprovação Estadual do Gov.</span>
                    <strong className="text-slate-200 font-mono text-xs">{activeSelectedState.governador.aprovacaoLocal}%</strong>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                    <span className="text-[10px] text-slate-400 block">Bancada na Câmara</span>
                    <strong className="text-cyan-400 font-mono text-xs">{activeSelectedState.deputadosCount} Deputados</strong>
                  </div>
                </div>
              </div>

              {/* State Federation Action */}
              <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 space-y-2.5">
                <button
                  id="btn-inspecionar-municipios-estado"
                  onClick={() => {
                    sound.playClick();
                    setMapLevel('state');
                    setSelectedMunicipalityId(null);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 font-mono"
                >
                  📍 Inspecionar Municípios de {activeSelectedState.nome}
                </button>
              </div>

              {/* Political Quick Summary */}
              <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                <strong className="text-slate-300 block">Destaque Político:</strong>
                <p>
                  {activeSelectedState.popularidade >= 60 
                    ? `Base eleitoral sólida para a reeleição. A bancada de ${activeSelectedState.deputadosCount} deputados federais de ${activeSelectedState.uf} tende a votar alinhada às pautas do Palácio do Planalto.`
                    : activeSelectedState.popularidade >= 45
                      ? `Estado com eleitorado disputado e voto volátil. Atender a demandas de infraestrutura locais pode destravar votos cruciais no Congresso.`
                      : `Região de forte oposição e cobrança social. Manter diálogo com o governador e entidades de classe é vital para reduzir a rejeição.`}
                </p>
              </div>
            </div>
          </div>
        )
      ) : viewLayout === 'grade' ? (
        /* GRADE DE UFS ALTERNATIVA */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {filteredStates.map(st => (
            <div
              key={st.uf}
              onClick={() => {
                sound.playClick();
                setSelectedStateUf(st.uf);
                setViewLayout('mapa');
              }}
              className={`p-3 rounded-xl border transition-all cursor-pointer shadow-md flex flex-col justify-between space-y-2 ${st.badgeBg} hover:scale-[1.02]`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono font-black text-xs px-2 py-0.5 rounded border bg-slate-950 ${st.badgeText}`}>
                  {st.uf}
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${st.badgeText}`}>
                  {st.statusLabel}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 text-xs line-clamp-1">{st.nome}</h4>
                <p className="text-[10px] text-slate-400 truncate">Gov. {st.governador.nome}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                  <span className="text-slate-400">{metricMode === 'rejeicao' ? 'Rejeição' : 'Aprovação'}</span>
                  <strong className={`font-bold ${st.badgeText}`}>{getMetricValueDisplay(st)}</strong>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full transition-all duration-500 bg-emerald-500" 
                    style={{ 
                      width: `${metricMode === 'rejeicao' ? st.rejeicao : st.popularidade}%`,
                      backgroundColor: st.fillColor
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* CATÁLOGO FEDERAL DO PAC - RENDERIZAÇÃO NA ÁREA CENTRAL */
        <div className="flex-1 w-full h-full overflow-y-auto p-4 sm:p-6 bg-slate-950/90 rounded-2xl border border-slate-800 space-y-5">
          {/* Header do Catálogo Central */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-400">
                <HardHat size={26} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100 font-cinzel">
                  Catálogo de Obras do PAC & Complexo Industrial (37 Indústrias)
                </h3>
                <p className="text-xs text-slate-400 font-sans">
                  Instale projetos estratégicos nos municípios brasileiros para acelerar o PIB, criar empregos e elevar o prestígio político (+15%).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300">
                Orçamento Livre: <strong className="text-emerald-400">R$ {((state.economia?.orcamentoLivre ?? 0) * 1000).toLocaleString('pt-BR')} Mi</strong> (R$ {(state.economia?.orcamentoLivre ?? 0).toFixed(1)} Bi)
              </div>
              <button
                onClick={() => setIsBuildQueueModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-600/40 hover:bg-amber-900/60 text-amber-300 text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Clock size={13} />
                <span>Obras Ativas ({state.construcoesEmAndamento?.length || 0})</span>
              </button>
            </div>
          </div>

          {/* Filtros e Busca */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Campo de Busca */}
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por indústria, produto gerado ou insumo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Categorias Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin pb-1">
              <button
                onClick={() => setBuildCategoryFilter('todos')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer ${
                  buildCategoryFilter === 'todos'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                Todas (37)
              </button>
              {(Object.keys(INDUSTRY_CATEGORIES_INFO) as IndustryCategory[]).map(catKey => {
                const info = INDUSTRY_CATEGORIES_INFO[catKey];
                const count = INDUSTRY_CATALOG.filter(i => i.categoria === catKey).length;
                return (
                  <button
                    key={catKey}
                    onClick={() => setBuildCategoryFilter(catKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      buildCategoryFilter === catKey
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    <span>{info.icone}</span>
                    <span>{info.nome.split('&')[0].trim()} ({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid Responsivo de 4 Colunas para Tela Principal */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full">
            {INDUSTRY_CATALOG
              .filter(ind => {
                if (buildCategoryFilter !== 'todos' && ind.categoria !== buildCategoryFilter) return false;
                if (!searchTerm) return true;
                const s = searchTerm.toLowerCase();
                return (
                  ind.nome.toLowerCase().includes(s) ||
                  ind.produtoFinal.toLowerCase().includes(s) ||
                  ind.insumos.some(ins => ins.toLowerCase().includes(s))
                );
              })
              .map(ind => {
                const costInfo = calculateBuildingCost(ind.tempoConstrucao);
                const custoTotalMi = costInfo.custo / 1_000_000;
                const custoMensalMi = (costInfo.custo / ind.tempoConstrucao) / 1_000_000;

                return (
                  <div
                    key={ind.id}
                    className="min-w-0 w-full overflow-hidden p-4 bg-slate-900 border border-slate-800 rounded-lg flex flex-col justify-between space-y-3 transition-all hover:border-slate-700 shadow-sm"
                  >
                    <div>
                      {/* Topo do Card */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl p-1.5 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
                            {ind.icone}
                          </span>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-100 truncate">{ind.nome}</h4>
                            <span className="text-[10px] font-mono text-emerald-400 font-semibold block truncate">
                              {INDUSTRY_CATEGORIES_INFO[ind.categoria]?.nome.split('&')[0].trim() || 'Indústria'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300 shrink-0">
                          ⏱️ {ind.tempoConstrucao}m
                        </span>
                      </div>

                      {/* Produto & Insumos */}
                      <div className="space-y-1.5 text-[11px] bg-slate-950/80 p-2.5 rounded-lg border border-slate-850">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-slate-400 font-mono text-[10px] shrink-0">Gera:</span>
                          <strong className="text-emerald-300 font-mono text-[11px] truncate">{ind.produtoFinal}</strong>
                        </div>
                        <div className="flex items-start justify-between gap-1 pt-1 border-t border-slate-800/60">
                          <span className="text-slate-400 font-mono text-[10px] shrink-0">Insumos:</span>
                          <span className="text-slate-300 font-mono text-[10px] text-right truncate">
                            {ind.insumos.length > 0 ? ind.insumos.join(', ') : 'Nenhum'}
                          </span>
                        </div>
                      </div>

                      {/* Custos e Multiplicadores */}
                      <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-850 text-[10px] font-mono">
                        <div>
                          <span className="text-slate-500 block">Custo (R$):</span>
                          <strong className="text-slate-200">{costInfo.formatado}</strong>
                          <span className="text-slate-500 block text-[9px]">(R$ {custoMensalMi.toFixed(0)} Mi/mês)</span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-500 block">Multiplicadores:</span>
                          <span className="text-emerald-400 block text-[10px] font-bold">
                            PIB +{((ind.multiplicadores.pib - 1) * 100).toFixed(0)}%
                          </span>
                          <span className="text-cyan-400 block text-[9px]">
                            Emp. +{((ind.multiplicadores.empregos - 1) * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Botão de Ação */}
                    <button
                      onClick={() => {
                        sound.playClick();
                        setMapLevel('state');
                        setViewLayout('mapa');
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <MapPin size={13} />
                      <span className="truncate">Escolher Município no Mapa</span>
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* MODAL: FILA FEDERAL DE OBRAS EM ANDAMENTO */}
      {isBuildQueueModalOpen && (() => {
        const queue = state.construcoesEmAndamento || [];
        const totalMensalMi = queue.reduce((acc, c) => {
          const val = c.custoManutencaoMensal > 1_000_000 
            ? c.custoManutencaoMensal / 1_000_000 
            : c.custoManutencaoMensal * 1000;
          return acc + val;
        }, 0);

        return (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
              {/* Header */}
              <div className="p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-950/80 border border-amber-500/40 text-amber-400">
                    <HardHat size={22} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-100 font-cinzel">
                      Fila Federal de Construções & Obras Ativas ({queue.length})
                    </h3>
                    <p className="text-xs text-slate-400 font-mono">
                      Comprometimento Orçamentário Mensal: <strong className="text-amber-400">R$ {totalMensalMi.toFixed(0)} Mi/mês</strong>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsBuildQueueModalOpen(false)}
                  className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto max-h-[calc(85vh-140px)] scrollbar-thin space-y-3">
                {queue.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Factory size={40} className="mx-auto text-slate-600 animate-pulse" />
                    <h4 className="text-sm font-bold text-slate-300 font-mono">Nenhuma Obra Ativa na Fila</h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Selecione qualquer município no mapa estadual e instale uma indústria no seu Slot Municipal para impulsionar a economia regional e a aprovação local (+15%).
                    </p>
                  </div>
                ) : (
                  queue.map(item => {
                    const ind = INDUSTRY_CATALOG_MAP[item.tipoIndustriaId];
                    const tempoTotal = ind?.tempoConstrucao || 4;
                    const progresso = Math.max(0, Math.min(100, Math.round(((tempoTotal - item.mesesRestantes) / tempoTotal) * 100)));
                    const custoMi = (item.custoManutencaoMensal > 1_000_000
                      ? item.custoManutencaoMensal / 1_000_000
                      : item.custoManutencaoMensal * 1000).toFixed(0);

                    return (
                      <div
                        key={item.id}
                        className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                              {ind?.icone || '🏗️'}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-slate-100">{item.nomeIndustria}</h4>
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                                  {item.uf}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400">
                                Município: <strong className="text-slate-200">{item.nomeMunicipio}</strong> &middot; Microrregião: {item.microrregiaoNome || item.microrregiaoId}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/60 px-2 py-1 rounded border border-amber-700/50">
                              {item.mesesRestantes} {item.mesesRestantes === 1 ? 'mês restante' : 'meses restantes'}
                            </span>
                            <span className="block text-[10px] font-mono text-slate-400 mt-1">
                              R$ {custoMi} Mi/mês
                            </span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                            <span>Progresso da Obra</span>
                            <span className="text-amber-300 font-bold">{progresso}%</span>
                          </div>
                          <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                            <div 
                              className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-500"
                              style={{ width: `${Math.max(10, progresso)}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-850">
                          <span>Gera: <strong className="text-emerald-300">{item.produtoFinal}</strong></span>
                          <span className="text-emerald-400 font-bold">Ao concluir: +15% de aprovação e PIB regional</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
