export type Meter = { label: string; percent: number }
export type Usage = { meters: Meter[]; cost: string | null }

declare module 'claude-code' {
  interface PluginState {
    'paper-usage': { usage: Usage }
  }
}
