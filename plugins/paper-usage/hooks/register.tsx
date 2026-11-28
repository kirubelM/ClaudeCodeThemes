import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionCost, ThemeMessageRule, SessionContextUsage, SessionRateLimit, ThemeSetArgs } from 'claude-code'

import type { Meter, Usage } from '../types'
import { makeColors } from './make-colors.js'

const { theme, problems } = makeColors({
  label: 'Paper and ink',
  roles: { accent: '#2f5d8c', danger: '#b3392f', success: '#4e7d3a', warning: '#a86f14', pro: '#6d4f94' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#efe6d3',
        'surface-1': '#f4ecdc',
        'surface-2': '#faf5e9',
        'text-primary': '#2a241d',
        'text-secondary': '#544a3d',
        'text-muted': '#6a5f50',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0f1724',
        'surface-1': '#151f2e',
        'surface-2': '#1b2738',
        'surface-3': '#222f43',
        'text-primary': '#e6edf7',
        'text-secondary': '#b9c6d9',
        'text-muted': '#93a3bb',
      },
    },
  },
})

// A sunset: golden hour by day, deep dusk with stars in dark mode. Slow clouds, a breathing sun.
const stars = Array.from({ length: 24 }, (_, i) => {
  const x = (i * 41 + 7) % 100
  const y = (i * 23) % 48
  const r = 0.25 + (i % 3) * 0.15
  const delay = -(i * 0.9)

  return `<circle class="st" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${delay}s"/>`
}).join('')

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
<style>
.sky{fill:url(#dayg)}
.sun{fill:#ffd9a0;opacity:.9;transform-origin:50px 66px;animation:breathe 9s ease-in-out infinite}
.glow{fill:#ffb36b;opacity:.35;transform-origin:50px 66px;animation:breathe 9s ease-in-out infinite}
.c1{fill:#fff1dc;opacity:.55;animation:float1 60s linear infinite}
.c2{fill:#ffd2b0;opacity:.45;animation:float2 85s linear infinite}
.h1{fill:#c97a5a}
.h2{fill:#a85b4a}
.h3{fill:#7d4440}
.st{fill:#fff;opacity:0}
@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes float1{0%{transform:translateX(-30px)}100%{transform:translateX(130px)}}
@keyframes float2{0%{transform:translateX(120px)}100%{transform:translateX(-40px)}}
@keyframes tw{0%,100%{opacity:.15}50%{opacity:.8}}
@media (prefers-color-scheme: dark){
.sky{fill:url(#nightg)}
.sun{fill:#ffb27a;opacity:.75}
.glow{fill:#e8745a;opacity:.3}
.c1{fill:#6a5a8a;opacity:.45}
.c2{fill:#8a5a7a;opacity:.4}
.h1{fill:#4a3558}
.h2{fill:#332747}
.h3{fill:#1e1730}
.st{animation:tw 5s ease-in-out infinite}
}
@media (prefers-reduced-motion: reduce){.sun,.glow,.c1,.c2,.st{animation:none}.st{opacity:.5}}
</style>
<defs>
<linearGradient id="dayg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c58f"/><stop offset=".45" stop-color="#f4a77a"/><stop offset=".75" stop-color="#e98a73"/><stop offset="1" stop-color="#b9586a"/></linearGradient>
<linearGradient id="nightg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171b3a"/><stop offset=".5" stop-color="#3b2a5a"/><stop offset=".8" stop-color="#8a4560"/><stop offset="1" stop-color="#c26a5a"/></linearGradient>
</defs>
<rect class="sky" width="100" height="100"/>
${stars}
<circle class="glow" cx="50" cy="66" r="22"/>
<circle class="sun" cx="50" cy="66" r="11"/>
<ellipse class="c1" cx="20" cy="28" rx="16" ry="2.6"/>
<ellipse class="c1" cx="32" cy="31" rx="10" ry="1.8"/>
<ellipse class="c2" cx="70" cy="20" rx="18" ry="2.4"/>
<path class="h1" d="M0 72 Q20 62 40 70 T80 68 T100 72 V100 H0Z"/>
<path class="h2" d="M0 80 Q25 72 50 80 T100 78 V100 H0Z"/>
<path class="h3" d="M0 90 Q30 84 60 90 T100 88 V100 H0Z"/>
</svg>`

const AURORA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
<style>
.sky{fill:url(#adayg)}
.r1{fill:url(#rg1);opacity:.55;transform-origin:50px 40px;animation:sway1 14s ease-in-out infinite}
.r2{fill:url(#rg2);opacity:.45;transform-origin:50px 40px;animation:sway2 19s ease-in-out infinite}
.r3{fill:url(#rg3);opacity:.35;transform-origin:50px 40px;animation:sway1 25s ease-in-out infinite reverse}
.st{fill:#fff;opacity:0}
.g{fill:#2a3a52}
@keyframes sway1{0%,100%{transform:translateX(-4px) scaleY(1)}50%{transform:translateX(5px) scaleY(1.12)}}
@keyframes sway2{0%,100%{transform:translateX(5px) scaleY(1.05)}50%{transform:translateX(-6px) scaleY(.92)}}
@keyframes tw{0%,100%{opacity:.15}50%{opacity:.8}}
@media (prefers-color-scheme: dark){
.sky{fill:url(#anightg)}
.g{fill:#0a1020}
.st{animation:tw 6s ease-in-out infinite}
.r1{opacity:.8}.r2{opacity:.7}.r3{opacity:.55}
}
@media (prefers-reduced-motion: reduce){.r1,.r2,.r3,.st{animation:none}.st{opacity:.4}}
</style>
<defs>
<linearGradient id="adayg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe9f2"/><stop offset="1" stop-color="#efe3ee"/></linearGradient>
<linearGradient id="anightg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a1a"/><stop offset="1" stop-color="#0d1f2e"/></linearGradient>
<linearGradient id="rg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5df2b0" stop-opacity="0"/><stop offset=".4" stop-color="#5df2b0"/><stop offset="1" stop-color="#3a9ad9" stop-opacity="0"/></linearGradient>
<linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b7bff" stop-opacity="0"/><stop offset=".5" stop-color="#8a6bf0"/><stop offset="1" stop-color="#4ad0c0" stop-opacity="0"/></linearGradient>
<linearGradient id="rg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fd0" stop-opacity="0"/><stop offset=".5" stop-color="#e86bb8"/><stop offset="1" stop-color="#6ab0f0" stop-opacity="0"/></linearGradient>
</defs>
<rect class="sky" width="100" height="100"/>
${stars}
<path class="r1" d="M-5 62 Q15 20 35 34 T70 22 T105 40 V62 Q80 52 55 58 T-5 74Z"/>
<path class="r2" d="M-5 70 Q20 34 42 44 T78 32 T105 52 V70 Q82 60 58 66 T-5 82Z"/>
<path class="r3" d="M-5 54 Q25 14 48 26 T88 16 T105 30 V54 Q78 42 52 48 T-5 66Z"/>
<path class="g" d="M0 88 L8 80 L14 86 L24 74 L33 84 L44 78 L56 88 L68 76 L78 86 L90 78 L100 86 V100 H0Z"/>
</svg>`

const flakes = Array.from({ length: 36 }, (_, i) => {
  const x = (i * 29 + 5) % 100
  const r = 0.35 + (i % 4) * 0.2
  const dur = 9 + (i % 7) * 2.5
  const delay = -(i * 1.3)
  const drift = (i % 2 === 0 ? 1 : -1) * (2 + (i % 3))

  return `<circle class="f" cx="${x}" cy="-3" r="${r}" style="animation-duration:${dur}s;animation-delay:${delay}s;--d:${drift}px"/>`
}).join('')

const SNOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
<style>
.sky{fill:url(#sdayg)}
.f{fill:#ffffff;opacity:.9;animation-name:fall;animation-iteration-count:infinite;animation-timing-function:linear}
.moon{fill:#f5f7ff;opacity:0}
.h1{fill:#f4f8fc}
.h2{fill:#e3edf6}
.t{fill:#5f7f8f}
.tl{fill:#eaf2f8}
@keyframes fall{0%{transform:translate(0,0)}50%{transform:translate(var(--d),55px)}100%{transform:translate(0,110px)}}
@media (prefers-color-scheme: dark){
.sky{fill:url(#snightg)}
.f{fill:#dfe9ff;opacity:.85}
.moon{opacity:.9}
.h1{fill:#c9d6ea}
.h2{fill:#9fb1cf}
.t{fill:#0f1a2c}
.tl{fill:#b8c8e2}
}
@media (prefers-reduced-motion: reduce){.f{animation:none;transform:translateY(40px)}}
</style>
<defs>
<linearGradient id="sdayg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ee"/><stop offset="1" stop-color="#eaf1f7"/></linearGradient>
<linearGradient id="snightg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1226"/><stop offset="1" stop-color="#22385a"/></linearGradient>
</defs>
<rect class="sky" width="100" height="100"/>
<circle class="moon" cx="78" cy="18" r="6"/>
${flakes}
<path class="h2" d="M0 74 Q25 64 52 72 T100 70 V100 H0Z"/>
<path class="t" d="M12 78 L17 60 L22 78Z M17 70 L23 54 L29 70Z M82 80 L88 58 L94 80Z M74 76 L79 62 L84 76Z"/>
<path class="tl" d="M17 60 L15 64 L19 64Z M23 54 L21 58 L25 58Z M88 58 L86 62 L90 62Z M79 62 L77 66 L81 66Z"/>
<path class="h1" d="M0 86 Q30 76 60 86 T100 84 V100 H0Z"/>
</svg>`

const SCENES: Record<string, string> = { sunset: SCENE, aurora: AURORA, snow: SNOW }

const note: ThemeMessageRule = { radius: 12, paddingX: 14, paddingY: 10 }

// Message bubble colors, set after makeColors as the docs require.
const inputs = theme.inputs as { light: Record<string, string>; dark: Record<string, string> }
Object.assign(inputs.light, {
  'bg-user-message': '#007aff',
  'text-user-message': '#ffffff',
  'bg-assistant-message': '#f6eedd',
  'text-assistant-message': '#2a241d',
})
Object.assign(inputs.dark, {
  'bg-user-message': '#0a84ff',
  'text-user-message': '#ffffff',
  'bg-assistant-message': '#172233',
  'text-assistant-message': '#e6edf7',
})

const lookFor = (scene: string): ThemeSetArgs => ({
  colors: theme,
  backdrop: { scene },
  style: {
    Text: { fontFamily: ['serif'], fontSize: 16, lineHeight: 25 },
    Heading: { fontFamily: ['serif'], fontWeight: 'semibold' },
    UserMessage: { ...note, backgroundColor: 'bg-user-message', color: 'text-user-message' },
    AssistantMessage: { ...note, backgroundColor: 'bg-assistant-message', color: 'text-assistant-message' },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 8 },
  },
  // Quiet and sparse; plays only if you turn theme sound on with the speaker button.
  sound: {
    ambience: { layers: [{ wave: 'pink', drone: true, gain: 0.08 }] },
    cues: { done: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.12 }] } },
  },
})

const initial: Usage = { meters: [], cost: null }
const usage = atom({ plugin: 'paper-usage', key: 'usage' } as const, initial)

const bar = (percent: number): string => {
  const filled = Math.max(0, Math.min(10, Math.round(percent / 10)))

  return '█'.repeat(filled) + '░'.repeat(10 - filled)
}

type Reading = { context: SessionContextUsage; rateLimits: SessionRateLimit[]; cost?: SessionCost }

const toUsage = (r: Reading): Usage => {
  const meters: Meter[] = []
  const percent = r.context.percent ?? (r.context.tokens !== undefined && r.context.window > 0 ? (r.context.tokens / r.context.window) * 100 : undefined)

  if (percent !== undefined) {
    meters.push({ label: 'Context', percent })
  }

  for (const limit of r.rateLimits) {
    const label = limit.kind === 'five_hour' ? '5-hour' : limit.kind === 'seven_day' ? '7-day' : limit.kind
    meters.push({ label, percent: limit.percentUsed })
  }

  return { meters, cost: r.cost === undefined ? null : `$${r.cost.usd.toFixed(2)}` }
}

async function setScene($: EngineInterface, scene: string) {
  const look = lookFor(scene)

  try {
    return await $.theme.set(look)
  } catch (error) {
    $.ui.log(String(error))

    return await $.theme.set({ colors: look.colors, backdrop: look.backdrop })
  }
}

export const register: Register = on => {
  let scene = 'sunset'

  on('command.run', { command: 'scene' }, async ($, e) => {
    const wanted = e.args.trim().toLowerCase()

    if (!(wanted in SCENES)) {
      return { text: `Scenes: ${Object.keys(SCENES).join(', ')}. Now showing ${scene}. Use /scene sunset, /scene aurora or /scene snow.` }
    }
    scene = wanted
    await setScene($, scene)

    return { text: `Backdrop changed to ${scene}.` }
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await $.command.register({ name: 'scene', description: 'Change the backdrop: sunset, aurora or snow' })
    const set = await setScene($, scene)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    const first = toUsage(await $.session.usage())
    await update($, usage, () => first)

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENES[e.props.scene] ?? SCENE} alt="A slow animated backdrop" isInteractive />
  })

  on('session.measure', async ($, e, next) => {
    await update($, usage, () => toUsage(e))

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const { meters, cost } = await read($, usage)

    if (e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    if (meters.length === 0 && cost === null) {
      return (
        <Box>
          <Text dimColor>Usage: waiting for the first reading</Text>
        </Box>
      )
    }

    return (
      <Box>
        {meters.map(m => (
          <Text key={m.label} weight="bold" color={m.percent >= 90 ? 'error' : m.percent >= 70 ? 'warning' : 'success'}>
            {m.label} {bar(m.percent)} {Math.round(m.percent)}%{'   '}
          </Text>
        ))}
        {cost === null ? null : <Text dimColor>Cost {cost}</Text>}
      </Box>
    )
  })
}
