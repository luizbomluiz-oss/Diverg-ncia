/**
 * Motor Fotorrealista de Montagem em Camadas (Retratos Oficiais de Estado)
 * Separa o retrato em camadas fotorrealistas: Base Facial, Textura de Idade/Pele,
 * Traje Executivo/Terno, Penteado, Óculos, Faixa Presidencial e Insígnias.
 */

import { Ideology } from '../types';

export type SkinToneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type HairStyleId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16;
export type HairColor = 'preto' | 'castanho' | 'grisalho' | 'calvo' | 'loiro' | 'ruivo' | 'branco';
export type HairColorType = HairColor;
export type EyewearType = 'nenhum' | 'oculos_grau' | 'oculos_leitura' | 'oculos_redondo' | 'oculos_fino' | 'oculos_solar';
export type SuitStyleType = 'terno_classico' | 'terno_moderno' | 'camisa_social' | 'traje_gala' | 'terno_colete' | 'camisa_mangas_dobradas' | 'blazer_casual' | 'toga_solene';
export type BackgroundType = 'gabinete_madeira' | 'plenario_desfocado' | 'bandeira_brasil' | 'parede_neutra' | 'azul_oficial' | 'congresso_esplanada';
export type FacialHairType = 'nenhum' | 'barba_curta' | 'barba_cerrada' | 'bigode' | 'cavanhaque' | 'barba_cheia' | 'barba_lenhador' | 'cavanhaque_bigode';
export type ExpressionType = 'serio' | 'confiante' | 'sorriso' | 'neutro';

export interface PoliticianDNA {
  gender: 'masculino' | 'feminino';
  skinColor: SkinToneId;
  hairStyle: HairStyleId | string;
  hairColor: HairColor;
  eyewear: EyewearType | string;
  suitStyle: SuitStyleType;
  suitColor: string;
  tieColor: string;
  shirtColor: string;
  background: BackgroundType;
  facialHair: FacialHairType | string;
  expression: ExpressionType | string;
  age?: number;
  pinBadge?: boolean;
  presidentialSash?: boolean;
  headVariant?: string;
  accessoriesVariant?: string;
  expressionVariant?: string;
  facialHairVariant?: string;
}

export interface PortraitLayers {
  backgroundUrl: string;
  baseFaceUrl: string;
  suitOverlayUrl: string;
  hairOverlayUrl?: string;
  eyewearOverlayUrl?: string;
  ageFilter: {
    wrinklesIntensity: number; // 0 a 1
    grayscaleHair: boolean;
  };
  customColors: {
    suitHex: string;
    tieHex: string;
    shirtHex: string;
  };
  badges: {
    sash: boolean;
    pin: boolean;
    official: boolean;
  };
}

export interface SkinPalette {
  base: string;
  shadow: string;
  highlight: string;
  lip: string;
}

export const SKIN_PALETTES: Record<SkinToneId, SkinPalette> = {
  1: { base: '#FFE0D0', shadow: '#E2B8A0', highlight: '#FFF3EC', lip: '#D88A80' },
  2: { base: '#F7CEB5', shadow: '#D5A282', highlight: '#FDF0E8', lip: '#C87D72' },
  3: { base: '#E3B18A', shadow: '#BE865E', highlight: '#EFC9AB', lip: '#B56E60' },
  4: { base: '#C88F61', shadow: '#A06B40', highlight: '#D9AA82', lip: '#A0574B' },
  5: { base: '#A36B40', shadow: '#7C4A25', highlight: '#BA865D', lip: '#854236' },
  6: { base: '#7C4524', shadow: '#592E13', highlight: '#995F3B', lip: '#663125' },
  7: { base: '#56301A', shadow: '#3B1E0E', highlight: '#714228', lip: '#4A2117' },
  8: { base: '#391E11', shadow: '#221108', highlight: '#4E2B19', lip: '#30130D' },
};

