import React, { useCallback, useEffect, useRef, useState } from 'react'
import type { BookingEmbedProps } from '../BookingEmbed'
import styles from './GoogleAppointmentEmbed.module.css'

// Google Calendar appointment-schedule implementation of BookingEmbed: a
// plain iframe of the booking page, no third-party script. `link` is the
// schedule's "?gv=true" embed URL (Google's Website embed -> inline form).
//
// Google's page can't be themed and posts nothing to the parent: there is
// no "booked" event (Google shows its own confirmation inside the frame),
// and a cross-origin frame that fails still fires `load`. So the only
// failures detectable here are being offline and the page never loading.

const LOAD_TIMEOUT_MS = 20_000

export default function GoogleAppointmentEmbed({
  link,
  onReady,
  onFailed,
}: BookingEmbedProps) {
  const [loaded, setLoaded] = useState(false)

  // Keep the latest callbacks without restarting the load timer.
  const handlers = useRef({ onReady, onFailed })
  useEffect(() => {
    handlers.current = { onReady, onFailed }
  }, [onReady, onFailed])

  useEffect(() => {
    if (loaded) return undefined
    if (navigator.onLine === false) {
      handlers.current.onFailed?.()
      return undefined
    }
    const timer = window.setTimeout(() => handlers.current.onFailed?.(), LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [loaded])

  // Fires again if the page navigates inside the frame; callers dedupe.
  const handleLoad = useCallback(() => {
    setLoaded(true)
    handlers.current.onReady?.()
  }, [])

  return (
    <iframe
      src={link}
      title="Book a demo with the OBS team (Google Calendar booking page)"
      className={styles['frame']}
      onLoad={handleLoad}
    />
  )
}
