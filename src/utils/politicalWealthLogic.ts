/**
 * Political Wealth Engine (Caixa Pessoal, Dinâmica de Presidências e Escolha de Comissões)
 * Divergência 2.0 / Planalto Simulator
 * 
 * Regras Institucionais:
 * 1. O Caixa Pessoal dos parlamentares e líderes é alimentado por rendimentos, emendas e desvios de corrupção.
 * 2. O membro com maior caixa pessoal assume/mantém a Presidência do Partido.
 * 3. Entre os partidos e parlamentares, quem possui maior musculatura financeira e caixa pessoal
 *    assume a Presidência da Câmara dos Deputados e a Presidência do Senado Federal.
 * 4. A escolha da presidência das Comissões Permanentes (CCJ, CFT, CAPADR, etc.) segue rigorosamente
 *    a ordem decrescente de quem tem mais Caixa Pessoal (1ª escolha escolhe CCJ, 2ª escolhe CFT, etc.).
 */

import { GameState, Deputado, PoliticalParty, ComissaoPermanente, Minister, Governor } from '../types';
import { COMISSOES_PERMANENTES } from '../data/commissions';
import { resolveNumericCharacterId } from './politicianGenerator';
import { PRESET_CHARACTER_IDS } from '../types/politician';
import { SENADORES_DATABASE } from '../data/senadores';
import { syncAllPartiesFinances } from './partyWealthLogic';

/**
 * Retorna ou gera deterministicamente o Caixa Pessoal de uma autoridade/parlamentar (em R$ Milhões).
 */
export function getOrSeedPoliticianCaixaPessoal(entity: any, state?: GameState): number {
  if (!entity) return 5.0;

  if (typeof entity.caixaPessoal === 'number' && entity.caixaPessoal > 0) {
    return Number(entity.caixaPessoal.toFixed(2));
  }

  // Se for preset específico com caixa de largada conhecido
  const nomeLower = (entity.nome || '').toLowerCase();
  if (nomeLower.includes('lira')) {
    entity.caixaPessoal = 42.5;
    return 42.5;
  }
  if (nomeLower.includes('pacheco')) {
    entity.caixaPessoal = 38.0;
    return 38.0;
  }
  if (nomeLower.includes('valdemar')) {
    entity.caixaPessoal = 35.0;
    return 35.0;
  }
  if (nomeLower.includes('gleisi')) {
    entity.caixaPessoal = 22.0;
    return 22.0;
  }
  if (nomeLower.includes('ciro nogueira')) {
    entity.caixaPessoal = 40.0;
    return 40.0;
  }
  if (nomeLower.includes('baleia rossi')) {
    entity.caixaPessoal = 26.5;
    return 26.5;
  }
  if (nomeLower.includes('kassab')) {
    entity.caixaPessoal = 32.0;
    return 32.0;
  }

  // Geração orgânica e consistente baseada em perfil, patrimônio, competência e traços
  let baseCash = 4.0;

  const exp = entity.experiencia || 10;
  const comp = entity.competencia || 50;
  const cadeiras = entity.cadeirasControle || 1;
  const forca = entity.forcaPolitica || 5;

  baseCash += (exp * 0.35) + (comp * 0.04) + (cadeiras * 2.2) + (forca * 0.3);

  const traits = Array.isArray(entity.traits) ? entity.traits : [];
  traits.forEach((t: any) => {
    const tId = typeof t === 'string' ? t.toLowerCase() : (t?.id || '').toLowerCase();
    if (tId.includes('ruralista') || tId.includes('agro')) baseCash += 8.0;
    if (tId.includes('empresarial') || tId.includes('empresario')) baseCash += 12.0;
    if (tId.includes('centrao')) baseCash += 5.5;
    if (tId.includes('corrupt') || tId.includes('dishonorable')) baseCash += 7.0;
    if (tId.includes('pragmatic')) baseCash += 3.0;
    if (tId.includes('tecnico') || tId.includes('technocrat')) baseCash += 1.5;
    if (tId.includes('sindicat')) baseCash += 2.0;
  });

  const finalCash = Number(Math.max(1.5, Math.min(85.0, baseCash)).toFixed(2));
  entity.caixaPessoal = finalCash;
  return finalCash;
}

