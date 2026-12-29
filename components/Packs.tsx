'use client'
import { PACKS, pack, rupees } from '@/lib/site'
import { add, choose, useStore } from '@/lib/store'

export function Packs() {
  const { pick } = useStore()
  const p = pack(pick)
  return (
    <section id="packs" className="relative overflow-hidden bg-salt pt-[calc(var(--nav)+24px)] text-blue md:pt-[calc(var(--nav)+56px)]">
      <div className="px gap-x-10 md:grid md:grid-cols-[minmax(0,1fr)_min(58vw,84svh)]">
      <h2 className="h h2 md:pt-4">Buy three and each bottle costs ₹333.</h2>
      <fieldset className="mt-8 grid grid-cols-3 items-end gap-x-2 md:mt-0 md:grid-cols-[1.12fr_2fr_3fr] md:gap-x-4">
        <legend className="sr-only">Choose a pack</legend>
        {PACKS.map((o) => (
          <label key={o.n} className="packs-l group relative cursor-pointer">
            <input type="radio" name="packs" value={o.n} checked={pick === o.n} onChange={() => choose(o.n)} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            <span className={`flex items-end justify-center transition-[transform,opacity] duration-500 ${pick === o.n ? '' : 'translate-y-[17%] group-hover:translate-y-[10%]'}`}>
              {Array.from({ length: o.n }, (_, i) => <img key={i} src="/img/bottle.webp" alt="" loading="lazy" className={`pack-b block ${i ? 'pack-n' : ''}`} style={{ '--n': o.n } as React.CSSProperties} />)}
            </span>
            <span className={`relative block rounded-t-[16px] px-3 pb-5 pt-4 transition-colors md:rounded-t-[20px] md:px-4 md:pb-6 md:pt-4 ${pick === o.n ? 'bg-blue text-white' : 'bg-[#ffe3da] group-hover:bg-white'}`}>
              <span className="block text-[15px] font-semibold leading-tight md:text-[19px]">{o.name}</span>
              <span className="block text-[24px] font-extrabold leading-tight tracking-tight md:text-[34px]">{rupees(o.price)}</span>
              <span className="block text-[14px] leading-tight md:text-[17px]">{o.n === 1 ? <s><span className="sr-only">MRP </span>₹600</s> : <>{rupees(Math.round(o.price / o.n))} a bottle</>}</span>
            </span>
          </label>
        ))}
      </fieldset>
      </div>
      <div className="bg-blue text-white">
        <div className="px flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-7 md:py-10">
          <p className="max-w-[42ch] text-[20px] leading-snug md:text-[24px]" aria-live="polite">
            {pick === 1 ? 'One 100 ml bottle, ₹449 where the printed price is ₹600.' : `${pick} bottles for ${rupees(p.price)}. You pay ${rupees(449 * pick - p.price)} less than buying them one at a time.`} Shipping is free.
          </p>
          <button onClick={() => add(pick)} className="btn btn-salt max-md:w-full">Add to bag, {rupees(p.price)}</button>
        </div>
      </div>
    </section>
  )
}
