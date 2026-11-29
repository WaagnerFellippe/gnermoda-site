// Netlify Function — últimos posts do Instagram do Gner para a seção "Acompanhe-me".
// Usa a API oficial do Instagram (conta profissional) com o token guardado na
// variável de ambiente INSTAGRAM_TOKEN do Netlify — o token nunca vai para o código
// nem para o navegador. Sem token, devolve uma lista vazia e o site mostra só o
// convite para seguir o perfil.
// Endereço: /.netlify/functions/instagram

type Media = {
  id: string
  caption?: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
}

const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'

const json = (body: unknown, maxAge: number) =>
  new Response(JSON.stringify(body), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      // o navegador guarda 5 min; o CDN do Netlify guarda 1 h (o Instagram não é chamado a cada visita)
      'Cache-Control': 'public, max-age=300',
      'Netlify-CDN-Cache-Control': `public, s-maxage=${maxAge}, stale-while-revalidate=86400`,
    },
  })

export default async () => {
  const token = process.env.INSTAGRAM_TOKEN
  if (!token) return json({ posts: [] }, 300)
  try {
    const url = `https://graph.instagram.com/me/media?fields=${FIELDS}&limit=3&access_token=${encodeURIComponent(token)}`
    const r = await fetch(url)
    if (!r.ok) return json({ posts: [] }, 300)
    const data = (await r.json()) as { data?: Media[] }
    const posts = (data.data ?? []).slice(0, 3).map((m) => ({
      id: m.id,
      url: m.permalink,
      // vídeos (Reels) usam a capa; fotos e carrosséis, a própria imagem
      image: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
      video: m.media_type === 'VIDEO',
      caption: (m.caption ?? '').slice(0, 160),
      date: m.timestamp,
    }))
    return json({ posts }, 3600)
  } catch {
    return json({ posts: [] }, 300)
  }
}
