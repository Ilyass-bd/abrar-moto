import { useEffect, useState } from 'react'
import config from '../site.config.json'
import { inSegment, monthly, whatsappUrl } from '../shared/rules.js'
import { money, strings } from './i18n.js'
import Booking from './Booking.jsx'
import Owner from './Owner.jsx'

const languages = { fr: ['FR', 'Français'], en: ['EN', 'English'], ar: ['ع', 'العربية'] }
const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* private browsing */ } }
const firstLang = () => [read('moto-lang'), ...navigator.languages].map((c) => c?.slice(0, 2)).find((c) => strings[c]) ?? 'fr'
const firstDark = () => (read('moto-theme') ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
const jump = (id) => document.getElementById(id).scrollIntoView()

export default function App() {
  const [lang, setLang] = useState(firstLang)
  const [dark, setDark] = useState(firstDark)
  const [hash, setHash] = useState(location.hash)
  const [choice, setChoice] = useState({ use: '', cc: '' })
  const [compared, setCompared] = useState([])
  const [bike, setBike] = useState('')
  const t = strings[lang]
  const shown = config.bikes.filter((b) => inSegment(b, choice))
  const two = compared.map((id) => config.bikes.find((b) => b.id === id))

  useEffect(() => {
    const follow = () => setHash(location.hash)
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = `${config.name}, ${config.tagline[lang]}`
  }, [lang])
  useEffect(() => {
    const colors = dark ? config.darkColors : config.colors
    for (const [key, value] of Object.entries(colors)) document.documentElement.style.setProperty(`--${key}`, value)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = colors.bg
  }, [dark])

  const tools = (
    <div className="tools">
      <div role="group" aria-label={t.language} className="languages">
        {Object.entries(languages).map(([code, [label, full]]) => <button key={code} lang={code} aria-label={full} aria-pressed={lang === code} onClick={() => { setLang(code); write('moto-lang', code) }}>{label}</button>)}
      </div>
      <button className="theme" aria-label={t.darkMode} aria-pressed={dark} onClick={() => { setDark(!dark); write('moto-theme', dark ? 'light' : 'dark') }}>{dark ? '☀' : '☾'}</button>
    </div>
  )

  if (hash === '#/owner') return <Owner t={t} lang={lang} tools={tools} />

  const [first, ...rest] = config.name.split(' ')
  const toggle = (id) => setCompared((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-2)))

  return (
    <>
      <a className="skip" href="#bikes" onClick={(e) => { e.preventDefault(); jump('bikes'); document.getElementById('bikes').focus() }}>{t.skip}</a>
      <header className="top wrap">
        <span className="brand"><img src="/logo.svg" alt="" width="32" height="32" /><bdi><b>{first}</b> {rest.join(' ')}</bdi></span>
        {tools}
      </header>

      <main>
        <section className="wrap hero">
          <h1>{t.title} <strong>{t.titleBold}</strong></h1>
          <p>{t.lead}</p>
          <h2 id="for-what">{t.forWhat}</h2>
          <div className="uses" role="group" aria-labelledby="for-what">
            {config.uses.map((u) => (
              <button key={u.id} aria-pressed={choice.use === u.id} onClick={() => setChoice({ use: choice.use === u.id ? '' : u.id, cc: '' })}>
                <img src={`/photos/${u.photo}.webp`} alt="" width="900" height="600" />
                <b>{u.name[lang]}</b>
                <small>{t.from} <bdi>{money(Math.min(...config.bikes.filter((b) => b.use === u.id).map((b) => b.price)), lang)}</bdi></small>
              </button>
            ))}
          </div>
        </section>

        <section className="wrap" id="bikes" tabIndex={-1} aria-label={t.bike}>
          <h2 id="engine">{t.engine}</h2>
          <div className="plates" role="group" aria-labelledby="engine">
            {['', ...config.engines].map((cc) => <button key={cc} aria-pressed={choice.cc === cc} onClick={() => setChoice({ use: choice.use, cc })}>{cc ? <bdi dir="ltr">{cc} <small>cc</small></bdi> : t.all}</button>)}
          </div>
          <p className="count" role="status">{t.found.replace('{n}', shown.length)}</p>
          {!shown.length && <p>{t.none} <button className="link" onClick={() => setChoice({ use: '', cc: '' })}>{t.reset}</button></p>}
          <ul className="grid">
            {shown.map((b) => (
              <li key={b.id} className="card">
                <div className="photo">
                  <img src={b.photo} alt={b.name} width="900" height="600" loading="lazy" />
                  <span className={`badge ${b.badge}`}>{t.badges[b.badge]}</span>
                </div>
                <div className="body">
                  <h3><bdi>{b.name}</bdi></h3>
                  <p><bdi dir="ltr">{b.cc} cc</bdi>{b.km && <>, <bdi>{t.used.replace('{y}', b.year).replace('{k}', new Intl.NumberFormat('fr-FR').format(b.km))}</bdi></>}</p>
                  <p>{b.info[lang]}</p>
                  <div className="prices">
                    <span className="tag"><bdi>{money(b.price, lang)}</bdi></span>
                    {b.was && <s><bdi>{money(b.was, lang)}</bdi></s>}
                  </div>
                  {config.monthlyMonths > 0 && <p className="monthly">{t.or.replace('{n}', config.monthlyMonths).replace('{p}', money(monthly(config, b.price), lang))}</p>}
                  <div className="actions">
                    <button className="button" onClick={() => { setBike(b.id); jump('book'); document.querySelector('#book input[name="name"]')?.focus({ preventScroll: true }) }}>{t.book}</button>
                    <a className="button line" href={whatsappUrl(config.whatsappNumber, t.askText.replace('{s}', config.name).replace('{b}', b.name).replace('{p}', money(b.price, lang)))} target="_blank" rel="noreferrer">{t.ask}</a>
                  </div>
                  <label className="check"><input type="checkbox" checked={compared.includes(b.id)} onChange={() => toggle(b.id)} />{t.compare}</label>
                </div>
              </li>
            ))}
          </ul>
          {config.monthlyMonths > 0 && <p className="note">{t.monthNote}</p>}
        </section>

        <Booking t={t} lang={lang} bike={bike} setBike={setBike} />

        <section className="wrap find">
          <h2>{t.find}</h2>
          <p>{config.address[lang]}</p>
          <p>{t.open.replace('{a}', config.hours.open).replace('{b}', config.hours.close)}</p>
          <div className="actions">
            <a className="button" href={`tel:${config.phone.replaceAll(' ', '')}`}>{t.call} <bdi dir="ltr">{config.phone}</bdi></a>
            <a className="button line" href={whatsappUrl(config.whatsappNumber, t.hello.replace('{s}', config.name))} target="_blank" rel="noreferrer">{t.ask}</a>
          </div>
        </section>
      </main>
      <footer className="wrap"><p>{t.sample}</p><a href="#/owner">{t.owner}</a></footer>

      {two.length > 0 && (
        <aside className="compare" aria-label={t.comparing} aria-live="polite">
          <div className="head"><strong>{t.comparing}</strong><button className="link" onClick={() => setCompared([])}>{t.clear}</button></div>
          {two.length === 1 ? <p><bdi>{two[0].name}</bdi>: {t.pickTwo}</p> : (
            <table>
              <thead><tr><td />{two.map((b) => <th key={b.id} scope="col"><bdi>{b.name}</bdi></th>)}</tr></thead>
              <tbody>
                {[[t.price, (b) => money(b.price, lang)], [t.engine, (b) => `${b.cc} cc`], [t.state, (b) => t.badges[b.badge]], ...(config.monthlyMonths ? [[t.perMonth, (b) => money(monthly(config, b.price), lang)]] : [])]
                  .map(([label, value]) => <tr key={label}><th scope="row">{label}</th>{two.map((b) => <td key={b.id}><bdi>{value(b)}</bdi></td>)}</tr>)}
              </tbody>
            </table>
          )}
        </aside>
      )}
    </>
  )
}
