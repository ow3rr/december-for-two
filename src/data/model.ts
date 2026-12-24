import type { PlaceId } from './links.ts'
import type { Mood } from './words.ts'

export const categories = {
  breakfast: 'Завтраки',
  food: 'Рестораны',
  coffee: 'Кофе и десерты',
  walk: 'Погулять',
  art: 'Культурная программа',
  dates: 'Необычные свидания',
  bar: 'Бары',
  warm: 'Спрятаться от холода',
  photo: 'Красивые фотографии',
} as const
export type Category = keyof typeof categories
export const dates = [26, 27, 28, 29] as const
export type Day = (typeof dates)[number]

export interface Place {
  id: PlaceId
  name: string
  short: string
  address: string
  coords: [number, number]
  categories: Category[]
  when: string
  length: number
  description: string
  tip: string
  hours: string
  note?: string
  more?: [string, string]
}

export interface Stop {
  at: string
  title?: string
  place?: PlaceId
  detail: string
  optional?: boolean
}
export interface Scenario {
  id: string
  title: string
  summary: string
  places: Stop[]
}
export interface Plan {
  date: Day
  weekday: string
  short: string
  title: string
  lead: string
  photo: string
  position?: string
  routes: Scenario[]
}
export type Choices = Record<Day, string>
export type Tab = 'plan' | 'places' | 'map' | 'saved' | 'list'
export type Idea = {
  place: PlaceId
  days: Day[]
  title: string
  text: string
  moods: Exclude<Mood, 'surprise'>[]
  from: number
  until: number
  route?: string
  time?: string
}
