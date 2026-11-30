import { useEffect, useRef, type ReactNode } from 'react'
import {
  Camera, CoatHanger, Crown, Diamond, Dress, Eyeglasses, FilmSlate, Handbag, Heart,
  Hoodie, Needle, Scissors, Smiley, Sneaker, Sparkle, Star, Sunglasses, TShirt,
} from '@phosphor-icons/react'

/**
 * Pilha de bolinhas e pílulas (ícones de moda e palavras do universo do Gner)
 * que caem quando a seção de contato aparece. O motor de física (matter-js)
 * só é baixado quando a seção chega perto da tela e fica parado fora dela.
 * Interação leve: o mouse empurra as peças e um clique/toque faz pular.
 * Com "reduzir movimento", a pilha já aparece assentada, sem queda.
 */

type Shape =
  | { kind: 'dot'; icon: ReactNode; tone: Tone }
  | { kind: 'pill'; text: string; tone: Tone }
type Tone = 'red' | 'ink' | 'paper' | 'white'

const ic = (C: typeof Camera) => <C weight="bold" aria-hidden="true" />
const SHAPES: Shape[] = [
  { kind: 'pill', text: 'bora', tone: 'red' },
  { kind: 'dot', icon: ic(TShirt), tone: 'ink' },
  { kind: 'pill', text: 'criar?', tone: 'paper' },
  { kind: 'dot', icon: ic(Smiley), tone: 'red' },
  { kind: 'dot', icon: ic(Sunglasses), tone: 'white' },
  { kind: 'pill', text: 'styling', tone: 'ink' },
  { kind: 'dot', icon: ic(Handbag), tone: 'red' },
  { kind: 'dot', icon: ic(Scissors), tone: 'paper' },
  { kind: 'pill', text: 'editorial', tone: 'white' },
  { kind: 'dot', icon: ic(Camera), tone: 'ink' },
  { kind: 'dot', icon: ic(Sparkle), tone: 'red' },
  { kind: 'pill', text: 'clipe', tone: 'red' },
  { kind: 'dot', icon: ic(CoatHanger), tone: 'white' },
  { kind: 'dot', icon: ic(Sneaker), tone: 'paper' },
  { kind: 'pill', text: 'acervo', tone: 'ink' },
  { kind: 'dot', icon: ic(Heart), tone: 'red' },
  { kind: 'dot', icon: ic(Dress), tone: 'ink' },
  { kind: 'pill', text: 'look', tone: 'paper' },
  { kind: 'dot', icon: ic(Diamond), tone: 'white' },
  { kind: 'dot', icon: ic(FilmSlate), tone: 'red' },
  { kind: 'pill', text: 'desfile', tone: 'white' },
  { kind: 'dot', icon: ic(Hoodie), tone: 'paper' },
  { kind: 'dot', icon: ic(Crown), tone: 'ink' },
  { kind: 'dot', icon: ic(Needle), tone: 'red' },
  { kind: 'dot', icon: ic(Eyeglasses), tone: 'paper' },
  { kind: 'dot', icon: ic(Star), tone: 'ink' },
]

export function ContactPile() {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    let cleanup = () => {}
    let started = false

    // só começa (e só baixa o matter-js) quando a seção está chegando
    const near = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((e) => e.isIntersecting)) return
        started = true
        near.disconnect()
        void start(el).then((stop) => (cleanup = stop))
      },
      { rootMargin: '0px 0px 200px 0px' },
    )
    near.observe(el)
    return () => {
      near.disconnect()
      cleanup()
    }
  }, [])

  return (
    <div className="pile" ref={box} aria-hidden="true">
      {SHAPES.map((s, i) => (
        <span key={i} className={`pile__item pile__item--${s.kind} pile__item--${s.tone}`}>
          {s.kind === 'dot' ? s.icon : s.text}
        </span>
      ))}
    </div>
  )
}

