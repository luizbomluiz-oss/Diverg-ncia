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
  
  const headVariants = ['afro', 'bangs', 'bangs2', 'bun', 'cornrows', 'dreads1', 'flatTop', 'grayBun', 'grayMedium', 'grayShort', 'long', 'medium1', 'noHair1', 'noHair3', 'pomp', 'shaved1', 'short1', 'short2', 'short3', 'short4', 'short5'];
  
  let headVariant = dna?.headVariant;
  if (!headVariant && dna?.hairStyle) {
    if (typeof dna.hairStyle === 'string' && headVariants.includes(dna.hairStyle)) {
      headVariant = dna.hairStyle;
    } else if (typeof dna.hairStyle === 'number') {
      headVariant = headVariants[(Number(dna.hairStyle) - 1) % headVariants.length];
    } else {
      headVariant = String(dna.hairStyle);
    }
  }
  if (!headVariant) headVariant = 'short1';

  let accessoriesVariant = dna?.accessoriesVariant;
  if (!accessoriesVariant && dna?.eyewear && dna.eyewear !== 'nenhum') {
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
  const accessoriesProbability = accessoriesVariant && accessoriesVariant !== 'nenhum' ? 100 : 15;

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
  if (facialHairVariant === 'nenhum') facialHairVariant = undefined;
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
  if (facialHairVariant && facialHairMap[String(facialHairVariant)]) {
    facialHairVariant = facialHairMap[String(facialHairVariant)];
  }

  const skinHex = dna?.skinColor ? SKIN_PALETTES[dna.skinColor]?.base?.replace('#', '') : undefined;
  const hairHex = dna?.hairColor ? HAIR_COLOR_PALETTES[dna.hairColor]?.base?.replace('#', '') : undefined;
  const clothingHex = dna?.suitColor ? dna.suitColor.replace('#', '') : undefined;

  let url = `https://api.dicebear.com/10.x/open-peeps/svg?seed=${seed}`;
  if (headVariant) url += `&headVariant=${headVariant}`;
  if (accessoriesVariant && accessoriesVariant !== 'nenhum') {
    url += `&accessoriesVariant=${accessoriesVariant}&accessoriesProbability=100`;
  } else {
    url += `&accessoriesProbability=15&accessoriesVariant=glasses,glasses2,glasses3,glasses4,glasses5,sunglasses`;
  }
  if (expressionVariant) url += `&expressionVariant=${expressionVariant}`;
  if (facialHairVariant) {
    url += `&facialHairVariant=${facialHairVariant}`;
  } else {
    url += `&facialHairVariant=chin,full,full2,full3,full4,goatee1,goatee2,moustache1,moustache2,moustache3,moustache4,moustache5,moustache6,moustache7,moustache9`;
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

  const eyewearList: EyewearType[] = ['nenhum', 'oculos_grau', 'oculos_redondo', 'oculos_fino'];
  const eyewear = eyewearList[absHash % eyewearList.length];

  const suitStyles: SuitStyleType[] = ['terno_classico', 'terno_moderno', 'terno_colete', 'traje_gala'];
  const suitStyle = suitStyles[absHash % suitStyles.length];

  const attire = getPartyAttireColors(partyId);

  return {
    gender,
    skinColor,
    hairStyle,
    hairColor,
    eyewear,
    suitStyle,
    suitColor: attire.suitColor,
    tieColor: attire.tieColor,
    shirtColor: attire.shirtColor,
    background: 'azul_oficial',
    facialHair: gender === 'masculino' && absHash % 4 === 0 ? 'bigode' : 'nenhum',
    expression: absHash % 3 === 0 ? 'sorriso' : 'confiante',
    age,
    pinBadge: true,
    presidentialSash: absHash % 5 === 0,
  };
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
