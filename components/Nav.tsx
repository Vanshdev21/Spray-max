'use client'
import { useEffect, useState } from 'react'
import { setOpen, totals, useStore } from '@/lib/store'

export function Nav() {
  const { bag } = useStore()
  const { items } = totals(bag)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const f = () => setSolid(scrollY > innerHeight * 0.75)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <header className={`nav px fixed inset-x-0 top-0 z-40 flex h-[var(--nav)] items-center gap-8 text-blue ${solid ? 'bg-white' : ''}`}>
      <a href="#top" aria-label="Spraymax, back to top" className="py-3"><span className="logo w-[132px] md:w-[164px]" /></a>
      <nav aria-label="Page" className="ml-auto flex gap-8 text-[18px] font-semibold max-md:hidden">
        <a className="py-2 hover:underline" href="#how">How to use it</a>
        <a className="py-2 hover:underline" href="#inside">Ingredients</a>
        <a className="py-2 hover:underline" href="#lab">Lab report</a>
        <a className="py-2 hover:underline" href="#delivery">Delivery</a>
      </nav>
      <button onClick={() => setOpen(true)} className="min-h-12 cursor-pointer rounded-[14px] bg-blue px-5 text-[18px] font-bold text-white hover:bg-[#1414cc] max-md:ml-auto">
        Bag{items > 0 && <span className="ml-2">{items}</span>}<span className="sr-only">, {items} {items === 1 ? 'item' : 'items'}</span>
      </button>
    </header>
  )
}
