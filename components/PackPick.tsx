'use client'
import { PACKS, pack, rupees } from '@/lib/site'
import { add, choose, useStore } from '@/lib/store'

export function BuyPanel({ name }: { name: string }) {
  const { pick } = useStore()
  const p = pack(pick)
  return (
    <>
      <fieldset className="pick grid grid-cols-3 gap-2">
        <legend className="sr-only">How many bottles</legend>
        {PACKS.map((o) => (
          <label key={o.n} className="px-3 py-2.5 md:px-4">
            <input type="radio" name={name} value={o.n} checked={pick === o.n} onChange={() => choose(o.n)} />
            <span className="block whitespace-nowrap text-[15px] leading-tight max-[350px]:text-[13px] md:text-[16px]">{o.name}</span>
            <span className="block text-[23px] font-bold leading-tight md:text-[26px]">{rupees(o.price)}</span>
          </label>
        ))}
      </fieldset>
      <button onClick={() => add(pick)} className="btn btn-salt mt-3 w-full">Add to bag, {rupees(p.price)}</button>
    </>
  )
}
