import type { Metadata, Viewport } from 'next'
import { Gabarito } from 'next/font/google'
import './globals.css'

const gabarito = Gabarito({ subsets: ['latin', 'latin-ext'], variable: '--font-gab', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://spraymax.in'),
  title: 'Spraymax Sea Salt Spray 100 ml, ₹449 with free shipping',
  description: 'Himalayan sea salt spray for matte texture and light, flexible hold. 100 ml, ₹449 with free shipping across India.',
  robots: { index: false }, // demo: remove when the site goes live
}
export const viewport: Viewport = { themeColor: '#00009c' }

// Runs before first paint: decides on the intro, and keeps Skip working even before React has loaded.
const boot = `(function(){var d=document.documentElement;try{
if(!location.hash&&!sessionStorage.getItem('sm_intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)){d.dataset.intro='1';setTimeout(function(){if(!window.__sm)end()},9000)}
}catch(e){}
function end(){delete d.dataset.intro;try{sessionStorage.setItem('sm_intro','1')}catch(e){}}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-skip]'))end()});
})()`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={gabarito.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}</body>
    </html>
  )
}
