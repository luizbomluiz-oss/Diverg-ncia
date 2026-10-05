// Utility to fetch official portraits for both Governors, Jurists, and PGR Candidates from Wikipedia REST API

const portraitCache: Record<string, string> =
  typeof window !== 'undefined' && typeof localStorage !== 'undefined'
    ? JSON.parse(localStorage.getItem('wiki_politician_portraits') || '{}')
    : {};

export const POLITICIAN_WIKI_MAP: Record<string, string> = {
  // Congress Leaders
  "Arthur Lira": "Arthur Lira",
  "1016": "Arthur Lira",
  "Rodrigo Pacheco": "Rodrigo Pacheco",
  "1015": "Rodrigo Pacheco",

  // Governors
  SP: "Tarcísio de Freitas",
  MG: "Romeu Zema",
  RJ: "Cláudio Castro",
  RS: "Eduardo Leite",
  PR: "Ratinho Júnior",
  SC: "Jorginho Mello",
  BA: "Jerônimo Rodrigues",
  CE: "Elmano de Freitas",
  PE: "Raquel Lyra",
  PA: "Helder Barbalho",
  MA: "Carlos Brandão",
  GO: "Ronaldo Caiado",
  AM: "Wilson Lima",
  PB: "João Azevêdo",
  RN: "Fátima Bezerra",
  AL: "Paulo Dantas",
  PI: "Rafael Fonteles",
  MT: "Mauro Mendes",
  MS: "Eduardo Riedel",
  ES: "Renato Casagrande",
  SE: "Fábio Mitidieri",
  RO: "Marcos Rocha",
  TO: "Wanderlei Barbosa",
  AC: "Gladson Cameli",
  AP: "Clécio Luís",
  RR: "Antônio Denarium",
  DF: "Ibaneis Rocha",

  // Jurists / Authorities / PGR Candidates
  jur_paulo_gonet: "Paulo Gonet Branco",
  pgr_fora_1: "Paulo Gonet Branco",
  jur_augusto_aras: "Augusto Aras",
  pgr_fora_2: "Augusto Aras",
  pgr_anpr_1: "Luiza Cristina Fonseca Frischeisen",
  pgr_anpr_2: "Mário Luiz Bonsaglia",
  pgr_anpr_3: "Nicolao Dino",
  pgr_fora_3: "Carlos Frederico Santos",
  pgr_fora_4: "Elizeta Maria de Paiva Ramos",
  jur_herman_benjamin: "Herman Benjamin",
  jur_maria_thereza: "Maria Thereza de Assis Moura",
  jur_og_fernandes: "Og Fernandes",
  jur_luis_felipe_salomao: "Luis Felipe Salomão",
  jur_mauro_campbell: "Mauro Campbell Marques",
  jur_benedito_goncalves: "Benedito Gonçalves",
  jur_rogerio_schietti: "Rogério Schietti Cruz",
  jur_reynaldo_soares: "Reynaldo Soares da Fonseca",
  jur_sebastiao_reis: "Sebastião Reis Júnior",
  jur_laurita_vaz: "Laurita Vaz",
  jur_joao_otavio_noronha: "João Otávio de Noronha",
  jur_daniela_teixeira: "Daniela Teixeira",
  jur_paulo_sergio_domingues: "Paulo Sérgio Domingues",
  jur_messod_azulay: "Messod Azulay Neto",
  jur_rosa_weber: "Rosa Weber",
  jur_ricardo_lewandowski: "Ricardo Lewandowski",
  jur_celso_mello: "Celso de Mello",
  jur_marco_aurelio: "Marco Aurélio Mello",
  jur_joaquim_barbosa: "Joaquim Barbosa",
  jur_ayres_britto: "Ayres Britto",
  jur_ellen_gracie: "Ellen Gracie",
  jur_raquel_dodge: "Raquel Dodge",
  jur_rodrigo_janot: "Rodrigo Janot",
  jur_nicolao_dino: "Nicolao Dino",
  jur_ela_wiecko: "Ela Wiecko",
  jur_deltan_dallagnol: "Deltan Dallagnol",
  jur_jorge_messias: "Jorge Messias",
  jur_vinicius_carvalho: "Vinícius de Carvalho",
  jur_bruno_dantas: "Bruno Dantas",
  jur_vital_rego: "Vital do Rêgo",
  jur_antonio_anastasia: "Antonio Anastasia",
  jur_lenio_streck: "Lenio Streck",
  jur_miguel_reale_jr: "Miguel Reale Júnior",
  jur_kakay: "Antônio Carlos de Almeida Castro",
  jur_carol_proner: "Carol Proner",
  jur_sergio_moro: "Sérgio Moro",
  jur_marcelo_bretas: "Marcelo Bretas",
  jur_thompson_flores: "Carlos Eduardo Thompson Flores"
};

