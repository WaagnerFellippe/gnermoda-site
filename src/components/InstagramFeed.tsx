import { useEffect, useState } from 'react'
import { instagramUrl, useContacts } from '../lib/siteData'

type Post = { id: string; url: string; image?: string; video: boolean; caption: string; date: string }

/**
 * Seção "Acompanhe-me": os 3 últimos posts do Instagram do Gner, vindos da
 * função do Netlify (/.netlify/functions/instagram). Enquanto o Instagram não
 * estiver conectado (sem token), mostra só o convite para seguir o perfil.
 */
export function InstagramFeed() {
  const contacts = useContacts()
  const [posts, setPosts] = useState<Post[] | null>(null)

  useEffect(() => {
    let alive = true
    fetch('/.netlify/functions/instagram')
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d: { posts?: Post[] }) => alive && setPosts((d.posts ?? []).filter((p) => p.image)))
      .catch(() => alive && setPosts([]))
    return () => {
      alive = false
    }
  }, [])

  const profile = instagramUrl(contacts.instagram)
  const handle = `@${contacts.instagram}`

  return (
    <section className="block block--insta" aria-labelledby="h-insta">
      <div className="block__head">
        <h2 id="h-insta" className="block__title">Acompanhe-me</h2>
        {/* sem posts, o convite embaixo já leva ao perfil: não repete o link aqui */}
        {posts && posts.length > 0 && (
          <a className="tlink" href={profile} target="_blank" rel="noopener noreferrer">
            {handle} <span aria-hidden="true">↗</span>
            <span className="sr-only"> (abre o Instagram em nova aba)</span>
          </a>
        )}
      </div>

      {posts === null && (
        <div className="insta-grid" aria-hidden="true">
          {[0, 1, 2].map((i) => <div key={i} className="insta-post skeleton" />)}
        </div>
      )}

      {posts && posts.length > 0 && (
        <ul className="insta-grid">
          {posts.map((p) => (
            <li key={p.id}>
              <a className="insta-post" href={p.url} target="_blank" rel="noopener noreferrer">
                <img src={p.image} alt={p.caption ? `Post do Instagram: ${p.caption}` : 'Post do Instagram'} loading="lazy" decoding="async" />
                {p.video && <span className="insta-post__tag" aria-hidden="true">Reels</span>}
                {p.caption && (
                  <span className="insta-post__caption" aria-hidden="true">
                    {p.caption}
                  </span>
                )}
                <span className="sr-only"> (abre o Instagram em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {posts && posts.length === 0 && (
        <div className="insta-empty">
          <p className="lead">Bastidores, provas de roupa e trabalhos novos aparecem primeiro no Instagram.</p>
          <a className="btn" href={profile} target="_blank" rel="noopener noreferrer">
            <span>Seguir {handle}</span> <span className="arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </section>
  )
}
