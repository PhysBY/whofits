// Builds the website and shows it on your computer: npm start
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, extname, normalize } from 'node:path'
import { root } from '../lib/load.js'
import './build-site.js'

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.csv': 'text/csv', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }
const dist = process.env.OUT || join(root, 'dist')
const port = Number(process.env.PORT) || 4173
createServer(async (request, answer) => {
  let path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^[\\/]*(whofits[\\/])?/, '')
  if (path.split(/[\\/]/).includes('..')) path = '404.html'
  if (!extname(path)) path = join(path, 'index.html')
  try {
    const body = await readFile(join(dist, path))
    answer.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body)
  } catch {
    answer.writeHead(404, { 'content-type': TYPES['.html'] }).end(await readFile(join(dist, '404.html')))
  }
}).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}/`))
