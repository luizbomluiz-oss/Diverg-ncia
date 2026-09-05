// Utility to fetch official governor portraits dynamically from Wikipedia REST API

const portraitCache: Record<string, string> = JSON.parse(
  localStorage.getItem('wiki_governor_portraits') || '{}'
);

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

export async function fetchGovernorPortrait(ufOrName: string): Promise<string> {
  const name = GOVERNOR_NAMES[ufOrName.toUpperCase()] || ufOrName;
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
  } catch (err) {
    console.error('Failed to fetch Wikipedia thumbnail for', name, err);
  }

  // Fallback to UI Avatars if wikipedia fails
  const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f172a&color=fbbf24&size=250&bold=true`;
  portraitCache[name] = fallback;
  return fallback;
}

export function getCachedGovernorPortrait(ufOrName: string): string {
  const name = GOVERNOR_NAMES[ufOrName.toUpperCase()] || ufOrName;
  if (portraitCache[name]) {
    return portraitCache[name];
  }
  // Return a reliable default or placeholder while fetching
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f172a&color=fbbf24&size=250&bold=true`;
}
