import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.webmanifest': 'application/manifest+json',
}

export async function serveDir(root, { spa = false, name = 'static' } = {}) {
  const base = resolve(root)
  const server = createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1')
      let pathname = decodeURIComponent(url.pathname)
      if (pathname.includes('\0')) throw new Error('bad path')
      const candidates = []
      const direct = normalize(join(base, pathname))
      if (direct !== base && !direct.startsWith(base + sep)) throw new Error('outside root')
      candidates.push(direct)
      if (pathname.endsWith('/')) candidates.push(join(direct, 'index.html'))
      else { candidates.push(join(direct, 'index.html'), join(direct + '.html')) }
      if (spa) candidates.push(join(base, 'index.html'))
      let file
      for (const candidate of candidates) {
        if (existsSync(candidate) && statSync(candidate).isFile()) { file = candidate; break }
      }
      if (!file) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('Not found: ' + pathname)
        return
      }
      res.writeHead(200, {
        'content-type': types[extname(file).toLowerCase()] ?? 'application/octet-stream',
        'cache-control': 'no-store',
        'x-ui-test-server': name,
      })
      createReadStream(file).pipe(res)
    } catch (error) {
      res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
      res.end(String(error?.message ?? error))
    }
  })
  await new Promise((resolvePromise, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolvePromise)
  })
  const { port } = server.address()
  return {
    name, port, url: `http://127.0.0.1:${port}`,
    async close() { await new Promise(r => server.close(r)) },
  }
}

export async function waitForHttp(url, { timeoutMs = 20000, attempts = 100 } = {}) {
  const start = Date.now()
  let lastError
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url)
      if (response.status < 500) return response
      lastError = new Error('HTTP ' + response.status)
    } catch (error) { lastError = error }
    await new Promise(r => setTimeout(r, 100))
  }
  throw new Error(`Server did not become ready: ${url} (${lastError?.message ?? 'timeout'})`)
}
