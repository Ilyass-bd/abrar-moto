// Runs the server against a real SQLite database in memory, shaped like Cloudflare D1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handle } from './index.js'
import config from '../site.config.json' with { type: 'json' }
import { cleanPhone, monthly, timesFor } from '../shared/rules.js'
import { strings } from '../src/i18n.js'

function env() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'))
  const prepare = (sql) => {
    let values = []
    const statement = {
      bind: (...v) => { values = v; return statement },
      first: async () => db.prepare(sql).get(...values) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...values) }),
      run: async () => db.prepare(sql).run(...values),
    }
    return statement
  }
  return { DB: { prepare }, OWNER_KEY: 'test-only-key' }
}

// Wednesday 23 December 2026, 13:00 in Morocco.
const noon = Date.parse('2026-12-23T12:00:00Z')
const call = (e, method, path, body, key) => handle(new Request(`http://test${path}`, {
  method, body: body && JSON.stringify(body), headers: key ? { Authorization: `Bearer ${key}` } : {},
}), e, noon)
const entry = { name: 'Test', phone: '+212 6 00 00 00 00', bike: 'trail', kind: 'ride', date: '2026-12-24', time: '10:00' }
const list = async (e) => (await call(e, 'GET', '/api/owner/bookings', null, 'test-only-key')).json()

test('a booking reaches the owner, who can follow it up and delete it', async () => {
  const e = env()
  assert.equal((await call(e, 'POST', '/api/bookings', entry)).status, 201)
  const [saved] = await list(e)
  assert.deepEqual([saved.phone, saved.bike, saved.status, saved.time], ['0600000000', 'trail', 'new', '10:00'])
  assert.equal((await call(e, 'PATCH', `/api/owner/bookings/${saved.id}`, { status: 'confirmed' }, 'test-only-key')).status, 200)
  assert.equal((await list(e))[0].status, 'confirmed')
  await call(e, 'DELETE', `/api/owner/bookings/${saved.id}`, null, 'test-only-key')
  assert.deepEqual(await list(e), [])
})

test('only the owner reads bookings', async () => {
  const e = env()
  assert.equal((await call(e, 'GET', '/api/owner/bookings')).status, 401)
  assert.equal((await call(e, 'GET', '/api/owner/bookings', null, 'wrong')).status, 401)
  assert.equal((await call({ DB: e.DB }, 'GET', '/api/owner/bookings', null, '')).status, 401)
})

test('bad or repeated bookings are refused, robots are ignored', async () => {
  const e = env()
  const bad = await call(e, 'POST', '/api/bookings', { name: ' ', phone: '1', bike: 'x', kind: 'x', date: 'x' })
  assert.deepEqual((await bad.json()).fields, ['bike', 'kind', 'date', 'name', 'phone'])
  await call(e, 'POST', '/api/bookings', { ...entry, website: 'spam' })
  assert.equal((await list(e)).length, 0)
  for (let i = 0; i < 3; i++) await call(e, 'POST', '/api/bookings', entry)
  assert.equal((await call(e, 'POST', '/api/bookings', entry)).status, 429)
})

test('times follow the opening days and hours', () => {
  assert.equal(timesFor(config, '2026-12-23', noon)[0], '14:00')
  assert.equal(timesFor(config, '2026-12-24', noon).length, 10)
  assert.deepEqual(timesFor(config, '2026-12-27', noon), []) // Sunday
  assert.deepEqual(timesFor(config, '2026-12-22', noon), [])
  assert.deepEqual(timesFor(config, '2027-03-01', noon), [])
})

test('the settings are complete and every photo exists', () => {
  assert.equal(cleanPhone('00212 7-12.34 56 78'), '0712345678')
  assert.equal(monthly(config, 9900), 413)
  for (const b of config.bikes) {
    assert.ok(existsSync(new URL(`../public${b.photo}`, import.meta.url)), b.id)
    assert.ok(config.engines.includes(b.cc) && config.uses.some((u) => u.id === b.use), b.id)
    for (const l of ['fr', 'en', 'ar']) assert.ok(b.info[l], b.id)
  }
  for (const l of ['en', 'ar']) assert.deepEqual(Object.keys(strings[l]), Object.keys(strings.fr))
})
