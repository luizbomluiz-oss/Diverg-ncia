/**
 * Numeric Entity IDs & Politician Character Schema
 * Divergência 2.0 / Planalto Simulator
 */

export const PRESET_CHARACTER_IDS = {
  LULA: 1001,
  BOLSONARO: 1002, // Flávio Bolsonaro
  ZEMA: 1003,
  MARCAL: 1004,
  CAIADO: 1005,
  RENAN_SANTOS: 1006,
  CURY: 1007,
  SAMARA_MARTINS: 1008,
  JAIR_BOLSONARO: 1009,
  TEMER: 1010,
  DILMA: 1011,
  FHC: 1012,
  CIRO_GOMES: 1013,
  ALCKMIN: 1014,
  PACHECO: 1015,
  LIRA: 1016,
  BARROSO: 1017,
  MORAES: 1018,
  GONET: 1019
} as const;

export type PresetCharacterKey = keyof typeof PRESET_CHARACTER_IDS;

export interface PoliticianProfile {
  characterId: number;
  titleId?: number; // Numeric Title ID (e.g. 100, 200, 300, 400, 600)
  traits?: string[];
  nome: string;
  sobrenome?: string;
  apelido?: string;
  partidoPadrao: string;
  cargoHistorico: string;
  foto?: string;
}

/**
 * Base Politician Entity with strictly numeric characterId
 */
export interface PoliticianEntity {
  characterId: number; // Numeric unique integer entity ID (e.g. 1001, 204379)
  titleId?: number; // Numeric Title ID (e.g. 100, 200, 300, 400, 600)
  traits?: string[];
  nome: string;
  sobrenome?: string;
  partidoId?: string;
  cargo?: string;
}

/**
 * Slot de ocupação de cargo institucional (Presidência, Câmara, Senado, PGR, STF, Ministérios)
 */
export interface OfficeSlot {
  slotId: string;
  title: string;
  currentOccupantId: number | null; // e.g. 1001 for Lula
  pastOccupants?: number[];
  termStartMonth?: number;
}
