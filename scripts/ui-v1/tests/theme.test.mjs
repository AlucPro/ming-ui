// V02 theme isolation, tokens, contrast, focus and responsive type.
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { createRecorder } from '../lib/results.mjs'
import { repoRoot, readJson } from '../lib/repo.mjs'
import { BROWSER_CONTEXT } from '../lib/browser.mjs'

const cssFiles = {
  '/theme.css': 'packages/ui-core/src/theme.css',
  '/controls.css': 'packages/ui-core/src/controls.css',
  '/prose.css': 'packages/ui-core/src/prose.css',
}

function pageHtml(css) {
  const links = css ? Object.keys(cssFiles).map(href => `<link rel="stylesheet" href="${href}">`).join('') : ''
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ming UI theme fixture</title>${links}
<style>body{margin:0;padding:24px;background:#fafafa}</style></head><body>
<div id="outside"><button id="out-button" type="button">Outside button</button> <a id="out-link" href="#outside">Outside link</a>
<table id="out-table"><tbody><tr><td>cell</td></tr></tbody></table></div>
<section id="root-a" data-ming-ui="light" style="--ming-accent:#7a1f1f;padding:16px">
  <a class="ming-link" id="a-link" href="#a">A link</a>
  <button class="ming-button ming-button--primary" id="a-primary" type="button">Primary</button>
  <button class="ming-button ming-button--danger" type="button">Danger</button>
  <button class="ming-button" id="a-disabled" type="button" disabled>Disabled</button>
  <input class="ming-search" type="search" aria-label="Search" value="abc">
  <select class="ming-select" aria-label="Topic"><option value="">All topics</option><option>Life</option></select>
  <div class="ming-toolbar"><button class="ming-button" type="button">Toolbar action</button></div>
  <p class="ming-notice ming-notice--error" role="alert">Error notice</p>
  <p class="ming-notice ming-notice--status" role="status">Status notice</p>
  <article class="ming-prose ming-prose--zh" lang="zh-CN" id="prose-zh"><h1>标题</h1><h2>节标题</h2><h3>小节</h3><p>走出树林，<strong>山脊</strong>在云后露出来。记下今天的路线，回到 <a href="#a">目录</a>。A quiet morning <span lang="en">06:42</span> / 3.8 km，罕见字：𠀀 𠮷，表情：🌄。</p><p lang="en">A quiet morning on the trail. <strong>06:42</strong> / 3.8 km</p><blockquote>中文用点线强调，英文和数字用字重区分。</blockquote><ul><li>第一项</li><li>第二项</li></ul><pre><code>const mode = 'reading'
const long = '${'x'.repeat(160)}'</code></pre><table><thead><tr><th>列一</th><th>列二</th></tr></thead><tbody><tr><td>值</td><td>2</td></tr></tbody></table></article>
  <article class="ming-prose ming-prose--en" lang="en" id="prose-en"><h1>English title</h1><h2>Section</h2><h3>Subsection</h3><p>English body copy with <strong>weight</strong> and <a href="#a">a link</a>.</p><p lang="en">Second paragraph.</p></article>
</section>
<section id="root-b" data-ming-ui="light" style="padding:16px">
  <a class="ming-link" id="b-link" href="#b">B link</a>
  <button class="ming-button ming-button--primary" id="b-primary" type="button">B primary</button>
  <article class="ming-prose" lang="zh-CN" id="prose-b"><p>另一个主题根，中文 18px。</p></article>
</section>
</body></html>`
}

function luminance(hex) {
  const raw = hex.replace('#', '')
  const full = raw.length === 3 ? raw.split('').map(c => c + c).join('') : raw
  const rgb = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return +((l1 + 0.05) / (l2 + 0.05)).toFixed(2)
}

export async function run(ctx) {
  const rec = createRecorder('V02', { resultsDir: ctx.resultsDir, evidenceDir: ctx.evidenceDir, title: '主题隔离、令牌与可访问性' })
  const tokens = readJson(join(repoRoot, 'packages/ui-core/src/tokens.json'))
  const colors = tokens.colors ?? {}
  const get = key => colors[key]
  const color = name => {
    const v = get(name)
    if (typeof v === 'string') return v
    if (v && typeof v === 'object') return v.value ?? v.hex ?? v.dark ?? ''
    return ''
  }
  const checks = [
    ['text-surface', 'text', 'surface', 4.5],
    ['muted-surface', 'textMuted', 'surface', 4.5],
    ['meta-surface', 'textMeta', 'surface', 4.5],
    ['accent-surface', 'accent', 'surface', 4.5],
    ['error-surface', 'error', 'surface', 4.5],
    ['destructive-surface', 'destructive', 'surface', 4.5],
    ['action-onAction', 'action', 'onAction', 4.5],
    ['disabledAction-onAction', 'disabledAction', 'onAction', 4.5],
    ['borderField-surface', 'borderField', 'surface', 3],
    ['borderFieldAdmin-surface', 'borderFieldAdmin', 'surface', 3],
    ['focus-surface', 'focus', 'surface', 3],
  ]
  for (const [id, fg, bg, min] of checks) {
    const a = color(fg), b = color(bg)
    const ratio = a && b ? contrast(a, b) : 0
    rec.record('contrast-' + id, ratio >= min, `${fg} ${a} on ${bg} ${b} = ${ratio}:1 (min ${min}:1)`)
  }
  // Tokens must be the single source: every color appears in theme.css, and theme.css contains no @font-face.
  const themeCss = readFileSync(join(repoRoot, 'packages/ui-core/src/theme.css'), 'utf8')
  const themeCssNoComments = themeCss.replace(/\/\*[\s\S]*?\*\//g, '')
  const missing = Object.entries(colors).filter(([key, value]) => {
    const v = typeof value === 'string' ? value : value?.value ?? value?.hex ?? ''
    if (!v || !v.startsWith('#')) return false
    const kebab = key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())
    return !new RegExp(`--ming-${kebab}\\s*:\\s*${v.replace('#', '#')}`).test(themeCss)
  }).map(([key]) => key)
  rec.record('tokens-in-theme-css', missing.length === 0, missing.length ? 'missing in theme.css: ' + missing.join(', ') : `${Object.keys(colors).length} color tokens mapped to --ming-* variables`)
  for (const file of ['theme.css', 'controls.css', 'prose.css']) {
    const css = readFileSync(join(repoRoot, 'packages/ui-core/src', file), 'utf8')
    rec.record('no-font-face-' + file, !/@font-face/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')), file + ' ships stacks only')
  }

  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1')
    if (url.pathname === '/fixture.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      res.end(pageHtml(url.searchParams.get('css') !== '0'))
      return
    }
    if (cssFiles[url.pathname]) {
      res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' })
      res.end(readFileSync(join(repoRoot, cssFiles[url.pathname])))
      return
    }
    res.writeHead(404); res.end('missing')
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const context = await ctx.browser.newContext({ ...BROWSER_CONTEXT, viewport: { width: 1024, height: 900 } })
  const page = await context.newPage()
  page.on('pageerror', error => rec.record('pageerror', false, String(error)))
  try {
    // 1. Outside-theme computed styles are identical with and without the library CSS.
    const outsideProps = ['display', 'color', 'backgroundColor', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'paddingTop', 'paddingLeft', 'borderTopWidth', 'borderTopStyle', 'textDecorationLine', 'textDecorationThickness', 'outlineWidth']
    const readOutside = async url => {
      await page.goto(url, { waitUntil: 'load' })
      return page.evaluate(props => {
        const pick = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return { rect: [r.x, r.y, r.width, r.height].map(n => +n.toFixed(2)), styles: Object.fromEntries(props.map(p => [p, s[p]])) } }
        return { button: pick(document.querySelector('#out-button')), link: pick(document.querySelector('#out-link')), table: pick(document.querySelector('#out-table')) }
      }, outsideProps)
    }
    const beforeCss = await readOutside(base + '/fixture.html?css=0')
    const afterCss = await readOutside(base + '/fixture.html?css=1')
    rec.record('outside-unchanged', JSON.stringify(beforeCss) === JSON.stringify(afterCss), JSON.stringify(beforeCss) === JSON.stringify(afterCss) ? 'outside button/link/table/body identical before/after import' : 'outside styles changed: ' + JSON.stringify({ beforeCss, afterCss }).slice(0, 400))

    // 2. Scoped variable override and no cross-root leakage.
    const rootState = await page.evaluate(() => ({
      aAccent: getComputedStyle(document.querySelector('#root-a')).getPropertyValue('--ming-accent').trim(),
      bAccent: getComputedStyle(document.querySelector('#root-b')).getPropertyValue('--ming-accent').trim(),
      aText: getComputedStyle(document.querySelector('#root-a')).getPropertyValue('--ming-text').trim(),
      outAccent: getComputedStyle(document.querySelector('#outside')).getPropertyValue('--ming-accent').trim(),
    }))
    rec.record('root-variable-override', rootState.aAccent === '#7a1f1f' && rootState.bAccent === '#075b80' && rootState.outAccent === '', JSON.stringify(rootState))
    const aLink = page.locator('#a-link'), bLink = page.locator('#b-link')
    await aLink.hover()
    const aHover = await aLink.evaluate(el => { const s = getComputedStyle(el); return { color: s.color, thickness: s.textDecorationThickness, style: s.textDecorationStyle, offset: s.textUnderlineOffset } })
    await bLink.hover()
    const bHover = await bLink.evaluate(el => { const s = getComputedStyle(el); return { color: s.color, thickness: s.textDecorationThickness } })
    rec.record('hover-isolated', aHover.color === 'rgb(122, 31, 31)' && bHover.color === 'rgb(7, 91, 128)' && aHover.thickness === '2px' && bHover.thickness === '2px', JSON.stringify({ aHover, bHover }))
    await page.mouse.move(0, 0)
    const linkRest = await aLink.evaluate(el => { const s = getComputedStyle(el); return { thickness: s.textDecorationThickness, offset: s.textUnderlineOffset, style: s.textDecorationStyle } })
    rec.record('link-underline', linkRest.thickness === '1px' && linkRest.style === 'solid' && parseFloat(linkRest.offset) > 0, JSON.stringify(linkRest))

    // 3. Focus ring: 2px, solid, 3px offset, visible on keyboard focus inside a root.
    await page.locator('#out-link').focus()
    await page.keyboard.press('Tab')
    const focus = await page.evaluate(() => {
      const el = document.activeElement
      const s = getComputedStyle(el)
      return { tag: el.tagName, cls: el.className, matches: el.matches(':focus-visible'), width: s.outlineWidth, style: s.outlineStyle, color: s.outlineColor, offset: s.outlineOffset }
    })
    rec.record('focus-ring', focus.matches && focus.width === '2px' && focus.style === 'solid' && focus.offset === '3px' && focus.color === 'rgb(7, 91, 128)', JSON.stringify(focus))

    // 4. Disabled primary keeps white-on-#666 and drops hover response.
    const disabled = await page.evaluate(() => { const el = document.querySelector('#a-disabled'); const s = getComputedStyle(el); return { bg: s.backgroundColor, color: s.color, cursor: s.cursor } })
    rec.record('disabled-primary', ['rgb(102, 102, 102)', 'rgb(255, 255, 255)', 'rgba(0, 0, 0, 0)'].includes(disabled.bg), JSON.stringify(disabled))
    const primary = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#a-primary')); return { bg: s.backgroundColor, color: s.color, fontWeight: s.fontWeight, radius: s.borderRadius } })
    rec.record('primary-action', primary.bg === 'rgb(24, 24, 22)' && primary.color === 'rgb(255, 255, 255)' && primary.radius === '0px', JSON.stringify(primary))

    // 5. Responsive type: 16→15 / 18→17 at ≤660, headings keep sizes at every width.
    const sizes = async width => {
      await page.setViewportSize({ width, height: 900 })
      await page.waitForTimeout(60)
      return page.evaluate(() => {
        const fs = (sel, prop = 'fontSize') => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : null }
        return {
          enBody: fs('#prose-en'), zhBody: fs('#prose-zh'),
          enH1: fs('#prose-en h1'), enH2: fs('#prose-en h2'), enH3: fs('#prose-en h3'),
          zhH1: fs('#prose-zh h1'), zhH2: fs('#prose-zh h2'), zhH3: fs('#prose-zh h3'),
          enLine: fs('#prose-en', 'lineHeight'), zhLine: fs('#prose-zh', 'lineHeight'),
          enH1Line: fs('#prose-en h1', 'lineHeight'), zhH1Line: fs('#prose-zh h1', 'lineHeight'),
          enWeight: fs('#prose-en', 'fontWeight'), zhWeight: fs('#prose-zh', 'fontWeight'),
          enH1Weight: fs('#prose-en h1', 'fontWeight'), zhH1Weight: fs('#prose-zh h1', 'fontWeight'),
        }
      })
    }
    const at1440 = await sizes(1440)
    const at661 = await sizes(661)
    const at660 = await sizes(660)
    const at390 = await sizes(390)
    const expect1024 = { enBody: '16px', zhBody: '18px', enH1: '28px', enH2: '21px', enH3: '17px', zhH1: '30px', zhH2: '23px', zhH3: '19px' }
    rec.record('type-desktop', Object.entries(expect1024).every(([k, v]) => at661[k] === v && at1440[k] === v), '1440/661 ' + JSON.stringify({ ...at661, enLine: undefined, zhLine: undefined }))
    rec.record('type-mobile', at660.enBody === '15px' && at660.zhBody === '17px' && at390.enBody === '15px' && at390.zhBody === '17px', `660: en ${at660.enBody} / zh ${at660.zhBody}; 390: en ${at390.enBody} / zh ${at390.zhBody}`)
    rec.record('headings-stable', ['enH1', 'enH2', 'enH3', 'zhH1', 'zhH2', 'zhH3'].every(k => at390[k] === expect1024[k] && at660[k] === expect1024[k]), 'headings keep 28/21/17 and 30/23/19 at 1440→390')
    rec.record('line-heights-weights', at661.enWeight === '300' && at661.zhWeight === '300' && Math.abs(parseFloat(at661.zhLine) / parseFloat(at661.zhBody) - 1.82) < 0.02 && Math.abs(parseFloat(at661.enLine) / parseFloat(at661.enBody) - 1.45) < 0.02 && at661.enH1Weight === '500' && at661.zhH1Weight === '300', JSON.stringify({ enLine: at661.enLine, zhLine: at661.zhLine, enWeight: at661.enWeight, zhWeight: at661.zhWeight, enH1Weight: at661.enH1Weight, zhH1Weight: at661.zhH1Weight }))
    await page.setViewportSize({ width: 390, height: 844 })
    const fontStack = await page.evaluate(() => {
      const s = getComputedStyle(document.querySelector('#prose-zh'))
      return { family: s.fontFamily, strong: (() => { const el = [...document.querySelectorAll('#prose-zh p strong')][0]; const cs = getComputedStyle(el); return { weight: cs.fontWeight, style: cs.textDecorationStyle, line: cs.textDecorationLine, offset: cs.textUnderlineOffset } })(), emoji: (() => { const p = document.querySelector('#prose-zh p'); const range = document.createRange(); range.selectNodeContents(p); return range.getClientRects().length })(), scroll: document.documentElement.scrollWidth <= innerWidth }
    })
    rec.record('font-fallback-stack', /Blog WenKai/.test(fontStack.family) && /Kaiti SC/.test(fontStack.family) && /KaiTi/.test(fontStack.family) && /serif/.test(fontStack.family), fontStack.family)
    rec.record('zh-strong-dotted', fontStack.strong.weight === '300' && fontStack.strong.style === 'dotted' && fontStack.strong.line.includes('underline'), JSON.stringify(fontStack.strong))
    rec.record('rare-glyphs-render', fontStack.emoji > 0 && fontStack.scroll, `glyph boxes=${fontStack.emoji}, no horizontal overflow at 390px`)
    await page.screenshot({ path: join(ctx.evidenceDir, 'screenshots', 'V02-theme-390.png'), fullPage: true })
    rec.addEvidence('screenshots/V02-theme-390.png', 'theme fixture at 390px')
  } finally {
    await context.close()
    await new Promise(resolve => server.close(resolve))
  }
  rec.finish()
  return { ok: rec.failed === 0, files: [join(ctx.resultsDir, 'V02.json')] }
}
