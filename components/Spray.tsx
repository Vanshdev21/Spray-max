'use client'
import { useEffect, useRef, useState } from 'react'
import { loadFrames } from '@/lib/frames'
import { add } from '@/lib/store'

const LAST = 36, SPRAYED = 21 // frame reached after six sprays; the scrunch does the rest
type Step = 'shake' | 'spray' | 'scrunch' | 'done'

const TEXT: Record<Step, string> = {
  shake: 'Start with the bottle. Shaking mixes the minerals back in.',
  spray: 'Spray dry or slightly damp hair, and aim most of it at the roots.',
  scrunch: 'Now scrunch it with your fingers, or use a dryer.',
  done: 'Wait 10 minutes. The label says that is when you feel the volume and texture.',
}

export function Spray() {
  const [step, setStep] = useState<Step>('shake')
  const [n, setN] = useState(0)
  const [press, setPress] = useState(false)
  const [shaking, setShaking] = useState(false)
  const hair = useRef<HTMLCanvasElement>(null)
  const fog = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const bottle = useRef<HTMLDivElement>(null)
  const sim = useRef({ goal: 0, kick: 0, burst: 0, wake: () => {} })

  useEffect(() => {
    const cv = hair.current!, g = cv.getContext('2d')!, fc = fog.current!, fg = fc.getContext('2d')!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const S = sim.current
    let frames: ReturnType<typeof loadFrames> | undefined
    let at = 0, sway = 0, vel = 0, raf = 0, last = 0, seen = false, dirty = true, mx = 0
    type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number }
    let drops: Drop[] = []
    const soft = document.createElement('canvas'); soft.width = soft.height = 64
    const sg = soft.getContext('2d')!, gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32)
    gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64)

    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      cv.width = cv.height = Math.min(1000, Math.round(cv.clientWidth * d))
      fc.width = fc.clientWidth; fc.height = fc.clientHeight
      dirty = true; S.wake()
    }
    const draw = () => {
      const im = frames?.near(Math.round(at)); if (!im) return
      const W = cv.width, rows = 50, h = im.naturalHeight / rows, dh = W / rows
      g.clearRect(0, 0, W, W)
      for (let i = 0; i < rows; i++) { const y = Math.max(0, i / rows - 0.12); g.drawImage(im, 0, i * h, im.naturalWidth, h, sway * y * y * W * 0.16, i * dh, W, dh + 0.6) }
    }
    const tick = (now: number) => {
      raf = 0
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now
      const d = S.goal - at; at = calm ? S.goal : Math.abs(d) < 0.05 ? S.goal : at + d * (1 - Math.exp(-dt * 4.5))
      if (S.kick) { vel += S.kick; S.kick = 0 }
      const pull = calm ? 0 : mx * 0.25
      vel += ((pull - sway) * 46 - vel * 4.2) * dt; sway += vel * dt
      if (S.burst > 0 && !calm) {
        S.burst -= dt
        const a = stage.current!.getBoundingClientRect(), b = bottle.current!.getBoundingClientRect(), c = cv.getBoundingClientRect()
        const x0 = b.left - a.left + b.width * 0.3, y0 = b.top - a.top + b.height * 0.115, tx = c.left - a.left + c.width * 0.55, ty = c.top - a.top + c.height * 0.36
        const dx = tx - x0, dy = ty - y0, L = Math.hypot(dx, dy) || 1
        for (let i = 0; i < 26; i++) {
          const an = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.62, v = L * (1.5 + Math.random() * 1.9)
          drops.push({ x: x0, y: y0, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: Math.random() < 0.86 ? 0.8 + Math.random() * 2 : L * (0.05 + Math.random() * 0.09), life: 1 })
        }
      }
      if (drops.length || dirty) {
        fg.clearRect(0, 0, fc.width, fc.height)
        drops = drops.filter((p) => p.life > 0)
        for (const p of drops) {
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.4 * dt; p.vy = p.vy * (1 - 2.4 * dt) + 60 * dt; p.life -= dt * 1.25
          const puff = p.r > 4, r = p.r * (puff ? 3 - p.life * 2.4 : 1); fg.globalAlpha = Math.max(0, p.life) * (puff ? 0.34 * Math.min(1, (1 - p.life) * 5) : 0.95)
          fg.drawImage(soft, p.x - r, p.y - r, r * 2, r * 2)
        }
        fg.globalAlpha = 1
      }
      const moving = at !== S.goal || Math.abs(vel) > 0.004 || Math.abs(pull - sway) > 0.002
      if (moving || dirty) { draw(); dirty = false }
      if (seen && (moving || drops.length || S.burst > 0)) raf = requestAnimationFrame(tick)
    }
    S.wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !frames) frames = loadFrames(LAST + 1, (i) => `/hair/${innerWidth < 820 ? 's/' : ''}${i}.webp`, () => { dirty = true; S.wake() })
      if (seen) S.wake()
    }, { rootMargin: '80% 0px' })
    io.observe(cv)
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 1.6)); S.wake() }
    const out = () => { mx = 0; S.wake() }
    const st = stage.current!
    st.addEventListener('pointermove', move); st.addEventListener('pointerleave', out)
    const ro = new ResizeObserver(size); ro.observe(cv)
    return () => { io.disconnect(); ro.disconnect(); frames?.stop(); cancelAnimationFrame(raf); st.removeEventListener('pointermove', move); st.removeEventListener('pointerleave', out) }
  }, [])

  const act = () => {
    const S = sim.current
    if (step === 'shake') {
      setShaking(true); setTimeout(() => setShaking(false), 860); setStep('spray')
    } else if (step === 'spray') {
      const k = n + 1
      setN(k); setPress(true); setTimeout(() => setPress(false), 190)
      S.goal = Math.round((k / 6) * SPRAYED); S.burst = 0.16; S.kick = -1.5
      if (k === 6) setTimeout(() => setStep('scrunch'), 500)
    } else if (step === 'scrunch') {
      S.goal = LAST; S.kick = 2.6; setStep('done')
    } else {
      S.goal = 0; S.kick = -1; setN(0); setStep('shake')
    }
    S.wake()
  }
  const label = step === 'shake' ? 'Shake the bottle' : step === 'spray' ? (n === 0 ? 'Spray' : n < 6 ? `Spray again, ${6 - n} to go` : 'Sprayed') : step === 'scrunch' ? 'Scrunch' : 'Start again'
  const on = (s: Step) => (step === s ? 'opacity-100' : 'opacity-45')

  return (
    <section id="how" className="relative overflow-hidden bg-salt text-blue">
      <div ref={stage} className="relative grid min-h-[max(100svh,720px)] md:grid-cols-[minmax(0,1fr)_min(52vw,92svh)] md:items-center">
        <div className="px relative z-10 pb-10 pt-[calc(var(--nav)+16px)] max-md:order-2 max-md:pt-0 md:pr-4">
          <h2 className="h h2 max-md:hidden">Six sprays, a scrunch, ten minutes.</h2>
          <ol className="mt-10 flex gap-x-6 text-[26px] font-bold leading-none md:gap-x-9 md:text-[38px]" aria-hidden="true">
            <li className={`transition-opacity ${on('shake')}`}>Shake</li>
            <li className={`transition-opacity ${on('spray')}`}>Spray {n > 0 && <span>{n}/6</span>}</li>
            <li className={`transition-opacity ${step === 'scrunch' || step === 'done' ? '' : 'opacity-45'}`}>Style</li>
          </ol>
          <p className="mt-4 min-h-[3.9em] max-w-[36ch] text-[20px] leading-snug md:min-h-[2.8em] md:text-[23px]" aria-live="polite">{TEXT[step]}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={act} disabled={step === 'spray' && n === 6} className={`btn min-w-[270px] max-md:w-full ${step === 'done' ? '!bg-transparent !text-blue shadow-[inset_0_0_0_2px_currentColor] hover:!bg-white' : ''}`}>{label}</button>
            {step === 'done' && <button onClick={() => add(1)} className="btn max-md:w-full">Add a bottle, ₹449</button>}
          </div>
          <p className="mt-5 max-w-[46ch] text-[16px]">This is a 3D illustration of the steps on the label. How much volume you get depends on your hair.</p>
        </div>

        <div className="relative max-md:order-1 max-md:pt-[calc(var(--nav)+12px)]">
          <h2 className="h px mb-2 text-[44px] md:hidden">Six sprays, a scrunch, ten minutes.</h2>
          <button onClick={act} tabIndex={-1} aria-hidden="true" className="relative z-[1] block aspect-square w-[92%] cursor-pointer max-md:-ml-[7%] md:-ml-[9%] md:w-[100%]">
            <canvas ref={hair} className="absolute inset-0 h-full w-full" />
          </button>
          <div ref={bottle} aria-hidden="true" className="pointer-events-none absolute bottom-[3%] right-[-3%] z-[2] aspect-[1/2] h-[66%] md:bottom-[1%] md:right-[0%] md:h-[76%]">
            <div className={`h-full w-full ${shaking ? 'shaking' : ''}`}>
              <img src="/img/spray-up.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full" style={{ opacity: press ? 0 : 1 }} />
              <img src="/img/spray-down.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full" style={{ opacity: press ? 1 : 0 }} />
            </div>
          </div>
        </div>
        <canvas ref={fog} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] h-full w-full" />
      </div>
    </section>
  )
}
