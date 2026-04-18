/**
 * Normalize TibiaWikiApi file fields: plain names ("Hero Cave 3.png") or
 * wiki markup ("[[File:Map_Venore.png|150px]]").
 */
export function wikiFileNameFromApiField(raw: string | undefined): string | null {
  const t = raw?.trim();
  if (!t) return null;
  const bracket = t.match(/\[\[\s*(?:File|Image)\s*:\s*([^|\]]+)/i);
  if (bracket?.[1]) return bracket[1].trim();
  return t;
}

/** Build a Tibia Fandom image URL from a wiki file name or pass through absolute URLs. */
export function tibiaWikiFileImageSrc(raw: string | undefined): string | null {
  const fname = wikiFileNameFromApiField(raw);
  if (!fname) return null;
  if (/^https?:\/\//i.test(fname)) return fname;
  return `https://tibia.fandom.com/wiki/Special:FilePath/${encodeURIComponent(fname)}`;
}
