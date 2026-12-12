/**
 * Local writable API used for API practice.
 *
 *   npm run mock:api
 *
 * GET  /users        list users
 * POST /users        create a user (201)
 * GET  /health       liveness check
 *
 * Deliberately dependency free. The deployed site is static and read only; this
 * process is the only writable target, and it never leaves localhost.
 */
import { createServer } from 'node:http'

const PORT = Number(process.env.MOCK_API_PORT ?? 4010)
const HOST = '127.0.0.1'

const users = [
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'admin' },
  { id: 2, name: 'Grace Hopper', email: 'grace@example.com', role: 'member' },
  { id: 3, name: 'Alan Turing', email: 'alan@example.com', role: 'member' },
]

let nextId = 4

function json(response, status, payload) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, accept',
  })
  response.end(JSON.stringify(payload, null, 2))
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let raw = ''
    request.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 64_000) {
        reject(new Error('Body too large'))
        request.destroy()
      }
    })
    request.on('end', () => resolve(raw))
    request.on('error', reject)
  })
}

const server = createServer(async (request, response) => {
  const method = request.method ?? 'GET'
  const url = new URL(request.url ?? '/', `http://${HOST}:${PORT}`)

  if (method === 'OPTIONS') {
    response.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type, accept',
    })
    response.end()
    return
  }

  if (method === 'GET' && url.pathname === '/health') {
    json(response, 200, { status: 'ok', users: users.length })
    return
  }

  if (method === 'GET' && url.pathname === '/users') {
    json(response, 200, { users, count: users.length })
    return
  }

  if (method === 'POST' && url.pathname === '/users') {
    let body
    try {
      body = JSON.parse(await readBody(request))
    } catch {
      json(response, 400, { error: 'Body must be valid JSON.' })
      return
    }

    if (typeof body !== 'object' || body === null) {
      json(response, 422, { error: 'Body must be an object.' })
      return
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''

    if (name === '' || email === '' || !email.includes('@')) {
      json(response, 422, { error: 'A name and a valid email are required.' })
      return
    }

    if (users.some((user) => user.email === email)) {
      json(response, 409, { error: 'A user with that email already exists.' })
      return
    }

    const user = { id: nextId, name, email, role: 'member' }
    nextId += 1
    users.push(user)
    json(response, 201, { user })
    return
  }

  json(response, 404, { error: 'Not found', path: url.pathname })
})

server.listen(PORT, HOST, () => {
  console.log(`Mock API listening on http://${HOST}:${PORT}`)
  console.log('GET /users, POST /users, GET /health')
})