/**
 * Sincroniza e garante o Caixa Pessoal de todas as entidades ativas do jogo.
 */
export function syncAllEntitiesCaixaPessoal(state: GameState): void {
  if (!state) return;

  if (state.presidente && (typeof state.presidente.caixaPessoal !== 'number' || state.presidente.caixaPessoal <= 0)) {
    state.presidente.caixaPessoal = 12.5;
  }

  if (Array.isArray(state.deputados)) {
    state.deputados.forEach(d => {
      getOrSeedPoliticianCaixaPessoal(d, state);
    });
  }

  if (Array.isArray(state.senadores)) {
    state.senadores.forEach(s => {
      getOrSeedPoliticianCaixaPessoal(s, state);
    });
  }

  if (Array.isArray(state.ministros)) {
    state.ministros.forEach(m => {
      getOrSeedPoliticianCaixaPessoal(m, state);
    });
  }

  if (Array.isArray(state.governadores)) {
    state.governadores.forEach(g => {
      getOrSeedPoliticianCaixaPessoal(g, state);
    });
  }
}

/**
 * Dentro de cada partido, o membro (ou líder histórico) com MAIOR CAIXA PESSOAL
 * é eleito/mantido como Presidente do Partido.
 */
export function syncPartyPresidenciesByWealth(state: GameState): Array<{
  partySigla: string;
  newPresident: string;
  oldPresident?: string;
  caixaPessoal: number;
}> {
  if (!state || !Array.isArray(state.partidos)) return [];
  syncAllEntitiesCaixaPessoal(state);

  const changes: Array<{
    partySigla: string;
    newPresident: string;
    oldPresident?: string;
    caixaPessoal: number;
  }> = [];

  state.partidos.forEach(party => {
    const partyId = party.id.toLowerCase();
    const partySigla = party.sigla.toUpperCase();

    // Reúne todos os membros ativos desse partido (deputados, senadores, ministros)
    const partyDeputies = (state.deputados || []).filter(d => 
      !d.cassadoPeloSTF && (d.partidoId?.toLowerCase() === partyId || d.partido?.toUpperCase() === partySigla)
    );
    const partySenators = (state.senadores || []).filter(s => 
      !s.cassadoPeloSTF && (s.partidoId?.toLowerCase() === partyId || s.partido?.toUpperCase() === partySigla)
    );
    const partyMinisters = (state.ministros || []).filter(m => 
      !m.cassadoPeloSTF && (m.partidoId?.toLowerCase() === partyId || m.partidoSigla?.toUpperCase() === partySigla)
    );

    interface Candidate {
      nome: string;
      cargo: string;
      caixa: number;
      score: number;
      foto?: string;
      characterId?: number;
    }

    const candidates: Candidate[] = [];

    // Se houver presidente de partido histórico registrado
    if (party.presidentePartido) {
      const existingCash = party.liderPatrimonio || getOrSeedPoliticianCaixaPessoal({ nome: party.presidentePartido });
      party.liderPatrimonio = existingCash;
      candidates.push({
        nome: party.presidentePartido,
        cargo: 'Presidente Partidário',
        caixa: existingCash,
        score: existingCash * 1.15 // Vantagem de incumbência institucional
      });
    }

    partyDeputies.forEach(d => {
      const caixa = getOrSeedPoliticianCaixaPessoal(d, state);
      const score = caixa + (d.cadeirasControle || 1) * 2.0 + (d.competencia || 50) * 0.05;
      candidates.push({
        nome: d.nome,
        cargo: 'Deputado Federal',
        caixa,
        score,
        foto: d.foto,
        characterId: d.characterId
      });
    });

    partySenators.forEach(s => {
      const caixa = getOrSeedPoliticianCaixaPessoal(s, state);
      const score = caixa + (s.cadeirasControle || 1) * 3.0 + (s.competencia || 50) * 0.05;
      candidates.push({
        nome: s.nome,
        cargo: 'Senador da República',
        caixa,
        score,
        foto: s.foto,
        characterId: s.characterId
      });
    });

    partyMinisters.forEach(m => {
      const caixa = getOrSeedPoliticianCaixaPessoal(m, state);
      const score = caixa + (m.forcaPolitica || 5) * 0.5 + (m.competencia || 50) * 0.05;
      candidates.push({
        nome: m.nome,
        cargo: 'Ministro de Estado',
        caixa,
        score,
        foto: m.foto,
        characterId: m.characterId
      });
    });

    if (candidates.length === 0) return;

    // Ordena pelo maior score / maior caixa pessoal
    candidates.sort((a, b) => b.score - a.score);
    const topCandidate = candidates[0];

    const oldPresident = party.presidentePartido;
    party.presidentePartido = topCandidate.nome;
    party.liderPatrimonio = topCandidate.caixa;

    // Se o líder for deputado ou senador e o líder de bancada estiver vago, atualiza
    if (!party.liderBancada || partyDeputies.some(d => d.nome === topCandidate.nome)) {
      party.liderBancada = topCandidate.nome;
    }

    if (oldPresident && oldPresident !== topCandidate.nome) {
      changes.push({
        partySigla: party.sigla,
        newPresident: topCandidate.nome,
        oldPresident,
        caixaPessoal: topCandidate.caixa
      });
    }
  });

  return changes;
}

