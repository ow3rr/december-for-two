import { dates, type Day } from './model.ts'
import { places } from './places.ts'

export type Wish = { title: string; day: Day | 0 }
export const wishLimit = 160

export function cleanTitle(text: string) {
  return text
    .replace(/[\u0000-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalized(text: string) {
  return cleanTitle(text)
    .normalize()
    .toLocaleLowerCase('ru')
    .replace(/ё/g, 'е')
    .replace(/[«»"“”]/g, '')
}

export function sameWish(a: Wish, b: Wish) {
  return a.day === b.day && normalized(a.title) === normalized(b.title)
}

export function matchPlace(title: string) {
  const key = normalized(title)
  return places.find((p) => normalized(p.name) === key)
}

export function wishAddress(title: string) {
  if (/^https:\/\//i.test(title)) {
    try {
      const url = new URL(title)
      if (
        !url.username &&
        !url.password &&
        ((['yandex.ru', 'yandex.com', 'www.yandex.ru'].includes(url.hostname) &&
          url.pathname.startsWith('/maps/')) ||
          (url.hostname === '2gis.ru' && url.pathname.startsWith('/spb/')))
      )
        return url.href
    } catch {
      /* Текст с адресом можно найти и без прямой ссылки. */
    }
  }
  return 'https://yandex.ru/maps/2/saint-petersburg/?text=' + encodeURIComponent('Санкт-Петербург, ' + title)
}

function validate(value: unknown): Wish | null {
  if (!value || typeof value !== 'object' || !('title' in value) || !('day' in value)) return null
  const { day, title } = value
  if (typeof title !== 'string' || title.length > wishLimit || (day !== 0 && !dates.some((d) => d === day)))
    return null
  const name = cleanTitle(title)
  return name ? { title: name, day: day as Wish['day'] } : null
}
export function readWishes(value: unknown) {
  if (!Array.isArray(value)) return []
  const result: Wish[] = []
  for (const item of value) {
    const wish = validate(item)
    if (wish && !result.some((w) => sameWish(w, wish))) result.push(wish)
  }
  return result
}

// Данные одной записи помещаются только в явно созданную ссылку, после решётки.
export const wishHash = (wish: Wish) =>
  '#wish/' +
  wish.day +
  '/' +
  encodeURIComponent(wish.title).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16))
export function parseWish(hash: string) {
  const match = /^#wish\/(0|26|27|28|29)\/([^/]{1,2048})$/.exec(hash)
  if (!match) return null
  try {
    return validate({ day: Number(match[1]), title: decodeURIComponent(match[2]) })
  } catch {
    return null
  }
}
