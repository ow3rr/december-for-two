import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plans, normalize, parse, phase, share, route } from '../src/data/plans.ts'
import { byId, places } from '../src/data/places.ts'
import { photos } from '../src/data/photographs.ts'
import { sites } from '../src/data/links.ts'
import { suggestions } from '../src/data/ideas.ts'
import { existsSync } from 'node:fs'
test('Московская полночь, все четыре дня и завершение', () => {
  for (let i = 0; i < 5; i++) {
    const t = Date.parse('2026-12-' + (26 + i) + 'T00:00:00+03:00')
    assert.equal(phase(t - 1), i - 1)
    assert.equal(phase(t), i)
  }
})
test('Маршруты и общие ссылки', () => {
  for (const day of plans) {
    assert.ok(day.routes.length >= 2)
    for (const r of day.routes) {
      const choices = normalize({ [day.date]: r.id })
      assert.deepEqual(parse(share(day.date, choices)), { date: day.date, choices })
      assert.equal(route(day.date, choices).id, r.id)
      if (day.date === 27) assert.ok(r.places.some((p) => p.place === 'world' && p.at === '14:00'))
      for (const s of r.places) if (s.place) assert.ok(byId[s.place])
    }
  }
  assert.equal(parse('#trip/33/a.b'), null)
})
test('Фотографии и места', () => {
  assert.equal(places.length, Object.keys(sites).length)
  for (const id of Object.keys(sites)) {
    assert.ok(byId[id] && photos[id])
    assert.equal(new URL(sites[id]).protocol, 'https:')
  }
  for (const id in photos)
    for (const suffix of ['', '-sm']) assert.ok(existsSync('public/photos/' + id + suffix + '.webp'))
})
test('Поздно вечером, на работе и во время выставки', () => {
  assert.deepEqual(suggestions(28, 'surprise', Date.parse('2026-12-27T14:00:00+03:00'), true), [])
  assert.deepEqual(suggestions(28, 'surprise', Date.parse('2026-12-28T23:55:00+03:00'), true), [])
  assert.ok(suggestions(28, 'surprise', Date.parse('2026-12-28T16:00:00+03:00'), true).includes('games'))
})