/**
 * Quem tem mais caixa entre os parlamentares/partidos assume a Presidência
 * da Câmara dos Deputados e a Presidência do Senado Federal.
 */
export function syncCongressPresidenciesByWealth(state: GameState): {
  camara: { nome: string; characterId: number; partySigla: string; caixa: number };
  senado: { nome: string; characterId: number; partySigla: string; caixa: number };
} {
  if (!state) {
    return {
      camara: { nome: 'Arthur Lira', characterId: PRESET_CHARACTER_IDS.LIRA, partySigla: 'PP', caixa: 42.5 },
      senado: { nome: 'Rodrigo Pacheco', characterId: PRESET_CHARACTER_IDS.PACHECO, partySigla: 'PSD', caixa: 38.0 }
    };
  }

  syncAllEntitiesCaixaPessoal(state);

  const partiesMap = new Map<string, PoliticalParty>();
  (state.partidos || []).forEach(p => {
    partiesMap.set(p.id.toLowerCase(), p);
    partiesMap.set(p.sigla.toUpperCase(), p);
  });

  // 1. CÂMARA DOS DEPUTADOS: Candidatos ordenados por Caixa Pessoal + Força da Bancada
  const activeDeputies = (state.deputados || []).filter(d => !d.cassadoPeloSTF);
  
  const scoredDeputies = activeDeputies.map(dep => {
    const p = partiesMap.get(dep.partidoId?.toLowerCase() || '') || partiesMap.get(dep.partido?.toUpperCase() || '');
    const partySeats = p?.deputados || 15;
    const partyParallelCash = p?.caixaParalelo || 0;
    const personalCash = getOrSeedPoliticianCaixaPessoal(dep, state);

    // Score composto: Caixa Pessoal (peso 1.2) + Força Financeira do Partido (peso 0.4) + Bancada (peso 0.3)
    const isCurrentPres = state.congresso?.presidenteCamaraOccupantId === dep.characterId || state.congresso?.presidenteCamaraNome === dep.nome;
    const incumbencyBonus = isCurrentPres ? 10.0 : 0.0;

    const totalScore = (personalCash * 1.2) + (partyParallelCash * 0.4) + (partySeats * 0.3) + ((dep.competencia || 50) * 0.05) + incumbencyBonus;

    return {
      dep,
      partySigla: p?.sigla || dep.partido || 'IND',
      personalCash,
      totalScore
    };
  });

  scoredDeputies.sort((a, b) => b.totalScore - a.totalScore);
  const bestDep = scoredDeputies[0] || (activeDeputies[0] ? {
    dep: activeDeputies[0],
    partySigla: 'PP',
    personalCash: 42.5,
    totalScore: 100
  } : null);

  if (bestDep && bestDep.dep) {
    const charId = bestDep.dep.characterId ?? resolveNumericCharacterId(bestDep.dep);
    bestDep.dep.characterId = charId;
    if (state.congresso) {
      state.congresso.presidenteCamaraNome = bestDep.dep.nome;
      state.congresso.presidenteCamaraOccupantId = charId;
    }
    if (state.cargoSlots?.presidenciaCamara) {
      state.cargoSlots.presidenciaCamara.currentOccupantId = charId;
    }
  }

  // 2. SENADO FEDERAL: Candidatos ordenados por Caixa Pessoal + Bancada
  const allSenators = (state.senadores && state.senadores.length > 0) ? state.senadores : SENADORES_DATABASE;
  const activeSenators = allSenators.filter(s => !s.cassadoPeloSTF);

  const scoredSenators = activeSenators.map(sen => {
    const p = partiesMap.get(sen.partidoId?.toLowerCase() || '') || partiesMap.get(sen.partido?.toUpperCase() || '');
    const partySeats = p?.senadores || 5;
    const partyParallelCash = p?.caixaParalelo || 0;
    const personalCash = getOrSeedPoliticianCaixaPessoal(sen, state);

    const isCurrentPres = state.congresso?.presidenteSenadoOccupantId === sen.characterId || state.congresso?.presidenteSenadoNome === sen.nome;
    const incumbencyBonus = isCurrentPres ? 10.0 : 0.0;

    const totalScore = (personalCash * 1.3) + (partyParallelCash * 0.4) + (partySeats * 0.6) + ((sen.competencia || 50) * 0.05) + incumbencyBonus;

    return {
      sen,
      partySigla: p?.sigla || sen.partido || 'PSD',
      personalCash,
      totalScore
    };
  });

  scoredSenators.sort((a, b) => b.totalScore - a.totalScore);
  const bestSen = scoredSenators[0] || (activeSenators[0] ? {
    sen: activeSenators[0],
    partySigla: 'PSD',
    personalCash: 38.0,
    totalScore: 100
  } : null);

  if (bestSen && bestSen.sen) {
    const charId = bestSen.sen.characterId ?? resolveNumericCharacterId(bestSen.sen);
    bestSen.sen.characterId = charId;
    if (state.congresso) {
      state.congresso.presidenteSenadoNome = bestSen.sen.nome;
      state.congresso.presidenteSenadoOccupantId = charId;
    }
    if (state.cargoSlots?.presidenciaSenado) {
      state.cargoSlots.presidenciaSenado.currentOccupantId = charId;
    }
  }

  return {
    camara: {
      nome: bestDep?.dep?.nome || 'Arthur Lira',
      characterId: bestDep?.dep?.characterId || PRESET_CHARACTER_IDS.LIRA,
      partySigla: bestDep?.partySigla || 'PP',
      caixa: bestDep?.personalCash || 42.5
    },
    senado: {
      nome: bestSen?.sen?.nome || 'Rodrigo Pacheco',
      characterId: bestSen?.sen?.characterId || PRESET_CHARACTER_IDS.PACHECO,
      partySigla: bestSen?.partySigla || 'PSD',
      caixa: bestSen?.personalCash || 38.0
    }
  };
}

