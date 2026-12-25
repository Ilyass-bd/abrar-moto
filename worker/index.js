// The server: a Cloudflare Worker with a D1 (SQLite) database. It only handles /api/*.
import config from '../site.config.json' with { type: 'json' }
import { checkBooking, statuses } from '../shared/rules.js'

const day = 86_400_000
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const sha256 = async (value) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))

/** Compares hashes so the answer time does not reveal the password. */
async function isOwner(request, env) {
  if (!env.OWNER_KEY) return false
  const given = (request.headers.get('Authorization') ?? '').replace(/^Bearer /, '')
  const [a, b] = await Promise.all([sha256(given), sha256(env.OWNER_KEY)])
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0
}

async function create(request, env, now) {
  const raw = await request.text()
  if (raw.length > 4_000) return json({ error: 'too-large' }, 413)
  let body
  try { body = JSON.parse(raw) } catch { return json({ error: 'invalid', fields: [] }, 400) }
  // Robots fill the hidden field; they are told all went well and nothing is saved.
  if (body?.website) return json({ ok: true }, 201)
  const { booking: entry, errors } = checkBooking(config, body, now)
  if (errors) return json({ error: 'invalid', fields: errors }, 400)

  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM bookings WHERE phone = ? AND created_at > ?').bind(entry.phone, now - 600_000).first()
  if (recent.n >= 3) return json({ error: 'too-many' }, 429)

  // Personal details are not kept for ever.
  await env.DB.prepare('DELETE FROM bookings WHERE created_at < ?').bind(now - 180 * day).run()
  await env.DB.prepare('INSERT INTO bookings (created_at, status, phone, data) VALUES (?, ?, ?, ?)').bind(now, 'new', entry.phone, JSON.stringify(entry)).run()
  return json({ ok: true }, 201)
}

export async function handle(request, env, now = Date.now()) {
  const { pathname } = new URL(request.url)
  const route = `${request.method} ${pathname}`
  if (route === 'POST /api/bookings') return create(request, env, now)

  if (pathname.startsWith('/api/owner/')) {
    if (!(await isOwner(request, env))) return json({ error: 'password' }, 401)
    if (route === 'GET /api/owner/bookings') {
      const { results } = await env.DB.prepare('SELECT id, created_at, status, data FROM bookings ORDER BY id DESC LIMIT 500').all()
      return json(results.map((r) => ({ id: r.id, createdAt: r.created_at, status: r.status, ...JSON.parse(r.data) })))
    }
    const change = route.match(/^(PATCH|DELETE) \/api\/owner\/bookings\/(\d+)$/)
    if (change?.[1] === 'PATCH') {
      const { status } = await request.json().catch(() => ({}))
      if (!statuses.includes(status)) return json({ error: 'invalid' }, 400)
      const row = await env.DB.prepare('UPDATE bookings SET status = ? WHERE id = ? RETURNING id, status').bind(status, Number(change[2])).first()
      return row ? json(row) : json({ error: 'not-found' }, 404)
    }
    if (change) {
      await env.DB.prepare('DELETE FROM bookings WHERE id = ?').bind(Number(change[2])).run()
      return json({ ok: true })
    }
  }
  return json({ error: 'not-found' }, 404)
}

export default { fetch: (request, env) => handle(request, env) }
