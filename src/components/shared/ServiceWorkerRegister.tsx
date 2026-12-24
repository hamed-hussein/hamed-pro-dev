'use client'

import { useEffect } from 'react'

/** Registers the offline-shell service worker in production only. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline shell is an enhancement; failure must not affect the app.
    })
  }, [])
  return null
}
