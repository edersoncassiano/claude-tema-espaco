import type { Phase } from '../types'

// Gerador pseudoaleatório com semente fixa: o céu é o mesmo a cada carga.
function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const W = 1600
const H = 900
const CX = W / 2
const CY = H / 2

const r = (n: number) => Math.round(n * 10) / 10

function stars(): string {
  const next = rng(7)
  const tints = ['#ffffff', '#dfe8ff', '#cfd9ff', '#fff4e0']
  let out = ''

  for (let i = 0; i < 230; i += 1) {
    const x = r(next() * W)
    const y = r(next() * H)
    const size = r(0.5 + next() * next() * 1.6)
    const tint = tints[Math.floor(next() * tints.length)]
    const delay = Math.floor(next() * 5)
    out += `<circle class="st t${delay}" cx="${x}" cy="${y}" r="${size}" fill="${tint}"/>`
  }

  return out
}

// Riscos de dobra espacial, longe do centro, onde fica o texto.
function warp(): string {
  const next = rng(11)
  let out = ''

  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * Math.PI * 2 + next() * 0.06
    const inner = 380 + next() * 60
    const outer = inner + 40 + next() * 70
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const delay = Math.floor(next() * 6)
    out +=
      `<line class="ws w${delay}" x1="${r(CX + cos * inner)}" y1="${r(CY + sin * inner)}" ` +
      `x2="${r(CX + cos * outer)}" y2="${r(CY + sin * outer)}"/>`
  }

  return out
}

// Estrelas cadentes da comemoração: partem do alto à direita e descem para a esquerda.
function shooting(): string {
  const spots: Array<[number, number]> = [
    [1500, 90],
    [1180, 40],
    [1560, 300],
    [900, 70],
    [1380, 180],
  ]

  return spots
    .map(
      ([x, y], i) =>
        `<g transform="translate(${x} ${y})"><g class="sh s${i}">` +
        `<line x1="0" y1="0" x2="150" y2="-80" stroke="url(#tail)" stroke-width="2.4" stroke-linecap="round"/>` +
        `<circle r="2.6" fill="#ffffff"/></g></g>`,
    )
    .join('')
}

const STYLE = `
.st{animation:tw 7s ease-in-out infinite}
.t1{animation-delay:-1.4s}.t2{animation-delay:-2.8s}.t3{animation-delay:-4.2s}.t4{animation-delay:-5.6s}
@keyframes tw{0%,100%{opacity:.95}50%{opacity:.4}}
.neb{transform-box:fill-box;transform-origin:center;opacity:.5;animation:drift 70s ease-in-out infinite alternate}
.n2{animation-duration:90s;animation-delay:-30s}
@keyframes drift{from{transform:translate(-25px,6px) scale(1)}to{transform:translate(30px,-14px) scale(1.07)}}
.planet{transform-box:fill-box;transform-origin:center;animation:bob 40s ease-in-out infinite alternate}
@keyframes bob{from{transform:translate(0,0)}to{transform:translate(-8px,6px)}}
.ws{stroke:#b8dcff;stroke-width:2.2;stroke-linecap:round;opacity:0;transform-box:view-box;transform-origin:${CX}px ${CY}px}
.beacon,.glow{opacity:0}
.sh{opacity:0}
.busy .neb{opacity:.85;animation-duration:20s}
.busy .st{animation-duration:3s}
.busy .ws{animation:warp 2.2s linear infinite}
.w1{animation-delay:-.37s}.w2{animation-delay:-.73s}.w3{animation-delay:-1.1s}.w4{animation-delay:-1.47s}.w5{animation-delay:-1.83s}
@keyframes warp{0%{transform:scale(.7);opacity:0}35%{opacity:.85}100%{transform:scale(1.8);opacity:0}}
.wait .beacon{animation:beac 3.2s ease-in-out infinite}
@keyframes beac{0%,100%{opacity:.15}50%{opacity:.75}}
.done .sh{animation:shoot 1.7s ease-out 1 both}
.s1{animation-delay:.45s}.s2{animation-delay:.9s}.s3{animation-delay:1.5s}.s4{animation-delay:2.1s}
.s0{animation-delay:0s}
@keyframes shoot{0%{transform:translate(0,0);opacity:0}12%{opacity:1}100%{transform:translate(-760px,405px);opacity:0}}
.done .glow{animation:bloom 4.5s ease-out 1 both}
@keyframes bloom{0%{opacity:0}30%{opacity:.55}100%{opacity:0}}
`

