import { useState, useRef, useEffect, lazy, Suspense, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  CalendarDays,
  Map as MapIcon,
  Heart,
  MapPin,
  X,
  Share,
  BookOpen,
  Check,
  ListChecks,
  Mail,
  Copy,
  Navigation,
  Sparkles,
  Clock3,
  Search,
  Dices,
  Globe,
  type LucideIcon,
} from 'lucide-react'
import { plans, route, phase, normalize, parse, share } from './data/plans'
import { dates, categories, type Day, type Tab, type Category, type Choices } from './data/model'
import { actions, sites, info, type PlaceId } from './data/links'
import { places, byId } from './data/places'
import { photos } from './data/photographs'
import { moods, notes, checklist, closing, type Mood } from './data/words'
import { suggestions } from './data/ideas'
import Clock from './components/Clock'
import { WishBook, WishSheet, type WishAction } from './components/Wishes'
import {
  parseWish,
  readWishes,
  sameWish,
  matchPlace,
  wishAddress,
  cleanTitle,
  wishLimit,
  type Wish,
} from './data/wishes'
import { Invitation } from './components/Invitation'
import { Pic, Star, Stamp, InkHeart, Burst, Snow } from './components/Art'
const CityMap = lazy(() => import('./components/Map'))
const nav: [Tab, string, LucideIcon][] = [
  ['plan', 'Планы', CalendarDays],
  ['places', 'Места', BookOpen],
  ['map', 'Карта', MapIcon],
  ['saved', 'Хочу', Heart],
  ['list', 'Успеть', ListChecks],
]
const prefix = 'december-for-two:'
const read = <T,>(key: string, initial: T): T => {
  try {
    return JSON.parse(localStorage.getItem(prefix + key) ?? 'null') ?? initial
  } catch {
    return initial
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
function toggle<T>(xs: T[], item: T) {
  return xs.includes(item) ? xs.filter((v) => v !== item) : [...xs, item]
}

function minutes(m: number) {
  return (m >= 60 ? Math.floor(m / 60) + ' ч ' : '') + (m % 60 ? (m % 60) + ' мин' : '')
}
function Modal({ children, close }: { children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      d.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialogBody">
        <button className="round close" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function External({
  href,
  children,
  className = '',
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <a
      className={className}
      href={href}
      target={href.startsWith('tel:') ? undefined : '_blank'}
      rel="noreferrer"
    >
      {children}
    </a>
  )
}
function mapping(id: PlaceId, travel = false) {
  const [lat, lon] = byId[id].coords
  return (
    'https://yandex.ru/maps/2/saint-petersburg/?' +
    (travel
      ? 'rtext=~' + lat + '%2C' + lon + '&rtt=pd'
      : 'll=' + lon + '%2C' + lat + '&pt=' + lon + '%2C' + lat + '%2Cpm2rdm&z=17')
  )
}
function Links({ id, day }: { id: PlaceId; day: Day }) {
  const p = byId[id]
  const sunday = id === 'organ' && day === 27
  const act = sunday ? { label: 'Билеты на 27 декабря', url: info.organSunday } : actions[id]
  const extra = sunday ? ['Концерт 28 декабря', actions.organ!.url] : p.more
  return (
    <div className="links">
      {act && (
        <External className="btn" href={act.url}>
          {act.label}
          <ArrowUpRight />
        </External>
      )}
      <External className="btn line" href={mapping(id, true)}>
        <Navigation />
        Построить маршрут
      </External>
      <External href={mapping(id)}>
        <MapPin />
        Открыть в Яндекс Картах
        <ArrowUpRight />
      </External>
      <External href={sites[id]}>
        <Globe />
        Официальный сайт
        <ArrowUpRight />
      </External>
      {extra && (
        <External href={extra[1]}>
          <BookOpen />
          {extra[0]}
          <ArrowUpRight />
        </External>
      )}
    </div>
  )
}
function Credits() {
  return (
    <div className="pad credits">
      <div className="caps">Об открытке</div>
      <h2>За кадром</h2>
      <p>
        Планы, отметки, свои места и сердечки хранятся в этом браузере. Отправить одно место можно стрелкой
        рядом с ним в «Хочу». Ссылка на планы передаёт только выбранные сценарии. Изменения между телефонами
        автоматически не передаются.
      </p>
      <p>
        Чтобы держать путеводитель под рукой на iPhone, открой его в Safari, нажми «Поделиться» и «На экран
        Домой». После загрузки маршрут и карта работают без сети. Ссылкам на другие сайты нужен интернет.
      </p>
      <p>
        Расписание сверено 24 декабря 2026 года. Время остановок ориентировочное, а у праздничных сеансов и
        заведений бывают изменения. Регистрации и столики подтверждаются у организаторов.
      </p>
      <p>
        Обложка — авторская иллюстрация с помощью ImageGen. Внутри — фотографии Петербурга разных лет, в том
        числе из архивов площадок. Изображения сжаты и кадрируются при показе. У каждой фотографии сохраняется
        её лицензия.
      </p>
      <p>
        Карта по данным{' '}
        <External href="https://www.openstreetmap.org/copyright">© участников OpenStreetMap, ODbL</External>.
        Масштаб и положение отдельных входов ориентировочные.
      </p>
      {Object.entries(photos).map(([k, p]) => (
        <div key={k} className="credit">
          <Pic id={k} small />
          <div>
            <External href={p.source}>{p.alt}</External>
            <br />
            {p.author} ·{' '}
            {p.license.startsWith('CC') ? (
              <External
                href={
                  'https://creativecommons.org/licenses/' +
                  p.license.slice(3).toLowerCase().replace(' ', '/') +
                  '/'
                }
              >
                {p.license}
              </External>
            ) : p.license.startsWith('FAL') ? (
              <External href="https://artlibre.org/licence/lal/en/">{p.license}</External>
            ) : (
              p.license
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
function End({ back }: { back: () => void }) {
  const [yes, set] = useState(false)
  return (
    <section className="end">
      <Pic id="fin" />
      <Snow />
      <div className="endCopy">
        <Star />
        {closing.lines.map((s) => (
          <p key={s}>{s}</p>
        ))}
        <h2>
          {closing.last} <InkHeart />
        </h2>
        {yes ? (
          <div className="answer script" role="status">
            <Burst />
            {closing.reply}
          </div>
        ) : (
          <button className="btn ivory" onClick={() => set(true)}>
            {closing.yes}
          </button>
        )}
        <button className="plain" onClick={back}>
          {closing.back}
        </button>
      </div>
    </section>
  )
}
export default function App() {
  const incoming = parse(location.hash)
  const [invited] = useState(() => parseWish(location.hash))
  const [wishes, setWishes] = useState(() => readWishes(read('wishes', [])))
  const [wishAction, setWishAction] = useState<WishAction | null>(
    invited ? { mode: 'receive', item: invited } : null,
  )
  const [seen, setSeen] = useState(read('opened', false) || !!incoming)
  const [welcome, setWelcome] = useState(!seen && !invited)
  const [day, setDay] = useState<Day>(
    incoming?.date ?? dates[phase(Date.now())] ?? dates.find((d) => d === read<Day>('day', 26)) ?? 26,
  )
  const [choices, setChoices] = useState<Choices>(() => incoming?.choices ?? normalize(read('choices', {})))
  const [tab, setTab] = useState<Tab>(invited ? 'saved' : 'plan')
  const [favs, setFavs] = useState<PlaceId[]>(() =>
    read<PlaceId[]>('hearts', []).filter((id) => Object.hasOwn(byId, id)),
  )
  const [done, setDone] = useState<string[]>(() =>
    read<string[]>('check', []).filter((id) => checklist.some(([k]) => k === id)),
  )
  const [modal, show] = useState<PlaceId | 'share' | 'credits' | 'idle' | 'drawing' | null>(null)
  const [cat, filter] = useState<Category | ''>('')
  const [query, search] = useState('')
  const [scope, setScope] = useState('plan')
  const [mapDay, setMapDay] = useState<Day | 0>(0)
  const [mood, choose] = useState<Mood | null>(null)
  const [toast, tell] = useState('')
  const [copied, copy] = useState(false)
  const [shared, setShared] = useState(!!incoming)
  const [reason, setReason] = useState('')
  const [last, setLast] = useState<PlaceId>()
  const [volatile, warn] = useState(false)
  const url = location.origin + location.pathname + share(day, choices)
  const plan = plans.find((p) => p.date === day)!
  const current = route(day, choices)
  const timer = useRef(0)
  const oldPhase = useRef(phase(Date.now()))
  function close() {
    clearTimeout(timer.current)
    show(null)
    setWishAction(null)
    setReason('')
  }
  useEffect(() => {
    if (!save('choices', choices) || !save('check', done) || !save('hearts', favs)) warn(true)
  }, [choices, done, favs])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => tell(''), 2250)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    function update() {
      const p = phase(Date.now())
      if (p !== oldPhase.current && dates[p]) setDay(dates[p])
      oldPhase.current = p
    }
    function updateWishes(e: StorageEvent) {
      if (e.key === prefix + 'wishes') setWishes(readWishes(read('wishes', [])))
    }
    function link() {
      const item = parseWish(location.hash)
      if (item) {
        history.replaceState(null, '', location.pathname + location.search)
        setWelcome(false)
        go('saved')
        setWishAction({ mode: 'receive', item })
        return
      }
      const v = parse(location.hash)
      if (!v) return
      setShared(true)
      setChoices(v.choices)
      setDay(v.date)
      setWelcome(false)
      go('plan')
    }
    const int = setInterval(update, 15000)
    addEventListener('storage', updateWishes)
    addEventListener('focus', update)
    addEventListener('hashchange', link)
    return () => {
      clearInterval(int)
      removeEventListener('storage', updateWishes)
      removeEventListener('focus', update)
      removeEventListener('hashchange', link)
    }
  }, [])
  useEffect(() => {
    save('day', day)
    if (parse(location.hash) || parseWish(location.hash))
      history.replaceState(null, '', location.pathname + location.search)
  }, [choices, day])
  useEffect(() => {
    if (welcome || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const parallax = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          document
            .querySelector<HTMLElement>('.dayPhoto')
            ?.style.setProperty('--shift', Math.min(scrollY * 0.14, 62) + 'px')
        })
    }
    addEventListener('scroll', parallax, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', parallax)
    }
  }, [welcome, tab])
  function go(t: Tab) {
    tell('')
    setTab(t)
    filter('')
    search('')
    choose(null)
    close()
    window.scrollTo(0, 0)
  }
  function enter() {
    setWelcome(false)
    setSeen(true)
    save('opened', true)
    go('plan')
  }
  const pick = (date: Day) => {
    setDay(date)
    go('plan')
  }
  function storePlaces(next: Wish[], message: string) {
    save('opened', true)
    setWishes(next)
    const stored = save('wishes', next)
    if (!stored) warn(true)
    close()
    tell(stored ? message : 'Место сохранено только до перезагрузки')
  }
  function saveWish(item: Wish, previous?: Wish) {
    const next = previous ? wishes.map((w) => (sameWish(w, previous) ? item : w)) : [item, ...wishes]
    storePlaces(
      next,
      (previous ? 'Изменено' : 'Добавлено в «Хочу»') + (item.day ? ' · ' + item.day + ' дек.' : ''),
    )
  }
  function wishBook(date?: Day) {
    return (
      <WishBook
        key={date ?? 'all'}
        date={date}
        items={wishes}
        openPlace={show}
        manage={setWishAction}
        saveWish={saveWish}
      />
    )
  }
  function menu() {
    return (
      <nav aria-label="Разделы">
        {nav.map(([key, title, Icon]) => (
          <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => go(key)}>
            <Icon />
            {title}
            {key === 'saved' && (favs.length > 0 || wishes.length > 0) && <i />}
          </button>
        ))}
      </nav>
    )
  }
  function heart(id: PlaceId) {
    const on = favs.includes(id)
    return (
      <button
        aria-pressed={on}
        aria-label={(on ? 'Убрать из избранного · ' : 'В избранное · ') + byId[id].name}
        className="round heart"
        onClick={() => {
          setFavs(toggle(favs, id))
          if (!modal) tell(on ? 'Убрали из избранного' : 'Сохранено в «Хочу»')
        }}
      >
        <Heart fill={on ? 'currentColor' : 'none'} />
      </button>
    )
  }
  function card(id: PlaceId) {
    const p = byId[id]
    return (
      <article className="card" key={id}>
        <button onClick={() => show(id)}>
          <div className="thumb">
            <Pic id={id} small />
          </div>
          <div className="eyebrow">
            {categories[p.categories[0]]} · {minutes(p.length)}
          </div>
          <h3>{p.name}</h3>
          <span>{p.short}</span>
        </button>
        {heart(id)}
      </article>
    )
  }
  function random() {
    choose('surprise')
    const ids = suggestions(day, 'surprise', Date.now(), true)
    const list = ids.length > 1 ? ids.filter((id) => id !== last) : ids
    const id = list[Math.floor(Math.random() * list.length)]
    show('drawing')
    timer.current = window.setTimeout(() => {
      setLast(id)
      setReason('Моя идея для нас')
      show(id ?? 'idle')
    }, 650)
  }
  function change(id: string) {
    setChoices({ ...choices, [day]: id })
    setShared(false)
  }
  const showDays = mapDay ? [mapDay] : dates
  const idsFor = (d: Day, all = false) =>
    plans
      .find((p) => p.date === d)!
      .routes.filter((r) => all || r.id === choices[d])
      .flatMap((r) => r.places.flatMap((s) => (s.place ? [s.place] : [])))
  const mapWishes = wishes.filter((w) => !mapDay || !w.day || w.day === mapDay)
  const knownWishes = mapWishes.flatMap((w) => {
    const p = matchPlace(w.title)
    return p ? [p.id] : []
  })
  const otherWishes = cat ? [] : mapWishes.filter((w) => !matchPlace(w.title))
  const mapIds = [...new Set([...showDays.flatMap((d) => idsFor(d)), ...knownWishes])]
  const shown = (tab === 'map' && scope === 'plan' ? mapIds.map((id) => byId[id]) : places).filter(
    (p) =>
      (!cat || p.categories.includes(cat)) &&
      (!query ||
        [p.name, p.short, p.address, p.description]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase().trim())) &&
      (tab !== 'map' ||
        knownWishes.includes(p.id) ||
        ((scope !== 'saved' || favs.includes(p.id)) && (!mapDay || idsFor(mapDay, true).includes(p.id)))),
  )
  const liked = favs.map((id) => byId[id])
  const heartTitle = 'Сюда я хочу с тобой'
  function picker() {
    return (
      <div className="picker">
        <select aria-label="Категория" value={cat} onChange={(e) => filter(e.target.value as Category | '')}>
          <option value="">Все категории</option>
          {Object.entries(categories).map(([id, k]) => (
            <option key={id} value={id}>
              {k}
            </option>
          ))}
        </select>
      </div>
    )
  }
  function moodBoard() {
    const ideas = mood && mood !== 'surprise' ? suggestions(day, mood, Date.now()) : []
    const found = plan.routes.find((r) => r.places.some((p) => p.place === ideas[0])) ?? plan.routes[0]
    return (
      <section className="mood" id="mood">
        <div className="wrap">
          <div className="eyebrow">
            <Sparkles />
            На {day} декабря
          </div>
          <h2>Юльчик, чего сегодня хочется?</h2>
          <div className="moods">
            {Object.entries(moods).map(([key, title]) => (
              <button
                key={key}
                aria-pressed={mood === key}
                onClick={() => (key === 'surprise' ? random() : choose(key === mood ? null : (key as Mood)))}
              >
                {title}
              </button>
            ))}
          </div>
          {ideas.length > 0 && (
            <div className="ideas">
              <button
                className="routeIdea"
                onClick={() => {
                  change(found.id)
                  go('plan')
                }}
              >
                Выбрать «{found.title}» <ArrowRight />
              </button>
              {ideas.slice(0, 3).map((id) => (
                <button key={id} onClick={() => show(id)}>
                  <Pic id={id} small />
                  <span>
                    {byId[id].short}
                    <small>{byId[id].name}</small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </div>
          )}
          <button className="btn ivory" onClick={random}>
            <Dices />
            Выбирай ты, я тебе доверяю
          </button>
        </div>
      </section>
    )
  }
  function planner() {
    return (
      <>
        <section className="dayHero" key={day}>
          <div className="dayPhoto">
            <Pic id={plan.photo} priority />
          </div>
          <div className="wrap heroInner">
            <div>
              <div className="caps">
                {plan.weekday} · {day} декабря
              </div>
              <h1>{plan.title}</h1>
            </div>
            <Clock />
          </div>
        </section>
        <div className="wrap">
          <div className="dayStrip">
            {plans.map((p) => (
              <button key={p.date} onClick={() => pick(p.date)} aria-pressed={day === p.date}>
                <span>{p.short}</span>
                {p.date}
              </button>
            ))}
          </div>
          {wishBook(day)}
          {shared && (
            <p className="banner">Маршрут из ссылки открыт. Можно выбрать другой план на любой день.</p>
          )}
          <div className="planGrid">
            <div className="scenarios">
              <p>{plan.lead}</p>
              <div className="caps">Как проведём {day === 27 || day === 29 ? 'день' : 'вечер'}?</div>
              <div className="tabs">
                {plan.routes.map((r) => (
                  <button key={r.id} aria-pressed={r.id === current.id} onClick={() => change(r.id)}>
                    {r.title}
                  </button>
                ))}
              </div>
              <div className="summary">{current.summary}</div>
              <button
                className="textlink"
                onClick={() => {
                  setScope('plan')
                  setMapDay(day)
                  go('map')
                }}
              >
                <MapIcon />
                Маршрут на карте
                <ArrowUpRight />
              </button>
              <div className="script">{day === 27 ? notes.sleep : notes.cozy}</div>
            </div>
            <div className="timeline" key={current.id}>
              {current.places.map((s, i) => {
                const id = s.place
                return (
                  <div className={'row ' + (id === 'world' ? 'feature' : '')} key={i}>
                    <div className="when">{s.at}</div>
                    {!id ? (
                      <div className="aside">
                        <strong>{s.title}</strong>
                        <p>{s.detail}</p>
                      </div>
                    ) : (
                      <div className="stop">
                        <button className="stopBtn" onClick={() => show(id)}>
                          <div className="thumb">
                            <Pic id={id} small={id !== 'world'} />
                          </div>
                          <div>
                            {s.optional && <small>По желанию</small>}
                            {id === 'world' && <small>Цифергауз · Дом 12</small>}
                            <h3>{byId[id].name}</h3>
                            <p>{s.detail}</p>
                            {id === 'world' && <div className="script">{notes.exhibition}</div>}
                            <span className="tiny">
                              {minutes(byId[id].length)} <ChevronRight />
                            </span>
                          </div>
                        </button>
                        {heart(id)}
                        {id === 'world' && (
                          <External className="btn" href={actions.world!.url}>
                            Регистрация <ArrowUpRight />
                          </External>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="flow">
            <button
              className="btn line"
              onClick={() => {
                show('share')
                copy(false)
              }}
            >
              <Share />
              Поделиться планами
            </button>
            <button className="btn" onClick={() => (day === 29 ? go('list') : pick((day + 1) as Day))}>
              {day === 29 ? 'Что успели?' : 'Дальше, ' + (day + 1) + ' декабря'}
              <ArrowRight />
            </button>
          </div>
        </div>
        {moodBoard()}
        <div className="wrap more">
          <div className="sectionTop">
            <h2>А если захочется чего-то ещё?</h2>
            <button className="textlink" onClick={() => go('places')}>
              Все места <ArrowRight />
            </button>
          </div>
          <div className="cards">
            {places
              .filter((p) => !idsFor(day).includes(p.id))
              .slice(5, 8)
              .map((p) => card(p.id))}
          </div>
        </div>
        <End back={() => go('plan')} />
      </>
    )
  }
  function collection() {
    const saved = tab === 'saved',
      list = saved ? liked : shown
    return (
      <section className="wrap library">
        <div className="eyebrow">
          {saved ? 'Моё избранное' : 'По всему городу'} · {list.length + (saved ? wishes.length : 0)}
        </div>
        <h1>{saved ? heartTitle : 'А если захочется чего-то ещё?'}</h1>
        {saved ? (
          <>
            <p>
              Свои места и сердечки хранятся на этом устройстве. Чтобы отправить место, нажми на стрелку рядом
              с ним.
            </p>
            {wishBook()}
          </>
        ) : (
          <div className="filters">
            <label>
              <Search />
              <input
                placeholder="Найти место или улицу"
                type="search"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            {picker()}
          </div>
        )}
        {list.length || (saved && wishes.length > 0) ? (
          <>
            <button
              className="textlink"
              onClick={() => {
                setScope(saved ? 'saved' : 'all')
                setMapDay(0)
                const keep = cat
                go('map')
                filter(keep)
              }}
            >
              <MapIcon />
              Показать на карте
            </button>
            {!!list.length && <div className="cards">{list.map((p) => card(p.id))}</div>}
          </>
        ) : (
          <div className="empty">
            <InkHeart />
            <h3>{saved ? 'Здесь пока тихо' : 'Такого места не нашлось'}</h3>
            <p>
              {saved ? 'Нажми на сердечко у места, куда хочется пойти вместе.' : 'Попробуем другое название?'}
            </p>
            {!saved && cleanTitle(query) && query.length <= wishLimit && (
              <button
                className="textlink"
                onClick={() => setWishAction({ mode: 'receive', item: { title: cleanTitle(query), day: 0 } })}
              >
                Добавить своё место в «Хочу»
              </button>
            )}
            <button className="btn" onClick={() => go('places')}>
              {saved ? 'Выбрать места' : 'Сбросить фильтры'}
            </button>
          </div>
        )}
      </section>
    )
  }
  function mapView() {
    return (
      <section className="wrap mapView">
        <h1>Наш Петербург</h1>
        <div className="filters">
          <select aria-label="Набор мест" value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="plan">Наш план</option>
            <option value="all">Все места</option>
            <option value="saved">Избранное</option>
          </select>
          <select
            value={mapDay}
            aria-label="День на карте"
            onChange={(e) => setMapDay(+e.target.value as Day | 0)}
          >
            <option value={0}>Все дни</option>
            {dates.map((d) => (
              <option key={d} value={d}>
                {d} декабря
              </option>
            ))}
          </select>
          {picker()}
        </div>
        <p className="mapTip">Нажми на метку с ×, чтобы увидеть места рядом. Цифры соответствуют списку.</p>
        <div className="mapGrid">
          <Suspense fallback={<p>Разворачиваю карту…</p>}>
            <CityMap items={shown} open={show} />
          </Suspense>
          <div className="mapList">
            {otherWishes.map((w) => (
              <a
                key={w.day + ':' + w.title}
                href={wishAddress(w.title)}
                className="wishSearch"
                rel="noreferrer"
                target="_blank"
              >
                {w.title} <ArrowUpRight />
                <small>{w.day ? w.day + ' декабря' : 'Без даты'} · Открыть в картах</small>
              </a>
            ))}
            {shown.length === 0 && !otherWishes.length && (
              <div className="empty">
                <p>По этим фильтрам мест нет.</p>
                <button
                  className="textlink"
                  onClick={() => {
                    filter('')
                    setMapDay(0)
                    setScope('all')
                  }}
                >
                  Показать все
                </button>
              </div>
            )}
            {shown.map((p, i) => (
              <div className="pinRow" key={p.id}>
                <button onClick={() => show(p.id)}>
                  <b>{i + 1}</b>
                  <span>
                    {p.name}
                    <small>{p.address}</small>
                  </span>
                </button>
                <External className="round" href={mapping(p.id, true)}>
                  <Navigation />
                  <span className="sr">Маршрут к {p.name}</span>
                </External>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }
  function tasks() {
    const all = checklist.length === done.length
    return (
      <>
        <section className="wrap checklist">
          <div>
            <div className="eyebrow">Наша маленькая традиция</div>
            <h1>Что нам обязательно нужно успеть</h1>
            <div className="memory">
              <Pic id="frost" />
              <Stamp />
              <div className="script">Однажды в декабре…</div>
            </div>
          </div>
          <div className="lines">
            <div className="counter">
              <span>
                Успели {done.length} из {checklist.length}
              </span>
              <progress max={checklist.length} value={done.length} />
            </div>
            {checklist.map(([id, text]) => (
              <button
                role="checkbox"
                aria-checked={done.includes(id)}
                key={id}
                onClick={() => setDone(toggle(done, id))}
              >
                <i>{done.includes(id) && <Check />}</i>
                {text}
              </button>
            ))}
            {all && (
              <div className="complete script" role="status">
                <Burst />
                {notes.taskDone}
              </div>
            )}
          </div>
        </section>
        <End back={() => go('plan')} />
      </>
    )
  }
  function detail(id: PlaceId) {
    const p = byId[id]
    const sunday = day === 27 && id === 'organ'
    const stop = current.places.find((s) => s.place === id)
    const when = reason
      ? p.when
      : sunday
        ? '27 декабря, 21:00'
        : stop && /^\d\d:/.test(stop.at)
          ? day + ' декабря, ' + stop.at
          : p.when
    return (
      <>
        <div className="detailPhoto">
          <Pic id={id} priority />
          {heart(id)}
        </div>
        <div className="pad">
          <div className="eyebrow">{reason || p.short}</div>
          <h2>{p.name}</h2>
          <div className="facts">
            <span>
              <Clock3 />
              {when} · около {minutes(p.length)}
            </span>
            <span>
              <MapPin />
              {p.address}
            </span>
          </div>
          {id === 'world' && <div className="script">{notes.exhibition}</div>}
          {reason && (
            <p className="hint">
              {phase(Date.now()) > 3
                ? 'Давай вспомним этот момент)'
                : day === 29
                  ? 'Только если успеваем до выезда.'
                  : 'Перед выходом сверимся со временем и наличием мест.'}
            </p>
          )}
          <p>{p.description}</p>
          <p>
            {sunday
              ? 'В воскресенье здесь «Органный концерт при свечах». К 20:40 будем у входа. На понедельник тогда лучше выбрать игры.'
              : p.tip}
          </p>
          <p className="hint">{p.hours}</p>
          {p.note && <div className="script">{p.note}</div>}
          <Links id={id} day={day} />
          {reason && (
            <button className="textlink" onClick={random}>
              <Dices />
              Ещё одна идея
            </button>
          )}
          <div className="photoCaption">
            {photos[id].alt} · <External href={photos[id].source}>{photos[id].author}</External>
          </div>
        </div>
      </>
    )
  }
  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(url)
      copy(true)
    } catch {
      document.querySelector<HTMLInputElement>('.share input')?.select()
      tell('Ссылка выделена. Выбери «Скопировать».')
    }
  }
  function shareSheet() {
    return (
      <div className="pad share">
        <div className="eyebrow">26 — 29 декабря</div>
        <h2>Наши планы</h2>
        {dates.map((d) => (
          <div key={d}>
            <b>{d} дек.</b> {route(d, choices).title}
          </div>
        ))}
        <p>
          Ссылка откроет эти четыре сценария. Если поменяем планы, отправим новую ссылку. Свои места, сердечки
          и отметки останутся здесь.
        </p>
        <input aria-label="Ссылка на маршрут" value={url} readOnly onFocus={(e) => e.target.select()} />
        <button className="btn" onClick={copyUrl}>
          {copied ? <Check /> : <Copy />}
          {copied ? 'Скопировано' : 'Скопировать ссылку'}
        </button>
        {typeof navigator.share === 'function' && (
          <button
            className="btn line"
            onClick={() => navigator.share({ title: 'Наш Петербург', url }).catch(() => {})}
          >
            Поделиться <Share />
          </button>
        )}
      </div>
    )
  }
  if (welcome) return <Invitation enter={enter} seen={seen} />
  return (
    <div className={'app ' + tab}>
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => go('plan')}>
            Петербург <em>вдвоём</em>
          </button>
          {menu()}
          <div>
            <button
              className="round"
              aria-label="Открыть открытку"
              onClick={() => {
                window.scrollTo(0, 0)
                setWelcome(true)
              }}
            >
              <Mail />
            </button>
            <button
              className="round"
              aria-label="Поделиться"
              onClick={() => {
                show('share')
                copy(false)
              }}
            >
              <Share />
            </button>
          </div>
        </div>
      </header>
      {volatile && <div className="banner">Этот браузер не сохраняет отметки после закрытия.</div>}
      <main key={tab}>
        {tab === 'plan' ? planner() : tab === 'map' ? mapView() : tab === 'list' ? tasks() : collection()}
      </main>
      <footer>
        <button
          onClick={() => {
            window.scrollTo(0, 0)
            setWelcome(true)
          }}
        >
          Прочитать письмо
        </button>
        <span>✦</span>
        <button onClick={() => show('credits')}>О сайте и фотографиях</button>
      </footer>
      {wishAction && (
        <Modal close={close}>
          <WishSheet
            action={wishAction}
            items={wishes}
            saveWish={saveWish}
            remove={(item) =>
              storePlaces(
                wishes.filter((w) => !sameWish(w, item)),
                'Место удалено',
              )
            }
            close={close}
          />
        </Modal>
      )}
      {modal && (
        <Modal key={modal} close={close}>
          {modal === 'share' ? (
            shareSheet()
          ) : modal === 'credits' ? (
            <Credits />
          ) : modal === 'drawing' ? (
            <div className="pad drawing">
              <Dices />
              Секундочку…
            </div>
          ) : modal === 'idle' ? (
            <div className="pad empty">
              <InkHeart />
              <h2>Пять минут для двоих</h2>
              <p>
                Сейчас не будем добавлять остановок. Давай каждый выберет фотографию дня и покажет другому на
                счёт три)
              </p>
            </div>
          ) : (
            detail(modal)
          )}
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  )
}
