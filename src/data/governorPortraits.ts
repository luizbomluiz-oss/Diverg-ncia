import { getCachedPoliticianPortrait, fetchPoliticianPortrait, POLITICIAN_WIKI_MAP } from '../utils/politicianApi';

export const GOVERNOR_PORTRAITS: Record<string, string> = new Proxy({}, {
  get(_target, prop: string) {
    return getCachedPoliticianPortrait(prop);
  }
}) as Record<string, string>;

if (typeof window !== 'undefined') {
  Object.keys(POLITICIAN_WIKI_MAP).forEach((key) => {
    fetchPoliticianPortrait(key).catch(() => {});
  });
}