const DEFS =
  `<defs>` +
  `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
  `<stop offset="0" stop-color="#05071a"/><stop offset=".6" stop-color="#0a0b24"/><stop offset="1" stop-color="#120c2c"/></linearGradient>` +
  `<radialGradient id="nebA"><stop offset="0" stop-color="#7a4dd8" stop-opacity=".55"/>` +
  `<stop offset=".5" stop-color="#4b2b9a" stop-opacity=".22"/><stop offset="1" stop-color="#2a1660" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="nebB"><stop offset="0" stop-color="#2bb7c9" stop-opacity=".45"/>` +
  `<stop offset=".55" stop-color="#1d6f9a" stop-opacity=".18"/><stop offset="1" stop-color="#0f3a66" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="body" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb38a"/>` +
  `<stop offset=".45" stop-color="#d0607a"/><stop offset="1" stop-color="#3a1a4e"/></radialGradient>` +
  `<radialGradient id="halo"><stop offset=".55" stop-color="#ffc266" stop-opacity=".0"/>` +
  `<stop offset=".7" stop-color="#ffc266" stop-opacity=".55"/><stop offset="1" stop-color="#ffc266" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="bloom"><stop offset="0" stop-color="#9f7bff" stop-opacity=".5"/>` +
  `<stop offset="1" stop-color="#9f7bff" stop-opacity="0"/></radialGradient>` +
  `<linearGradient id="tail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="150" y2="-80">` +
  `<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd4ff" stop-opacity="0"/></linearGradient>` +
  `</defs>`

const PLANET =
  `<g class="planet">` +
  `<circle class="beacon" cx="1330" cy="200" r="170" fill="url(#halo)"/>` +
  `<ellipse cx="1330" cy="200" rx="165" ry="30" fill="none" stroke="#e8b48f" stroke-opacity=".35" stroke-width="6" transform="rotate(-16 1330 200)"/>` +
  `<circle cx="1330" cy="200" r="92" fill="url(#body)"/>` +
  `<path d="M1165 200 A165 30 0 0 0 1495 200" fill="none" stroke="#f3c9a6" stroke-opacity=".6" stroke-width="6" transform="rotate(-16 1330 200)"/>` +
  `<circle cx="1495" cy="300" r="14" fill="#c9cbe0"/><circle cx="1491" cy="296" r="14" fill="#0a0b24" fill-opacity=".35"/>` +
  `</g>`

const BODY =
  `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
  `<ellipse class="neb" cx="330" cy="260" rx="430" ry="260" fill="url(#nebA)"/>` +
  `<ellipse class="neb n2" cx="1230" cy="690" rx="470" ry="240" fill="url(#nebB)"/>` +
  `<g>${stars()}</g>` +
  `<g>${warp()}</g>` +
  PLANET +
  `<ellipse class="glow" cx="${CX}" cy="${CY}" rx="900" ry="560" fill="url(#bloom)"/>` +
  `<g>${shooting()}</g>`

const CLASS: Record<Phase, string> = {
  idle: 'idle',
  busy: 'busy',
  waiting: 'wait',
  done: 'done',
}

function build(phase: Phase): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="${CLASS[phase]}">` +
    `<style>${STYLE}</style>` +
    DEFS +
    BODY +
    `</svg>`
  )
}

// Montado uma vez, na carga do módulo.
export const SCENES: Record<Phase, string> = {
  idle: build('idle'),
  busy: build('busy'),
  waiting: build('waiting'),
  done: build('done'),
}

export const ALT: Record<Phase, string> = {
  idle: 'Céu estrelado com nebulosas e um planeta com anel no canto',
  busy: 'Céu estrelado em dobra espacial, com riscos de luz saindo do centro',
  waiting: 'Céu estrelado com um farol âmbar pulsando ao redor do planeta',
  done: 'Céu estrelado com estrelas cadentes cruzando a tela',
}
