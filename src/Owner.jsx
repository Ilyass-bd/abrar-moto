import { useCallback, useEffect, useState } from 'react'
import config from '../site.config.json'
import { statuses, whatsappUrl } from '../shared/rules.js'
import { longDate } from './i18n.js'

const savedKey = () => { try { return sessionStorage.getItem('moto-key') ?? '' } catch { return '' } }
const bikeName = (id) => config.bikes.find((b) => b.id === id)?.name ?? id

export default function Owner({ t, lang, tools }) {
  const [key, setKey] = useState(savedKey)
  const [typed, setTyped] = useState('')
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const api = useCallback((path, options) => fetch(`/api/owner/${path}`, { ...options, headers: { Authorization: `Bearer ${key}` } }), [key])
  const load = useCallback(async () => {
    if (!key) return
    try {
      const reply = await api('bookings')
      if (reply.status === 401) { setKey(''); setError(t.wrong); return }
      if (!reply.ok) throw new Error()
      setList(await reply.json())
      setError('')
      try { sessionStorage.setItem('moto-key', key) } catch { /* ignore */ }
    } catch { setError(t.loadError) }
  }, [api, key, t])
  useEffect(() => { load(); const timer = setInterval(load, 20000); return () => clearInterval(timer) }, [load])

  async function change(entry, options) {
    try {
      const reply = await api(`bookings/${entry.id}`, options)
      if (!reply.ok) throw new Error()
    } catch { setError(t.loadError) }
    load()
  }

  if (!key) return (
    <main className="wrap signin">
      {tools}
      <h1>{t.owner}</h1>
      <form className="card" onSubmit={(e) => { e.preventDefault(); setError(''); setKey(typed) }}>
        <label>{t.password}<input type="password" autoComplete="current-password" value={typed} onChange={(e) => setTyped(e.target.value)} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button">{t.signIn}</button>
      </form>
      <p><a href="#">{t.back}</a></p>
    </main>
  )

  const all = list ?? []
  const shown = all.filter((r) => filter === 'all' || r.status === filter)
  const popular = config.bikes.map((b) => ({ name: b.name, n: all.filter((r) => r.bike === b.id).length })).filter((b) => b.n).sort((a, b) => b.n - a.n).slice(0, 4)

  return (
    <main className="wrap owner">
      <div className="ownerhead">
        <a href="#">{t.back}</a>
        <button className="link" onClick={() => { try { sessionStorage.removeItem('moto-key') } catch { /* ignore */ } setKey(''); setList(null); setTyped('') }}>{t.signOut}</button>
        {tools}
      </div>
      <h1>{t.requests}</h1>
      {error && <p className="error" role="alert">{error} <button className="link" onClick={load}>{t.retry}</button></p>}
      {!list && !error && <p role="status">{t.loading}</p>}
      {list && <>
        <div className="plates" role="group" aria-label={t.statusLabel}>
          {['all', ...statuses].map((s) => <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s === 'all' ? t.all : t.status[s]} ({s === 'all' ? all.length : all.filter((r) => r.status === s).length})</button>)}
        </div>
        {popular.length > 0 && (
          <div className="card popular"><h2>{t.popular}</h2>
            <ul>{popular.map((p) => <li key={p.name}><span><bdi>{p.name}</bdi></span><i style={{ inlineSize: `${(p.n / popular[0].n) * 45}%` }} /><b>{p.n}</b></li>)}</ul>
          </div>
        )}
        {!shown.length && <p>{t.empty}</p>}
        <ul className="grid">
          {shown.map((r) => (
            <li key={r.id} className="card body">
              <h3><bdi>{r.name}</bdi></h3>
              <p><strong><bdi>{bikeName(r.bike)}</bdi>, {t.kinds[r.kind]}</strong></p>
              <p>{longDate(r.date, lang)}, <bdi dir="ltr">{r.time}</bdi></p>
              {r.message && <blockquote dir="auto">{r.message}</blockquote>}
              <div className="actions">
                <a className="button" href={`tel:${r.phone}`} dir="ltr">{r.phone}</a>
                <a className="button line" href={whatsappUrl(`212${r.phone.slice(1)}`, '')} target="_blank" rel="noreferrer">WhatsApp</a>
              </div>
              <label>{t.statusLabel}
                <select value={r.status} onChange={(e) => change(r, { method: 'PATCH', body: JSON.stringify({ status: e.target.value }) })}>{statuses.map((s) => <option key={s} value={s}>{t.status[s]}</option>)}</select>
              </label>
              <button className="link" onClick={() => window.confirm(t.confirmRemove.replace('{n}', r.name)) && change(r, { method: 'DELETE' })}>{t.remove}</button>
            </li>
          ))}
        </ul>
      </>}
    </main>
  )
}
