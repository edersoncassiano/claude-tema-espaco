import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs, Timer } from 'claude-code'

import type { Phase } from '../types'
import { makeColors } from './make-colors.js'
import { ALT, SCENES } from './scene'

const SCENE = 'espaco'
// Quanto tempo a comemoração fica na tela depois que o Claude termina.
const DONE_MS = 6000

const phase = atom({ plugin: 'tema-espaco', key: 'phase' } as const, 'idle' as Phase)

// Cores de céu noturno: cinzas puxados para o azul-violeta, só no modo escuro.
const { theme, problems } = makeColors({
  label: 'Espaço',
  only: 'dark',
  roles: { accent: '#7c9cff', danger: '#ff6b7d', success: '#5ee0a0', warning: '#ffc266', pro: '#c08cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0e1f',
        'surface-1': '#10142a',
        'surface-2': '#141932',
        'surface-3': '#181d38',
        'text-primary': '#eef0ff',
        'text-secondary': '#c6cae8',
        'text-muted': '#a0a6cc',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: SCENE, glass: { blur: 18, tint: '#0b0e1f', opacity: 0.62 } },
}

async function applyLook($: EngineInterface): Promise<string> {
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }
  const set = await $.theme.set(LOOK)

  return set.isDrawn ? 'Tema Espaço ligado.' : `Tema Espaço não desenhado: ${set.reason}`
}

let doneTimer: Timer | undefined

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'espaco',
      description: 'Liga o tema Espaço; "/espaco off" volta ao visual do app',
    })
    const said = await applyLook($)

    if (!said.startsWith('Tema Espaço ligado')) {
      $.ui.status(said)
    }

    return next(e)
  })

  on('command.run', { command: 'espaco' }, async ($, e) => {
    if (e.args.trim().toLowerCase() === 'off') {
      await $.theme.clear()

      return { text: 'Tema Espaço desligado. "/espaco" liga de novo.' }
    }

    return { text: await applyLook($) }
  })

  on('session.state', async ($, e, next) => {
    const current = await read($, phase)
    let to: Phase

    if (e.status === 'busy') {
      to = 'busy'
    } else if (e.status === 'waiting') {
      to = 'waiting'
    } else {
      // Ao terminar um trabalho, comemora; fora isso, céu calmo.
      to = current === 'busy' || current === 'done' ? 'done' : 'idle'
    }

    if (to !== current) {
      doneTimer?.cancel()
      doneTimer = undefined

      if (to === 'done') {
        doneTimer = $.clock.after(DONE_MS, () => {
          void update($, phase, p => (p === 'done' ? 'idle' : p))
        })
      }
      await update($, phase, () => to)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const now = await read($, phase)

    return <Svg source={SCENES[now]} alt={ALT[now]} isInteractive />
  })
}