async function start(el: HTMLDivElement): Promise<() => void> {
  const { Engine, Bodies, Body, Composite } = (await import('matter-js')).default
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const items = [...el.querySelectorAll<HTMLElement>('.pile__item')]
  const engine = Engine.create({ gravity: { x: 0, y: 1.1 } })
  // altura da área = o que a pilha ocupa nessa largura (soma das áreas das
  // peças ÷ largura ÷ aproveitamento), para ela assentar logo abaixo do texto
  const fit = () => {
    const area = items.reduce((s, n) => s + n.offsetWidth * n.offsetHeight * (n.classList.contains('pile__item--dot') ? 0.785 : 0.92), 0)
    const h = Math.round(area / (el.clientWidth * (el.clientWidth < 760 ? 0.74 : 0.55)))
    el.style.height = `${Math.min(640, Math.max(180, h))}px`
  }
  fit()
  let W = el.clientWidth
  let H = el.clientHeight

  // paredes (chão e laterais) — recriadas se a largura mudar
  let walls: Matter.Body[] = []
  const buildWalls = () => {
    Composite.remove(engine.world, walls)
    const t = 200
    walls = [
      Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
      Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
      Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
    ]
    Composite.add(engine.world, walls)
  }
  buildWalls()

  // um corpo para cada peça, com o tamanho real dela; nascem acima da área
  const bodies = items.map((node, i) => {
    const w = node.offsetWidth
    const h = node.offsetHeight
    const x = 40 + ((i * 137) % Math.max(1, W - 80))
    const y = -h - (i % 6) * 90 - Math.floor(i / 6) * 160
    const opts = { restitution: 0.35, friction: 0.25, frictionAir: 0.012, density: 0.002, angle: ((i * 47) % 60 - 30) * (Math.PI / 180) }
    const b = node.classList.contains('pile__item--dot')
      ? Bodies.circle(x, y, w / 2, opts)
      : Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: h / 2 } })
    return { node, b, w, h }
  })
  Composite.add(engine.world, bodies.map((x) => x.b))

  const draw = () => {
    for (const { node, b, w, h } of bodies) {
      node.style.transform = `translate3d(${b.position.x - w / 2}px, ${b.position.y - h / 2}px, 0) rotate(${b.angle}rad)`
    }
  }

  // "reduzir movimento": calcula a pilha assentada de uma vez e desenha parada
  if (reduce) {
    for (let i = 0; i < 600; i++) Engine.update(engine, 1000 / 60)
    draw()
    el.classList.add('is-ready')
    return () => Engine.clear(engine)
  }

  el.classList.add('is-ready')
  let frame = 0
  let last = performance.now()
  let visible = true
  const tick = (now: number) => {
    const dt = Math.min(32, now - last)
    last = now
    Engine.update(engine, dt)
    draw()
    frame = visible ? requestAnimationFrame(tick) : 0
  }
  frame = requestAnimationFrame(tick)

  // fora da tela, a física para (não gasta bateria)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  })
  io.observe(el)

  // o mouse empurra as peças próximas
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    const px = e.clientX - r.left
    const py = e.clientY - r.top
    for (const { b, w } of bodies) {
      const dx = b.position.x - px
      const dy = b.position.y - py
      const d = Math.hypot(dx, dy)
      const reach = w / 2 + 60
      if (d < reach && d > 0.1) {
        const f = (1 - d / reach) * 0.012 * b.mass
        Body.applyForce(b, b.position, { x: (dx / d) * f, y: (dy / d) * f - 0.004 * b.mass })
      }
    }
  }
  // clique ou toque numa peça: ela pula
  const onDown = (e: PointerEvent) => {
    const r = el.getBoundingClientRect()
    const px = e.clientX - r.left
    const py = e.clientY - r.top
    for (const { b, w } of bodies) {
      if (Math.hypot(b.position.x - px, b.position.y - py) < w / 2 + 10) {
        Body.setVelocity(b, { x: (Math.random() - 0.5) * 8, y: -14 })
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.3)
      }
    }
  }
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerdown', onDown)

  const ro = new ResizeObserver(() => {
    if (Math.abs(el.clientWidth - W) < 2) return
    fit()
    W = el.clientWidth
    H = el.clientHeight
    buildWalls()
    for (const { b } of bodies) if (b.position.x > W - 20) Body.setPosition(b, { x: W - 40, y: b.position.y - 60 })
  })
  ro.observe(el)

  return () => {
    cancelAnimationFrame(frame)
    io.disconnect()
    ro.disconnect()
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerdown', onDown)
    Engine.clear(engine)
  }
}