// Explicit official portraits of authorities
export const EXPLICIT_PORTRAITS: Record<string, string> = {
  jur_paulo_gonet: "/photos/paulo_gonet.jpg",
  pgr_fora_1: "/photos/paulo_gonet.jpg",
  "Paulo Gonet Branco": "/photos/paulo_gonet.jpg",
  "Dr. Paulo Gustavo Gonet Branco": "/photos/paulo_gonet.jpg",
  "Arthur Lira": "/photos/arthur_lira.jpg",
  "1016": "/photos/arthur_lira.jpg",
  "dep_160541": "/photos/arthur_lira.jpg",
  "160541": "/photos/arthur_lira.jpg",
  "Rodrigo Pacheco": "/photos/rodrigo_pacheco.jpg",
  "1015": "/photos/rodrigo_pacheco.jpg",
  "sen_5558": "/photos/rodrigo_pacheco.jpg",
  "5558": "/photos/rodrigo_pacheco.jpg",
  "2001": "/photos/rodrigo_pacheco.jpg",

  // Autoridades do Ministério Público Federal & Candidatos PGR
  pgr_anpr_1: "/photos/luiza_frischeisen.jpg",
  "Luiza Cristina Fonseca Frischeisen": "/photos/luiza_frischeisen.jpg",
  "Dra. Luiza Cristina Fonseca Frischeisen": "/photos/luiza_frischeisen.jpg",

  pgr_anpr_2: "/photos/mario_bonsaglia.jpg",
  "Mário Luiz Bonsaglia": "/photos/mario_bonsaglia.jpg",
  "Dr. Mário Luiz Bonsaglia": "/photos/mario_bonsaglia.jpg",

  pgr_anpr_3: "/photos/nicolao_dino.jpg",
  "Nicolao Dino": "/photos/nicolao_dino.jpg",
  "Dr. Nicolao Dino de Castro e Costa Neto": "/photos/nicolao_dino.jpg",

  pgr_fora_2: "/photos/augusto_aras.jpg",
  "Augusto Aras": "/photos/augusto_aras.jpg",
  "Dr. Antônio Augusto Brandão de Aras": "/photos/augusto_aras.jpg",

  pgr_fora_3: "/photos/carlos_frederico.jpg",
  "Carlos Frederico Santos": "/photos/carlos_frederico.jpg",
  "Dr. Carlos Frederico Santos": "/photos/carlos_frederico.jpg",

  pgr_fora_4: "/photos/elizeta_ramos.jpg",
  "Elizeta Maria de Paiva Ramos": "/photos/elizeta_ramos.jpg",
  "Dra. Elizeta Maria de Paiva Ramos": "/photos/elizeta_ramos.jpg",

  // Governadores (UFs, IDs canônicos, CharacterIds e Nomes completos)
  SP: "/photos/tarcisio_freitas.jpg",
  "Tarcísio de Freitas": "/photos/tarcisio_freitas.jpg",
  "gov-sp": "/photos/tarcisio_freitas.jpg",
  "6001": "/photos/tarcisio_freitas.jpg",

  MG: "/photos/romeu_zema.jpg",
  "Romeu Zema": "/photos/romeu_zema.jpg",
  "gov-mg": "/photos/romeu_zema.jpg",
  "6003": "/photos/romeu_zema.jpg",

  RJ: "/photos/claudio_castro.jpg",
  "Cláudio Castro": "/photos/claudio_castro.jpg",
  "gov-rj": "/photos/claudio_castro.jpg",
  "6002": "/photos/claudio_castro.jpg",

  RS: "/photos/eduardo_leite.jpg",
  "Eduardo Leite": "/photos/eduardo_leite.jpg",
  "gov-rs": "/photos/eduardo_leite.jpg",
  "6005": "/photos/eduardo_leite.jpg",

  PR: "/photos/ratinho_junior.jpg",
  "Ratinho Junior": "/photos/ratinho_junior.jpg",
  "Ratinho Júnior": "/photos/ratinho_junior.jpg",
  "gov-pr": "/photos/ratinho_junior.jpg",
  "6006": "/photos/ratinho_junior.jpg",

  SC: "/photos/jorginho_mello.jpg",
  "Jorginho Mello": "/photos/jorginho_mello.jpg",
  "gov-sc": "/photos/jorginho_mello.jpg",
  "6007": "/photos/jorginho_mello.jpg",

  BA: "/photos/jeronimo_rodrigues.jpg",
  "Jerônimo Rodrigues": "/photos/jeronimo_rodrigues.jpg",
  "gov-ba": "/photos/jeronimo_rodrigues.jpg",
  "6008": "/photos/jeronimo_rodrigues.jpg",

  CE: "/photos/elmano_freitas.jpg",
  "Elmano de Freitas": "/photos/elmano_freitas.jpg",
  "gov-ce": "/photos/elmano_freitas.jpg",
  "6009": "/photos/elmano_freitas.jpg",

  PE: "/photos/raquel_lyra.jpg",
  "Raquel Lyra": "/photos/raquel_lyra.jpg",
  "gov-pe": "/photos/raquel_lyra.jpg",
  "6010": "/photos/raquel_lyra.jpg",

  PA: "/photos/helder_barbalho.jpg",
  "Helder Barbalho": "/photos/helder_barbalho.jpg",
  "gov-pa": "/photos/helder_barbalho.jpg",
  "6011": "/photos/helder_barbalho.jpg",

  MA: "/photos/carlos_brandao.jpg",
  "Carlos Brandão": "/photos/carlos_brandao.jpg",
  "gov-ma": "/photos/carlos_brandao.jpg",
  "6012": "/photos/carlos_brandao.jpg",

  GO: "/photos/ronaldo_caiado.jpg",
  "Ronaldo Caiado": "/photos/ronaldo_caiado.jpg",
  "gov-go": "/photos/ronaldo_caiado.jpg",
  "6013": "/photos/ronaldo_caiado.jpg",

  AM: "/photos/wilson_lima.jpg",
  "Wilson Lima": "/photos/wilson_lima.jpg",
  "gov-am": "/photos/wilson_lima.jpg",
  "6014": "/photos/wilson_lima.jpg",

  PB: "/photos/joao_azevedo.jpg",
  "João Azevêdo": "/photos/joao_azevedo.jpg",
  "gov-pb": "/photos/joao_azevedo.jpg",
  "6015": "/photos/joao_azevedo.jpg",

  RN: "/photos/fatima_bezerra.jpg",
  "Fátima Bezerra": "/photos/fatima_bezerra.jpg",
  "gov-rn": "/photos/fatima_bezerra.jpg",
  "6016": "/photos/fatima_bezerra.jpg",

  AL: "/photos/paulo_dantas.jpg",
  "Paulo Dantas": "/photos/paulo_dantas.jpg",
  "gov-al": "/photos/paulo_dantas.jpg",
  "6017": "/photos/paulo_dantas.jpg",

  PI: "/photos/rafael_fonteles.jpg",
  "Rafael Fonteles": "/photos/rafael_fonteles.jpg",
  "gov-pi": "/photos/rafael_fonteles.jpg",
  "6018": "/photos/rafael_fonteles.jpg",

  MT: "/photos/mauro_mendes.jpg",
  "Mauro Mendes": "/photos/mauro_mendes.jpg",
  "gov-mt": "/photos/mauro_mendes.jpg",
  "6019": "/photos/mauro_mendes.jpg",

  MS: "/photos/eduardo_riedel.jpg",
  "Eduardo Riedel": "/photos/eduardo_riedel.jpg",
  "gov-ms": "/photos/eduardo_riedel.jpg",
  "6020": "/photos/eduardo_riedel.jpg",

  ES: "/photos/renato_casagrande.jpg",
  "Renato Casagrande": "/photos/renato_casagrande.jpg",
  "gov-es": "/photos/renato_casagrande.jpg",
  "6004": "/photos/renato_casagrande.jpg",

  SE: "/photos/fabio_mitidieri.jpg",
  "Fábio Mitidieri": "/photos/fabio_mitidieri.jpg",
  "gov-se": "/photos/fabio_mitidieri.jpg",
  "6021": "/photos/fabio_mitidieri.jpg",

  RO: "/photos/marcos_rocha.jpg",
  "Marcos Rocha": "/photos/marcos_rocha.jpg",
  "gov-ro": "/photos/marcos_rocha.jpg",
  "6022": "/photos/marcos_rocha.jpg",

  TO: "/photos/wanderlei_barbosa.jpg",
  "Wanderlei Barbosa": "/photos/wanderlei_barbosa.jpg",
  "gov-to": "/photos/wanderlei_barbosa.jpg",
  "6023": "/photos/wanderlei_barbosa.jpg",

  AC: "/photos/gladson_cameli.jpg",
  "Gladson Cameli": "/photos/gladson_cameli.jpg",
  "gov-ac": "/photos/gladson_cameli.jpg",
  "6024": "/photos/gladson_cameli.jpg",

  AP: "/photos/clecio_luis.jpg",
  "Clécio Luís": "/photos/clecio_luis.jpg",
  "gov-ap": "/photos/clecio_luis.jpg",
  "6025": "/photos/clecio_luis.jpg",

  RR: "/photos/antonio_denarium.jpg",
  "Antônio Denarium": "/photos/antonio_denarium.jpg",
  "gov-rr": "/photos/antonio_denarium.jpg",
  "6026": "/photos/antonio_denarium.jpg",

  DF: "/photos/ibaneis_rocha.jpg",
  "Ibaneis Rocha": "/photos/ibaneis_rocha.jpg",
  "gov-df": "/photos/ibaneis_rocha.jpg",
  "6027": "/photos/ibaneis_rocha.jpg"
};

