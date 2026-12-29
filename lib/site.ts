export const CHECKOUT = 'https://spraymax.in/cart/'
export const INSTAGRAM = 'https://www.instagram.com/spraymaxindia/'
export const EMAIL = 'contact@spraymax.in'

/** The three products in the Spraymax shop, with their Shopify variant ids. */
export const PACKS = [
  { n: 1, name: 'One bottle', price: 449, was: 600, wasNote: 'MRP', variant: '47270781976812' },
  { n: 2, name: 'Pack of 2', price: 799, was: 899, wasNote: '', variant: '67636873527532' },
  { n: 3, name: 'Pack of 3', price: 999, was: 1347, wasNote: '', variant: '67636873887980' },
] as const
export type PackSize = (typeof PACKS)[number]['n']
export const pack = (n: PackSize) => PACKS[n - 1]
export const rupees = (v: number) => '₹' + v.toLocaleString('en-IN')

/** Label order. The jobs come from the ingredient notes on spraymax.in. */
export const INSIDE = [
  { name: 'Distilled water', label: 'Aqua', text: 'The base. Everything else is dissolved or mixed into it.' },
  { name: 'Aloe leaf juice', label: 'Aloe Barbadensis', text: 'Juice from the aloe vera leaf, second on the label after water.' },
  { name: 'Salt', label: 'Sodium Chloride', text: 'Gives smooth strands some grip and leaves a matte finish.' },
  { name: 'Epsom salt', label: 'Magnesium Sulfate', text: 'A second salt, there for more texture.' },
  { name: 'Glycerin', label: 'Glycerin', text: 'Holds on to moisture, which salt alone would not do.' },
  { name: 'Pullulan', label: 'Pullulan', text: 'Made by fermentation. It dries to a thin flexible film, and that film is the light hold.' },
  { name: 'Rice protein', label: 'Hydrolyzed Rice Protein', text: 'Adds body to hair that is fine or limp.' },
  { name: 'Coco-glucoside', label: 'Coco-Glucoside', text: 'Spreads the fragrance evenly through the water.' },
  { name: 'Xanthan gum', label: 'Xanthan Gum', text: 'Slows the mix from separating. You still need to shake it.' },
  { name: 'Preservatives', label: 'Benzyl Alcohol, Salicylic Acid, Glycerin, Sorbic Acid', text: 'Keep a water-based spray fresh. Best before is 24 months from the date on the bottle.' },
  { name: 'Amla fragrance', label: 'Parfum (Gooseberry/Amla)', text: 'The scent.' },
  { name: 'Citric acid', label: 'Citric Acid', text: 'Last on the label. The lab measured the finished spray at pH 5.5.' },
] as const

export const METALS = [['Lead', 0.02], ['Arsenic', 0.02], ['Mercury', 0.01], ['Copper', 0.01], ['Cadmium', 0.01]] as const

export const REELS = [
  { id: 4, title: 'Flat hair, three steps' },
  { id: 2, title: 'Salt, rock and a splash' },
  { id: 5, title: 'Can you see a difference?' },
  { id: 1, title: 'Sunrise to sea floor' },
  { id: 6, title: 'Where sea salt spray came from' },
  { id: 3, title: 'What is he even spraying?' },
] as const

export const ANSWERS = [
  { q: 'When will it arrive?', a: 'It is posted within 1 to 3 business days, then takes 7 to 14 business days by India Post. You get tracking on WhatsApp or SMS.' },
  { q: 'Can I pay cash on delivery?', a: 'No, orders are prepaid only. Shipping is free across India.' },
  { q: 'What if it arrives damaged or wrong?', a: 'Email within 48 hours with your unboxing video and Spraymax will replace or refund it. So film the parcel as you open it. There are no other returns.' },
  { q: 'What if the nozzle blocks?', a: 'Salt can dry in the spray head. Pull it off, rinse it under warm water for 30 seconds and refit it. If that fails, send a video within 15 days for a replacement.' },
  { q: 'Can I cancel?', a: 'Free within 3 hours of ordering. After that it costs ₹50, and once the parcel is posted it can’t be cancelled.' },
] as const