/**
 * Ordem de Relevância Institucional das Comissões da Câmara dos Deputados
 * As mais cobiçadas (CCJC, CFT, CAPADR, CDE, etc.) são disputadas primeiro por quem tem mais Caixa!
 */
export const COMISSOES_PRESTIGIO_ORDER = [
  'CCJC',   // 1º: Constituição e Justiça (A mais poderosa da Câmara)
  'CFT',    // 2º: Finanças e Tributação (Adequação financeira e tributária)
  'CAPADR', // 3º: Agricultura e Pecuária (Agronegócio e terras)
  'CDE',    // 4º: Desenvolvimento Econômico (Mercado e comércio)
  'CICS',   // 5º: Indústria e Comércio (Parque fabril nacional)
  'CME',    // 6º: Minas e Energia (Petróleo, minérios e energia)
  'CSAUDE', // 7º: Saúde (SUS e orçamentos hospitalares)
  'CE',     // 8º: Educação (Fundeb e universidades)
  'CSPCCO', // 9º: Segurança Pública (Polícias e legislação penal)
  'CREDN',  // 10º: Relações Exteriores e Defesa (Tratados e Forças Armadas)
  'CTRAB',  // 11º: Trabalho e Relações Sindicais
  'CMADS',  // 12º: Meio Ambiente e Transição Verde
  'CDU',    // 13º: Desenvolvimento Urbano e Saneamento
  'CPREV',  // 14º: Previdência e Assistência Social
  'CCOM',   // 15º: Comunicação e Mídias
  'CVT',    // 16º: Viação e Transportes
  'CCTI',   // 17º: Ciência, Tecnologia e Inovação
  'CFFC',   // 18º: Fiscalização Financeira e Controle
  'CDHM',   // 19º: Direitos Humanos e Igualdade
  'CMULHER',// 20º: Direitos da Mulher
  'CPD',    // 21º: Direitos da Pessoa com Deficiência
  'CIDOSO', // 22º: Pessoa Idosa
  'CINDIG', // 23º: Povos Indígenas e Amazônia
  'CTUR',   // 24º: Turismo e Hotelaria
  'CESP',   // 25º: Esporte e Lazer
  'CDC',    // 26º: Defesa do Consumidor
  'CLP',    // 27º: Legislação Participativa
  'CRI',    // 28º: Integração e Desenvolvimento Regional
  'CAPPO',  // 29º: Administração e Serviço Público
  'CCULT'   // 30º: Cultura e Patrimônio
];

