// Utility to fetch official portraits for both Governors, Jurists, and PGR Candidates from Wikipedia REST API

const portraitCache: Record<string, string> = JSON.parse(
  localStorage.getItem('wiki_politician_portraits') || '{}'
);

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

// Explicit official Wikimedia portrait of Paulo Gonet Branco
export const EXPLICIT_PORTRAITS: Record<string, string> = {
  jur_paulo_gonet: "/photos/paulo_gonet.jpg",
  pgr_fora_1: "/photos/paulo_gonet.jpg",
  "Paulo Gonet Branco": "/photos/paulo_gonet.jpg",
  "Arthur Lira": "https://www.camara.leg.br/internet/deputado/bandep/204379.jpg",
  "1016": "https://www.camara.leg.br/internet/deputado/bandep/204379.jpg",
  "Rodrigo Pacheco": "https://www.senado.leg.br/senadores/img/perfil/5558.jpg",
  "1015": "https://www.senado.leg.br/senadores/img/perfil/5558.jpg",
  "2001": "https://www.senado.leg.br/senadores/img/perfil/5558.jpg"
};

// Force clear stale cache for Paulo Gonet if present
if (portraitCache["Paulo Gonet Branco"] && portraitCache["Paulo Gonet Branco"].includes("ui-avatars.com")) {
  delete portraitCache["Paulo Gonet Branco"];
  localStorage.setItem('wiki_politician_portraits', JSON.stringify(portraitCache));
}

export async function fetchPoliticianPortrait(keyOrName: string): Promise<string> {
  if (EXPLICIT_PORTRAITS[keyOrName]) {
    return EXPLICIT_PORTRAITS[keyOrName];
  }

  const searchName = POLITICIAN_WIKI_MAP[keyOrName] || POLITICIAN_WIKI_MAP[keyOrName.toUpperCase()] || keyOrName;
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
  } catch (err) {
    console.error('Failed to fetch Wikipedia thumbnail for', searchName, err);
  }

  // Fallback to UI Avatars if wikipedia fails
  const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(searchName)}&background=0f172a&color=fbbf24&size=250&bold=true`;
  portraitCache[searchName] = fallback;
  return fallback;
}

export function getCachedPoliticianPortrait(keyOrName: string): string {
  if (EXPLICIT_PORTRAITS[keyOrName]) {
    return EXPLICIT_PORTRAITS[keyOrName];
  }

  const searchName = POLITICIAN_WIKI_MAP[keyOrName] || POLITICIAN_WIKI_MAP[keyOrName.toUpperCase()] || keyOrName;
  if (EXPLICIT_PORTRAITS[searchName]) {
    return EXPLICIT_PORTRAITS[searchName];
  }

  if (portraitCache[searchName]) {
    return portraitCache[searchName];
  }
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(searchName)}&background=0f172a&color=fbbf24&size=250&bold=true`;
}
