import fetch from 'node-fetch';

export async function searchEducationalImages(query, limit = 4) {
  const key = process.env.GOOGLE_API_KEY;
  const cx = process.env.GOOGLE_CSE_CX; // optional
  if (key && cx) {
    const url = new URL('https://www.googleapis.com/customsearch/v1');
    url.searchParams.set('key', key);
    url.searchParams.set('cx', cx);
    url.searchParams.set('q', `${query} educational diagram`);
    url.searchParams.set('searchType', 'image');
    url.searchParams.set('num', String(Math.min(10, limit)));
    const res = await fetch(url.toString());
    const data = await res.json();
    return (data.items || []).map((i) => i.link).slice(0, limit);
  }
  // Fallback to Wikimedia simple search
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${limit}&iiprop=url`);
  const data = await res.json();
  const pages = data?.query?.pages || {};
  return Object.values(pages).flatMap((p) => p.imageinfo?.[0]?.url ? [p.imageinfo[0].url] : []);
}