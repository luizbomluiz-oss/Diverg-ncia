import { GameState, CustomSymbolItem } from '../types';
import customSymbolsJson from '../data/customSymbols.json';

const BASE_SYMBOLS: CustomSymbolItem[] = [
  // 🌟 Virtudes, Honra & Reputação
  { id: 'sym_estrela_ouro', char: '🌟', name: 'Estrela Dourada', category: 'virtude' },
  { id: 'sym_coroa', char: '👑', name: 'Coroa Imperial', category: 'virtude' },
  { id: 'sym_diamante', char: '💎', name: 'Diamante Precioso', category: 'virtude' },
  { id: 'sym_pombal', char: '🕊️', name: 'Pombal da Paz', category: 'virtude' },
  { id: 'sym_balanca', char: '⚖️', name: 'Balança da Justiça', category: 'virtude' },
  { id: 'sym_escudo', char: '🛡️', name: 'Escudo Protetor', category: 'virtude' },
  { id: 'sym_trofeu', char: '🏆', name: 'Troféu de Honra', category: 'virtude' },
  { id: 'sym_medalha', char: '🎖️', name: 'Medalha Mérito', category: 'virtude' },
  { id: 'sym_leao', char: '🦁', name: 'Leão Imperial', category: 'virtude' },
  { id: 'sym_raio', char: '⚡', name: 'Raio de Energia', category: 'virtude' },
  { id: 'sym_aguia', char: '🦅', name: 'Águia Soberana', category: 'virtude' },
  { id: 'sym_sol', char: '☀️', name: 'Sol da República', category: 'virtude' },
  { id: 'sym_florlis', char: '⚜️', name: 'Flor de Lis', category: 'virtude' },
  { id: 'sym_alvo', char: '🎯', name: 'Alvo Certeiro', category: 'virtude' },
  { id: 'sym_pergaminho', char: '📜', name: 'Pergaminho da Lei', category: 'virtude' },
  { id: 'sym_arco', char: '🏹', name: 'Arco do Triunfo', category: 'virtude' },
  { id: 'sym_chave', char: '🗝️', name: 'Chave do Tesouro', category: 'virtude' },
  { id: 'sym_anjo', char: '👼', name: 'Virtude Pura', category: 'virtude' },
  { id: 'sym_chama', char: '🕯️', name: 'Vela da Sabedoria', category: 'virtude' },

  // 🚩 Ideologias, Causas & Pautas
  { id: 'sym_bandeira_vermelha', char: '🚩', name: 'Bandeira Vermelha', category: 'ideologia' },
  { id: 'sym_rosa_trabalhista', char: '🌹', name: 'Rosa Social-Democrata', category: 'ideologia' },
  { id: 'sym_foice_martelo', char: '☭', name: 'Foice e Martelo', category: 'ideologia' },
  { id: 'sym_martelo', char: '🔨', name: 'Martelo Proletário', category: 'ideologia' },
  { id: 'sym_folha_ecologia', char: '🌿', name: 'Ramo Ecológico', category: 'ideologia' },
  { id: 'sym_trigo_agro', char: '🌾', name: 'Espiga do Agro', category: 'ideologia' },
  { id: 'sym_cruz_crista', char: '✝️', name: 'Cruz Cristã', category: 'ideologia' },
  { id: 'sym_igreja', char: '⛪', name: 'Templo / Igreja', category: 'ideologia' },
  { id: 'sym_liberdade', char: '🗽', name: 'Estátua da Liberdade', category: 'ideologia' },
  { id: 'sym_globo', char: '🌍', name: 'Mundo Globalista', category: 'ideologia' },
  { id: 'sym_aperto_maos', char: '🤝', name: 'Aliança e Acordo', category: 'ideologia' },
  { id: 'sym_punho_cerrado', char: '✊', name: 'Punho Popular', category: 'ideologia' },
  { id: 'sym_bandeira_preta', char: '🏴', name: 'Bandeira Libertária', category: 'ideologia' },
  { id: 'sym_coracao_social', char: '❤️', name: 'Coração Solidário', category: 'ideologia' },
  { id: 'sym_arco_iris', char: '🌈', name: 'Diversidade & Pautas', category: 'ideologia' },
  { id: 'sym_estrela_vermelha', char: '⭐️', name: 'Estrela Vermelha', category: 'ideologia' },

  // 💼 Gestão, Economia, Finanças & Produção
  { id: 'sym_pasta', char: '💼', name: 'Pasta Executiva', category: 'gestao' },
  { id: 'sym_grafico_barras', char: '📊', name: 'Gráfico de Gestão', category: 'gestao' },
  { id: 'sym_grafico_alta', char: '📈', name: 'Crescimento PIB', category: 'gestao' },
  { id: 'sym_saco_dinheiro', char: '💰', name: 'Saco de Moedas', category: 'gestao' },
  { id: 'sym_banco', char: '🏦', name: 'Banco Central / Finanças', category: 'gestao' },
  { id: 'sym_fabrica', char: '🏭', name: 'Complexo Fabril', category: 'gestao' },
  { id: 'sym_guindaste', char: '🏗️', name: 'Obras de Infraestrutura', category: 'gestao' },
  { id: 'sym_estrada', char: '🛣️', name: 'Rodovia Federal', category: 'gestao' },
  { id: 'sym_navio', char: '🚢', name: 'Exportação Portuária', category: 'gestao' },
  { id: 'sym_trem', char: '🚄', name: 'Ferrovia de Carga', category: 'gestao' },
  { id: 'sym_trator', char: '🚜', name: 'Mecanização Agrícola', category: 'gestao' },
  { id: 'sym_energia', char: '🔌', name: 'Matriz Energética', category: 'gestao' },
  { id: 'sym_engrenagem', char: '⚙️', name: 'Engrenagem Industrial', category: 'gestao' },
  { id: 'sym_petroleo', char: '⛽', name: 'Petróleo & Commodities', category: 'gestao' },
  { id: 'sym_inovacao', char: '💡', name: 'Ideia & Inovação', category: 'gestao' },
  { id: 'sym_ciencia', char: '🔬', name: 'Pesquisa & Ciência', category: 'gestao' },
  { id: 'sym_computador', char: '💻', name: 'Tecnologia da Informação', category: 'gestao' },
  { id: 'sym_edificios', char: '🏙️', name: 'Metrópole & Comércio', category: 'gestao' },

  // 🏛️ Instituições, Estado, República & Justiça
  { id: 'sym_palacio', char: '🏛️', name: 'Palácio do Congresso / STF', category: 'instituicao' },
  { id: 'sym_edificio_publico', char: '🏢', name: 'Edifício Ministerial', category: 'instituicao' },
  { id: 'sym_viatura', char: '🚓', name: 'Polícia Federal', category: 'instituicao' },
  { id: 'sym_capacete_militar', char: '🪖', name: 'Forças Armadas', category: 'instituicao' },
  { id: 'sym_altifalante', char: '📢', name: 'Comunicação Oficial', category: 'instituicao' },
  { id: 'sym_microfone', char: '🎙️', name: 'Tribuna Plenária', category: 'instituicao' },
  { id: 'sym_caneta_tinteiro', char: '🖋️', name: 'Caneta Presidencial', category: 'instituicao' },
  { id: 'sym_jornal_imprensa', char: '📰', name: 'Imprensa & Mídia', category: 'instituicao' },
  { id: 'sym_urna_eletronica', char: '🗳️', name: 'Urna Eleitoral', category: 'instituicao' },
  { id: 'sym_hospital', char: '🏥', name: 'Saúde Pública / SUS', category: 'instituicao' },
  { id: 'sym_chapeu_graduacao', char: '🎓', name: 'Educação Superior', category: 'instituicao' },
  { id: 'sym_sirene', char: '🚨', name: 'Alerta Institucional', category: 'instituicao' },
  { id: 'sym_marinha', char: '⚓', name: 'Marinha Nacional', category: 'instituicao' },
  { id: 'sym_aviao_fab', char: '✈️', name: 'Força Aérea', category: 'instituicao' },
  { id: 'sym_carimbo', char: '📑', name: 'Decreto Oficial', category: 'instituicao' },

  // ☠️ Obscuro, Conflito, Oposição & Crise
  { id: 'sym_caveira', char: '☠️', name: 'Caveira Fatal', category: 'obscuro' },
  { id: 'sym_rato', char: '🐀', name: 'Rato de Esgoto', category: 'obscuro' },
  { id: 'sym_serpente', char: '🐍', name: 'Serpente Traiçoeira', category: 'obscuro' },
  { id: 'sym_adaga', char: '🗡️', name: 'Adaga nas Costas', category: 'obscuro' },
  { id: 'sym_machado', char: '🪓', name: 'Machado Carrasco', category: 'obscuro' },
  { id: 'sym_bomba', char: '💣', name: 'Bomba-Relógio', category: 'obscuro' },
  { id: 'sym_fogo', char: '🔥', name: 'Incêndio & Crise', category: 'obscuro' },
  { id: 'sym_correntes', char: '⛓️', name: 'Prisão & Cadeia', category: 'obscuro' },
  { id: 'sym_aranha', char: '🕷️', name: 'Aranha Teia', category: 'obscuro' },
  { id: 'sym_mascara', char: '🎭', name: 'Máscara Dupla Face', category: 'obscuro' },
  { id: 'sym_morcego', char: '🦇', name: 'Morcego Escuso', category: 'obscuro' },
  { id: 'sym_sangue', char: '🩸', name: 'Gota de Sangue', category: 'obscuro' },
  { id: 'sym_tornado', char: '🌪️', name: 'Turbulência Política', category: 'obscuro' },
  { id: 'sym_cigarro', char: '🚬', name: 'Articulação de Fumaça', category: 'obscuro' },
  { id: 'sym_dados_jogo', char: '🎲', name: 'Aposta Arriscada', category: 'obscuro' },
  { id: 'sym_luva_boxe', char: '🥊', name: 'Confronto Físico', category: 'obscuro' },

  // 🎨 Símbolos Partidários, Formas & Emblemas
  { id: 'sym_estrela_solid', char: '★', name: 'Estrela Sólida', category: 'partido' },
  { id: 'sym_diamante_azul', char: '🔷', name: 'Losango Azul', category: 'partido' },
  { id: 'sym_diamante_laranja', char: '🔶', name: 'Losango Laranja', category: 'partido' },
  { id: 'sym_circulo_vermelho', char: '🔴', name: 'Círculo Rubro', category: 'partido' },
  { id: 'sym_circulo_azul', char: '🔵', name: 'Círculo Anil', category: 'partido' },
  { id: 'sym_circulo_verde', char: '🟢', name: 'Círculo Verde', category: 'partido' },
  { id: 'sym_circulo_amarelo', char: '🟡', name: 'Círculo Dourado', category: 'partido' },
  { id: 'sym_circulo_roxo', char: '🟣', name: 'Círculo Púrpura', category: 'partido' },
  { id: 'sym_triangulo_up', char: '🔺', name: 'Triângulo Vermelho', category: 'partido' },
  { id: 'sym_quadrado_azul', char: '🟦', name: 'Quadrado Azul', category: 'partido' },
  { id: 'sym_quadrado_verde', char: '🟩', name: 'Quadrado Verde', category: 'partido' },
  { id: 'sym_quadrado_amarelo', char: '🟨', name: 'Quadrado Amarelo', category: 'partido' },
  { id: 'sym_quadrado_vermelho', char: '🟥', name: 'Quadrado Vermelho', category: 'partido' },
  { id: 'sym_v_vitoria', char: '✌️', name: 'V da Vitória', category: 'partido' },
  { id: 'sym_polegar_up', char: '👍', name: 'Polegar Aprovado', category: 'partido' },

  // 🇧🇷 Bandeiras & Nações
  { id: 'sym_bandeira_brasil', char: '🇧🇷', name: 'Bandeira do Brasil', category: 'bandeira' },
  { id: 'sym_bandeira_eua', char: '🇺🇸', name: 'Estados Unidos', category: 'bandeira' },
  { id: 'sym_bandeira_china', char: '🇨🇳', name: 'China', category: 'bandeira' },
  { id: 'sym_bandeira_ue', char: '🇪🇺', name: 'União Europeia', category: 'bandeira' },
  { id: 'sym_bandeira_argentina', char: '🇦🇷', name: 'Argentina', category: 'bandeira' },
  { id: 'sym_bandeira_russia', char: '🇷🇺', name: 'Rússia', category: 'bandeira' },
  { id: 'sym_bandeira_onu', char: '🇺🇳', name: 'Organização das Nações Unidas', category: 'bandeira' },
  { id: 'sym_bandeira_branca', char: '🏳️', name: 'Bandeira Branca', category: 'bandeira' },
  { id: 'sym_bandeira_pirata', char: '🏴‍☠️', name: 'Bandeira Pirata', category: 'bandeira' }
];

