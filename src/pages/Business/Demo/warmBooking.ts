import { BOOKING_LINK, isBookingConfigured } from '../businessConfig'

/*
  Gets /business/demo and its Google booking calendar ready before the
  visitor clicks a "Book a demo" CTA. Nothing here runs until a CTA is
  hovered, focused or touched, so /business and the home page make no
  extra requests to Google on their own.

  - The demo route's JS chunk is fetched, so the page shell renders at once.
  - Google's booking page is loaded in a hidden, offscreen iframe. Chrome
    and Safari partition the HTTP cache and connections by the top-level
    site *and* whether the frame is cross-site, so neither a
    <link rel="prefetch"> nor a <link rel="preconnect"> from our page is
    reused by the calendar iframe (measured: no gain over the chunk
    prefetch alone, so neither is used). A cross-site iframe of the same
    URL on the same site is in the very same partition: its
    scripts, styles and fonts land in the cache the real iframe reads from
    and its connections stay open for it. The iframe lives on <body>,
    outside React, so it survives the client-side route change, and the
    demo page removes it once its own calendar has loaded.
*/

const WARM_ID = 'obs-booking-warmup'
/** Drop the warm-up frame if the visitor never goes to the demo page. */
const WARM_TTL_MS = 60_000

let chunkRequested = false
let removeTimer: number | undefined

/** Fetch the demo page's route chunk (same module App.tsx lazy-loads). */
function prefetchDemoChunk() {
  if (chunkRequested) return
  chunkRequested = true
  import('./DemoPage').catch(() => {
    // offline or a deploy swapped the chunk: the real navigation retries
    chunkRequested = false
  })
}

/** The visitor asked the browser to save data: skip the warm-up frame. */
function shouldSaveData(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
    .connection
  return conn?.saveData === true
}

function warmBookingFrame() {
  if (!isBookingConfigured() || !BOOKING_LINK) return
  if (document.getElementById(WARM_ID)) return
  if (shouldSaveData()) return

  const frame = document.createElement('iframe')
  frame.id = WARM_ID
  frame.src = BOOKING_LINK
  frame.title = 'Booking calendar (preloading)'
  frame.tabIndex = -1
  frame.setAttribute('aria-hidden', 'true')
  // Laid out at the real frame's size, but offscreen and invisible.
  frame.style.cssText =
    'position:fixed;left:-10000px;top:0;width:1024px;height:720px;border:0;opacity:0;pointer-events:none;visibility:hidden'
  document.body.appendChild(frame)

  removeTimer = window.setTimeout(removeBookingWarmup, WARM_TTL_MS)
}

/** Remove the hidden warm-up frame (the demo page calls this once loaded). */
export function removeBookingWarmup() {
  window.clearTimeout(removeTimer)
  document.getElementById(WARM_ID)?.remove()
}

/**
 * Called on a demo CTA's hover, focus or touchstart. Idempotent: the work
 * happens once per page view.
 */
export function warmBooking() {
  prefetchDemoChunk()
  warmBookingFrame()
}