export const HAIR_COLOR_PALETTES: Record<HairColor, { base: string; highlight: string; shadow: string }> = {
  preto: { base: '#1A1A1E', highlight: '#33333D', shadow: '#0F0F12' },
  castanho: { base: '#4A2E1B', highlight: '#6B4026', shadow: '#30180B' },
  grisalho: { base: '#7D8590', highlight: '#A4ADB5', shadow: '#545B63' },
  calvo: { base: '#4A2E1B', highlight: '#6B4026', shadow: '#30180B' },
  loiro: { base: '#D4AF37', highlight: '#E4BD7A', shadow: '#9E7432' },
  ruivo: { base: '#A04000', highlight: '#C45B32', shadow: '#732A10' },
  branco: { base: '#ECF0F1', highlight: '#FFFFFF', shadow: '#CBD5E1' },
};

// Bancos de fotografias reais divididas por gênero e faixa de idade / tom de pele
const MALE_FACES_BY_TONE: Record<number, string[]> = {
  1: [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=900&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=900&fit=crop&crop=faces',
  ],
  2: [
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&h=900&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&h=900&fit=crop&crop=faces',
  ],
  3: [
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&h=900&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=800&h=900&fit=crop&crop=faces',
  ],
  4: [
    'https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=800&h=900&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&h=900&fit=crop&crop=faces',
  ],
  5: [
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=900&fit=crop&crop=faces',
  ],
  6: [
    'https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=800&h=900&fit=crop&crop=faces',
  ],
  7: [
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&h=900&fit=crop&crop=faces',
  ],
  8: [
    'https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=800&h=900&fit=crop&crop=faces',
  ],
};

const FEMALE_FACES_BY_TONE: Record<number, string[]> = {
  1: [
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=900&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&h=900&fit=crop&crop=faces',
  ],
  2: [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&h=900&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&h=900&fit=crop&crop=faces',
  ],
  3: [
    'https://images.unsplash.com/photo-1594744803329-e58b31de8c5f?w=800&h=900&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&h=900&fit=crop&crop=faces',
  ],
  4: [
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=900&fit=crop&crop=faces',
  ],
  5: [
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&h=900&fit=crop&crop=faces',
  ],
  6: [
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&h=900&fit=crop&crop=faces',
  ],
  7: [
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&h=900&fit=crop&crop=faces',
  ],
  8: [
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&h=900&fit=crop&crop=faces',
  ],
};

export function getPortraitLayers(dna: PoliticianDNA, identifier: string | number): PortraitLayers {
  const seedStr = String(identifier || 'politico');
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash << 5) - hash + seedStr.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);

  const toneList = dna.gender === 'feminino' 
    ? (FEMALE_FACES_BY_TONE[dna.skinColor] || FEMALE_FACES_BY_TONE[3])
    : (MALE_FACES_BY_TONE[dna.skinColor] || MALE_FACES_BY_TONE[3]);

  const baseFaceUrl = toneList[absHash % toneList.length];
  const ageVal = dna.age || 50;
  const wrinklesIntensity = ageVal > 50 ? Math.min(1, (ageVal - 50) / 30) : 0.1;
  const grayscaleHair = dna.hairColor === 'grisalho' || dna.hairColor === 'branco' || ageVal >= 60;

  return {
    backgroundUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&h=900&fit=crop', // Gabinete oficial desfocado
    baseFaceUrl,
    suitOverlayUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&h=400&fit=crop', // Coleção de terno e gravata executiva
    ageFilter: {
      wrinklesIntensity,
      grayscaleHair,
    },
    customColors: {
      suitHex: dna.suitColor || '#1E293B',
      tieHex: dna.tieColor || '#2563EB',
      shirtHex: dna.shirtColor || '#FFFFFF',
    },
    badges: {
      sash: Boolean(dna.presidentialSash),
      pin: Boolean(dna.pinBadge),
      official: true,
    }
  };
}

export function getRealisticPortraitUrl(dna: PoliticianDNA, identifier: string | number): string {
  const layers = getPortraitLayers(dna, identifier);
  return layers.baseFaceUrl;
}

