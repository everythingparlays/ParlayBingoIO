// Single source of truth for the /business (OBS Stadium Game) landing page.
// Copy, links and the active hero headline all live here so content changes
// never require touching layout code.

export const BUSINESS_PATH = '/business'

// Demo-booking page. Every "Book a demo" CTA links here (getBookDemoHref());
// the page embeds the OBS booking calendar, or a holding panel while
// BOOKING_LINK is unset.
export const DEMO_PATH = '/business/demo'

// OBS's Google Calendar appointment-schedule booking page, in Google's
// embed form (?gv=true), shown inline on the demo page and opened in a new
// tab as the fallback. Set to null to show the holding panel instead.
export const BOOKING_LINK: string | null =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ180wd2bdD72iMoUrzFGw4Ijni7bVlFo31L1Qr4Ydth9cSdidMV4rF-ZUxQDtnekLZ2EGHmGlkH?gv=true'

// Support address: the site-wide constant (also used by the header and footer).
export { SUPPORT_EMAIL } from 'constants/contact'

export function getBookDemoHref(): string {
  return DEMO_PATH
}

export function isBookingConfigured(): boolean {
  return BOOKING_LINK !== null
}

export interface HeroHeadline {
  lines: string[]
  accentLine: string
}

// Stored in natural case; uppercase is applied in CSS.
export const HERO_HEADLINES: Record<'A' | 'B' | 'C', HeroHeadline> = {
  A: { lines: ['The future of'], accentLine: 'game-day sponsorship' },
  B: { lines: ["Fans don't remember"], accentLine: 'advertisements' },
  C: { lines: ['The activation', 'fans actually'], accentLine: 'want to play' },
}

export const ACTIVE_HEADLINE: keyof typeof HERO_HEADLINES = 'C'

export const HERO_EYEBROW_PRODUCT = 'OBS Stadium Game'
export const HERO_EYEBROW_TAGLINE =
  'Live-event fan engagement for teams and sponsors'

export const HERO_DESCRIPTION =
  'Create unforgettable game-day activations that fans love and sponsors are proud to be part of.'

export const HERO_CREDIBILITY =
  "Playing with University of North Dakota Men's Hockey and the Minnesota Wild for the 2026-27 season."

export const CTA_LABEL_PRIMARY = 'Book a Personalized Demo'
