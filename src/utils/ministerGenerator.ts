import { Minister, PoliticalParty } from '../types';
import { isCompatible } from './compatibility';

export const generateCongressCandidate = (party: PoliticalParty, pasta: string): Minister | null => {
  const minister: Minister = {
    id: `cong_${party.id}_${Math.floor(Math.random() * 100000)}`,
    pasta: '',
    nome: `${party.liderBancada.split(' ')[0]} (${party.sigla})`,
    perfil: (party.posicaoAtual === 'centrao' ? 'politico_centrao' : 'aliado_raiz') as Minister['perfil'],
    competencia: Math.floor(Math.random() * 40) + 40,
    forcaPolitica: Math.floor(party.deputados / 5) + 5,
    lealdade: 60,
    integridade: Math.floor(Math.random() * 50) + 40,
    foto: '🏛️',
    biografia: `Liderança política do ${party.sigla}. Conhece o funcionamento do Congresso e atua com base nos interesses do partido.`,
    salario: 41650,
    traits: [] as any
  };

  const partyTraits: Record<string, string[]> = {
    'PT': ['sindicalista', 'progressista'],
    'PL': ['conservador', 'ruralista'],
    'MDB': ['centrao'],
  };
  minister.traits = (partyTraits[party.sigla] || ['tecnico']) as any;

  if (!isCompatible(minister as any, pasta)) return null;

  return minister;
};

export const generateOutsiderCandidate = (pasta: string): Minister | null => {
  const names = ['Influenciador', 'Empresário', 'Ativista'];
  const name = names[Math.floor(Math.random() * names.length)];
  const minister: Minister = {
    id: `out_${pasta}_${Math.floor(Math.random() * 1000)}`,
    pasta: '',
    nome: `${name} ${pasta.split(' ')[0]}`,
    perfil: 'empresarial' as Minister['perfil'],
    competencia: Math.floor(Math.random() * 30) + 50,
    forcaPolitica: 5,
    lealdade: 90,
    integridade: Math.floor(Math.random() * 40) + 60,
    foto: '🌟',
    biografia: `Figura pública conhecida fora da política tradicional, traz uma visão disruptiva para o ${pasta}.`,
    salario: 41650,
    traits: ['tecnico'] as any
  };

  if (!isCompatible(minister as any, pasta)) return null;
  return minister;
};

export const generateTechnicalCandidate = (pasta: string): Minister | null => {
  const minister: Minister = {
    id: `tech_${pasta}_${Math.floor(Math.random() * 1000)}`,
    pasta: '',
    nome: `Dr(a). Especialista ${pasta.split(' ')[0]}`,
    perfil: 'tecnico' as Minister['perfil'],
    competencia: Math.floor(Math.random() * 30) + 70,
    forcaPolitica: 2,
    lealdade: 80,
    integridade: Math.floor(Math.random() * 20) + 80,
    foto: '🎓',
    biografia: `Renomado acadêmico com décadas de experiência técnica na área de ${pasta}.`,
    salario: 41650,
    traits: ['tecnico'] as any
  };

  if (!isCompatible(minister as any, pasta)) return null;
  return minister;
};