export function getOpenPeepsAvatarUrl(seedInput?: string | number, dna?: PoliticianDNA): string {
  const seed = encodeURIComponent(String(seedInput || 'politico'));
  
  const maleHeadVariants = ['short1', 'short2', 'short3', 'short4', 'short5', 'pomp', 'shaved1', 'afro', 'cornrows', 'dreads1', 'flatTop', 'grayShort', 'medium1', 'noHair1', 'noHair3'];
  const femaleHeadVariants = ['bangs', 'bangs2', 'bun', 'grayBun', 'grayMedium', 'long', 'medium1', 'short1', 'short2', 'short3'];
  
  let headVariant = dna?.headVariant;
  if (!headVariant && dna?.hairStyle) {
    const list = dna.gender === 'feminino' ? femaleHeadVariants : maleHeadVariants;
    if (typeof dna.hairStyle === 'string' && (maleHeadVariants.includes(dna.hairStyle) || femaleHeadVariants.includes(dna.hairStyle))) {
      headVariant = dna.hairStyle;
    } else if (typeof dna.hairStyle === 'number') {
      headVariant = list[(Number(dna.hairStyle) - 1) % list.length];
    } else {
      headVariant = String(dna.hairStyle);
    }
  }
  if (!headVariant) {
    headVariant = dna?.gender === 'feminino' ? 'medium1' : 'short1';
  }

  let accessoriesVariant = dna?.accessoriesVariant;
  if (!accessoriesVariant && dna?.eyewear) {
    if (dna.eyewear === 'nenhum' || dna.eyewear === 'none') {
      accessoriesVariant = 'none';
    } else {
      const eyewearMap: Record<string, string> = {
        oculos_grau: 'glasses',
        oculos_redondo: 'glasses2',
        oculos_leitura: 'glasses3',
        oculos_fino: 'glasses4',
        oculos_solar: 'sunglasses',
        glasses: 'glasses',
        glasses2: 'glasses2',
        glasses3: 'glasses3',
        glasses4: 'glasses4',
        glasses5: 'glasses5',
        sunglasses: 'sunglasses',
      };
      accessoriesVariant = eyewearMap[String(dna.eyewear)] || String(dna.eyewear);
    }
  }

  let expressionVariant = dna?.expressionVariant || dna?.expression;
  const expressionMap: Record<string, string> = {
    confiante: 'calm',
    sorriso: 'smile',
    serio: 'serious',
    neutro: 'calm',
    calm: 'calm',
    concerned: 'concerned',
    contempt: 'contempt',
    driven: 'driven',
    explaining: 'explaining',
    old: 'old',
    serious: 'serious',
    smile: 'smile',
  };
  if (expressionVariant && expressionMap[String(expressionVariant)]) {
    expressionVariant = expressionMap[String(expressionVariant)];
  }
  if (!expressionVariant) expressionVariant = 'calm';

  let facialHairVariant = dna?.facialHairVariant || dna?.facialHair;
  if (facialHairVariant === 'nenhum' || facialHairVariant === 'none') {
    facialHairVariant = 'none';
  } else if (facialHairVariant) {
    const facialHairMap: Record<string, string> = {
      barba_curta: 'chin',
      barba_cerrada: 'full',
      bigode: 'moustache1',
      cavanhaque: 'goatee1',
      barba_cheia: 'full2',
      barba_lenhador: 'full3',
      cavanhaque_bigode: 'goatee2',
      chin: 'chin',
      full: 'full',
      full2: 'full2',
      full3: 'full3',
      full4: 'full4',
      goatee1: 'goatee1',
      goatee2: 'goatee2',
      moustache1: 'moustache1',
      moustache2: 'moustache2',
      moustache3: 'moustache3',
      moustache4: 'moustache4',
      moustache5: 'moustache5',
      moustache6: 'moustache6',
      moustache7: 'moustache7',
      moustache9: 'moustache9',
    };
    facialHairVariant = facialHairMap[String(facialHairVariant)] || String(facialHairVariant);
  }

  const skinHex = dna?.skinColor ? SKIN_PALETTES[dna.skinColor]?.base?.replace('#', '') : undefined;
  const hairHex = dna?.hairColor ? HAIR_COLOR_PALETTES[dna.hairColor]?.base?.replace('#', '') : undefined;
  const clothingHex = dna?.suitColor ? dna.suitColor.replace('#', '') : undefined;

  let url = `https://api.dicebear.com/10.x/open-peeps/svg?seed=${seed}`;
  if (headVariant) url += `&headVariant=${headVariant}`;
  
  if (accessoriesVariant && accessoriesVariant !== 'none' && accessoriesVariant !== 'nenhum') {
    url += `&accessoriesVariant=${accessoriesVariant}&accessoriesProbability=100`;
  } else {
    url += `&accessoriesProbability=0`;
  }

  if (expressionVariant) url += `&expressionVariant=${expressionVariant}`;
  
  if (facialHairVariant && facialHairVariant !== 'none' && facialHairVariant !== 'nenhum' && dna?.gender !== 'feminino') {
    url += `&facialHairVariant=${facialHairVariant}&facialHairProbability=100`;
  } else {
    url += `&facialHairProbability=0`;
  }

  if (skinHex) url += `&skinColor=${skinHex}`;
  if (hairHex) url += `&hairColor=${hairHex}`;
  if (clothingHex) url += `&clothingColor=${clothingHex}`;

  return url;
}

