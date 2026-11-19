// Iconos de los controles, dibujados en SVG para que se vean igual en todos los
// sistemas (los símbolos Unicode ⏮ ⏯ ⏭ salen como emojis de colores en muchos).
// Usan `currentColor`: toman el color del texto del botón.

const PATHS = {
  first: 'M5 5h2.5v14H5zM19 5v14L8.5 12z',
  prev: 'M17 5v14L6 12z',
  play: 'M7 5v14l11-7z',
  pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z',
  next: 'M7 5v14l11-7z',
  last: 'M16.5 5H19v14h-2.5zM5 5v14l10.5-7z',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <path d={PATHS[name]} fill="currentColor" />
    </svg>
  )
}
