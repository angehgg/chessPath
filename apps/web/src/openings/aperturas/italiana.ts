// Apertura Italiana: 1.e4 e5 2.Nf3 Nc6 3.Bc4

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nf3 Nc6 Bc4'
const PIANO = `${TRUNK} Bc5 c3 Nf6`

export const italiana: OpeningData = {
  id: 'italiana',
  name: 'Apertura Italiana',
  alias: 'Giuoco Piano',
  side: 'w',
  summary:
    'La apertura clásica por excelencia: desarrollo rápido, enroque pronto y el alfil de c4 apuntando a f7, el punto más débil de las negras.',
  lines: [
    {
      name: 'Giuoco Pianissimo',
      moves: `${PIANO} d3 d6 O-O O-O Re1 a6 Bb3`,
      plan: 'Juego lento: lleva el caballo de b1 por d2 y f1 hasta g3, prepara d4 con calma y vigila la clavada …Bg4. Si las negras juegan …Na5, conserva el alfil retirándolo a c2.',
    },
    {
      name: 'Giuoco Piano central',
      moves: `${PIANO} d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5`,
      plan: 'Tienes un centro grande, pero las negras lo atacan con …d5. Tras exd5 Nxd5, juega Qb3 presionando d5 y f7, enroca y coloca las torres en las columnas centrales.',
    },
    {
      name: 'Gambito Evans',
      moves: `${TRUNK} Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O`,
      plan: 'Has dado un peón a cambio de desarrollo y centro. Ataca rápido: Qb3 contra f7, Ba3 para impedir el enroque negro y e5 para echar al caballo de f6. Si dudas, las negras se consolidan.',
    },
    {
      name: 'Defensa de los Dos Caballos',
      moves: `${TRUNK} Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5`,
      plan: 'Tienes un peón de más, pero las negras están más activas. Juega d4 para sujetar el caballo de e5, enroca y saca el resto de piezas sin prisa. Si sobrevives al ataque, el peón extra decidirá.',
    },
    {
      name: 'Defensa Húngara',
      moves: `${TRUNK} Be7 d4 d6 Nc3 Nf6 h3 O-O O-O`,
      plan: 'Las negras juegan muy a la defensiva. Tienes más espacio: mantén el peón de d4, coloca las torres en d1 y e1 y busca d5 para ganar aún más terreno.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro y abre camino a la dama y al alfil de f1.' },
    'e4 e5 Nf3': { comment: 'Desarrolla el caballo atacando el peón de e5.' },
    'e4 e5 Nf3 Nc6': { comment: 'Defiende e5 desarrollando una pieza.' },
    [TRUNK]: {
      name: 'Apertura Italiana',
      comment:
        'El alfil va a su mejor diagonal y mira a f7, la casilla que solo defiende el rey negro.',
    },
    [`${TRUNK} Bc5`]: {
      comment: 'Las negras copian la idea: su alfil apunta a f2, el punto débil blanco.',
    },
    [`${TRUNK} Bc5 c3`]: { comment: 'Prepara d4 para construir un centro de peones.' },
    [`${PIANO} d3`]: {
      comment: 'Defiende e4 y aplaza la lucha central: primero el desarrollo y el enroque.',
    },
    [`${PIANO} d3 d6 O-O O-O Re1 a6 Bb3`]: {
      comment: 'El alfil se aparta de …d5 y de …Na5 y sigue mirando a f7.',
    },
    [`${PIANO} d4`]: { comment: 'Ahora sí: el centro se abre a cambio de tiempo y espacio.' },
    [`${PIANO} d4 exd4 cxd4 Bb4+`]: {
      comment: 'Las negras dan jaque para cambiar piezas y aliviar la presión.',
    },
    [`${PIANO} d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5`]: {
      comment: 'La jugada liberadora: las negras golpean el centro antes de que se haga fuerte.',
    },
    [`${TRUNK} Bc5 b4`]: {
      name: 'Gambito Evans',
      comment:
        'Se ofrece un peón para ganar tiempo atacando al alfil y jugar c3 y d4 con ganancia.',
    },
    [`${TRUNK} Bc5 b4 Bxb4 c3`]: { comment: 'Echa al alfil y prepara d4.' },
    [`${TRUNK} Nf6`]: {
      comment: 'En lugar de copiar, las negras contraatacan el peón de e4.',
    },
    [`${TRUNK} Nf6 Ng5`]: {
      comment: 'Ataque directo a f7 con caballo y alfil. Las negras deben reaccionar ya.',
    },
    [`${TRUNK} Nf6 Ng5 d5`]: { comment: 'Tapa la diagonal del alfil con un peón.' },
    [`${TRUNK} Nf6 Ng5 d5 exd5 Na5`]: {
      comment: 'Las negras sacrifican un peón para echar al alfil y ganar tiempo.',
    },
    [`${TRUNK} Be7`]: {
      comment: 'Desarrollo modesto: el alfil defiende y evita cualquier ataque sobre f7.',
    },
  },
}
