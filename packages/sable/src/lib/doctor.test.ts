import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

// Cases start the real command, which is slow when every suite runs at once.
vi.setConfig({ testTimeout: 60_000 })

const cli = resolve(__dirname, '../../bin/sable.mjs')
function inspect(css: string, source = '<SableThemeProvider defaultThemeId="personal" />', extra: Record<string, string> = {}) {
  const root = mkdtempSync(join(tmpdir(), 'sable-doctor-'))
  try {
    mkdirSync(join(root, 'src'))
    writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies: { '@sableui/react': '0.65.0', react: '^19', 'react-dom': '^19', tailwindcss: '^4' } }))
    writeFileSync(join(root, 'src/styles.css'), css)
    writeFileSync(join(root, 'src/app.tsx'), source)
    for (const [path, text] of Object.entries(extra)) { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text) }
    let output: string
    try { output = execFileSync(process.execPath, [cli, 'doctor', '--json'], { cwd: root, encoding: 'utf8' }) }
    catch (error) { output = String((error as { stdout: string }).stdout) }
    return JSON.parse(output).data
  } finally { rmSync(root, { recursive: true, force: true }) }
}
const imports = "@import 'tailwindcss';\n@import '@sableui/react/styles.css';\n@source '../node_modules/@sableui/react/dist/**/*.js';"

