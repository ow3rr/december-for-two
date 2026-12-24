import { useState } from 'react'
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react'
import { Star, Stamp, InkHeart, Pic, Snow, base, src } from './Art'
import { letter } from '../data/words'
export function Invitation({ enter, seen }: { enter: () => void; seen: boolean }) {
  const [step, setStep] = useState(0)
  function open() {
    if (step !== 0) return
    const i = new Image()
    i.src = src('letter')
    setStep(1)
    setTimeout(
      () => {
        setStep(2)
        window.scrollTo(0, 0)
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 10 : 770,
    )
  }
  if (step === 2)
    return (
      <main className="invite">
        <article className="paper">
          <div className="letterPic">
            <Pic id="letter" priority />
            <Snow />
            <button aria-label="К обложке" className="round ghost back" onClick={() => setStep(0)}>
              <ArrowLeft />
            </button>
            <div>
              <h2>{letter.city}</h2>
              <p className="caps">{letter.dates}</p>
            </div>
          </div>
          <div className="letterBody">
            <Stamp />
            <h1>{letter.reveal}</h1>
            {letter.lines.map((s) => (
              <p key={s}>{s}</p>
            ))}
            <div className="script">{letter.ps}</div>
            <button className="btn" onClick={enter}>
              {letter.cta}
              <ArrowRight />
            </button>
          </div>
        </article>
      </main>
    )
  return (
    <main className={'cover ' + (step ? 'opening' : '')}>
      <picture>
        <source
          media="(max-aspect-ratio: 9/10)"
          srcSet={base + 'art/tall-600.webp 600w, ' + base + 'art/tall-898.webp 898w'}
        />
        <img
          fetchPriority="high"
          src={base + 'art/wide-1672.webp'}
          srcSet={base + 'art/wide-1200.webp 1200w, ' + base + 'art/wide-1672.webp 1672w'}
          alt="Зимняя открытка с видом на канал Грибоедова"
        />
      </picture>
      <div className="glow" />
      <Snow />
      <div className="frame">
        {[1, 2, 3, 4].map((n) => (
          <i key={n} />
        ))}
      </div>
      <div className="greeting">
        <Star />
        <h1>
          {letter.greeting} <InkHeart />
        </h1>
        <p>{letter.hint}</p>
        <button className="btn ivory" onClick={open}>
          <Mail />
          {'Открыть сюрприз'}
        </button>
      </div>
      {seen ? (
        <button className="skip" onClick={enter}>
          К маршруту <ArrowRight />
        </button>
      ) : (
        <div className="postdate">
          <span>Декабрь</span>✦<span>2026</span>
        </div>
      )}
    </main>
  )
}
