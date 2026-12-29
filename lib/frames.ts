/** Loads an image sequence, every 6th frame first, so a rough version works almost at once. */
export function loadFrames(count: number, src: (i: number) => string, onLoad: () => void) {
  const imgs: (HTMLImageElement | undefined)[] = new Array(count)
  const order = [...new Set([0, ...[6, 3, 1].flatMap((s) => Array.from({ length: Math.ceil(count / s) }, (_, k) => k * s))])]
  let next = 0, dead = false
  const pull = () => {
    if (dead || next >= order.length) return
    const i = order[next++], im = new Image()
    im.onload = () => { imgs[i] = im; if (!dead) onLoad(); pull() }
    im.onerror = pull
    im.src = src(i)
  }
  for (let k = 0; k < 6; k++) pull()
  return {
    near(i: number) {
      for (let d = 0; d < count; d++) { const a = imgs[i - d] || imgs[i + d]; if (a) return a }
    },
    stop() { dead = true },
  }
}
