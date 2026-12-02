import React, { useCallback, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { trackBusinessDemoCalendarLoaded } from 'services/analytics'
import SectionHeading from '../components/SectionHeading'
import Card from '../components/Card'
import Placeholder from '../components/Placeholder'
import BookingEmbed from './BookingEmbed'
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
// and everything below load only on /business/demo.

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
  const [failed, setFailed] = useState(false)
  const trackedRef = useRef(false)

  // The frame can fire load more than once; count the visit once.
  const handleReady = useCallback(() => {
    setReady(true)
    if (trackedRef.current) return
    trackedRef.current = true
    trackBusinessDemoCalendarLoaded()
  }, [])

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
                {!ready && (
                  <p className={styles['loading']} role="status">
                    Loading calendar&hellip;
                  </p>
                )}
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
