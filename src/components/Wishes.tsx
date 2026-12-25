import { useId, useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronDown, Copy, MapPin, Pencil, Plus, Share, Trash2 } from 'lucide-react'
import { dates } from '../data/model'
import type { PlaceId } from '../data/links'
import { cleanTitle, matchPlace, sameWish, wishAddress, wishHash, wishLimit, type Wish } from '../data/wishes'
import './wishes.css'

export type WishAction = { mode: 'edit' | 'send' | 'receive'; item: Wish }
type Props = {
  items: Wish[]
  saveWish: (wish: Wish, previous?: Wish) => void
  manage: (action: WishAction) => void
  openPlace: (id: PlaceId) => void
}
const dateLabel = (day: Wish['day']) => (day ? day + ' декабря' : 'Без даты')

function Form({
  items,
  saveWish,
  initial,
  editing = false,
  receiving = false,
}: Pick<Props, 'items' | 'saveWish'> & { initial: Wish; editing?: boolean; receiving?: boolean }) {
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState(initial.title)
  const [day, setDay] = useState(initial.day)
  const [message, setMessage] = useState('')
  const sheet = editing || receiving
  function submit() {
    const wish = { title: cleanTitle(title), day }
    if (!wish.title) {
      setMessage('Впиши название места или адрес.')
      ref.current?.focus()
      return
    }
    if (items.some((w) => !(editing && sameWish(w, initial)) && sameWish(w, wish))) {
      setMessage('Это место уже есть в «Хочу» на эту дату.')
      return
    }
    saveWish(wish, editing ? initial : undefined)
    if (!sheet) {
      setTitle('')
      setMessage('')
      ref.current?.blur()
    }
  }
  return (
    <form
      className={'wishForm' + (sheet ? ' expanded' : '')}
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="wishHeading">
        <label htmlFor={id}>{sheet ? 'Место' : 'Куда хочется сходить?'}</label>
        <div className="wishDate">
          <select
            aria-label="Когда сходить"
            value={day}
            onChange={(e) => {
              setDay(+e.target.value as Wish['day'])
              setMessage('')
            }}
          >
            {dates.map((d) => (
              <option key={d} value={d}>
                {dateLabel(d)}
              </option>
            ))}
            <option value={0}>Без даты</option>
          </select>
          <ChevronDown />
        </div>
      </div>
      <div className="wishInput">
        <MapPin aria-hidden />
        <input
          id={id}
          ref={ref}
          autoComplete="off"
          placeholder="Название или адрес"
          maxLength={wishLimit}
          value={title}
          aria-describedby={message ? id + '-error' : undefined}
          aria-invalid={!!message}
          enterKeyHint="done"
          onChange={(e) => {
            setTitle(e.target.value)
            setMessage('')
          }}
        />
        {!sheet && (
          <button className="btn">
            <Plus />
            Добавить
          </button>
        )}
      </div>
      {message && (
        <div id={id + '-error'} role="alert">
          {message}
        </div>
      )}
      {sheet && (
        <button className="btn">
          <Check />
          {editing ? 'Сохранить' : 'Добавить в «Хочу»'}
        </button>
      )}
    </form>
  )
}

