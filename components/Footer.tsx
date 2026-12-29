import { EMAIL, INSTAGRAM } from '@/lib/site'

export function Footer() {
  return (
    <footer className="px relative overflow-hidden bg-blue pt-14 text-white max-md:pb-24 md:pt-24">
      <div className="flex flex-wrap gap-x-16 gap-y-10 text-[18px]">
        <ul className="grid gap-1">
          <li><a className="link inline-block py-1" href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
          <li><a className="link inline-block py-1" href={INSTAGRAM} target="_blank" rel="noreferrer">@spraymaxindia</a></li>
        </ul>
        <ul className="grid gap-1">
          <li><a className="link inline-block py-1" href="https://spraymax.in/policies/shipping-policy" target="_blank" rel="noreferrer">Shipping policy</a></li>
          <li><a className="link inline-block py-1" href="https://spraymax.in/policies/refund-policy" target="_blank" rel="noreferrer">Refund policy</a></li>
        </ul>
        <p className="max-w-[46ch] md:ml-auto">For external use only. Keep it out of your eyes, and store it somewhere cool and dry. Marketed by Spraymax, manufactured by UPP Cosmetic Division, Okhla, Delhi 110020.</p>
      </div>
      <p className="mt-10 text-[16px]">Redesign demo. Checkout opens the real shop at spraymax.in. The scenes and hair are 3D renders.</p>
      <span className="logo mt-10 w-full translate-y-[6%] md:mt-16" role="img" aria-label="Spraymax" />
    </footer>
  )
}
