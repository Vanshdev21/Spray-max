'use client'
import { useEffect, useRef } from 'react'
import { BuyPanel } from './PackPick'

const tall = () => matchMedia('(max-aspect-ratio: 1/1)').matches

/** Paints the blue screen, then sprays it away in three bursts. */
function mist(cv: HTMLCanvasElement, logo: HTMLImageElement, done: () => void) {
  const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5)
  cv.width = W * d; cv.height = H * d
  const g = cv.getContext('2d')!
  g.scale(d, d)
  const lw = Math.min(W * 0.74, 900), lh = (lw * 116) / 600
  g.fillStyle = '#00009c'; g.fillRect(0, 0, W, H)
  g.drawImage(logo, (W - lw) / 2, (H - lh) / 2, lw, lh)
  g.globalCompositeOperation = 'destination-out'
  const dot = document.createElement('canvas'); dot.width = dot.height = 128
  const dg = dot.getContext('2d')!, gr = dg.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
  dg.fillStyle = gr; dg.fillRect(0, 0, 128, 128)
  const R = Math.hypot(W, H)
  const shots = [[0.24, 0.42, 0.13], [0.78, 0.56, 0.17], [0.5, 0.5, 0.42]] // x, y, spread
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 1.1
  const t0 = performance.now(); let raf = 0, last = 0
  const step = (now: number) => {
    const t = now - t0
    shots.forEach(([x, y, s], i) => {
      const a = i * 330, k = (t - a) / (i === 2 ? 620 : 260)
      if (k < 0 || k > 1) return
      const n = i === 2 ? 130 : 70, grow = 0.35 + 0.65 * k
      for (let j = 0; j < n; j++) {
        const fine = Math.random() < 0.7
        const r = fine ? 2 + Math.random() * 9 : R * s * (0.12 + Math.random() * 0.3) * grow
        const px = x * W + gauss() * R * s * grow * (fine ? 1.35 : 0.8), py = y * H + gauss() * R * s * grow * (fine ? 1.35 : 0.8)
        g.drawImage(dot, px - r, py - r, r * 2, r * 2)
      }
    })
    if (t > 1050) { g.globalAlpha = Math.min(1, (now - last) / 160); g.fillRect(0, 0, W, H); g.globalAlpha = 1 }
    last = now
    if (t < 1700) raf = requestAnimationFrame(step); else done()
  }
  raf = requestAnimationFrame(step)
  return () => cancelAnimationFrame(raf)
}

export function Hero() {
  const film = useRef<HTMLVideoElement>(null)
  const loop = useRef<HTMLVideoElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const pre = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const f = film.current!, l = loop.current!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData
    let url = '', stopMist = () => {}, dead = false, inView = true, atSea = false
    const timers: number[] = []
    const ctl = new AbortController()

    const sea = () => {
      if (still || dead) return
      atSea = true // until now the loop is only preloading behind the film
      if (!l.src) l.src = tall() ? '/film/loop-p.mp4' : '/film/loop-l.mp4'
      if (inView) l.play().catch(() => {})
    }
    const shown = () => { l.style.opacity = '1' }
    l.addEventListener('playing', shown)
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (!atSea) return; if (inView) l.play().catch(() => {}); else l.pause() })
    io.observe(l)

    const finish = () => {
      if (dead) return
      delete root.dataset.intro
      try { sessionStorage.setItem('sm_intro', '1') } catch {}
      sea()
    }
    if (!root.dataset.intro) { timers.push(window.setTimeout(sea, 300)) }
    else {
      ;(window as unknown as { __sm: number }).__sm = 1
      const began = performance.now()
      const logo = new Image(); logo.src = '/img/logo-white.webp'
      const part = tall() ? 'p' : 'l'
      const go = async () => {
        const res = await fetch(`/film/film-${part}.mp4`, { signal: ctl.signal })
        if (!res.ok || !res.body) throw new Error('film')
        const size = +(res.headers.get('content-length') || 0) || 2.5e6
        const rd = res.body.getReader(), parts: BlobPart[] = []
        let got = 0
        for (;;) {
          const { done, value } = await rd.read()
          if (done) break
          parts.push(value as BlobPart); got += value.length
          if (fill.current) fill.current.style.clipPath = `inset(0 ${100 - Math.min(100, (got / size) * 100)}% 0 0)`
        }
        if (fill.current) fill.current.style.clipPath = 'inset(0)'
        url = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }))
        f.src = url
        await Promise.all([logo.decode(), new Promise<void>((ok, no) => { f.oncanplaythrough = () => ok(); f.onerror = no; f.load() })])
        if (!l.src) { l.src = `/film/loop-${part}.mp4`; l.preload = 'auto'; l.load() }
        timers.push(window.setTimeout(async () => {
          if (!root.dataset.intro || dead) return
          clearTimeout(slow)
          f.style.opacity = '1'
          try { await f.play() } catch { finish(); return }
          if (cv.current) stopMist = mist(cv.current, logo, () => { if (cv.current) cv.current.style.display = 'none' })
          if (pre.current) pre.current.style.display = 'none'
        }, Math.max(0, 1000 - (performance.now() - began))))
      }
      const slow = window.setTimeout(finish, 6500)
      timers.push(slow, window.setTimeout(finish, 15000))
      // the camera stands still from 3.4 s on, so the headline can already rise from behind the peaks
      f.ontimeupdate = () => { if (f.currentTime > 3.35 && root.dataset.intro === '1') root.dataset.intro = '2' }
      f.onended = finish
      go().catch(finish)
      // Skip is handled before React loads too; this picks up from it
      const mo = new MutationObserver(() => { if (!root.dataset.intro) { mo.disconnect(); f.pause(); if (!f.ended) f.style.opacity = '0'; sea() } })
      mo.observe(root, { attributes: true, attributeFilter: ['data-intro'] })
    }
    return () => {
      dead = true; ctl.abort(); timers.forEach(clearTimeout); stopMist(); io.disconnect()
      l.removeEventListener('playing', shown); f.onended = f.ontimeupdate = f.oncanplaythrough = f.onerror = null
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  return (
    <>
    <section id="top" className="hero" aria-label="Spraymax Sea Salt Spray">
      <div className="scene">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet="/film/hero-p.webp" />
          <img src="/film/hero-l.webp" alt="3D render: a white Spraymax bottle standing in a deep blue sea, with mountains of pink salt behind it" fetchPriority="high" />
        </picture>
        <video ref={film} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} style={{ opacity: 0 }} />
        <video ref={loop} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} style={{ opacity: 0 }} />
        <div className="sky">
          <h1>Beach hair, <span className="b">from the <br className="m" />Himalayas.</span></h1>
        </div>
      </div>

      <div className="panel px w-full pb-6 md:w-[600px] md:pb-9">
        <p className="lede mb-4 max-w-[34ch] text-[19px] leading-snug md:text-[23px]">Himalayan sea salt spray for matte texture and a light, flexible hold.</p>
        <BuyPanel name="hero-pack" />
        <p className="mt-3 text-[16px] md:text-[17px]">100 ml bottles. Free shipping across India, prepaid.</p>
      </div>
    </section>
      <div className="loader" aria-hidden="true">
        <canvas ref={cv} />
        <div ref={pre} className="pre"><span className="logo opacity-25" /><span ref={fill} className="logo" style={{ clipPath: 'inset(0 100% 0 0)' }} /></div>
      </div>
      <button data-skip className="skip fixed bottom-6 right-[var(--gut)] z-[70] min-h-12 cursor-pointer items-center rounded-[14px] bg-white px-5 text-[17px] font-bold text-blue">Skip intro</button>
    </>
  )
}