function WishRows({ items, manage, openPlace }: Omit<Props, 'saveWish'>) {
  return (
    <ul className="wishRows">
      {items.map((w) => {
        const known = matchPlace(w.title)
        const label = (
          <span>
            {w.title}
            <small>
              {dateLabel(w.day)} ·{' '}
              {known
                ? 'Открыть карточку'
                : wishAddress(w.title) === w.title
                  ? 'Открыть ссылку'
                  : 'Найти на карте'}
            </small>
          </span>
        )
        return (
          <li key={wishHash(w)}>
            {known ? (
              <button type="button" className="wishName" onClick={() => openPlace(known.id)}>
                {label}
              </button>
            ) : (
              <a className="wishName" href={wishAddress(w.title)} rel="noreferrer" target="_blank">
                {label}
                <ArrowUpRight />
              </a>
            )}
            <button
              className="wishTool"
              aria-label={'Изменить место · ' + w.title}
              onClick={() => manage({ mode: 'edit', item: w })}
            >
              <Pencil />
            </button>
            <button
              className="wishTool"
              aria-label={'Поделиться местом · ' + w.title}
              onClick={() => manage({ mode: 'send', item: w })}
            >
              <Share />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
export function WishBook({ date, ...props }: Props & { date?: Wish['day'] }) {
  const [expanded, toggle] = useState(false)
  const all = !date
  const entries = all ? props.items : props.items.filter((w) => w.day === date || !w.day)
  const shown = all || expanded ? entries : entries.slice(0, 2)
  return (
    <section className="wishBook" aria-label="Свои места">
      <Form items={props.items} saveWish={props.saveWish} initial={{ day: date ?? 0, title: '' }} />
      {!!entries.length && <WishRows items={shown} manage={props.manage} openPlace={props.openPlace} />}
      {!all && entries.length > 2 && (
        <button className="textlink" onClick={() => toggle(!expanded)}>
          {expanded ? 'Свернуть' : 'Ещё ' + (entries.length - 2)}
        </button>
      )}
    </section>
  )
}

export function WishSheet({
  action,
  items,
  saveWish,
  remove,
  close,
}: { action: WishAction; remove: (w: Wish) => void; close: () => void } & Pick<Props, 'items' | 'saveWish'>) {
  const { mode, item } = action
  const [confirm, setConfirm] = useState(false)
  const [copy, setCopy] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const url = location.origin + location.pathname + wishHash(item)
  const editing = mode === 'edit'
  async function copyPlace() {
    try {
      await navigator.clipboard.writeText(url)
      setCopy('Ссылка скопирована')
    } catch {
      input.current?.select()
      setCopy('Выдели ссылку и нажми «Скопировать».')
    }
  }
  if (mode === 'send')
    return (
      <div className="pad share wishSheet">
        <div className="eyebrow">{dateLabel(item.day)}</div>
        <h2>Пойдём сюда?</h2>
        <strong>{item.title}</strong>
        <p>В ссылке только это место и выбранная дата. Получатель сможет добавить их в своё «Хочу».</p>
        <input
          ref={input}
          aria-label="Ссылка на место"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
        {typeof navigator.share === 'function' && (
          <button
            className="btn"
            onClick={() =>
              navigator.share({ title: 'Пойдём сюда?', url }).catch((e) => {
                if (e.name !== 'AbortError') setCopy('Попробуй скопировать ссылку.')
              })
            }
          >
            <Share />
            Поделиться
          </button>
        )}
        <button className="btn line" onClick={copyPlace}>
          <Copy />
          Скопировать ссылку
        </button>
        <span role="status">{copy}</span>
      </div>
    )
  return (
    <div className="pad wishSheet">
      <div className="eyebrow">{editing ? 'Моё место' : 'Идея для двоих'}</div>
      <h2>{confirm ? 'Убрать из «Хочу»?' : editing ? 'Поправим планы?' : 'Давай сходим?'}</h2>
      {confirm ? (
        <>
          <p>
            {item.title} · {dateLabel(item.day)}
          </p>
          <button className="btn" onClick={() => remove(item)}>
            Да, удалить
          </button>
          <button className="textlink" onClick={() => setConfirm(false)}>
            Оставить
          </button>
        </>
      ) : (
        <>
          {!editing && (
            <p>
              {item.title} · {dateLabel(item.day)}
            </p>
          )}
          <Form initial={item} items={items} saveWish={saveWish} editing={editing} receiving={!editing} />
          {editing ? (
            <button className="textlink" onClick={() => setConfirm(true)}>
              <Trash2 />
              Удалить место
            </button>
          ) : (
            <button className="textlink" onClick={close}>
              Пропустить
            </button>
          )}
        </>
      )}
    </div>
  )
}