export const BUILTIN_SYMBOLS: CustomSymbolItem[] = [
  ...BASE_SYMBOLS,
  ...(Array.isArray(customSymbolsJson) ? (customSymbolsJson as CustomSymbolItem[]) : [])
];

/**
 * Retorna todos os símbolos disponíveis (nativos + customizados salvos no GameState, excluindo deletados)
 */
export function getAllSymbols(state?: GameState): CustomSymbolItem[] {
  const custom = state?.customSymbols || [];
  const all = [...BUILTIN_SYMBOLS, ...custom];
  if (state?.deletedSymbolIds && Array.isArray(state.deletedSymbolIds)) {
    return all.filter(s => !state.deletedSymbolIds!.includes(s.id));
  }
  return all;
}

/**
 * Adiciona um novo símbolo à biblioteca de símbolos do jogo
 */
export function addCustomSymbol(
  state: GameState,
  newSymbol: { char: string; name: string; category?: CustomSymbolItem['category'] }
): GameState {
  const next: GameState = JSON.parse(JSON.stringify(state));
  if (!Array.isArray(next.customSymbols)) {
    next.customSymbols = [];
  }

  const id = `custom_sym_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
  next.customSymbols.push({
    id,
    char: newSymbol.char.trim(),
    name: newSymbol.name.trim() || 'Símbolo Personalizado',
    category: newSymbol.category || 'outro',
    isCustom: true
  });

  return next;
}

/**
 * Remove um símbolo da biblioteca (customizado ou nativo)
 */
export function removeCustomSymbol(state: GameState, symbolId: string): GameState {
  const next: GameState = JSON.parse(JSON.stringify(state));
  if (Array.isArray(next.customSymbols)) {
    next.customSymbols = next.customSymbols.filter(s => s.id !== symbolId);
  }
  if (!next.deletedSymbolIds) next.deletedSymbolIds = [];
  if (!next.deletedSymbolIds.includes(symbolId)) {
    next.deletedSymbolIds.push(symbolId);
  }
  return next;
}

/**
 * Dispara evento global para abrir a Biblioteca de Símbolos no Modo Debug
 */
export function openDebugSymbolLibrary(onSelectCallback?: (symbol: string) => void): void {
  if (typeof window === 'undefined') return;
  const event = new CustomEvent('open-debug-symbol-library', {
    detail: { onSelect: onSelectCallback }
  });
  window.dispatchEvent(event);
}
