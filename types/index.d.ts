// O que o fundo está mostrando agora.
// idle: céu calmo; busy: dobra espacial; waiting: farol no planeta; done: estrelas cadentes.
export type Phase = 'idle' | 'busy' | 'waiting' | 'done'

declare module 'claude-code' {
  interface PluginState {
    'tema-espaco': { phase: Phase }
  }
}
