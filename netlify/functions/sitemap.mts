// Netlify Function — /sitemap.xml gerado na hora com as páginas, peças, projetos
// e looks publicados (lidos do Supabase com a chave pública). Ajuda o Google a
// encontrar todas as páginas do site. Fica 6 h em cache no CDN.
const SITE = 'https://gnermoda.com'
const SUPABASE_URL = 'https://djnxhpqrdpufgwlhjrmx.supabase.co'
const SUPABASE_KEY = 'sb_publishable_KxZ6OKaLmOv-Wagp-bQBtA_Cjs8_Wu-'

const PAGES = ['/', '/acervo', '/looks', '/projetos', '/sobre-mim', '/referencias', '/contato']

async function rows(path: string): Promise<{ slug: string; updated_at?: string }[]> {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    })
    return r.ok ? await r.json() : []
  } catch {
    return []
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const url = (loc: string, lastmod?: string) =>
  `  <url><loc>${esc(SITE + loc)}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}</url>`

export default async () => {
  const [pieces, projects, looks] = await Promise.all([
    rows('pieces?select=slug,updated_at&is_published=eq.true'),
    rows('projects?select=slug,updated_at&status=eq.published'),
    rows('looks?select=slug,updated_at&status=eq.published'),
  ])
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...PAGES.map((p) => url(p)),
    ...projects.map((p) => url(`/projetos/${p.slug}`, p.updated_at)),
    ...looks.map((l) => url(`/looks/${l.slug}`, l.updated_at)),
    ...pieces.map((p) => url(`/acervo/${p.slug}`, p.updated_at)),
    '</urlset>',
  ].join('\n')
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=86400',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}

export const config = { path: '/sitemap.xml' }