// Force clear stale cache for Paulo Gonet and Congress leaders if present
['Paulo Gonet Branco', 'Arthur Lira', 'Rodrigo Pacheco', '1016', '1015', 'dep_160541'].forEach(key => {
  if (portraitCache[key]) {
    delete portraitCache[key];
  }
});
if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  localStorage.setItem('wiki_politician_portraits', JSON.stringify(portraitCache));
}

export async function fetchPoliticianPortrait(keyOrName: string | number | undefined | null): Promise<string> {
  if (!keyOrName) return 'https://ui-avatars.com/api/?name=Politico&background=0f172a&color=fbbf24&size=250&bold=true';
  const strKey = String(keyOrName);
  if (EXPLICIT_PORTRAITS[strKey]) {
    return EXPLICIT_PORTRAITS[strKey];
  }

  const searchName = POLITICIAN_WIKI_MAP[strKey] || POLITICIAN_WIKI_MAP[strKey.toUpperCase()] || strKey;
  if (EXPLICIT_PORTRAITS[searchName]) {
    return EXPLICIT_PORTRAITS[searchName];
  }

  if (portraitCache[searchName]) {
    return portraitCache[searchName];
  }

  try {
    const res = await fetch(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(searchName)}`, {
      headers: {
        'Accept': 'application/json'
      }
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.thumbnail?.source) {
        portraitCache[searchName] = data.thumbnail.source;
        localStorage.setItem('wiki_politician_portraits', JSON.stringify(portraitCache));
        return data.thumbnail.source;
      }
    }
  } catch (_err) {
    // Wikipedia fetch falhou de forma controlada; recorre aos retratos locais / fallbacks
  }

  // Fallback to UI Avatars if wikipedia fails
  const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(searchName)}&background=0f172a&color=fbbf24&size=250&bold=true`;
  portraitCache[searchName] = fallback;
  return fallback;
}

export function getCachedPoliticianPortrait(keyOrName: string | number | undefined | null): string {
  if (!keyOrName) return 'https://ui-avatars.com/api/?name=Politico&background=0f172a&color=fbbf24&size=250&bold=true';
  const strKey = String(keyOrName);
  
  if (EXPLICIT_PORTRAITS[strKey]) {
    return EXPLICIT_PORTRAITS[strKey];
  }

  let searchName = POLITICIAN_WIKI_MAP[strKey] || POLITICIAN_WIKI_MAP[strKey.toUpperCase()] || strKey;

  // If keyOrName matches a governor name directly (e.g. "Tarcísio de Freitas"), find its wiki mapping
  if (!POLITICIAN_WIKI_MAP[strKey] && !EXPLICIT_PORTRAITS[strKey]) {
    const foundEntry = Object.entries(POLITICIAN_WIKI_MAP).find(([k, v]) => v.toLowerCase() === strKey.toLowerCase());
    if (foundEntry) {
      searchName = foundEntry[1];
    }
  }

  if (EXPLICIT_PORTRAITS[searchName]) {
    return EXPLICIT_PORTRAITS[searchName];
  }

  if (portraitCache[searchName]) {
    return portraitCache[searchName];
  }

  if (portraitCache[keyOrName]) {
    return portraitCache[keyOrName];
  }

  // Trigger background fetch if needed
  if (searchName && searchName !== keyOrName && typeof window !== 'undefined') {
    fetchPoliticianPortrait(searchName).catch(() => {});
  }

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(searchName || keyOrName)}&background=0f172a&color=fbbf24&size=250&bold=true`;
}
