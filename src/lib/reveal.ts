// Animações de entrada do site inteiro, leves: um único IntersectionObserver
// marca os elementos quando entram na tela e o CSS faz a transição
// (opacidade + deslocamento; títulos sobem revelados como uma cortina).
// Conteúdo que chega depois (peças, projetos…) é pego por um MutationObserver.
// Sem JavaScript ou com "reduzir movimento", tudo aparece normalmente.

const SELECTOR = [
  '.page-title', '.block__title', '.section-title', '.kicker', '.lead',
  '.block__head .tlink', '.tabs', '.filters', '.btn-row', '.pstack__end',
  '.pcard-wrap', '.ref', '.refs-marquee', '.insta-bento > li', '.about-band__cutout',
  '.prow', '.look-card', '.piece__info > *', '.handle', '.empty',
  '.footer__col', '.footer__logo',
  // páginas internas
  '.gallery figure', '.credits dl > div', '.project__meta', '.project__text > p', '.about__text > p', '.about__photo',
  '.channels > li', '.red-band__quote', '.red-band__actions', '.bag-row', '.look__grid > *', '.piece__gallery', '.specs',
  '.request', '.addbag',
].join(',')

/** elementos que nunca animam (já visíveis na abertura ou com animação própria) */
const SKIP = '.hero, .page-hero, .pstack, .topbar, .cursor-dot, .refs-marquee .ref'

export function startReveal() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const el = e.target as HTMLElement
        io.unobserve(el)
        el.classList.add('is-in')
        // terminada a entrada, devolve o elemento ao normal (hover etc. voltam a valer)
        const delay = parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0
        window.setTimeout(() => {
          el.classList.remove('reveal', 'is-in')
          el.style.removeProperty('--reveal-delay')
        }, 1100 + delay)
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0 },
  )

  const seen = new WeakSet<Element>()
  const scan = () => {
    document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
      if (seen.has(el) || el.closest(SKIP)) return
      seen.add(el)
      // itens em grade entram em sequência (cascata curta)
      const parent = el.parentElement
      if (parent && /grid|refs|insta-bento|plist|looks-grid|footer__cols|gallery|about__photos|channels|credits/.test(parent.className)) {
        const i = Array.prototype.indexOf.call(parent.children, el)
        el.style.setProperty('--reveal-delay', `${(i % 4) * 80}ms`)
      }
      el.classList.add('reveal')
      io.observe(el)
    })
  }

  let frame = 0
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan() })
  }
  scan()
  new MutationObserver(schedule).observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true })
}
