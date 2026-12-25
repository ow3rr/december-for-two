import { test } from 'node:test'
import assert from 'node:assert/strict'
import { places } from '../src/data/places.ts'
import { plans } from '../src/data/plans.ts'
import {
  cleanTitle,
  sameWish,
  matchPlace,
  parseWish,
  readWishes,
  wishHash,
  wishAddress,
} from '../src/data/wishes.ts'

test('Поцелуев мост по пути на остров до начала выставки', () => {
  const day = plans.find((p) => p.date === 27)
  assert.ok(places.find((p) => p.id === 'kiss' && p.categories.includes('dates')))
  for (const route of day.routes.slice(0, 2)) {
    const sequence = route.places.map((s) => s.place)
    assert.ok(sequence.indexOf('kiss') > 0 && sequence.indexOf('kiss') < sequence.indexOf('world'))
  }
})
test('Свои места и общие ссылки', () => {
  const title = 'Кафе у Мойки / кофе & чай #5 + свет 😌'
  const w = { title, day: 28 }
  assert.deepEqual(parseWish(wishHash(w)), w)
  assert.deepEqual(parseWish(wishHash({ title, day: 0 })), { title, day: 0 })
  for (const bad of [
    '#wish/0/',
    '#wish/0/%20',
    '#wish/28/%ED%A0',
    '#wish/25/test',
    '#wish/27/' + 'z'.repeat(161),
    '#trip/27/lights/ice/play/more',
  ])
    assert.equal(parseWish(bad), null)
  assert.ok(sameWish({ title: 'ЙОГА  НА МОЙКЕ', day: 27 }, { title: 'Йога на Мойке', day: 27 }))
  assert.equal(cleanTitle('    Кафе   на   реке   '), 'Кафе на реке')
  assert.deepEqual(readWishes([{}, null, 4, w, w, { title: '', day: 0 }]), [w])
  assert.deepEqual(readWishes({}), [])
  assert.equal(matchPlace(' Поцелуев  мост ').id, 'kiss')
  const bad = 'https://yandex.ru.example.org/maps/'
  assert.ok(wishAddress(bad).startsWith('https://yandex.ru/maps/2/'))
  assert.equal(wishAddress('https://yandex.ru/maps/-/example'), 'https://yandex.ru/maps/-/example')
})
