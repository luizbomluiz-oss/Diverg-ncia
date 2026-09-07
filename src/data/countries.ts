import { Country } from '../types';

export const INITIAL_COUNTRIES: Record<string, Country> = {
  eua: {
    id: 'eua',
    nome: 'Estados Unidos',
    flagCode: '🇺🇸',
    relacaoDiplomatica: 65, // -100 to 100
    balancaComercial: 12.4, // surplus in USD Billions
    alinhamentoIdeologico: 'liberal',
    poderMilitar: 100,
    sancoesAtivas: false
  },
  china: {
    id: 'china',
    nome: 'China',
    flagCode: '🇨🇳',
    relacaoDiplomatica: 75,
    balancaComercial: 32.8, // huge surplus
    alinhamentoIdeologico: 'esquerda',
    poderMilitar: 95,
    sancoesAtivas: false
  },
  argentina: {
    id: 'argentina',
    nome: 'Argentina',
    flagCode: '🇦🇷',
    relacaoDiplomatica: 55,
    balancaComercial: 3.2,
    alinhamentoIdeologico: 'direita',
    poderMilitar: 45,
    sancoesAtivas: false
  },
  uniao_europeia: {
    id: 'uniao_europeia',
    nome: 'União Europeia',
    flagCode: '🇪🇺',
    relacaoDiplomatica: 70,
    balancaComercial: 8.9,
    alinhamentoIdeologico: 'social_democrata',
    poderMilitar: 85,
    sancoesAtivas: false
  },
  russia: {
    id: 'russia',
    nome: 'Rússia',
    flagCode: '🇷🇺',
    relacaoDiplomatica: 30,
    balancaComercial: -1.5, // deficit (fertilizers import)
    alinhamentoIdeologico: 'direita',
    poderMilitar: 90,
    sancoesAtivas: false
  }
};
