// SEO de la web publicada. Se ejecuta DESPUÉS de `vite build`, sobre dist/:
//
// 1. Una página por ruta: dist/aperturas/espanola/index.html, dist/jugar/index.html...
//    Son copias de dist/index.html, cada una con su título, descripción, URL canónica,
//    og:url y datos estructurados. Así GitHub Pages las sirve con «200 OK» (antes solo
//    existía 404.html para las rutas, y Google no indexa páginas que dan 404) y cada
//    una sale en Google con su propio título.
// 2. sitemap.xml: la lista de páginas, para enviarla en Google Search Console.
// 3. robots.txt: permite rastrear todo y dice dónde está el sitemap. (Solo lo leen
//    los buscadores si está en la raíz del dominio: con un dominio propio sí cuenta.)
//
// La dirección de la web sale de SITE_URL (la pone el workflow de GitHub Pages).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CATEGORIES, categoryOf, OPENINGS } from '../src/openings'

const SITE_URL = (process.env.SITE_URL ?? 'https://angehgg.github.io/chessPath').replace(/\/+$/, '')
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')

type Page = { path: string; title: string; description: string }

/** Recorta una descripción a ~155 caracteres (lo que enseña Google), sin cortar palabras. */
function short(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', max - 1))}…`
}

const home: Page = {
  path: '/',
  title: 'chessPath · Aprende aperturas de ajedrez paso a paso',
  description:
    'chessPath: aprende aperturas y defensas de ajedrez con un mapa de variantes, práctica guiada y partidas contra Stockfish. Gratis y en el navegador.',
}

const pages: Page[] = [
  home,
  ...CATEGORIES.map((c) => ({
    path: c.path,
    title: `${c.title} de ajedrez · chessPath`,
    description: short(`${c.description} Aprende cada una con su mapa de variantes en chessPath.`),
  })),
  ...OPENINGS.map(({ data }) => ({
    path: `${categoryOf(data).path}/${data.id}`,
    title: `${data.name}${data.alias ? ` (${data.alias})` : ''} · chessPath`,
    description: short(data.summary),
  })),
  {
    path: '/jugar',
    title: 'Partida local de ajedrez con análisis · chessPath',
    description:
      'Juega al ajedrez con otra persona en el mismo dispositivo, con barra de evaluación y análisis de jugadas de Stockfish.',
  },
  {
    path: '/jugar/stockfish',
    title: 'Jugar al ajedrez contra Stockfish · chessPath',
    description:
      'Juega contra Stockfish en el navegador, de Iniciado a sin límites, con análisis de tus jugadas al terminar.',
  },
]

/** URL completa de una ruta, con barra final (así la sirve GitHub Pages). */
const urlOf = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}/`)

/** Escapa un texto para meterlo en HTML (también dentro de atributos). */
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Cambia el `content` de una etiqueta <meta> (por name o property). */
function setMeta(html: string, attr: 'name' | 'property', key: string, value: string): string {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`index.html: falta <meta ${attr}="${key}">`)
  return html.replace(re, `$1${esc(value)}$2`)
}

const template = readFileSync(join(dist, 'index.html'), 'utf8')

function render(page: Page): string {
  const url = urlOf(page.path)
  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`)
  html = setMeta(html, 'name', 'description', page.description)
  html = setMeta(html, 'property', 'og:title', page.title)
  html = setMeta(html, 'property', 'og:description', page.description)
  // Datos estructurados: le dicen a Google que el sitio se llama «chessPath».
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'chessPath',
    alternateName: ['Chess Path', 'chesspath'],
    url: urlOf('/'),
    inLanguage: 'es',
  }
  const extra = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
  ].join('\n    ')
  return html.replace('</head>', `    ${extra}\n  </head>`)
}

for (const page of pages) {
  const file = page.path === '/' ? join(dist, 'index.html') : join(dist, page.path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, render(page))
}
// Rutas desconocidas: la app arranca igual (y muestra el menú).
writeFileSync(join(dist, '404.html'), render(home))

const today = new Date().toISOString().slice(0, 10)
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map((p) => `  <url><loc>${esc(urlOf(p.path))}</loc><lastmod>${today}</lastmod></url>`),
  '</urlset>',
  '',
].join('\n')
writeFileSync(join(dist, 'sitemap.xml'), sitemap)
writeFileSync(
  join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
)

console.log(`SEO: ${pages.length} páginas, sitemap.xml y robots.txt para ${SITE_URL}`)
