import { useState } from 'react'
import config from '../site.config.json'
import { checkBooking, kinds, lastDate, shopNow, timesFor, whatsappUrl } from '../shared/rules.js'
import { longDate, money } from './i18n.js'

const empty = { kind: 'ride', date: '', time: '', name: '', phone: '', message: '', website: '' }

export default function Booking({ t, lang, bike, setBike }) {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState([])
  const [state, setState] = useState('edit')
  const today = shopNow(config).date
  const times = form.date ? timesFor(config, form.date) : []

  const field = (name) => ({ name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }), 'aria-invalid': errors.includes(name) || undefined, 'aria-describedby': errors.includes(name) ? `err-${name}` : undefined })
  const problem = (name) => errors.includes(name) && <span className="error" id={`err-${name}`}>{t.errors[name]}</span>

  async function send(e) {
    e.preventDefault()
    const body = { ...form, bike }
    const found = form.website ? [] : checkBooking(config, body).errors ?? []
    setErrors(found)
    if (found.length) return e.target.querySelector(`[name="${found[0]}"]`)?.focus()
    setState('sending')
    try {
      const reply = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      setState(reply.ok ? 'ok' : reply.status === 429 ? 'tooMany' : 'failed')
    } catch {
      setState('failed')
    }
  }

  return (
    <section className="wrap" id="book">
      <h2 className="big">{t.bookTitle} <strong>{t.bookBold}</strong></h2>
      {state === 'ok' ? (
        <div className="card done" role="status">
          <p><strong>{t.ok}</strong></p>
          <p><bdi>{config.bikes.find((b) => b.id === bike)?.name}</bdi>, {t.kinds[form.kind]}, {longDate(form.date, lang)}, <bdi dir="ltr">{form.time}</bdi></p>
          <button className="button" onClick={() => { setForm(empty); setState('edit') }}>{t.again}</button>
        </div>
      ) : (
        <form className="card" onSubmit={send} noValidate>
          <label>{t.bike}
            <select name="bike" value={bike} onChange={(e) => setBike(e.target.value)} aria-invalid={errors.includes('bike') || undefined}>
              <option value="" />
              {config.bikes.map((b) => <option key={b.id} value={b.id}>{b.name}, {money(b.price, lang)}</option>)}
            </select>
            {problem('bike')}
          </label>
          <fieldset>
            <legend>{t.kind}</legend>
            {kinds.map((k) => <label key={k} className="check"><input type="radio" name="kind" value={k} checked={form.kind === k} onChange={() => setForm({ ...form, kind: k })} />{t.kinds[k]}</label>)}
          </fieldset>
          {form.kind === 'ride' && <p className="note">{t.licence}</p>}
          <label>{t.date}<input type="date" min={today} max={lastDate(today)} {...field('date')} />{problem('date')}</label>
          {form.date && !times.length && <p className="error" role="status">{t.closed}</p>}
          <label>{t.time}
            <select {...field('time')} disabled={!times.length}><option value="" />{times.map((x) => <option key={x}>{x}</option>)}</select>
            {problem('time')}
          </label>
          <label>{t.name}<input autoComplete="name" {...field('name')} />{problem('name')}</label>
          <label>{t.phone}<input type="tel" dir="ltr" autoComplete="tel" placeholder={t.phoneHint} {...field('phone')} />{problem('phone')}</label>
          <label>{t.message}<textarea rows="2" maxLength="300" {...field('message')} /></label>
          <label className="trap" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" {...field('website')} /></label>
          {(state === 'failed' || state === 'tooMany') && <p className="error" role="alert">{t[state]} <a href={whatsappUrl(config.whatsappNumber, t.hello.replace('{s}', config.name))}>{t.ask}</a></p>}
          <button className="button" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
        </form>
      )}
    </section>
  )
}
