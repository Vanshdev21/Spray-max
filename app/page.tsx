import { Bag, BuyBar } from '@/components/Bag'
import { Delivery } from '@/components/Delivery'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/Hero'
import { Inside } from '@/components/Inside'
import { Lab } from '@/components/Lab'
import { Nav } from '@/components/Nav'
import { Packs } from '@/components/Packs'
import { Reels } from '@/components/Reels'
import { Spray } from '@/components/Spray'

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Spray />
        <Inside />
        <Lab />
        <Reels />
        <Packs />
        <Delivery />
      </main>
      <Footer />
      <BuyBar />
      <Bag />
    </>
  )
}
