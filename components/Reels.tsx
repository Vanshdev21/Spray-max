'use client'
import { useRef, useState } from 'react'
import { INSTAGRAM, REELS } from '@/lib/site'

export function Reels() {
  const [on, setOn] = useState<number | null>(null)
  const row = useRef<HTMLDivElement>(null)
  const play = (id: number, v: HTMLVideoElement | null) => {
    if (!v) return
    row.current!.querySelectorAll('video').forEach((o) => { if (o !== v) o.pause() })
    if (v.paused) { v.play().then(() => setOn(id)).catch(() => {}) } else { v.pause(); setOn(null) }
  }
  return (
    <section id="reels" className="overflow-hidden bg-ice pb-16 pt-16 text-blue md:pb-28 md:pt-28">
      <div className="px flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 className="h h2">See it in use</h2>
        <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="link py-2 text-[20px] font-semibold">@spraymaxindia on Instagram</a>
      </div>
      <div ref={row} className="strip px mt-8 flex snap-x snap-mandatory scroll-px-[var(--gut)] gap-3 overflow-x-auto md:mt-12 md:gap-4" tabIndex={0} role="region" aria-label="Spraymax videos, scroll sideways">
        {REELS.map((r) => (
          <figure key={r.id} className="w-[64vw] max-w-[330px] shrink-0 snap-start md:w-[24vw]">
            <button className="relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[20px] bg-deep" onClick={(e) => play(r.id, e.currentTarget.querySelector('video'))} aria-label={`${on === r.id ? 'Pause' : 'Play'}: ${r.title}`}>
              <video src={`/reels/${r.id}.mp4`} poster={`/reels/${r.id}.webp`} preload="none" playsInline onEnded={() => setOn(null)} onPause={() => setOn((c) => (c === r.id ? null : c))} className="h-full w-full object-cover" />
              <span className={`absolute bottom-3 left-3 rounded-[12px] bg-white px-4 py-2 text-[17px] font-bold transition-opacity ${on === r.id ? 'opacity-0' : ''}`}>Play</span>
            </button>
            <figcaption className="mt-3 text-[19px] font-semibold leading-tight">{r.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