/**
 * DISTRIBUIÇÃO E ESCOLHA DE COMISSÕES:
 * Quem tem mais caixa pessoal escolhe primeiro qual comissão quer!
 * Aloca a presidência de cada comissão ao parlamentar/partido conforme o ranking de riqueza pessoal.
 */
export function distributeCommissionsByWealthRank(state: GameState): ComissaoPermanente[] {
  if (!state) return [...COMISSOES_PERMANENTES];

  syncAllEntitiesCaixaPessoal(state);

  const activeDeputies = (state.deputados || []).filter(d => !d.cassadoPeloSTF);
  if (activeDeputies.length === 0) return [...COMISSOES_PERMANENTES];

  const partyColorsMap = new Map<string, string>();
  (state.partidos || []).forEach(p => {
    partyColorsMap.set(p.id.toLowerCase(), p.cor);
    partyColorsMap.set(p.sigla.toUpperCase(), p.cor);
  });

  // Ordena os deputados pelo maior Caixa Pessoal
  const rankedDeputies = [...activeDeputies].sort((a, b) => {
    const cashA = getOrSeedPoliticianCaixaPessoal(a, state);
    const cashB = getOrSeedPoliticianCaixaPessoal(b, state);
    if (cashB !== cashA) return cashB - cashA;
    return (b.competencia || 50) - (a.competencia || 50);
  });

  // Clona comissões base
  const availableComissoes = JSON.parse(JSON.stringify(COMISSOES_PERMANENTES)) as ComissaoPermanente[];
  const finalComissoes: ComissaoPermanente[] = [];
  const chosenSiglas = new Set<string>();

  // Processo de escolha em rodadas: quem tem mais caixa escolhe primeiro a comissão de maior relevância / afinidade
  rankedDeputies.forEach((dep, rankIndex) => {
    if (chosenSiglas.size >= availableComissoes.length) return;

    const depCash = getOrSeedPoliticianCaixaPessoal(dep, state);
    const depTraits = (Array.isArray(dep.traits) ? dep.traits : []).map((t: any) => 
      typeof t === 'string' ? t.toLowerCase() : (t?.id || '').toLowerCase()
    );

    // Identifica preferências temáticas do deputado
    let preferredSigla: string | null = null;

    if (rankIndex === 0 && !chosenSiglas.has('CCJC')) {
      // O 1º colocado com maior caixa do país SEMPRE escolhe a CCJC (Comissão de Constituição e Justiça)
      preferredSigla = 'CCJC';
    } else if (rankIndex === 1 && !chosenSiglas.has('CFT')) {
      // O 2º colocado com maior caixa do país escolhe a CFT (Finanças e Tributação)
      preferredSigla = 'CFT';
    } else {
      // Preferência baseada em traços de perfil e afinidades
      if (depTraits.some(t => t.includes('rural') || t.includes('agro')) && !chosenSiglas.has('CAPADR')) {
        preferredSigla = 'CAPADR';
      } else if (depTraits.some(t => t.includes('empresario') || t.includes('mercado')) && !chosenSiglas.has('CDE')) {
        preferredSigla = 'CDE';
      } else if (depTraits.some(t => t.includes('operario') || t.includes('fabril')) && !chosenSiglas.has('CICS')) {
        preferredSigla = 'CICS';
      } else if (depTraits.some(t => t.includes('seguranca') || t.includes('militar')) && !chosenSiglas.has('CSPCCO')) {
        preferredSigla = 'CSPCCO';
      } else if (depTraits.some(t => t.includes('evangelico')) && !chosenSiglas.has('CPREV')) {
        preferredSigla = 'CPREV';
      } else if (depTraits.some(t => t.includes('profess') || t.includes('educa')) && !chosenSiglas.has('CE')) {
        preferredSigla = 'CE';
      } else if (depTraits.some(t => t.includes('sindicat')) && !chosenSiglas.has('CTRAB')) {
        preferredSigla = 'CTRAB';
      }

      // Se não escolheu por afinidade temática, escolhe a próxima mais cobiçada pela ordem regimental
      if (!preferredSigla) {
        for (const sigla of COMISSOES_PRESTIGIO_ORDER) {
          if (!chosenSiglas.has(sigla)) {
            preferredSigla = sigla;
            break;
          }
        }
      }
    }

    if (!preferredSigla) {
      const fallback = availableComissoes.find(c => !chosenSiglas.has(c.sigla));
      if (fallback) preferredSigla = fallback.sigla;
    }

    if (preferredSigla) {
      const comissaoObj = availableComissoes.find(c => c.sigla === preferredSigla);
      if (comissaoObj) {
        chosenSiglas.add(preferredSigla);
        const partySigla = (dep.partido || dep.partidoId || 'IND').toUpperCase();
        const partyCor = partyColorsMap.get(dep.partidoId?.toLowerCase() || '') || partyColorsMap.get(partySigla) || '#3b82f6';

        comissaoObj.partidoPresidente = partySigla;
        comissaoObj.deputadoPresidenteId = dep.characterId || dep.id;
        comissaoObj.deputadoPresidenteNome = dep.nome;
        comissaoObj.deputadoPresidenteFoto = dep.foto;
        comissaoObj.caixaPresidenteMi = depCash;
        comissaoObj.ordemEscolha = rankIndex + 1;
        comissaoObj.partidoCor = partyCor;

        finalComissoes.push(comissaoObj);
      }
    }
  });

  // Para qualquer comissão remanescente, preenche com os atributos disponíveis
  availableComissoes.forEach(com => {
    if (!chosenSiglas.has(com.sigla)) {
      finalComissoes.push(com);
    }
  });

  state.comissoesPermanentes = finalComissoes;
  return finalComissoes;
}

