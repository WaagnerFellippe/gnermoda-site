import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { site } from '../config/site'
import { instagramUrl, useContacts } from '../lib/siteData'
import { waGeneral } from '../lib/format'
import { Logo } from './ui'
import { ThemeToggle } from './ThemeToggle'
import { BagLink } from './Bag'
import { CursorDot } from './CursorDot'
import { WritingLogo } from './WritingLogo'

// Menu: só páginas (a logo leva ao início)
const NAV: { to: string; label: string; end?: boolean }[] = [
  { to: '/acervo', label: 'Acervo' },
  { to: '/looks', label: 'Looks' },
  { to: '/projetos', label: 'Projetos' },
  { to: '/sobre-mim', label: 'Sobre mim' },
  { to: '/referencias', label: 'Referências' },
  { to: '/contato', label: 'Contato' },
]

export function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const contacts = useContacts()

  // menu do celular em tela cheia: trava a rolagem da página e fecha com Esc
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('menu-open', open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); root.classList.remove('menu-open') }
  }, [open])
  useEffect(() => {
    setOpen(false)
    // toda página começa do topo, na hora (sem animação de rolagem)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  // altura do cabeçalho em --header-h (a hero da home fica por baixo dele)
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.topbar')
    if (!header) return
    const set = () => document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(header)
    return () => ro.disconnect()
  }, [])

  // estado do menu: sobre a hero (texto branco, sem fundo) ou preso no topo
  // depois de rolar (fundo bege 90% com desfoque)
  const [over, setOver] = useState(false)
  const [stuck, setStuck] = useState(false)
  const [clear, setClear] = useState(false)
  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      const hero = document.querySelector('.hero, .page-hero')
      const h = document.querySelector<HTMLElement>('.topbar')?.offsetHeight ?? 0
      setOver(!!hero && hero.getBoundingClientRect().bottom > h)
      setStuck(window.scrollY > 2)
      // cards de projeto passando por baixo do menu: menu sem fundo
      const stack = document.querySelector('.pstack')?.getBoundingClientRect()
      setClear(!!stack && stack.top < h && stack.bottom > h)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    // a hero aparece só depois que a página carrega: confere de novo logo em seguida
    const t = window.setTimeout(check, 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(t)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  return (
    <>
      <CursorDot />
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <div className={`topbar ${open ? 'is-over is-menu' : over ? 'is-over' : clear ? 'is-clear' : stuck ? 'is-stuck' : ''}`}>
      <header className="header">
        <Link to="/" className="header__logo" aria-label={`${site.name} — início`}>
          <WritingLogo playOnLoad={pathname === '/'} />
        </Link>
        <div className="header__tools">
          <BagLink />
        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Fechar' : 'Menu'}
        </button>
        </div>
        <nav id="menu" className={`nav${open ? ' nav--open' : ''}`} aria-label="Principal">
          {NAV.map((n, i) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="nav__link" style={{ ['--i' as string]: i }}>
              <span className="nav__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="nav__label">{n.label}</span>
            </NavLink>
          ))}
          {/* só no menu do celular: atalhos de contato no rodapé da tela */}
          <div className="nav__extra">
            <a href={waGeneral()} target="_blank" rel="noopener noreferrer" className="nav__handle nav__handle--wa">WhatsApp</a>
            <a href={instagramUrl(contacts.instagram)} target="_blank" rel="noopener noreferrer" className="nav__handle">@{contacts.instagram}</a>
          </div>
        </nav>
      </header>
      </div>
      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

function Footer() {
  const contacts = useContacts()
  return (
    <footer className="footer">
      <div className="footer__top">
        <Link to="/" className="footer__logo" aria-label={`${site.name} — início`}>
          <Logo />
        </Link>
        <div className="footer__cols">
          <div className="footer__col">
            <h2 className="footer__title">Explorar</h2>
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__col">
            <h2 className="footer__title">Contato</h2>
            <ul>
              <li>
                <a href={instagramUrl(contacts.instagram)} target="_blank" rel="noopener noreferrer">
                  @{contacts.instagram}
                </a>
              </li>
              <li>
                <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
              </li>
              <li>
                <a href={waGeneral()} target="_blank" rel="noopener noreferrer">
                  WhatsApp — <span className="nowrap">{contacts.whatsappLabel}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <p className="footer__legal">© {new Date().getFullYear()} GNER.MODA — TODOS OS DIREITOS RESERVADOS</p>
        <ThemeToggle />
      </div>
    </footer>
  )
}
