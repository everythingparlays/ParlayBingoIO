import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { trackBusinessDemoCalendarLoaded } from 'services/analytics'
import SectionHeading from '../components/SectionHeading'
import Card from '../components/Card'
import Placeholder from '../components/Placeholder'
import BookingEmbed from './BookingEmbed'
import { removeBookingWarmup } from './warmBooking'
import styles from './DemoPage.module.css'
// page tokens + utilities, scoped under #business / #business-demo
import '../components/business-tokens.css'
import {
  BOOKING_LINK,
  BUSINESS_PATH,
  DEMO_PATH,
  SUPPORT_EMAIL,
  isBookingConfigured,
} from '../businessConfig'

// This page is its own lazy route chunk (App.tsx), so the booking iframe
// and everything below load only on /business/demo. A demo CTA on
// /business prefetches the chunk and warms Google's page (warmBooking.ts).

const SITE_URL = 'https://overboardsports.com'
const CANONICAL = `${SITE_URL}${DEMO_PATH}`
const TITLE = 'Book a Demo - OBS Stadium Game | OverBoard Sports'
const DESCRIPTION =
  'Pick a time to talk with the OBS team and see a personalized walkthrough of the OBS Stadium Game, tailored to your team and your sponsors.'
const OG_IMAGE = `${SITE_URL}/OB-rebrand.png`

const EXPECTATION =
  'Pick a time to talk with the OBS team. We’ll walk you through the OBS Stadium Game, tailored to your team and your sponsors.'

const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' } as const

function ChevronLeft() {
  return (
    <svg
      className={styles['chevron']}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 3.5 5.5 8l4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** How long the skeleton takes to fade once the calendar has loaded. */
const COVER_FADE_MS = 250

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/**
 * A grey outline of Google's booking page (host and title, then the
 * month picker beside columns of time slots), shown over the frame until
 * the calendar loads so the card reads as "calendar on its way" rather
 * than a blank box. Decorative: the status text is for screen readers.
 */
function CalendarSkeleton({ done }: { done: boolean }) {
  return (
    <div
      className={[styles['skeleton'], done ? styles['done'] : ''].filter(Boolean).join(' ')}
      role="status"
    >
      <span className="biz-sr-only">{done ? 'Calendar loaded' : 'Loading calendar…'}</span>
      <div className={styles['sk-head']} aria-hidden="true">
        <div className={styles['sk-host']}>
          <span className={styles['sk-avatar']} />
          <span className={`${styles['sk-bar']} ${styles['sk-name']}`} />
        </div>
        <div className={styles['sk-intro']}>
          <span className={`${styles['sk-bar']} ${styles['sk-title']}`} />
          <span className={`${styles['sk-bar']} ${styles['sk-line']}`} />
          <span className={`${styles['sk-bar']} ${styles['sk-line']} ${styles['sk-short']}`} />
        </div>
      </div>
      <div className={styles['sk-panel']} aria-hidden="true">
        <span className={`${styles['sk-bar']} ${styles['sk-label']}`} />
        <div className={styles['sk-body']}>
          <div className={styles['sk-month']}>
            {range(42).map((i) => (
              <span key={i} className={styles['sk-day']} />
            ))}
          </div>
          <div className={styles['sk-slots']}>
            {range(4).map((col) => (
              <div key={col} className={styles['sk-col']}>
                <span className={styles['sk-date']} />
                {range(6).map((i) => (
                  <span key={i} className={styles['sk-pill']} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function MailLink() {
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className={`${styles['link']} biz-focus`}>
      {SUPPORT_EMAIL}
    </a>
  )
}

/**
 * Shown instead of the calendar: while BOOKING_LINK is unset (holding), or
 * when the booking page didn't load (failed, `link` set).
 */
function HoldingPanel({ link }: { link: string | null }) {
  if (link) {
    return (
      <div className={styles['holding']} role="status">
        <p className={styles['holding-title']}>The booking calendar didn&rsquo;t load.</p>
        <a href={link} {...NEW_TAB} className={`${styles['open']} biz-focus`}>
          Open the booking page in a new tab
        </a>
        <p className={styles['holding-text']}>
          Or reach the team at <MailLink />
        </p>
      </div>
    )
  }

  return (
    <div className={styles['holding']}>
      <Placeholder>Booking calendar is being set up</Placeholder>
      <p className={styles['holding-text']}>
        In the meantime, reach the team at <MailLink />
      </p>
    </div>
  )
}

export default function DemoPage() {
  const [ready, setReady] = useState(false)
  const [coverGone, setCoverGone] = useState(false)
  const [failed, setFailed] = useState(false)
  const trackedRef = useRef(false)

  // The frame can fire load more than once; count the visit once.
  const handleReady = useCallback(() => {
    setReady(true)
    // the calendar now has what it needs: drop the CTA's warm-up frame
    removeBookingWarmup()
    if (trackedRef.current) return
    trackedRef.current = true
    trackBusinessDemoCalendarLoaded()
  }, [])

  // Fade the skeleton out, then unmount it.
  useEffect(() => {
    if (!ready) return undefined
    const timer = window.setTimeout(() => setCoverGone(true), COVER_FADE_MS)
    return () => window.clearTimeout(timer)
  }, [ready])

  const handleFailed = useCallback(() => setFailed(true), [])

  const bookingLink = isBookingConfigured() ? BOOKING_LINK : null

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={CANONICAL} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="OverBoard Sports" />
        <meta property="og:url" content={CANONICAL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={OG_IMAGE} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@OverBoardSports" />
        <meta name="twitter:url" content={CANONICAL} />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={OG_IMAGE} />
      </Helmet>

      <main id="business-demo" className={styles['page']}>
        <div className={`container ${styles['inner']}`}>
          <Link to={BUSINESS_PATH} className={`${styles['back']} biz-focus`}>
            <ChevronLeft />
            Back to For Business
          </Link>

          <SectionHeading
            as="h1"
            id="business-demo-heading"
            title="Book a"
            accent="personalized demo"
            lead={EXPECTATION}
            className={styles['heading']}
          />

          {bookingLink && !failed ? (
            <>
              <div
                className={styles['calendar']}
                role="region"
                aria-label="Booking calendar"
                aria-busy={!ready}
              >
                <BookingEmbed link={bookingLink} onReady={handleReady} onFailed={handleFailed} />
                {!coverGone && <CalendarSkeleton done={ready} />}
              </div>
              <p className={styles['help']}>
                Calendar not loading?{' '}
                <a href={bookingLink} {...NEW_TAB} className={`${styles['link']} biz-focus`}>
                  Open it in a new tab
                </a>{' '}
                or email <MailLink />
              </p>
            </>
          ) : (
            <Card tone="surface" padding="sm" role="region" aria-label="Booking calendar">
              <HoldingPanel link={bookingLink} />
            </Card>
          )}
        </div>
      </main>
    </>
  )
}