describe('doctor first-use consumer wiring', () => {
  it('follows local generated imports for workspace consumer CSS in source and dist modes', () => {
    for (const mode of ['src', 'dist']) {
      const css = `@import 'tailwindcss';\n@import './generated/sable.css';`
      const extra = { 'src/generated/sable.css': `@import '../../../../packages/sable/${mode}/styles.css';\n@import '../../../../packages/sable/${mode}/themes.css';\n@source '../../../../packages/sable/${mode}/**/*.js';` }
      expect(inspect(css, undefined, extra).failed).toBe(0)
      expect(inspect(css.split('\n').reverse().join('\n'), undefined, extra).checks.find((check: { name: string }) => check.name === 'css:order').status).toBe('fail')
    }
  })
  const styles = (report: { checks: { name: string; status: string; detail: string }[] }) => {
    const { status, detail } = report.checks.find((check) => check.name === 'css:styles')!
    return `${status} ${detail.replaceAll('\\', '/')}`
  }
  it('names the stylesheet the entry loads, and never a design preview', () => {
    const preview = { 'design/review/preview.css': imports, 'public/embed.css': imports, 'docs/site.css': imports }
    // Alphabetical order used to pick design/ first.
    expect(styles(inspect(imports, undefined, preview))).toBe('pass src/styles.css')
    // A preview that is wired does not make the app wired.
    expect(styles(inspect('body { margin: 0 }', undefined, preview))).toContain('fail')
    const entry = { ...preview, 'index.html': '<script type="module" src="/src/boot.tsx"></script>', 'src/boot.tsx': "import './theme/global.css'\n", 'src/theme/global.css': imports, 'src/index.css': imports }
    expect(styles(inspect(imports, undefined, entry))).toBe('pass src/theme/global.css')
    expect(styles(inspect(imports, undefined, { 'src/index.css': imports }))).toBe('pass src/index.css')
    // Unless the app itself imports it from there.
    expect(styles(inspect('', undefined, { 'src/index.css': "@import '../design/tokens.css';", 'design/tokens.css': imports }))).toBe('pass src/index.css')
  })
  it('accepts single-quoted imports and a portable scoped preset', () => {
    expect(inspect(`${imports}\n[data-sable-theme="personal"] { --background: white; --primary: green; }`).failed).toBe(0)
  })
  it('does not demand alternate CSS for a color-mode provider on the Sable theme', () => {
    expect(inspect(imports, '<SableThemeProvider defaultPreference="light" />').failed).toBe(0)
  })
  it('still rejects a selected design theme without CSS', () => {
    expect(inspect(imports).checks.find((check: { name: string }) => check.name === 'themes').status).toBe('fail')
  })
  it('does not treat commented-out imports or theme definitions as wiring', () => {
    const report = inspect(`/* @import 'tailwindcss'; @import '@sableui/react/styles.css'; [data-sable-theme="personal"] { --background: white; } */`)
    expect(report.checks.find((check: { name: string }) => check.name === 'css:styles').status).toBe('fail')
    expect(report.checks.find((check: { name: string }) => check.name === 'themes').status).toBe('fail')
  })
  it('rejects reversed import order with either quote style', () => {
    const report = inspect("@import '@sableui/react/styles.css';\n@import 'tailwindcss';")
    expect(report.checks.find((check: { name: string }) => check.name === 'css:order').status).toBe('fail')
  })
  // Icons are opt-in: an app that renders Sable with no IconProvider gets every
  // icon — its own and those inside Sable's components — as nothing, silently.
  it('fails an app that imports Sable but mounts no IconProvider', () => {
    const icons = inspect(imports, 'import { Button } from "@sableui/react"\nexport const App = () => <Button>Go</Button>').checks.find((check: { name: string }) => check.name === 'icons')
    expect(icons.status).toBe('fail')
    expect(icons.detail).toBe('No <IconProvider> — every <Icon> renders nothing.')
    expect(icons.fix).toContain('@sableui/react/icons/reicon')
  })
  it('passes an app that mounts an IconProvider', () => {
    const source = 'import { Button, IconProvider } from "@sableui/react"\nimport { reiconIconSet } from "@sableui/react/icons/reicon"\nexport const App = () => <IconProvider set={reiconIconSet}><Button>Go</Button></IconProvider>'
    const report = inspect(imports, source)
    expect(report.checks.find((check: { name: string }) => check.name === 'icons').status).toBe('pass')
    expect(report.failed).toBe(0)
  })
  // The viewport tag: read by a phone before any CSS, and silent when wrong.
  const viewportOf = (source: string, html?: string) =>
    inspect(imports, source, html ? { 'index.html': html } : {}).checks.find((check: { name: string }) => check.name === 'viewport')
  const nav = 'import { BottomNav, IconProvider } from "@sableui/react"\nexport const App = () => <IconProvider><BottomNav /></IconProvider>'
  it('warns when the app pads for safe areas and the viewport does not cover them', () => {
    const viewport = viewportOf(nav, '<meta name="viewport" content="width=device-width, initial-scale=1" />')
    expect(viewport.status).toBe('warn')
    expect(viewport.fix).toContain('viewport-fit=cover')
  })
  it('passes a viewport that covers the safe areas, as a tag or a Next.js export', () => {
    expect(viewportOf(nav, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />').status).toBe('pass')
    expect(viewportOf(`${nav}
export const viewport = { width: "device-width", viewportFit: "cover" }`).status).toBe('pass')
  })
  it('warns about a viewport that locks zoom, whatever else the app does', () => {
    const viewport = viewportOf('<SableThemeProvider defaultPreference="light" />', '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />')
    expect(viewport.status).toBe('warn')
    expect(viewport.detail).toContain('locks zoom')
  })
  it('says nothing about the viewport of an app with no safe-area padding', () => {
    expect(viewportOf('<SableThemeProvider defaultPreference="light" />', '<meta name="viewport" content="width=device-width, initial-scale=1" />')).toBeUndefined()
  })
  it('accepts a bundled alternate stylesheet', () => {
    expect(inspect(`${imports}\n@import '@sableui/react/theme/prism.css';`).failed).toBe(0)
  })
})

/* doctor --fix and init, against starter-shaped apps. Installs are never run
 * here (--no-install); the install path reports the command instead. */
function starter(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'sable-fix-'))
  for (const [path, text] of Object.entries(files)) { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text) }
  return root
}
function sable(root: string, args: string[]) {
  let output: string
  try { output = execFileSync(process.execPath, [cli, ...args, '--json'], { cwd: root, encoding: 'utf8' }) }
  catch (error) { output = String((error as { stdout: string }).stdout) }
  return JSON.parse(output)
}
const read = (root: string, path: string) => readFileSync(join(root, path), 'utf8')
const viteDeps = { dependencies: { '@sableui/react': '^0.11.0', react: '^19.1.0', 'react-dom': '^19.1.0' }, devDependencies: { vite: '^7.0.0', '@vitejs/plugin-react': '^5.0.0', tailwindcss: '^4.1.0', '@tailwindcss/vite': '^4.1.0' } }
const viteApp = (extra: Record<string, string> = {}) => starter({
  'package.json': JSON.stringify(viteDeps),
  'pnpm-lock.yaml': '',
  'vite.config.ts': "import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n})\n",
  'index.html': '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n  </head>\n  <body>\n    <div id="root"></div>\n  </body>\n</html>\n',
  'src/main.tsx': "import { StrictMode } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport './index.css'\nimport App from './App.tsx'\n\ncreateRoot(document.getElementById('root')!).render(\n  <StrictMode>\n    <App />\n  </StrictMode>,\n)\n",
  'src/index.css': ':root {\n  font-family: system-ui;\n}\n',
  'src/App.tsx': 'import { Button } from "@sableui/react"\nexport default function App() { return <Button>Go</Button> }\n',
  ...extra,
})
type Fix = { check: string; status: string; file?: string; snippet?: string }
const fix = (data: { fixes: Fix[] }, check: string) => data.fixes.find((f) => f.check === check)

