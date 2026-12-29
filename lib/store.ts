'use client'
import { useSyncExternalStore } from 'react'
import { CHECKOUT, PACKS, type PackSize } from './site'

type State = { pick: PackSize; bag: Record<PackSize, number>; open: boolean }
const initial: State = { pick: 1, bag: { 1: 0, 2: 0, 3: 0 }, open: false }
let state = initial
let loaded = false
const subs = new Set<() => void>()
const set = (s: Partial<State>) => {
  state = { ...state, ...s }
  try { localStorage.setItem('sm_bag', JSON.stringify(state.bag)) } catch {}
  subs.forEach((f) => f())
}
const sub = (f: () => void) => {
  subs.add(f)
  if (!loaded) {
    loaded = true
    try {
      const b = JSON.parse(localStorage.getItem('sm_bag') || '{}')
      const n = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? Math.min(v as number, 10) : 0)
      state = { ...state, bag: { 1: n(b[1]), 2: n(b[2]), 3: n(b[3]) } }
      queueMicrotask(() => subs.forEach((g) => g()))
    } catch {}
  }
  return () => { subs.delete(f) }
}
export const useStore = () => useSyncExternalStore(sub, () => state, () => initial)
export const choose = (pick: PackSize) => set({ pick })
export const setOpen = (open: boolean) => set({ open })
export const setQty = (n: PackSize, q: number) => set({ bag: { ...state.bag, [n]: Math.max(0, Math.min(10, q)) } })
export const add = (n: PackSize) => set({ bag: { ...state.bag, [n]: Math.min(10, state.bag[n] + 1) }, open: true })

export const lines = (bag: State['bag']) => PACKS.filter((p) => bag[p.n]).map((p) => ({ ...p, qty: bag[p.n] }))
export const totals = (bag: State['bag']) => lines(bag).reduce((t, l) => ({ items: t.items + l.qty, bottles: t.bottles + l.qty * l.n, price: t.price + l.qty * l.price }), { items: 0, bottles: 0, price: 0 })
/** Opens the shop's own checkout with this bag already in it. */
export const checkoutUrl = (bag: State['bag']) => CHECKOUT + lines(bag).map((l) => `${l.variant}:${l.qty}`).join(',')
