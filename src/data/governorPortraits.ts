import { getCachedPoliticianPortrait, fetchPoliticianPortrait, POLITICIAN_WIKI_MAP } from '../utils/politicianApi';
import { EXPLICIT_PORTRAITS } from '../utils/governorApi';

export const GOVERNOR_PORTRAITS: Record<string, string> = new Proxy({}, {
  get(_target, prop: string) {
    if (EXPLICIT_PORTRAITS[prop]) return EXPLICIT_PORTRAITS[prop];
    if (EXPLICIT_PORTRAITS[prop.toUpperCase()]) return EXPLICIT_PORTRAITS[prop.toUpperCase()];
    return getCachedPoliticianPortrait(prop);
  }
}) as Record<string, string>;

if (typeof window !== 'undefined') {
  Object.keys(POLITICIAN_WIKI_MAP).forEach((key) => {
    fetchPoliticianPortrait(key).catch(() => {});
  });
}
