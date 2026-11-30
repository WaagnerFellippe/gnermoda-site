// Ícones do site — todos do Phosphor Icons (https://phosphoricons.com).
// Centralizados aqui para manter o mesmo traço e tamanho em todo o site.
import {
  ArrowRight as PhArrowRight,
  ArrowUpRight as PhArrowUpRight,
  Check as PhCheck,
  DownloadSimple as PhDownload,
  EnvelopeSimple as PhEnvelope,
  Handbag as PhHandbag,
  InstagramLogo as PhInstagram,
  Moon as PhMoon,
  Plus as PhPlus,
  Sun as PhSun,
  WhatsappLogo as PhWhatsapp,
} from '@phosphor-icons/react'

const base = { 'aria-hidden': true, focusable: false } as const

/**
 * Seta dos links que levam a outra página do site: ArrowUpRight parada e
 * ArrowRight quando o mouse passa no link/botão (troca feita no CSS).
 */
export function NavArrow() {
  return (
    <span className="icon-swap" aria-hidden="true">
      <PhArrowUpRight className="icon-swap__rest" weight="bold" {...base} />
      <PhArrowRight className="icon-swap__hover" weight="bold" {...base} />
    </span>
  )
}

/** Seta dos links que abrem outro site (Instagram, WhatsApp…). */
export const ExternalArrow = () => <PhArrowUpRight className="icon icon--ext" weight="bold" {...base} />

export const BagIcon = ({ filled = false }: { filled?: boolean }) => (
  <PhHandbag className="icon bag-icon" weight={filled ? 'fill' : 'regular'} {...base} />
)
export const WhatsIcon = () => <PhWhatsapp className="icon" weight="regular" {...base} />
export const InstagramIcon = () => <PhInstagram className="icon" weight="regular" {...base} />
export const SunIcon = () => <PhSun className="icon theme-btn__icon" weight="regular" {...base} />
export const MoonIcon = () => <PhMoon className="icon theme-btn__icon" weight="fill" {...base} />
export const PlusIcon = () => <PhPlus className="icon" weight="bold" {...base} />
export const CheckIcon = () => <PhCheck className="icon" weight="bold" {...base} />
export const EnvelopeIcon = () => <PhEnvelope className="icon" weight="regular" {...base} />
export const DownloadIcon = () => <PhDownload className="icon" weight="bold" {...base} />
