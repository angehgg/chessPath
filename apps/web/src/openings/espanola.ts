// Apertura Española (Ruy López): 1.e4 e5 2.Nf3 Nc6 3.Bb5

import type { OpeningData } from './tree'

const TRUNK = 'e4 e5 Nf3 Nc6 Bb5'
const MORPHY = `${TRUNK} a6 Ba4 Nf6 O-O`

export const espanola: OpeningData = {
  id: 'espanola',
  name: 'Apertura Española',
  alias: 'Ruy López',
  side: 'w',
  summary:
    'Una de las aperturas más antiguas y respetadas. Las blancas atacan al caballo que defiende el peón de e5 y buscan una presión lenta pero duradera.',
  lines: [
    { name: 'Variante Cerrada', moves: `${MORPHY} Be7 Re1 b5 Bb3 d6 c3 O-O h3` },
    { name: 'Variante Abierta', moves: `${MORPHY} Nxe4 d4 b5 Bb3 d5 dxe5 Be6` },
    { name: 'Variante del Cambio', moves: `${TRUNK} a6 Bxc6 dxc6 O-O f6` },
    {
      name: 'Defensa Berlinesa',
      moves: `${TRUNK} Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8`,
    },
    { name: 'Defensa Clásica', moves: `${TRUNK} Bc5 c3 Nf6 d4 Bb6` },
    { name: 'Gambito Schliemann', moves: `${TRUNK} f5 Nc3 fxe4 Nxe4 d5` },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro y abre camino a la dama y al alfil de f1.' },
    'e4 e5': { comment: 'Las negras responden igual y también reclaman su parte del centro.' },
    'e4 e5 Nf3': { comment: 'Desarrolla el caballo atacando el peón de e5.' },
    'e4 e5 Nf3 Nc6': { comment: 'Defiende e5 desarrollando una pieza: la forma más natural.' },
    [TRUNK]: {
      name: 'Apertura Española',
      comment:
        'El alfil ataca al caballo que defiende e5. Aún no es una amenaza real: si las blancas cambian en c6 y toman en e5, las negras recuperan el peón con …Qd4.',
    },
    [`${TRUNK} a6`]: {
      name: 'Defensa Morphy',
      comment: 'Le pregunta al alfil: ¿lo cambias por el caballo o te retiras?',
    },
    [`${TRUNK} a6 Ba4`]: {
      comment: 'Se retira manteniendo la presión sobre c6 sin ceder el alfil.',
    },
    [`${TRUNK} a6 Ba4 Nf6`]: { comment: 'Desarrolla el caballo y ataca el peón de e4.' },
    [MORPHY]: {
      comment:
        'Enroca sin preocuparse por e4: si las negras lo capturan, las blancas abrirán el centro.',
    },
    [`${MORPHY} Be7`]: {
      comment: 'Las negras no tocan e4 y se preparan para enrocar: juego lento, de maniobras.',
    },
    [`${MORPHY} Be7 Re1`]: { comment: 'Defiende e4. Ahora sí amenaza Bxc6 seguido de Nxe5.' },
    [`${MORPHY} Be7 Re1 b5`]: { comment: 'Echa al alfil antes de que pueda cambiarse en c6.' },
    [`${MORPHY} Be7 Re1 b5 Bb3`]: {
      comment: 'Desde b3 el alfil apunta a f7, el punto débil del enroque negro.',
    },
    [`${MORPHY} Be7 Re1 b5 Bb3 d6 c3`]: {
      comment: 'Prepara d4 y deja una casilla de retirada al alfil en c2.',
    },
    [`${MORPHY} Be7 Re1 b5 Bb3 d6 c3 O-O h3`]: {
      comment: 'Evita …Bg4, que clavaría el caballo de f3. Es la posición clásica de la Cerrada.',
    },
    [`${MORPHY} Nxe4`]: { comment: 'Las negras se comen el peón: juego más abierto y activo.' },
    [`${MORPHY} Nxe4 d4`]: {
      comment: 'Abre el centro aprovechando que el rey negro todavía no ha enrocado.',
    },
    [`${MORPHY} Nxe4 d4 b5 Bb3 d5`]: { comment: 'Sujeta el caballo de e4 con un peón.' },
    [`${MORPHY} Nxe4 d4 b5 Bb3 d5 dxe5 Be6`]: {
      comment: 'Defiende d5 y completa el desarrollo. Posición típica de la Abierta.',
    },
    [`${TRUNK} a6 Bxc6`]: {
      comment: 'Cambia el alfil por el caballo para estropear la estructura de peones negra.',
    },
    [`${TRUNK} a6 Bxc6 dxc6`]: {
      comment: 'Se captura hacia el centro: así se abre camino al alfil de c8.',
    },
    [`${TRUNK} a6 Bxc6 dxc6 O-O f6`]: { comment: 'Defiende e5 con un peón (idea de Gligorić).' },
    [`${TRUNK} Nf6`]: {
      comment: 'En vez de defender, contraataca e4. Muy sólida: la usan los campeones del mundo.',
    },
    [`${TRUNK} Nf6 O-O`]: { comment: 'Igual que antes: las blancas enrocan y no defienden e4.' },
    [`${TRUNK} Nf6 O-O Nxe4 d4`]: {
      comment: 'Las blancas recuperarán el peón atacando en el centro.',
    },
    [`${TRUNK} Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8`]: {
      name: 'Muro de Berlín',
      comment:
        'Se cambian las damas muy pronto. El rey negro ya no podrá enrocar, pero la posición negra es muy difícil de romper.',
    },
    [`${TRUNK} Bc5`]: { comment: 'Lleva el alfil a una diagonal activa, apuntando a f2.' },
    [`${TRUNK} Bc5 c3`]: { comment: 'Prepara d4 para ganar espacio y echar al alfil.' },
    [`${TRUNK} f5`]: {
      comment: 'Gambito: las negras atacan e4 de inmediato. Agresivo y arriesgado.',
    },
    [`${TRUNK} f5 Nc3`]: { comment: 'Defiende e4 desarrollando una pieza.' },
  },
}
