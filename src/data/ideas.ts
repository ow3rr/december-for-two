import type { Day, Category } from './model.ts'
import type { PlaceId } from './links.ts'
import { byId } from './places.ts'
import { phase } from './plans.ts'
import type { Mood } from './words.ts'
const times: Partial<Record<PlaceId, [number, number]>> = {
  guests: [1000, 2050],
  nevsky: [1000, 2230],
  isaac: [1000, 2220],
  moika: [1100, 2140],
  palace: [1100, 2210],
  sever: [800, 2210],
  dreamers: [1500, 2110],
  hat: [2100, 2300],
  teplo: [1000, 2100],
  kolomna: [1000, 1500],
  kiss: [1000, 2045],
  holland: [1000, 2040],
  market: [1200, 1950],
  cocoa: [1000, 2045],
  kuznia: [1300, 2030],
  pyshki: [1000, 1900],
  port: [1200, 1930],
  pio: [1300, 2050],
  erarta: [1100, 2010],
  rene: [1000, 2100],
  canal: [1000, 2240],
  games: [1100, 1910],
  books: [1000, 2145],
  idiot: [1200, 2140],
  bridge: [1000, 2050],
  waffle: [1000, 2045],
}
const picks: Record<Day, PlaceId[]> = {
  26: [
    'isaac',
    'moika',
    'palace',
    'guests',
    'nevsky',
    'sever',
    'dreamers',
    'hat',
    'pyshki',
    'books',
    'idiot',
    'bridge',
    'canal',
    'games',
  ],
  27: [
    'teplo',
    'kiss',
    'kolomna',
    'holland',
    'market',
    'cocoa',
    'kuznia',
    'port',
    'pio',
    'erarta',
    'waffle',
    'idiot',
  ],
  28: ['canal', 'games', 'rene', 'sever', 'nevsky', 'pyshki', 'books', 'hat', 'palace', 'dreamers'],
  29: ['sever', 'books', 'pyshki', 'nevsky', 'rene', 'canal'],
}
const cats: Record<Mood, Category[]> = {
  eat: ['food', 'coffee'],
  date: ['dates', 'photo'],
  walk: ['walk'],
  warm: ['warm'],
  fresh: ['art', 'dates'],
  us: ['photo', 'food', 'coffee'],
  surprise: [],
}
export function suggestions(day: Day, m: Mood, now: number, random = false) {
  const n = phase(now),
    inTrip = n >= 0 && n <= 3,
    today = n + 26
  const d = random && inTrip ? (today as Day) : day
  const time = new Date(now + 3 * 3600000)
  let h = time.getUTCHours() * 60 + time.getUTCMinutes() + 20
  if (d === 26) h = Math.max(h, 17 * 60)
  if (d >= 28) h = Math.max(h, 18 * 60 + 30)
  const hhmm = Math.floor(h / 60) * 100 + (h % 60)
  return picks[d].filter((id) => {
    const range = times[id]!
    if (!random && m !== 'surprise' && !cats[m].some((c) => byId[id].categories.includes(c))) return false
    if (!random || !inTrip) return true
    if (d === 29 && hhmm > 1930) return false
    if (d === 27 && hhmm >= 1240 && hhmm < 1450) return false
    return hhmm >= range[0] && hhmm <= range[1]
  })
}
