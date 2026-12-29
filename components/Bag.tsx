'use client'
import { useEffect, useRef, useState } from 'react'
import { pack, rupees } from '@/lib/site'
import { add, checkoutUrl, lines, setOpen, setQty, totals, useStore } from '@/lib/store'

export function Bag() {
  const { bag, open } = useStore()
  const d = useRef<HTMLDialogElement>(null)
  const ls = lines(bag), t = totals(bag)
  useEffect(() => {
    const el = d.current!
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])
  return (
    <dialog ref={d} className="bag bg-white text-ink" aria-label="Your bag" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
      <div className="flex min-h-full flex-col p-5 md:p-8">
        <div className="flex items-center justify-between">
          <h2 className="h text-[44px] text-blue">Your bag</h2>
          <button onClick={() => setOpen(false)} className="min-h-12 cursor-pointer rounded-[14px] bg-ice px-5 font-bold text-blue hover:bg-salt">Close</button>
        </div>
        {ls.length === 0 ? (
          <div className="mt-10">
            <p className="text-[22px]">Nothing in here yet.</p>
            <button onClick={() => add(1)} className="btn mt-5 w-full">Add one bottle, ₹449</button>
          </div>
        ) : (
          <>
            <ul className="mt-8 grid gap-6">
              {ls.map((l) => (
                <li key={l.n} className="flex items-center gap-4">
                  <span className="flex h-[112px] w-[104px] shrink-0 items-end justify-center overflow-hidden rounded-[14px] bg-salt pt-2">
                    {Array.from({ length: l.n }, (_, i) => <img key={i} src="/img/bottle.webp" alt="" className={`h-full w-auto max-w-none ${i ? '-ml-[26px]' : ''}`} />)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[21px] font-bold leading-tight">{l.name}</p>
                    <div className="mt-2 flex items-center gap-1" role="group" aria-label={`Quantity, ${l.name}`}>
                      <button onClick={() => setQty(l.n, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${l.name}` : 'One fewer'} className="size-11 cursor-pointer rounded-[12px] bg-ice text-[24px] font-bold text-blue hover:bg-salt">−</button>
                      <span className="w-10 text-center text-[20px] font-bold" aria-live="polite">{l.qty}</span>
                      <button onClick={() => setQty(l.n, l.qty + 1)} disabled={l.qty >= 10} aria-label="One more" className="size-11 cursor-pointer rounded-[12px] bg-ice text-[24px] font-bold text-blue hover:bg-salt disabled:opacity-40">+</button>
                    </div>
                  </div>
                  <p className="text-[22px] font-bold">{rupees(l.price * l.qty)}</p>
                </li>
              ))}
            </ul>
            {bag[1] === 2 && !bag[2] && !bag[3] && (
              <button onClick={() => { setQty(1, 0); setQty(2, 1) }} className="mt-6 cursor-pointer rounded-[16px] bg-salt p-4 text-left text-[18px] font-semibold text-blue hover:bg-[#ffb39c]">Switch to the pack of 2 and save {rupees(898 - 799)}</button>
            )}
            {bag[1] === 3 && !bag[2] && !bag[3] && (
              <button onClick={() => { setQty(1, 0); setQty(3, 1) }} className="mt-6 cursor-pointer rounded-[16px] bg-salt p-4 text-left text-[18px] font-semibold text-blue hover:bg-[#ffb39c]">Switch to the pack of 3 and save {rupees(1347 - 999)}</button>
            )}
            <div className="mt-auto pt-10">
              <p className="flex justify-between text-[18px]"><span>Shipping across India</span><span>Free</span></p>
              <p className="mt-1 flex items-baseline justify-between text-[24px] font-bold"><span>Total</span><span className="text-[36px] text-blue">{rupees(t.price)}</span></p>
              <a href={checkoutUrl(bag)} className="btn mt-4 w-full">Go to checkout</a>
              <p className="mt-3 text-[16px] text-soft">You pay on spraymax.in. Prepaid only. Posted in 1 to 3 business days, then 7 to 14 on the way.</p>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}

/** Phones only: the price and button stay in reach once the hero has scrolled away. */
export function BuyBar() {
  const { pick } = useStore()
  const p = pack(pick)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const f = () => {
      const packs = document.getElementById('packs')!.getBoundingClientRect()
      const how = document.getElementById('how')!.getBoundingClientRect()
      setShow(scrollY > innerHeight * 0.9 && ![how, packs].some((r) => r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4))
    }
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <div inert={!show} className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 bg-white px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 text-blue shadow-[0_-1px_0_#00009c26] transition-transform duration-300 md:hidden ${show ? '' : 'translate-y-[110%]'}`}>
      <p className="leading-tight"><span className="block text-[15px]">{p.name}</span><span className="text-[24px] font-extrabold">{rupees(p.price)}</span></p>
      <button onClick={() => add(pick)} className="btn !min-h-[52px] flex-1">Add to bag</button>
    </div>
  )
}
