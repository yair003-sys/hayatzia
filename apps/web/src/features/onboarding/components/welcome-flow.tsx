'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CalendarDays, Crown, Flag, Play, Users, type LucideIcon } from 'lucide-react'
import { GoogleSignIn } from '@/features/auth/components/google-sign-in'
import { LegalLinks } from '@/features/legal/components/legal-links'

/**
 * Premium pre-auth funnel (owner spec, 2026-11-29): welcome → intro → account. Google only for now
 * (phone and Apple are deliberately out). Signing in happens through the existing Google OAuth; when Supabase
 * is not configured (CI, plain local run) the account screen offers the "continue without an account" escape.
 */
type Stage = 'welcome' | 'intro' | 'account'

const FEATURES: ReadonlyArray<{ icon: LucideIcon; title: string; body: string }> = [
  { icon: Play, title: 'הכיכר', body: 'יצירה וצריכת סרטונים קצרים.' },
  { icon: Users, title: 'קהילה', body: 'צ׳אטים, קבוצות ואוהדים אמיתיים.' },
  { icon: Flag, title: 'קמפיינים', body: 'יוזמות, גיוסים ופעילות אוהדים.' },
  { icon: CalendarDays, title: 'עדכונים', body: 'משחקים, תוצאות ועדכוני הקבוצה.' },
]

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

export function WelcomeFlow({ enabled }: { enabled: boolean }) {
  const [stage, setStage] = useState<Stage>('welcome')
  const dot = stage === 'welcome' ? 0 : stage === 'intro' ? 1 : 2

  return (
    <div className="onb" dir="rtl">
      <div className="onb-bg" aria-hidden="true" />
      <div className="onb-frame">
        {stage === 'welcome' && (
          <section className="onb-screen" key="welcome" aria-label="ברוכים הבאים">
            <div className="onb-grow" />
            <Crownmark />
            <p className="onb-tag">הבית של האוהדים</p>
            <div className="onb-grow" />
            <div className="onb-dots" style={{ marginBottom: 18 }} aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <i key={i} data-on={i === dot} />
              ))}
            </div>
            <button type="button" className="onb-btn" onClick={() => setStage('intro')}>
              בואו נתחיל <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" className="onb-link" style={{ marginTop: 12 }} onClick={() => setStage('account')}>
              כבר יש לך חשבון? <b>התחבר</b>
            </button>
          </section>
        )}

        {stage === 'intro' && (
          <section className="onb-screen" key="intro" aria-label="היכרות">
            <Crownmark size={30} />
            <h1 className="onb-title" style={{ marginTop: 22 }}>
              ברוך הבא ל־
              <span dir="ltr">
                ONE<i>FAN</i>
              </span>
            </h1>
            <p className="onb-sub">האפליקציה שמחברת בין אוהדים, קבוצות ותוכן – במקום אחד.</p>
            <div className="onb-feats" style={{ marginTop: 22 }}>
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <div className="onb-feat" key={title}>
                  <span className="onb-feat-ic">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="onb-feat-tx">
                    <b>{title}</b>
                    <span>{body}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="onb-grow" />
            <div className="onb-dots" style={{ marginBottom: 18 }} aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <i key={i} data-on={i === dot} />
              ))}
            </div>
            <button type="button" className="onb-btn" onClick={() => setStage('account')}>
              המשך <ArrowLeft size={18} aria-hidden="true" />
            </button>
          </section>
        )}

        {stage === 'account' && (
          <section className="onb-screen" key="account" aria-label="יצירת חשבון">
            <button type="button" className="onb-back" onClick={() => setStage('intro')}>
              <ArrowRight size={16} aria-hidden="true" /> חזרה
            </button>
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
