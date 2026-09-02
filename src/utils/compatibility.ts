import { Deputado, Trait } from '../types';

// Define quais traços são estritamente incompatíveis com quais pastas
const INCOMPATIBILIDADE_MAP: Record<string, Trait[]> = {
  'meio_ambiente': ['ruralista'],
  'agronegocio': ['sindicalista', 'progressista'],
  'economia': ['sindicalista'],
  'trabalho': ['liberall', 'ruralista'],
  'saude': ['liberall'],
  'educacao': ['conservador'],
  'infraestrutura': ['sindicalista'],
};

export const isCompatible = (deputado: Deputado | { traits: Trait[] }, pastaId: string): boolean => {
  const incompatibles = INCOMPATIBILIDADE_MAP[pastaId];
  if (!incompatibles) return true; // Se não temos regras para esta pasta, assume compatível

  // Se o deputado tiver algum traço que é incompatível com a pasta, ele é vetado
  return !deputado.traits.some(trait => incompatibles.includes(trait));
};