export function getDiceBearAvatarUrl(dna?: PoliticianDNA, identifier?: string | number): string {
  return getOpenPeepsAvatarUrl(identifier, dna);
}

export function generatePoliticianDNA(
  identifier: string | number,
  name?: string,
  partyId?: string,
  genderPref?: 'masculino' | 'feminino',
  agePref?: number
): PoliticianDNA {
  return getDeterministicDNA(identifier, name, partyId, genderPref, agePref);
}

export function getDeterministicDNA(
  identifier: string | number,
  name?: string,
  partyId?: string,
  genderPref?: 'masculino' | 'feminino',
  agePref?: number
): PoliticianDNA {
  const seedStr = String(identifier || name || 'politico');
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash << 5) - hash + seedStr.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);

  const gender = genderPref || (absHash % 2 === 0 ? 'masculino' : 'feminino');
  const skinColor = ((absHash % 8) + 1) as SkinToneId;
  const hairStyle = ((absHash % 16) + 1) as HairStyleId;
  const hairColors: HairColor[] = ['preto', 'castanho', 'grisalho', 'loiro', 'ruivo', 'branco'];
  const hairColor = hairColors[absHash % hairColors.length];
  const age = agePref || (45 + (absHash % 28));

  const maleHeadVariants = ['short1', 'short2', 'short3', 'short4', 'short5', 'pomp', 'grayShort', 'medium1', 'afro', 'flatTop'];
  const femaleHeadVariants = ['bangs', 'bangs2', 'bun', 'grayBun', 'grayMedium', 'long', 'medium1', 'short1'];
  const headVariant = gender === 'feminino'
    ? femaleHeadVariants[absHash % femaleHeadVariants.length]
    : maleHeadVariants[absHash % maleHeadVariants.length];

  const hasGlasses = absHash % 3 === 0;
  const glassesList = ['glasses', 'glasses2', 'glasses3', 'glasses4'];
  const accessoriesVariant = hasGlasses ? glassesList[absHash % glassesList.length] : 'none';
  const eyewear: EyewearType = hasGlasses ? 'oculos_grau' : 'nenhum';

  const maleFacialHairVariants = ['chin', 'full', 'full2', 'goatee1', 'goatee2', 'moustache1'];
  const hasFacialHair = gender === 'masculino' && absHash % 4 === 0;
  const facialHairVariant = hasFacialHair ? maleFacialHairVariants[absHash % maleFacialHairVariants.length] : 'none';
  const facialHair: FacialHairType = hasFacialHair ? 'bigode' : 'nenhum';

  const expressions: ExpressionType[] = ['confiante', 'sorriso', 'serio'];
  const expressionVariants = ['calm', 'smile', 'serious'];
  const expIdx = absHash % expressions.length;

  const suitStyles: SuitStyleType[] = ['terno_classico', 'terno_moderno', 'terno_colete', 'traje_gala'];
  const suitStyle = suitStyles[absHash % suitStyles.length];

  const attire = getPartyAttireColors(partyId);

  return {
    gender,
    skinColor,
    hairStyle,
    headVariant,
    hairColor,
    eyewear,
    accessoriesVariant,
    suitStyle,
    suitColor: attire.suitColor,
    tieColor: attire.tieColor,
    shirtColor: attire.shirtColor,
    background: 'azul_oficial',
    facialHair,
    facialHairVariant,
    expression: expressions[expIdx],
    expressionVariant: expressionVariants[expIdx],
    age,
    pinBadge: true,
    presidentialSash: false,
  };
}