describe('doctor --fix', () => {
  it('wires a Vite starter: imports in order, Tailwind plugin, dedupe, fonts and IconProvider, then passes', () => {
    const root = viteApp()
    try {
      const { type, data } = sable(root, ['doctor', '--fix', '--no-install'])
      expect(type).toBe('doctor.fix')
      expect(data.failed).toBe(0)
      expect(data.fixes.every((f: Fix) => f.status === 'applied')).toBe(true)
      expect(read(root, 'src/index.css')).toMatch(/^@import "tailwindcss";\n@import "@sableui\/react\/styles\.css";\n@source "\.\.\/node_modules\/@sableui\/react\/dist\/\*\*\/\*\.\{js,mjs\}";\n:root/)
      const config = read(root, 'vite.config.ts')
      expect(config).toContain("import tailwindcss from '@tailwindcss/vite'")
      expect(config).toContain('plugins: [tailwindcss(), react()]')
      expect(config).toContain("resolve: { dedupe: ['react', 'react-dom'] }")
      expect(read(root, 'index.html')).toContain('family=DM+Mono')
      const main = read(root, 'src/main.tsx')
      expect(main).toContain('<IconProvider set={reiconIconSet}>\n      <App />\n    </IconProvider>')
      expect(main).toContain("import { reiconIconSet } from '@sableui/react/icons/reicon'")
      // Idempotent: a second run finds nothing left to do.
      expect(sable(root, ['doctor', '--fix', '--no-install']).data.fixes).toEqual([])
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  // The real starter imports nothing from Sable, so doctor has no fonts or icons
  // check to flag. init wires both anyway: using Sable is what it is for.
  it('init wires fonts and IconProvider on a starter that does not import Sable yet', () => {
    const root = viteApp({ 'src/App.tsx': 'export default function App() { return <h1>Vite + React</h1> }\n' })
    try {
      const { type, data } = sable(root, ['init', '--no-install', '--no-agent'])
      expect(type).toBe('init')
      expect(fix(data, 'fonts')?.status).toBe('applied')
      expect(fix(data, 'icons')?.status).toBe('applied')
      expect(read(root, 'index.html')).toContain('family=DM+Mono')
      expect(read(root, 'src/main.tsx')).toContain('<IconProvider set={reiconIconSet}>\n      <App />\n    </IconProvider>')
      // doctor --fix on the same app stays out of it: nothing uses Sable yet.
      const again = viteApp({ 'src/App.tsx': 'export default function App() { return <h1>Vite + React</h1> }\n' })
      try {
        const fixes = sable(again, ['doctor', '--fix', '--no-install']).data.fixes as Fix[]
        expect(fixes.some((f) => f.check === 'fonts' || f.check === 'icons')).toBe(false)
      } finally { rmSync(again, { recursive: true, force: true }) }
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('writes nothing with --dry-run, and reports what it would change', () => {
    const root = viteApp()
    const files = ['vite.config.ts', 'src/index.css', 'src/main.tsx', 'index.html']
    try {
      const before = files.map((f) => read(root, f))
      const { data } = sable(root, ['doctor', '--dry-run'])
      expect(data.dryRun).toBe(true)
      expect(data.fixes.length).toBeGreaterThan(0)
      expect(data.fixes.every((f: Fix) => f.status === 'would-apply')).toBe(true)
      expect(data.failed).toBeGreaterThan(0)
      expect(files.map((f) => read(root, f))).toEqual(before)
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('moves Sable after tailwindcss when the order is reversed, keeping the existing @source', () => {
    const root = viteApp({ 'src/index.css': "@import '@sableui/react/styles.css';\n@import 'tailwindcss';\n@source '../node_modules/@sableui/react/dist/**/*.js';\n" })
    try {
      expect(fix(sable(root, ['doctor', '--fix', '--no-install']).data, 'css:order')?.status).toBe('applied')
      expect(read(root, 'src/index.css')).toBe("@import 'tailwindcss';\n@import \"@sableui/react/styles.css\";\n@source '../node_modules/@sableui/react/dist/**/*.js';\n")
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('prints the install command from the lockfile instead of running it under --no-install', () => {
    const root = viteApp({ 'package.json': JSON.stringify({ ...viteDeps, dependencies: { react: '^19.1.0', 'react-dom': '^19.1.0' } }) })
    try {
      const install = fix(sable(root, ['doctor', '--fix', '--no-install']).data, 'install')
      expect(install?.status).toBe('manual')
      expect(install?.snippet).toBe('pnpm add @sableui/react')
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('leaves a config shape it does not recognise to the user', () => {
    const root = viteApp({ 'vite.config.ts': "import { defineConfig } from 'vite'\nimport tailwindcss from '@tailwindcss/vite'\nconst shared = { plugins: [tailwindcss()] }\nexport default defineConfig(shared)\n" })
    try {
      const dedupe = fix(sable(root, ['doctor', '--fix', '--no-install']).data, 'dedupe')
      expect(dedupe?.status).toBe('manual')
      expect(dedupe?.snippet).toContain('dedupe')
      expect(read(root, 'vite.config.ts')).not.toContain('dedupe')
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
})

// The React files `npm create vite@5` writes, byte for byte.
const STARTER_INDEX_CSS = `:root {
  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
  line-height: 1.5;
  font-weight: 400;

  color-scheme: light dark;
  color: rgba(255, 255, 255, 0.87);
  background-color: #242424;

  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

a {
  font-weight: 500;
  color: #646cff;
  text-decoration: inherit;
}
a:hover {
  color: #535bf2;
}

body {
  margin: 0;
  display: flex;
  place-items: center;
  min-width: 320px;
  min-height: 100vh;
}

h1 {
  font-size: 3.2em;
  line-height: 1.1;
}

button {
  border-radius: 8px;
  border: 1px solid transparent;
  padding: 0.6em 1.2em;
  font-size: 1em;
  font-weight: 500;
  font-family: inherit;
  background-color: #1a1a1a;
  cursor: pointer;
  transition: border-color 0.25s;
}
button:hover {
  border-color: #646cff;
}
button:focus,
button:focus-visible {
  outline: 4px auto -webkit-focus-ring-color;
}

@media (prefers-color-scheme: light) {
  :root {
    color: #213547;
    background-color: #ffffff;
  }
  a:hover {
    color: #747bff;
  }
  button {
    background-color: #f9f9f9;
  }
}
`
const STARTER_APP_CSS = `#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.react:hover {
  filter: drop-shadow(0 0 2em #61dafbaa);
}

@keyframes logo-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: no-preference) {
  a:nth-of-type(2) .logo {
    animation: logo-spin infinite 20s linear;
  }
}

.card {
  padding: 2em;
}

.read-the-docs {
  color: #888;
}
`
const viteStarter = () => viteApp({
  'src/index.css': STARTER_INDEX_CSS,
  'src/App.css': STARTER_APP_CSS,
  'src/App.tsx': "import './App.css'\nexport default function App() { return <h1>Vite + React</h1> }\n",
})
const check = (data: { checks: { name: string; status: string; message?: string }[] }, name: string) => data.checks.find((c) => c.name === name)

describe('Vite starter CSS', () => {
  it('init replaces it with the Sable imports', () => {
    const root = viteStarter()
    try {
      expect(check(sable(root, ['doctor']).data, 'css:starter')?.status).toBe('warn')
      const { data } = sable(root, ['init', '--no-install', '--no-agent'])
      expect(fix(data, 'css:starter')?.status).toBe('applied')
      expect(read(root, 'src/index.css').trim().split('\n')).toHaveLength(3)
      expect(read(root, 'src/index.css')).toMatch(/^@import "tailwindcss";\n@import "@sableui\/react\/styles\.css";\n@source /)
      expect(existsSync(join(root, 'src/App.css'))).toBe(false)
      expect(read(root, 'src/App.tsx')).not.toContain('App.css')
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('writes nothing with --dry-run', () => {
    const root = viteStarter()
    try {
      const { data } = sable(root, ['init', '--dry-run', '--no-install', '--no-agent'])
      expect(fix(data, 'css:starter')?.status).toBe('would-apply')
      expect(read(root, 'src/index.css')).toBe(STARTER_INDEX_CSS)
      expect(read(root, 'src/App.css')).toBe(STARTER_APP_CSS)
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('never touches a file the user has edited, and names the rules that beat Sable', () => {
    const root = viteStarter()
    const mine = `${STARTER_INDEX_CSS}\n.my-banner { color: teal; }\n`
    try {
      writeFileSync(join(root, 'src/index.css'), mine)
      sable(root, ['init', '--no-install', '--no-agent'])
      expect(read(root, 'src/index.css')).toContain(mine.trim())
      const override = check(sable(root, ['doctor']).data, 'css:override')
      expect(override?.status).toBe('warn')
      expect(JSON.stringify(override)).toContain('h1')
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('stays quiet about base styles written in a layer or with Sable tokens', () => {
    const root = viteApp({ 'src/index.css': `${imports}\n@layer base { h1 { font-size: 40px; } }\nbody { background: var(--background); }\n.note { font-size: 12px; }\n` })
    try {
      const { data } = sable(root, ['doctor'])
      expect(check(data, 'css:override')).toBeUndefined()
      expect(check(data, 'css:starter')).toBeUndefined()
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
})

describe('sable init', () => {
  it('wires a Vite app and installs the agent skill', () => {
    const root = viteApp()
    try {
      const { type, data } = sable(root, ['init', '--no-install'])
      expect(type).toBe('init')
      expect(data.framework.id).toBe('vite')
      expect(data.packageManager).toBe('pnpm')
      expect(data.agent.status).toBe('applied')
      expect(existsSync(join(root, '.claude/skills/sable/SKILL.md'))).toBe(true)
      expect(data.providers.mounted).toBe(true)
      expect(data.doctor.failed).toBe(0)
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('creates the PostCSS config for Next.js and prints the client providers boundary', () => {
    const root = starter({
      'package.json': JSON.stringify({ dependencies: { next: '15.5.0', react: '19.1.0', 'react-dom': '19.1.0', '@sableui/react': '^0.11.0' }, devDependencies: { tailwindcss: '^4', '@tailwindcss/postcss': '^4' } }),
      'package-lock.json': '{}',
      'app/layout.tsx': 'import "./globals.css"\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return <html lang="en"><body>{children}</body></html>\n}\n',
      'app/globals.css': '@import "tailwindcss";\n',
      'app/page.tsx': 'import { Button } from "@sableui/react"\nexport default function Page() { return <Button>Go</Button> }\n',
    })
    try {
      const { data } = sable(root, ['init', '--no-install', '--no-agent'])
      expect(data.framework.label).toBe('Next.js (App Router)')
      expect(data.agent.status).toBe('skipped')
      expect(read(root, 'postcss.config.mjs')).toContain('"@tailwindcss/postcss": {}')
      expect(fix(data, 'css:build')?.status).toBe('applied')
      const icons = fix(data, 'icons')
      expect(icons?.status).toBe('manual')
      expect(icons?.file).toBe('app/providers.tsx')
      expect(icons?.snippet).toMatch(/^"use client"/)
      expect(data.doctor.failed).toBe(1)
    } finally { rmSync(root, { recursive: true, force: true }) }
  })
  it('git-ignores what inspect and capture rewrite, once, and leaves a project without git alone', () => {
    const init = ['init', '--no-install', '--no-agent']
    const root = viteApp({ '.gitignore': 'node_modules\r\ndist' })
    const plain = viteApp()
    const covered = viteApp({ '.gitignore': '.sable/\n' })
    const repo = viteApp({ '.git/HEAD': '' })
    try {
      expect(fix(sable(root, [...init, '--dry-run']).data, 'gitignore')?.status).toBe('would-apply')
      expect(read(root, '.gitignore')).toBe('node_modules\r\ndist')
      expect(fix(sable(root, init).data, 'gitignore')?.status).toBe('applied')
      const after = 'node_modules\r\ndist\r\n\r\n# Sable: rewritten on every run\r\n.sable/inspect-last.json\r\n.sable/captures/\r\n'
      expect(read(root, '.gitignore')).toBe(after)
      expect(fix(sable(root, init).data, 'gitignore')).toBeUndefined()
      expect(read(root, '.gitignore')).toBe(after)
      const none = sable(plain, init).data
      expect(fix(none, 'gitignore')).toBeUndefined()
      expect(none.doctor.failed).toBe(0)
      expect(existsSync(join(plain, '.gitignore'))).toBe(false)
      expect(fix(sable(covered, init).data, 'gitignore')).toBeUndefined()
      sable(repo, init)
      expect(read(repo, '.gitignore')).toBe('# Sable: rewritten on every run\n.sable/inspect-last.json\n.sable/captures/\n')
    } finally { for (const dir of [root, plain, covered, repo]) rmSync(dir, { recursive: true, force: true }) }
  })
  it('refuses to run outside an app root', () => {
    const root = mkdtempSync(join(tmpdir(), 'sable-init-'))
    try { expect(sable(root, ['init']).code).toBe('ERR_INIT') }
    finally { rmSync(root, { recursive: true, force: true }) }
  })
})
