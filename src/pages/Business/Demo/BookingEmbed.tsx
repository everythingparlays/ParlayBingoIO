import React from 'react'
import GoogleAppointmentEmbed from './providers/GoogleAppointmentEmbed'

export interface BookingEmbedProps {
  /** The provider's booking-page link, from BOOKING_LINK in businessConfig. */
  link: string
  /** The booking page finished loading inside the embed (may fire more than once). */
  onReady?: () => void
  /** The booking page could not be loaded (offline, or it never loaded). */
  onFailed?: () => void
}

export default function BookingEmbed(props: BookingEmbedProps) {
  // The only place that knows which booking provider is in use (a Google
  // Calendar appointment schedule today). Swapping providers = add
  // providers/<Provider>Embed.tsx implementing BookingEmbedProps, replace
  // this one line, and update BOOKING_LINK.
  return <GoogleAppointmentEmbed {...props} />
}
