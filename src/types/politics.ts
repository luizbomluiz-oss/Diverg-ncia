/**
 * Interpersonal Relationships, Party Loyalty, and Coalition Systems
 * Planalto Simulator / Divergência 2.0
 */

export interface InterpersonalRelations {
  partyLoyalty: number; // 0 to 100: how strictly the entity obeys party/leader orientation
  corporateLoyalty: number; // 0 to 100: institutional rules vs political favor
  personalAffinities: Record<string, number>; // characterId / id -> opinion score (-100 to +100)
}

export interface FactionRelations {
  factionAffinity: Record<string, number>; // partyId -> opinion score (-100 to +100)
}

export interface CoalitionNegotiationResult {
  guaranteedVotes: number;
  betrayalRisk: number; // 0 to 100%
  costMultiplier: number;
  summary: string;
}