/**
 * Retorna o identificador canônico estável para um prefeito baseado no município e UF
 */
export function getMayorCanonicalId(uf?: string, muniNome?: string, muniId?: string): string {
  if (muniId && muniId.startsWith('pref-')) return muniId;
  const cleanUf = (uf || 'sp').toLowerCase().trim();
  const cleanMuni = (muniNome || 'municipio')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `pref-${cleanUf}-${cleanMuni}`;
}

/**
 * Gera ou recupera o DNA determinístico e 100% estático de um prefeito.
 * Uma vez calculado para um município/prefeito, o resultado é imutável.
 */
export function getMayorStaticDna(muniOrMayor: {
  id?: string;
  municipioId?: string;
  municipioNome?: string;
  nome?: string;
  prefeitoNome?: string;
  uf?: string;
  partido?: string;
  prefeitoPartido?: string;
  dna?: PoliticianDNA;
}): PoliticianDNA {
  if (muniOrMayor.dna && muniOrMayor.dna.headVariant && muniOrMayor.dna.skinColor) {
    return muniOrMayor.dna;
  }

  const uf = muniOrMayor.uf || 'SP';
  const muniNome = muniOrMayor.municipioNome || muniOrMayor.nome || 'Capital';
  const prefNome = muniOrMayor.prefeitoNome || muniOrMayor.nome || 'Prefeito';
  const partido = muniOrMayor.partido || muniOrMayor.prefeitoPartido || 'MDB';
  const canonicalId = getMayorCanonicalId(uf, muniNome, muniOrMayor.id || muniOrMayor.municipioId);

  // Determinação de gênero pelo primeiro nome (heurística comum brasileira)
  const primeiroNome = prefNome.trim().split(' ')[0].toLowerCase();
  const nomesFemininos = ['ana', 'maria', 'paula', 'carla', 'fernanda', 'juliana', 'patricia', 'marta', 'raquel', 'fatima', 'adriana', 'cinthia', 'elizabeth', 'suely', 'luiza', 'mariana', 'aline', 'camila', 'marina', 'simone', 'soraya', 'gleisi', 'erika', 'tabata', 'tabata'];
  const isFemale = nomesFemininos.includes(primeiroNome) || primeiroNome.endsWith('a') && !['lucas', 'alexandre', 'jair', 'elias', 'josé', 'marcelo', 'andré'].includes(primeiroNome);
  const genderPref: 'masculino' | 'feminino' = isFemale ? 'feminino' : 'masculino';

  return getDeterministicDNA(
    `${canonicalId}-${prefNome}-${partido}`,
    prefNome,
    partido,
    genderPref,
    50
  );
}

export function getPartyAttireColors(partyId?: string, _ideology?: Ideology): { suitColor: string; tieColor: string; shirtColor: string } {
  const norm = (partyId || '').toLowerCase();
  let suitColor = '#1E293B';
  let tieColor = '#2563EB';
  const shirtColor = '#FFFFFF';

  if (norm === 'pt' || norm === 'psol' || norm === 'pcdob') {
    suitColor = '#0F172A';
    tieColor = '#DC2626';
  } else if (norm === 'pl' || norm === 'novo') {
    suitColor = '#111827';
    tieColor = norm === 'novo' ? '#EA580C' : '#1E40AF';
  } else if (norm === 'stf') {
    suitColor = '#05070B';
    tieColor = '#FFFFFF';
  }
  return { suitColor, tieColor, shirtColor };
}

