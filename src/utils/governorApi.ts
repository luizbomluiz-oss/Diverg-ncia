import { EXPLICIT_PORTRAITS as ALL_POLITICIAN_PORTRAITS } from './politicianApi';

// Utility to fetch official governor portraits dynamically from Wikipedia REST API

const portraitCache: Record<string, string> = 
  typeof window !== 'undefined' && typeof localStorage !== 'undefined'
    ? JSON.parse(localStorage.getItem('wiki_governor_portraits') || '{}')
    : {};

export const GOVERNOR_NAMES: Record<string, string> = {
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
  DF: "Ibaneis Rocha"
};

// Explicit official portraits of governors mapped to local photos in public/photos/
export const EXPLICIT_PORTRAITS: Record<string, string> = {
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

export async function fetchGovernorPortrait(ufOrName: string): Promise<string> {
  if (EXPLICIT_PORTRAITS[ufOrName]) return EXPLICIT_PORTRAITS[ufOrName];
  if (EXPLICIT_PORTRAITS[ufOrName.toUpperCase()]) return EXPLICIT_PORTRAITS[ufOrName.toUpperCase()];
  if (ALL_POLITICIAN_PORTRAITS[ufOrName]) return ALL_POLITICIAN_PORTRAITS[ufOrName];

  const name = GOVERNOR_NAMES[ufOrName.toUpperCase()] || ufOrName;
  if (EXPLICIT_PORTRAITS[name]) return EXPLICIT_PORTRAITS[name];
  if (ALL_POLITICIAN_PORTRAITS[name]) return ALL_POLITICIAN_PORTRAITS[name];
  if (portraitCache[name]) {
    return portraitCache[name];
  }

  try {
    const res = await fetch(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`, {
      headers: {
        'Accept': 'application/json'
      }
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.thumbnail?.source) {
        portraitCache[name] = data.thumbnail.source;
        localStorage.setItem('wiki_governor_portraits', JSON.stringify(portraitCache));
        return data.thumbnail.source;
      }
    }
  } catch (_err) {
    // Wikipedia fetch falhou de forma controlada; recorre aos retratos locais / fallbacks
  }

  return EXPLICIT_PORTRAITS[ufOrName] || ALL_POLITICIAN_PORTRAITS[ufOrName] || EXPLICIT_PORTRAITS[name] || ALL_POLITICIAN_PORTRAITS[name] || `/photos/governador_generic.jpg`;
}

export function getCachedGovernorPortrait(ufOrName: string): string {
  if (EXPLICIT_PORTRAITS[ufOrName]) return EXPLICIT_PORTRAITS[ufOrName];
  if (EXPLICIT_PORTRAITS[ufOrName.toUpperCase()]) return EXPLICIT_PORTRAITS[ufOrName.toUpperCase()];
  if (ALL_POLITICIAN_PORTRAITS[ufOrName]) return ALL_POLITICIAN_PORTRAITS[ufOrName];

  const name = GOVERNOR_NAMES[ufOrName.toUpperCase()] || ufOrName;
  if (EXPLICIT_PORTRAITS[name]) return EXPLICIT_PORTRAITS[name];
  if (ALL_POLITICIAN_PORTRAITS[name]) return ALL_POLITICIAN_PORTRAITS[name];
  if (portraitCache[name]) {
    return portraitCache[name];
  }
  return `/photos/governador_generic.jpg`;
}
