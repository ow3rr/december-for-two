import { useEffect, useRef } from 'react'
import { photos } from '../data/photographs'
export const base = import.meta.env.BASE_URL
export const src = (id: string, sm = false) => base + 'photos/' + id + (sm ? '-sm' : '') + '.webp'
export function Pic({
  id,
  small = false,
  priority = false,
}: {
  id: string
  small?: boolean
  priority?: boolean
}) {
  return (
    <img
      className="pic"
      src={src(id, small)}
      srcSet={small ? undefined : src(id, true) + ' 460w, ' + src(id) + ' 1280w'}
      sizes={small ? '450px' : '(max-width: 760px) 750px, 100vw'}
      alt={photos[id].alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
export function InkHeart() {
  return (
    <svg className="ink" viewBox="0 0 64 58" fill="none" aria-label="♡" role="img">
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.45"
        d="M27 51C17 41 2 24 6 14 9 4 24 9 29 24 36 10 54 -4 58 8 63 22 38 43 23 54"
      />
    </svg>
  )
}
export function Star() {
  return (
    <svg viewBox="0 0 176 50" fill="none" className="star" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path
            key={a}
            transform={'rotate(' + a + ' 88 25)'}
            d="M88 25V3m-6 6 6 6 6-6m-10-4 4 4 4-4M83 17l5 4 5-4"
          />
        ))}
      </g>
      <path d="M2 25h48m76 0h48" stroke="currentColor" opacity=".7" />
      <path
        fill="currentColor"
        d="m52 25 4-2 4 2-4 2zm64 0 4-2 4 2-4 2zM88 0l2 3-2 3-2-3Zm0 44 2 3-2 3-2-3Z"
      />
    </svg>
  )
}
export function Stamp() {
  return (
    <svg viewBox="0 0 164 106" className="stamp" aria-hidden="true">
      <defs>
        <path id="cText" d="M67 52a39 39 0 1 1 78 0a39 39 0 1 1 -78 0" />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="106" cy="52" r="50" />
        <circle cx="106" cy="52" r="35" />
        <circle cx="106" cy="52" r="47" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} transform={'translate(0 ' + i * 7 + ')'} d="M1 42q14-7 32 0t32 0" />
        ))}
        <path d="M105 16v9m-3-5h6M92 44q1-15 13-16 13 1 14 16m-19-1q0-12 5-15 6 5 6 15M83 46h44m-42 4h40M83 64h44m-38-4V50m6 10V50m6 10V50m7 10V50m7 10V50m6 10V50" />
      </g>
      <g fill="currentColor" textAnchor="middle" fontSize="8.5" letterSpacing="1.5">
        <text>
          <textPath href="#cText" startOffset="25%">
            САНКТ-ПЕТЕРБУРГ
          </textPath>
        </text>
        <text>
          <textPath href="#cText" startOffset="75%">
            ✧ ДЕКАБРЬ ✧
          </textPath>
        </text>
        <text x="106" y="76">
          2026
        </text>
      </g>
    </svg>
  )
}
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext('2d')!
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      visible = true
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const flakes = Array.from({ length: 185 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() ** 3,
      v: Math.random(),
      a: Math.random() * 7,
    }))
    const paint = (time: number) => {
      if (!visible) return
      if (!reduce.matches) frame = requestAnimationFrame(paint)
      if (time - last < 30 && time !== 0) return
      let delta = Math.min(60, time - last) / 1000
      last = time
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes.slice(0, w < 700 ? 83 : 185)) {
        f.y = (f.y + (delta * (13 + f.v * 21 + f.r * 25)) / h) % 1
        f.x = (1 + f.x + (delta * (Math.sin(time / 2100 + f.a) * 9 - 6)) / w) % 1
        ctx.fillStyle = 'rgba(255,251,238,' + (0.23 + f.v * 0.57) + ')'
        ctx.beginPath()
        ctx.arc(w * f.x, h * f.y, 0.48 + f.r * (w < 700 ? 1.5 : 2.1), 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const resize = () => {
      w = el.clientWidth || 1
      h = el.clientHeight || 1
      el.width = w * 1.5
      el.height = h * 1.5
      ctx.scale(1.5, 1.5)
      cancelAnimationFrame(frame)
      last = 0
      paint(0)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      resize()
    })
    io.observe(el)
    reduce.addEventListener('change', resize)
    return () => {
      io.disconnect()
      ro.disconnect()
      cancelAnimationFrame(frame)
      reduce.removeEventListener('change', resize)
    }
  }, [])
  return <canvas aria-hidden="true" ref={ref} className="snow" />
}
export function Burst() {
  return (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ transform: 'rotate(' + 20 * i + 'deg)' }}>
          <b style={{ animationDelay: (i % 4) * 0.08 + 's' }}>{i % 5 ? '✦' : '♡'}</b>
        </i>
      ))}
    </span>
  )
}