/**
 * Ciclo Mensal Completo de Poder Financeiro:
 * 1. Sincroniza e garante Caixa Pessoal de todos.
 * 2. Atualiza Presidências Partidárias pelo maior caixa.
 * 3. Atualiza Presidência da Câmara e Senado pelo maior poder de caixa.
 * 4. Distribui e atualiza as Comissões Permanentes na ordem de quem tem mais caixa.
 */
export function processMonthlyPoliticalWealthCycle(state: GameState): {
  updatedState: GameState;
  news: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
} {
  const news: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];
  if (!state) return { updatedState: state, news };

  // 1. Sincroniza Caixa Pessoal de todas as entidades e Caixa dos Partidos
  syncAllEntitiesCaixaPessoal(state);
  syncAllPartiesFinances(state);

  // 2. Presidência dos Partidos (quem tem mais caixa assume a legenda)
  const partyChanges = syncPartyPresidenciesByWealth(state);
  partyChanges.forEach(ch => {
    news.push({
      manchete: `🏛️ COMANDO PARTIDÁRIO: Com musculatura financeira de R$ ${ch.caixaPessoal.toFixed(1)} Mi em caixa pessoal, ${ch.newPresident} consolida a Presidência do ${ch.partySigla}, desbancando ${ch.oldPresident || 'a ala rival'}.`,
      jornal: 'Painel Político & TSE',
      tipo: 'neutra'
    });
  });

  // 3. Presidência da Câmara e do Senado
  const { camara, senado } = syncCongressPresidenciesByWealth(state);

  // 4. Distribuição das Comissões por Caixa Pessoal
  distributeCommissionsByWealthRank(state);

  return { updatedState: state, news };
}
