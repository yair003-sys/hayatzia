'use client'

import { Suspense, useRef, useState } from 'react'
import { Crown } from 'lucide-react'
import Link from 'next/link'
import { GoogleSignIn } from '@/features/auth/components/google-sign-in'
import { DeletedNotice } from '@/features/account/components/deleted-notice'
import { Tour } from '@/features/first-run/components/first-run-intro'
import { LegalLinks } from '@/features/legal/components/legal-links'
import { NOT_AFFILIATED } from '@/lib/legal'
import './tunnel.css'

function Crownmark({ size = 40 }: { size?: number }) {
  return (
    <span className="onb-logo">
      <Crown className="onb-crown" size={size} strokeWidth={2.2} aria-hidden="true" />
      <span className="onb-word" dir="ltr">
        <b>ONE</b>
        <i>FAN</i>
      </span>
    </span>
  )
}

/** The five-step progress bar (step is 0-based). */
export function OnbProgress({ step }: { step: number }) {
  return (
    <div className="onb-prog" role="img" aria-label={`שלב ${step + 1} מתוך 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} data-on={i <= step} />
      ))}
    </div>
  )
}

export function WelcomeFlow({ enabled }: { enabled: boolean }) {
  const intro = useRef<HTMLDialogElement>(null)
  const [tour, setTour] = useState(false)
  const close = () => intro.current?.close()
  return (
    <main className="of-entry" dir="rtl">
      <section className="of-gate" aria-labelledby="entry-heading">
        <div className="of-scene" aria-hidden="true" />
        <header><Crownmark size={22} /></header>
        <div className="of-copy">
          <Suspense fallback={null}><DeletedNotice /></Suspense>
          <h1 id="entry-heading">הדרך ליציע<span>מתחילה כאן.</span></h1>
          <p>משחקים, סרטונים והקהילה של הקבוצה שלך.</p>
          {enabled ? (
            <GoogleSignIn />
          ) : (
            <Link href="/stand" className="su-btn su-btn-google">המשך בלי חשבון</Link>
          )}
          {enabled && <small>כניסה והרשמה</small>}
          <button className="of-tour-link" type="button" onClick={() => {
            setTour(true)
            intro.current?.showModal()
          }}>סיור היכרות</button>
          <LegalLinks />
          <footer>{NOT_AFFILIATED}</footer>
        </div>
      </section>
      <dialog ref={intro} className="of-tour" aria-label="סיור היכרות" onClose={() => setTour(false)}>
        {tour && (
          <div className="fr-root">
            <div className="fr-bg" aria-hidden="true" />
            <section className="fr-screen fr-tour" data-on="true">
              <Tour onSkip={close} onDone={close} />
            </section>
          </div>
        )}
      </dialog>
    </main>
  )
}
