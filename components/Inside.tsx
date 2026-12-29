'use client'
import { useEffect, useRef, useState } from 'react'
import { loadFrames } from '@/lib/frames'
import { INSIDE } from '@/lib/site'

const TURN = 48

export function Inside() {
  const list = useRef<HTMLOListElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [now, setNow] = useState(0)

  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!, ol = list.current!
    let frames: ReturnType<typeof loadFrames> | undefined, raf = 0, seen = false, shown = -1
    const paint = () => {
      raf = 0
      const r = ol.getBoundingClientRect(), mid = innerHeight * 0.5
      const p = Math.max(0, Math.min(1, (mid - r.top) / r.height))
      setNow(Math.min(INSIDE.length - 1, Math.floor(p * INSIDE.length)))
      const im = frames?.near(Math.round(p * TURN) % TURN)
      if (im) { g.clearRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); shown = 1 }
      void shown
    }
    const ask = () => { if (seen && !raf) raf = requestAnimationFrame(paint) }
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); c.width = Math.min(600, Math.round(c.clientWidth * d)); c.height = c.width * 2; ask() }
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !frames) frames = loadFrames(TURN, (i) => `/spin/${i}.webp`, ask)
      ask()
    }, { rootMargin: '60% 0px' })
    io.observe(ol)
    const ro = new ResizeObserver(size); ro.observe(c)
    addEventListener('scroll', ask, { passive: true })
    return () => { io.disconnect(); ro.disconnect(); frames?.stop(); cancelAnimationFrame(raf); removeEventListener('scroll', ask) }
  }, [])

  return (
    <section id="inside" className="relative bg-blue text-white">
      <div className="grid grid-cols-[minmax(0,1fr)_min(34vw,190px)] md:grid-cols-[minmax(0,1fr)_minmax(0,42vw)]">
        <div className="pt-[calc(var(--nav)+40px)] md:pt-[calc(var(--nav)+64px)]">
        <h2 className="h h2 pl-[var(--gut)] max-md:w-[calc(100vw-2*var(--gut))] md:max-w-[11ch]">All twelve ingredients, and the job each one does.</h2>
        <ol ref={list} className="px pb-[22svh] pt-[12svh]">
          {INSIDE.map((x, i) => (
            <li key={x.name} className="flex min-h-[27svh] flex-col justify-center transition-opacity duration-300" style={{ opacity: i === now ? 1 : 0.62 }}>
              <h3 className="h text-[34px] transition-colors duration-300 md:text-[clamp(48px,5.6vw,92px)]" style={{ color: i === now ? '#ffc7b5' : '#fff' }}>{x.name}</h3>
              <p className="mt-2 max-w-[34ch] text-[18px] leading-snug md:text-[22px]">{x.text}</p>
              {x.label !== x.name && <p className="mt-2 max-w-[40ch] text-[15px] md:text-[17px]">On the label: {x.label}</p>}
            </li>
          ))}
        </ol>
        </div>
        <div className="relative">
          <div className="sticky top-0 flex h-[100svh] items-center justify-center pt-[var(--nav)] max-md:pt-[20svh] max-md:-ml-6 max-md:mr-1">
            <canvas ref={cv} role="img" aria-label="The Spraymax bottle turning to show the back label" className="aspect-[1/2] w-full md:h-[calc(94svh-var(--nav))] md:w-auto" />
          </div>
        </div>
      </div>
    </section>
  )
}
