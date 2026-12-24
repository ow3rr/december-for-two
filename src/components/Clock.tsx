import { useState, useEffect } from 'react'
import { plans, startMs, phase } from '../data/plans'
import { notes } from '../data/words'
export default function Clock() {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => set(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const day = phase(now),
    s = Math.max(0, Math.ceil((startMs - now) / 1000))
  return (
    <aside className="clock">
      {day < 0 ? (
        <>
          <span>{notes.before}</span>
          <div className="digits">
            {[Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(
              (v, i) => (
                <div key={i}>
                  {String(v).padStart(2, '0')}
                  <small>{['дни', 'часы', 'минуты', 'секунды'][i]}</small>
                </div>
              ),
            )}
          </div>
        </>
      ) : day > 3 ? (
        <span>{notes.after}</span>
      ) : (
        <>
          <span>
            Сегодня {plans[day].date} декабря · День {day + 1} из 4
          </span>
          <strong>{plans[day].title}</strong>
        </>
      )}
    </aside>
  )
}
