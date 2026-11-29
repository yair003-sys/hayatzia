'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Crown } from 'lucide-react'
import { GoogleSignIn } from '@/features/auth/components/google-sign-in'
import { LegalLinks } from '@/features/legal/components/legal-links'
import Link from 'next/link'

/**
 * Premium pre-auth funnel (owner spec, 2026-11-29; shortened to 5 steps): welcome → account. Google only for now
 * (phone and Apple are deliberately out). Account comes before the club pick so nothing is lost across the Google
 * redirect; the club and profile are gathered afterwards (OnboardingFlow). When Supabase is not configured
 * (CI, plain local run) the account screen offers the "continue without an account" escape.
 */
type Stage = 'welcome' | 'account'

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
  const [stage, setStage] = useState<Stage>('welcome')

  return (
    <div className="onb" data-photo="true" dir="rtl">
      <div className="onb-bg" aria-hidden="true" />
      <div className="onb-frame">
        {stage === 'welcome' ? (
          <section className="onb-screen" key="welcome" aria-label="ברוכים הבאים">
            <div className="onb-grow" />
            <Crownmark />
            <p className="onb-tag">הבית של האוהדים</p>
            <p className="onb-sub" style={{ textAlign: 'center', maxWidth: 300, marginInline: 'auto' }}>
              כאן הכדורגל לא נגמר בשריקת הסיום.
            </p>
            <div className="onb-grow" />
            <button type="button" className="onb-btn" onClick={() => setStage('account')}>
              בואו נתחיל <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" className="onb-link" style={{ marginTop: 12 }} onClick={() => setStage('account')}>
              כבר יש לך חשבון? <b>התחבר</b>
            </button>
          </section>
        ) : (
          <section className="onb-screen" key="account" aria-label="יצירת חשבון">
            <button type="button" className="onb-back" onClick={() => setStage('welcome')}>
              <ArrowRight size={16} aria-hidden="true" /> חזרה
            </button>
            <OnbProgress step={1} />
            <div className="onb-grow" />
            <Crownmark size={30} />
            <h1 className="onb-title" style={{ marginTop: 18, textAlign: 'center' }}>
              יצירת חשבון
            </h1>
            <p className="onb-sub" style={{ textAlign: 'center' }}>
              הצטרף לקהילת האוהדים שלך.
            </p>
            <div className="onb-auth" style={{ marginTop: 24 }}>
              {enabled ? (
                <GoogleSignIn />
              ) : (
                <Link href="/stand" className="onb-btn" style={{ textDecoration: 'none' }}>
                  המשך בלי חשבון
                </Link>
              )}
            </div>
            <div className="onb-grow" />
            <LegalLinks className="onb-legal" />
          </section>
        )}
      </div>
    </div>
  )
}