export function generateOfflineVectorAvatarDataUrl(
  seedInput?: string | number,
  name?: string,
  partyId?: string,
  dna?: PoliticianDNA
): string {
  const seedStr = String(seedInput || name || 'politico');
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash << 5) - hash + seedStr.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);

  const skinTones = ['#F8D9C0', '#ECC19C', '#DDA876', '#C68B59', '#8D5524', '#553419'];
  const skin = dna?.skinColor && skinTones[dna.skinColor - 1] ? skinTones[dna.skinColor - 1] : skinTones[absHash % skinTones.length];
  
  const hairColors = ['#1C1917', '#44403C', '#78716C', '#D6D3D1', '#292524', '#573010'];
  const hair = dna?.hairColor === 'grisalho' ? '#A8A29E' : dna?.hairColor === 'branco' ? '#E7E5E4' : (hairColors[absHash % hairColors.length]);
  
  const suitColor = dna?.suitColor || (absHash % 2 === 0 ? '#1E293B' : '#0F172A');
  const tieColor = dna?.tieColor || (partyId === 'PT' ? '#DC2626' : partyId === 'PL' ? '#2563EB' : partyId === 'MDB' ? '#059669' : '#D97706');
  
  const initial = (name || seedStr || 'P').trim().charAt(0).toUpperCase();

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="100%" height="100%">
    <defs>
      <linearGradient id="bg_${absHash}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f172a" />
        <stop offset="50%" stop-color="#1e293b" />
        <stop offset="100%" stop-color="#020617" />
      </linearGradient>
      <linearGradient id="suit_${absHash}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${suitColor}" />
        <stop offset="100%" stop-color="#020617" />
      </linearGradient>
    </defs>
    <!-- Background -->
    <rect width="120" height="140" fill="url(#bg_${absHash})" />
    
    <!-- Subtle seal pattern in background -->
    <circle cx="60" cy="55" r="42" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="2" stroke-dasharray="4,4" />
    
    <!-- Neck -->
    <rect x="52" y="68" width="16" height="22" rx="3" fill="${skin}" opacity="0.9" />
    
    <!-- Face / Head -->
    <ellipse cx="60" cy="52" rx="22" ry="26" fill="${skin}" />
    
    <!-- Hair -->
    <path d="M 38 48 C 38 28, 82 28, 82 48 C 82 40, 75 30, 60 30 C 45 30, 38 40, 38 48 Z" fill="${hair}" />
    <path d="M 38 45 Q 35 55 40 60 Q 40 45 44 42 Z" fill="${hair}" />
    <path d="M 82 45 Q 85 55 80 60 Q 80 45 76 42 Z" fill="${hair}" />
    
    <!-- Shoulders / Business Suit -->
    <path d="M 12 140 C 15 95, 38 88, 52 86 L 68 86 C 82 88, 105 95, 108 140 Z" fill="url(#suit_${absHash})" />
    
    <!-- White Dress Shirt Collar -->
    <polygon points="50,86 60,105 70,86 65,86 60,94 55,86" fill="#FFFFFF" />
    <polygon points="44,86 52,86 60,104 46,95" fill="#F8FAFC" />
    <polygon points="76,86 68,86 60,104 74,95" fill="#F8FAFC" />
    
    <!-- Silk Necktie -->
    <polygon points="57,93 63,93 64,128 60,135 56,128" fill="${tieColor}" />
    <polygon points="56,92 64,92 62,99 58,99" fill="${tieColor}" filter="brightness(1.15)" />
    
    <!-- Lapels -->
    <path d="M 38 90 L 52 118 L 46 140 L 26 140 Z" fill="${suitColor}" opacity="0.95" />
    <path d="M 82 90 L 68 118 L 74 140 L 94 140 Z" fill="${suitColor}" opacity="0.95" />
    
    <!-- Eyebrows & Eyes (Minimalist Dignified) -->
    <ellipse cx="50" cy="51" rx="2.5" ry="1.5" fill="#334155" />
    <ellipse cx="70" cy="51" rx="2.5" ry="1.5" fill="#334155" />
    <path d="M 45 46 Q 50 44 55 46" stroke="${hair}" stroke-width="1.8" fill="none" stroke-linecap="round" />
    <path d="M 65 46 Q 70 44 75 46" stroke="${hair}" stroke-width="1.8" fill="none" stroke-linecap="round" />
    
    <!-- Glasses if applicable -->
    ${dna?.eyewear && dna.eyewear !== 'nenhum' ? `
      <rect x="43" y="46" width="13" height="10" rx="3" fill="none" stroke="#94a3b8" stroke-width="1.5" />
      <rect x="64" y="46" width="13" height="10" rx="3" fill="none" stroke="#94a3b8" stroke-width="1.5" />
      <line x1="56" y1="50" x2="64" y2="50" stroke="#94a3b8" stroke-width="1.5" />
    ` : ''}

    <!-- Official Badge Pin on Left Lapel -->
    <circle cx="38" cy="112" r="3.5" fill="#EAB308" stroke="#713F12" stroke-width="0.8" />
    <circle cx="38" cy="112" r="1.5" fill="#15803D" />
  </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PRESET_PORTRAITS = [
  {
    id: 'getulio',
    name: 'Getúlio Vargas (Clássico)',
    description: 'Estilo estadista histórico com terno escuro, bigode tradicional e olhar solene.',
    icon: '🏛️',
    dna: {
      gender: 'masculino' as const,
      skinColor: 3 as SkinToneId,
      hairStyle: 1 as HairStyleId,
      hairColor: 'preto' as HairColor,
      eyewear: 'oculos_grau' as EyewearType,
      suitStyle: 'terno_classico' as SuitStyleType,
      suitColor: '#0F172A',
      tieColor: '#1E40AF',
      shirtColor: '#FFFFFF',
      background: 'azul_oficial' as BackgroundType,
      facialHair: 'bigode' as FacialHairType,
      expression: 'serio' as ExpressionType,
      age: 62,
      pinBadge: true,
      presidentialSash: true,
    }
  },
  {
    id: 'moderno',
    name: 'Líder Contemporâneo',
    description: 'Perfil executivo moderno, terno azul marinho e gravata republicana.',
    icon: '⚖️',
    dna: {
      gender: 'masculino' as const,
      skinColor: 2 as SkinToneId,
      hairStyle: 4 as HairStyleId,
      hairColor: 'grisalho' as HairColor,
      eyewear: 'nenhum' as EyewearType,
      suitStyle: 'terno_moderno' as SuitStyleType,
      suitColor: '#1E293B',
      tieColor: '#2563EB',
      shirtColor: '#FFFFFF',
      background: 'azul_oficial' as BackgroundType,
      facialHair: 'nenhum' as FacialHairType,
      expression: 'confiante' as ExpressionType,
      age: 54,
      pinBadge: true,
    }
  },
  {
    id: 'senhorada',
    name: 'Ministra de Estado',
    description: 'Elegância institucional, alfaiataria de alta autoridade.',
    icon: '🏛️',
    dna: {
      gender: 'feminino' as const,
      skinColor: 3 as SkinToneId,
      hairStyle: 8 as HairStyleId,
      hairColor: 'castanho' as HairColor,
      eyewear: 'oculos_fino' as EyewearType,
      suitStyle: 'terno_classico' as SuitStyleType,
      suitColor: '#111827',
      tieColor: '#DC2626',
      shirtColor: '#FFFFFF',
      background: 'azul_oficial' as BackgroundType,
      facialHair: 'nenhum' as FacialHairType,
      expression: 'confiante' as ExpressionType,
      age: 48,
      pinBadge: true,
    }
  }
];
