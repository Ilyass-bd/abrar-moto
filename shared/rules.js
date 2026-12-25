// Rules used by both the page and the server.
export const statuses = ['new', 'confirmed', 'done', 'cancelled']
export const kinds = ['ride', 'visit']

/** Moroccan mobile or landline, written 06…, +212 6… or 00212 6…; returns 0XXXXXXXXX or null. */
export function cleanPhone(value) {
  const digits = String(value ?? '').replace(/[\s.()-]/g, '').replace(/^(\+|00)212/, '0')
  return /^0[5-7]\d{8}$/.test(digits) ? digits : null
}

/** An indicative monthly amount, or 0 when the shop does not offer it. */
export const monthly = (config, price) => (config.monthlyMonths ? Math.ceil(price / config.monthlyMonths) : 0)

export const inSegment = (bike, { use, cc }) => (!use || bike.use === use) && (!cc || bike.cc === cc)

/** Today and the clock at the shop. */
export function shopNow(config, now = Date.now()) {
  const timeZone = config.hours.timeZone
  return {
    date: new Intl.DateTimeFormat('en-CA', { timeZone }).format(now),
    time: new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now),
  }
}

export const lastDate = (today) => new Date(Date.parse(`${today}T12:00:00Z`) + 30 * 86_400_000).toISOString().slice(0, 10)

/** The hours a visitor can still choose on that date: every full hour while the shop is open. */
export function timesFor(config, date, now = Date.now()) {
  const day = new Date(`${date}T12:00:00Z`)
  const today = shopNow(config, now)
  if (Number.isNaN(day.getTime()) || date < today.date || date > lastDate(today.date)) return []
  if (config.hours.closedDays.includes(day.getUTCDay() || 7)) return []
  const first = Number(config.hours.open.slice(0, 2))
  const last = Number(config.hours.close.slice(0, 2))
  return Array.from({ length: last - first }, (_, i) => `${String(first + i).padStart(2, '0')}:00`)
    .filter((time) => date > today.date || time > today.time)
}

/** A booking: { booking } when it is complete, otherwise { errors: [field] }. */
export function checkBooking(config, body, now = Date.now()) {
  const name = String(body?.name ?? '').trim().slice(0, 60)
  const phone = cleanPhone(body?.phone)
  const bike = config.bikes.find((b) => b.id === body?.bike)
  const kind = kinds.includes(body?.kind) ? body.kind : null
  const date = /^\d{4}-\d\d-\d\d$/.test(body?.date) ? body.date : null
  const times = date ? timesFor(config, date, now) : []
  const time = times.includes(body?.time) ? body.time : null
  const errors = [!bike && 'bike', !kind && 'kind', !times.length && 'date', times.length && !time && 'time', !name && 'name', !phone && 'phone'].filter(Boolean)
  if (errors.length) return { errors }
  return { booking: { name, phone, bike: bike.id, kind, date, time, message: String(body.message ?? '').trim().slice(0, 300) } }
}

export const whatsappUrl = (number, text) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
