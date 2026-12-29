'use client'
import { useEffect, useRef, useState } from 'react'
import { METALS } from '@/lib/site'

// twelve scattered cells of the 50 × 20 grid
const HITS = [[4, 3], [11, 14], [17, 6], [21, 17], [26, 2], [29, 11], [33, 7], [37, 15], [41, 4], [44, 12], [8, 9], [47, 18]]

export function Lab() {
  const grid = useRef<SVGSVGElement>(null)
  const [on, setOn] = useState(false)
  const [sheet, setSheet] = useState<string | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.35 })
    io.observe(grid.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (sheet) dlg.current?.showModal() }, [sheet])

  return (
    <section id="lab" className="px bg-white pb-20 pt-[calc(var(--nav)+40px)] md:pb-32 md:pt-[calc(var(--nav)+80px)]">
      <h2 className="h h2 text-blue">The lab counted 12 microbes. <br />The limit is 1,000.</h2>
      <svg ref={grid} viewBox="0 0 50 20" className="mt-10 w-full md:mt-14" role="img" aria-label="A grid of 1,000 dots with 12 filled in: 12 colony-forming units per gram, against a limit of 1,000">
        <defs><pattern id="d" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".17" fill="#00009c" opacity=".26" /></pattern></defs>
        <rect width="50" height="20" fill="url(#d)" />
        {HITS.map(([x, y], i) => (
          <circle key={i} cx={x + 0.5} cy={y + 0.5} r=".46" fill="#c9472f" style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: on ? 'none' : 'scale(0)', transition: `transform .5s ${i * 0.09}s cubic-bezier(.3,1.7,.5,1)` }} />
        ))}
      </svg>
      <p className="mt-4 max-w-[60ch] text-soft">Total plate count, in colony-forming units per gram. The test for harmful bacteria also passed.</p>

      <div className="mt-16 grid gap-x-16 gap-y-14 md:mt-24 md:grid-cols-[1.25fr_1fr]">
        <div>
          <h3 className="h text-[34px] text-blue md:text-[48px]">pH 5.5</h3>
          <p className="mt-2 max-w-[44ch]">Slightly acidic, inside the 5.0 to 7.0 range the lab checks against.</p>
          <div className="relative mt-9 h-16" role="img" aria-label="pH scale from 0 to 14 with 5.5 marked, inside the allowed band from 5 to 7">
            <i className="absolute inset-x-0 top-3 h-3 rounded-full bg-ice" />
            <i className="absolute top-3 h-3 bg-salt" style={{ left: `${(5 / 14) * 100}%`, width: `${(2 / 14) * 100}%` }} />
            <i className="absolute top-0 h-9 w-[6px] -translate-x-1/2 rounded-full bg-blue" style={{ left: `${(5.5 / 14) * 100}%` }} />
            {[0, 5, 7, 14].map((v) => <span key={v} className={`absolute top-10 text-[16px] ${v === 0 ? '' : v === 14 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: `${(v / 14) * 100}%` }}>{v}</span>)}
          </div>
        </div>
        <div>
          <h3 className="h text-[34px] text-blue md:text-[48px]">No skin reaction</h3>
          <p className="mt-2 max-w-[44ch]">None of 8 volunteers had an allergic reaction. In a second test, 3 volunteers were checked after 1, 2 and 4 hours, with no visible change.</p>
        </div>
        <div>
          <h3 className="h text-[34px] text-blue md:text-[48px]">Heavy metals under the limit</h3>
          <table className="mt-5 w-full text-left">
            <caption className="sr-only">Heavy metal results in milligrams per kilogram, limit 0.05</caption>
            <thead className="sr-only"><tr><th scope="col">Metal</th><th scope="col">Share of the limit</th><th scope="col">Result, mg/kg</th></tr></thead>
            <tbody>
              {METALS.map(([m, v]) => (
                <tr key={m}>
                  <th scope="row" className="w-[96px] py-2 font-semibold">{m}</th>
                  <td className="py-2"><span className="block h-3 w-full rounded-full bg-ice"><span className="block h-3 rounded-full bg-blue" style={{ width: `${(v / 0.05) * 100}%` }} /></span></td>
                  <td className="w-[84px] py-2 text-right">under {v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[16px] text-soft">mg/kg. The end of each bar is the limit, 0.05.</p>
        </div>
        <div>
          <h3 className="h text-[34px] text-blue md:text-[48px]">Read it yourself</h3>
          <p className="mt-2 max-w-[44ch]">These are the pages Spraymax published from the lab.</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[['/img/lab-1.webp', 'Safety results'], ['/img/lab-2.webp', 'Skin test']].map(([s, t]) => (
              <button key={s} onClick={() => setSheet(s)} className="group cursor-pointer text-left font-semibold">
                <img src={s} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[14px] object-cover object-left-top shadow-[inset_0_0_0_1px_#00009c33,0_0_0_1px_#00009c2e] transition-transform group-hover:-translate-y-1" />
                <span className="mt-2 block underline underline-offset-4">{t}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <dialog ref={dlg} onClose={() => setSheet(null)} onClick={(e) => { if (e.target === e.currentTarget) dlg.current?.close() }} aria-label="Lab report page" className="m-auto w-[min(94vw,1100px)] max-w-none rounded-[20px] bg-white p-4 md:p-6">
        <div className="mb-3 flex justify-end"><button onClick={() => dlg.current?.close()} className="min-h-12 cursor-pointer rounded-[14px] bg-blue px-5 font-bold text-white">Close</button></div>
        {sheet && <div className="overflow-auto"><img src={sheet} alt={sheet.includes('lab-1') ? 'Lab table: skin irritation, sensitization, pH 5.5, colour, appearance, odour, microbial load 12 cfu/gm, pathogens and heavy metals, all marked as complying' : 'Lab table: three volunteers checked for rashes, itchiness, redness and irritation after 1, 2 and 4 hours, no visible change'} className="w-full min-w-[720px]" /></div>}
      </dialog>
    </section>
  )
}
