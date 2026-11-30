// Netlify Function — últimos posts do Instagram do Gner para a seção "Acompanhe-me".
// Usa a API oficial do Instagram (conta profissional) com o token guardado na
// variável de ambiente INSTAGRAM_TOKEN do Netlify — o token nunca vai para o código
// nem para o navegador. Sem token, devolve uma lista vazia e o site mostra só o
// convite para seguir o perfil.
// Endereço: /.netlify/functions/instagram
//
// Fonte principal: feed JSON do Behold (variável BEHOLD_FEED_URL), sem token.
// Alternativa: token da Meta (INSTAGRAM_TOKEN), que funciona com os dois tipos:
//  1. Token do "API setup with Unified login" (apps novos): chamadas em
//     graph.facebook.com, com o ID da conta do Instagram no lugar de /me.
//     O ID é descoberto sozinho (ou pode ser fixado em INSTAGRAM_USER_ID).
//  2. Token do antigo "API setup with Instagram login": graph.instagram.com/me.
// Para conferir o que está acontecendo, abra /.netlify/functions/instagram?debug=1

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
const FB = 'https://graph.facebook.com/v26.0'
const IG = 'https://graph.instagram.com'

// guarda o ID descoberto enquanto a função estiver "quente"
let cachedUserId: string | undefined

const json = (body: unknown, maxAge: number) =>
  new Response(JSON.stringify(body), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      // o navegador guarda 5 min; o CDN do Netlify guarda 1 h (o Instagram não é chamado a cada visita)
      'Cache-Control': maxAge > 0 ? 'public, max-age=300' : 'no-store',
      'Netlify-CDN-Cache-Control':
        maxAge > 0 ? `public, s-maxage=${maxAge}, stale-while-revalidate=86400` : 'no-store',
    },
  })

async function get(url: string, token: string): Promise<{ ok: boolean; data: any }> {
  const sep = url.includes('?') ? '&' : '?'
  const r = await fetch(`${url}${sep}access_token=${encodeURIComponent(token)}`)
  let data: any = null
  try {
    data = await r.json()
  } catch {
    /* resposta sem JSON */
  }
  return { ok: r.ok && !data?.error, data }
}

/** Primeiro ID de conta do Instagram que o token enxerga (token do Unified login). */
async function findUserId(token: string, log: string[]): Promise<string | undefined> {
  const a = await get(`${FB}/me/assigned_instagram_accounts?fields=id,username`, token)
  log.push(`assigned_instagram_accounts: ${a.ok ? 'ok' : a.data?.error?.message ?? 'erro'}`)
  const list = Array.isArray(a.data?.data) ? a.data.data : a.data?.id ? [a.data] : []
  return list[0]?.id
}

async function fetchMedia(token: string, log: string[]): Promise<Media[] | undefined> {
  // 1) ID fixo ou já descoberto → graph.facebook.com
  let userId = process.env.INSTAGRAM_USER_ID?.trim() || cachedUserId
  if (userId) {
    const r = await get(`${FB}/${userId}/media?fields=${FIELDS}&limit=3`, token)
    log.push(`facebook /${userId}/media: ${r.ok ? 'ok' : r.data?.error?.message ?? 'erro'}`)
    if (r.ok) return r.data.data
  }
  // 2) token antigo do Instagram Login → graph.instagram.com/me
  const old = await get(`${IG}/me/media?fields=${FIELDS}&limit=3`, token)
  log.push(`instagram /me/media: ${old.ok ? 'ok' : old.data?.error?.message ?? 'erro'}`)
  if (old.ok) return old.data.data
  // 3) token do Unified login → descobre o ID e busca em graph.facebook.com
  userId = await findUserId(token, log)
  if (!userId) return undefined
  const r = await get(`${FB}/${userId}/media?fields=${FIELDS}&limit=3`, token)
  log.push(`facebook /${userId}/media: ${r.ok ? 'ok' : r.data?.error?.message ?? 'erro'}`)
  if (!r.ok) return undefined
  cachedUserId = userId
  return r.data.data
}

// ---------- Behold (behold.so) ----------
// Feed JSON do Behold: o Behold guarda o acesso ao Instagram e renova sozinho.
// Basta colocar o endereço do feed (https://feeds.behold.so/XXXX) na variável
// BEHOLD_FEED_URL do Netlify. Tem prioridade sobre o INSTAGRAM_TOKEN.
type BeholdSize = { mediaUrl: string; width: number; height: number }
type BeholdPost = {
  id: string
  timestamp: string
  permalink: string
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  isReel?: boolean
  mediaUrl?: string
  thumbnailUrl?: string
  caption?: string
  sizes?: { small?: BeholdSize; medium?: BeholdSize; large?: BeholdSize; full?: BeholdSize }
}

async function fromBehold(feedUrl: string, log: string[]) {
  const r = await fetch(feedUrl)
  let data: any = null
  try {
    data = await r.json()
  } catch {
    /* resposta sem JSON */
  }
  const list: BeholdPost[] = Array.isArray(data?.posts) ? data.posts : Array.isArray(data) ? data : []
  log.push(`behold: ${r.ok ? `ok, ${list.length} posts` : `erro ${r.status}`}`)
  if (!r.ok) return undefined
  return list.slice(0, 3).map((p) => ({
    id: p.id,
    url: p.permalink,
    // as imagens do Behold já vêm otimizadas (webp); para vídeos, são a capa
    image:
      p.sizes?.large?.mediaUrl ??
      p.sizes?.medium?.mediaUrl ??
      (p.mediaType === 'VIDEO' ? p.thumbnailUrl : p.mediaUrl),
    video: p.mediaType === 'VIDEO',
    caption: (p.caption ?? '').slice(0, 160),
    date: p.timestamp,
  }))
}

export default async (req: Request) => {
  const debug = new URL(req.url).searchParams.has('debug')
  const behold = process.env.BEHOLD_FEED_URL?.trim()
  if (behold) {
    const log: string[] = []
    try {
      const posts = await fromBehold(behold, log)
      if (posts) return json(debug ? { posts, debug: log } : { posts }, debug ? 0 : 3600)
    } catch (e) {
      log.push(`behold falhou: ${(e as Error).message}`)
    }
    if (!process.env.INSTAGRAM_TOKEN) return json(debug ? { posts: [], debug: log } : { posts: [] }, debug ? 0 : 300)
  }
  const token = process.env.INSTAGRAM_TOKEN?.trim()
  if (!token)
    return json(
      debug ? { posts: [], debug: ['BEHOLD_FEED_URL e INSTAGRAM_TOKEN não configurados'] } : { posts: [] },
      debug ? 0 : 300,
    )
  const log: string[] = []
  try {
    const media = await fetchMedia(token, log)
    if (!media) return json(debug ? { posts: [], debug: log } : { posts: [] }, debug ? 0 : 300)
    const posts = media.slice(0, 3).map((m) => ({
      id: m.id,
      url: m.permalink,
      // vídeos (Reels) usam a capa; fotos e carrosséis, a própria imagem
      image: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
      video: m.media_type === 'VIDEO',
      caption: (m.caption ?? '').slice(0, 160),
      date: m.timestamp,
    }))
    // o modo debug nunca mostra o token, só o que cada tentativa respondeu
    return json(debug ? { posts, debug: log } : { posts }, debug ? 0 : 3600)
  } catch (e) {
    log.push(`falha: ${(e as Error).message}`)
    return json(debug ? { posts: [], debug: log } : { posts: [] }, debug ? 0 : 300)
  }
}
