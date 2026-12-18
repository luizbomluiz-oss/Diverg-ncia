// src/types/character.ts

// 1. Competências Base do Político (Ilimitadas / Acumuladas)
export interface CharacterStats {
  articulation: number;  // Articulação Política (negociação no Congresso)
  management: number;    // Gestão & Economia (controle de inflação/orçamento)
  charisma: number;      // Carisma & Comunicação (apelo popular e mídia)
  integrity: number;     // Integridade & Ética (resistência a escândalos e STF)
  strategy: number;      // Visão Estratégica
  pragmatism: number;    // Pragmatismo & Bastidores
}

// 2. Definição Completa da Trait
export interface Trait {
  id: string;
  name: string;
  category: 'personality' | 'profession' | 'origin' | 'background' | 'dark' | 'personalidade' | 'etica' | 'gestao' | 'ideologia' | string;
  description: string;
  icon?: string;
  
  // Modificadores Diretos nas Competências (Somados ao atributo base)
  statModifiers?: Partial<CharacterStats>;

  // Efeitos Extras / Regras Especiais
  extraEffects?: {
    amendmentCostMult?: number;    // Multiplicador no custo de emendas
    scandalResistance?: number;   // Chance de abafar investigações (%)
    crisisResilience?: number;     // Resistência a queda de popularidade
    impeachmentRiskMult?: number;  // Multiplicador de risco de impeachment
  };

  effects?: {
    popularSupport?: number;
    congressOpinion?: number;
    stfOpinion?: number;
    marketConfidence?: number;
    impeachmentRisk?: number;
    armedForcesOpinion?: number;
    crisisResilience?: number;
    amendmentCostMult?: number;
    [key: string]: number | undefined;
  };

  // Bússola Política & Personalidade Ideológica da Entidade (Invisível no jogo normal, visível e ajustável no Modo Debug)
  // Eixo Vertical: Positivo (+) = Autoritário | Negativo (-) = Liberal
  pontosAutoritarioLiberal?: number;
  // Eixo Horizontal: Positivo (+) = Esquerda | Negativo (-) = Direita
  pontosEsquerdaDireita?: number;
}
