import { useEffect, useState } from 'react'
import { instagramUrl, useContacts } from '../lib/siteData'
import { InstagramIcon } from './icons'
import { ExternalLink, SectionHead } from './ui'

type Post = { id: string; url: string; image?: string; video: boolean; caption: string; date: string }

/**
 * Seção "Acompanhe-me": os 3 últimos posts do Instagram do Gner em bento grid
 * (um grande e dois menores). Os posts vêm da função do Netlify
 * (/.netlify/functions/instagram, com o token INSTAGRAM_TOKEN). Enquanto o
 * Instagram não estiver conectado, mostra blocos cinza que levam ao perfil.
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
      <SectionHead id="h-insta" title="Acompanhe-me">
        <ExternalLink href={profile}>{handle}</ExternalLink>
      </SectionHead>

      <ul className="insta-bento">
        {posts && posts.length > 0
          ? posts.map((p) => (
              <li key={p.id}>
                <a className="insta-post" href={p.url} target="_blank" rel="noopener noreferrer">
                  <img src={p.image} alt={p.caption ? `Post do Instagram: ${p.caption}` : 'Post do Instagram'} loading="lazy" decoding="async" />
                  {p.video && <span className="insta-post__tag" aria-hidden="true">Reels</span>}
                  {p.caption && <span className="insta-post__caption" aria-hidden="true">{p.caption}</span>}
                  <span className="sr-only"> (abre o Instagram em nova aba)</span>
                </a>
              </li>
            ))
          : // carregando ou sem Instagram conectado: blocos cinza no mesmo formato
            [0, 1, 2].map((i) => (
              <li key={i}>
                <a
                  className={`insta-post insta-post--empty${posts === null ? ' skeleton' : ''}`}
                  href={profile}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver ${handle} no Instagram (abre em nova aba)`}
                  tabIndex={i === 0 ? undefined : -1}
                >
                  <InstagramIcon />
                </a>
              </li>
            ))}
      </ul>
    </section>
  )
}
