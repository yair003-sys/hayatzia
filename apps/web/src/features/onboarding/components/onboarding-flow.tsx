'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Route } from 'next'
import { useAction } from 'next-safe-action/hooks'
import { ArrowLeft, ArrowRight, Camera, Check, Loader2, Search } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { shrinkPhoto } from '@/features/square/compress'
import { TEAMS, type TeamId } from '@/features/teams/data'
import { BirthDateFields } from '@/features/profile/components/birth-date-fields'
import { createProfileAction } from '@/features/profile/server/actions'
import { OnbProgress } from './welcome-flow'

/**
 * Premium post-auth onboarding (owner spec, 2026-11-29; 5-step flow): club → profile (photo + name + birth date +
 * consent) → welcome. Google already signed the fan in; here we gather the required fields and create the profile
 * atomically through createProfileAction (one name only, as decided; birth date and terms stay — the database refuses
 * a profile without them). The photo is optional and uploaded to the fan's own folder before the insert.
 */
type Step = 'team' | 'profile' | 'success'
const ACCEPT = 'image/jpeg,image/png,image/webp'

/** Upload a chosen avatar to the signed-in fan's own folder; returns the stored path, or null on any failure. */
async function uploadAvatar(file: File): Promise<string | null> {
  try {
    const supa = createClient()
    const { data } = await supa.auth.getClaims()
    const uid = data?.claims.sub
    if (!uid) return null
    const ready = await shrinkPhoto(file)
    const ext = ready.type === 'image/png' ? 'png' : ready.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${uid}/${crypto.randomUUID()}.${ext}`
    const { error } = await supa.storage.from('avatars').upload(path, ready, { contentType: ready.type, cacheControl: '3600', upsert: false })
    return error ? null : path
  } catch {
    return null
  }
}

export function OnboardingFlow({ next }: { next?: string }) {
  const router = useRouter()
  const { executeAsync } = useAction(createProfileAction)
  const [step, setStep] = useState<Step>('team')
  const [team, setTeam] = useState<TeamId | null>(null)
  const [q, setQ] = useState('')
  const [nick, setNick] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [accept, setAccept] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dest, setDest] = useState<Route>('/stand')
  const fileInput = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const term = q.trim()
    return term ? TEAMS.filter((t) => t.name.includes(term) || t.short.includes(term)) : TEAMS
  }, [q])
  const profileReady = nick.trim().length >= 2 && birthDate !== '' && accept
  const teamName = team ? (TEAMS.find((t) => t.id === team)?.name ?? '') : ''

  const onPick = (f: File | undefined) => {
    if (!f) return
    if (!ACCEPT.includes(f.type)) return setError('אפשר רק תמונה (JPG, PNG או WEBP)')
    if (f.size > 5 * 1024 * 1024) return setError('התמונה גדולה מדי (עד 5MB)')
    setError(null)
    if (preview) URL.revokeObjectURL(preview)
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const submit = async () => {
    if (!team || busy) return
    setBusy(true)
    setError(null)
    const avatarPath = file ? await uploadAvatar(file) : null
    const res = await executeAsync({ teamId: team, nick: nick.trim(), confirm: true, accept: true, birthDate, avatarPath, stay: true, next })
    const data = res?.data
    if (data && 'ok' in data && data.ok) {
      setDest((data.next ?? '/stand') as Route)
      setBusy(false)
      setStep('success')
      return
    }
    setBusy(false)
    setError((data && 'error' in data ? data.error : undefined) ?? res?.serverError ?? 'השמירה נכשלה. נסה שוב')
  }

  return (
    <div className="onb" data-photo={step === 'success' ? 'true' : undefined} dir="rtl">
      <div className="onb-bg" aria-hidden="true" />
      <div className="onb-frame">
        {step === 'team' && (
          <section className="onb-screen" key="team" aria-label="בחירת קבוצה">
            <OnbProgress step={2} />
            <h1 className="onb-head" style={{ marginTop: 14 }}>איזו קבוצה אתה אוהד?</h1>
            <div className="onb-search" style={{ marginTop: 14 }}>
              <Search size={18} aria-hidden="true" />
              <input className="onb-field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש קבוצה..." aria-label="חיפוש קבוצה" />
            </div>
            <div className="onb-teams" role="radiogroup" aria-label="בחירת קבוצה">
              {filtered.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={team === t.id} className="onb-team" onClick={() => setTeam(t.id)}>
                  <span className="onb-team-badge" style={{ background: `linear-gradient(145deg, ${t.bg}, ${t.bar})`, color: t.ring }} aria-hidden="true" />
                  <span className="onb-team-name">{t.name}</span>
                  <span className="onb-radio" aria-hidden="true">
                    {team === t.id && <Check size={14} strokeWidth={3} />}
                  </span>
                </button>
              ))}
              {filtered.length === 0 && <p className="onb-sub" style={{ textAlign: 'center' }}>לא נמצאה קבוצה בשם הזה.</p>}
            </div>
            <button type="button" className="onb-btn" style={{ marginTop: 14 }} disabled={!team} onClick={() => setStep('profile')}>
              המשך <ArrowLeft size={18} aria-hidden="true" />
            </button>
          </section>
        )}

        {step === 'profile' && (
          <section className="onb-screen" key="profile" aria-label="בניית פרופיל">
            <button type="button" className="onb-back" onClick={() => setStep('team')}>
              <ArrowRight size={16} aria-hidden="true" /> חזרה
            </button>
            <OnbProgress step={3} />
            <h1 className="onb-head" style={{ marginTop: 14 }}>הגדר את הפרופיל שלך</h1>
            <div className="onb-grow" />
            <div className="onb-avatar">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element -- local object-URL preview
                <img src={preview} alt="" />
              ) : (
                <Camera size={34} aria-hidden="true" />
              )}
              <button type="button" className="onb-avatar-cam" onClick={() => fileInput.current?.click()} aria-label="הוסף תמונת פרופיל">
                <Camera size={16} aria-hidden="true" />
              </button>
              <input
                ref={fileInput}
                type="file"
                accept={ACCEPT}
                hidden
                onChange={(e) => {
                  onPick(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
            <p className="onb-sub" style={{ textAlign: 'center' }}>
              תמונה לא חובה — אפשר להוסיף גם מאוחר יותר.
            </p>

            <div style={{ marginTop: 20 }}>
              <label className="onb-label" htmlFor="onb-nick">
                איך יקראו לך ביציע?
              </label>
              <input
                id="onb-nick"
                className="onb-field"
                value={nick}
                onChange={(e) => setNick(e.target.value)}
                maxLength={20}
                placeholder="שם תצוגה"
                autoComplete="nickname"
              />
            </div>

            <div style={{ marginTop: 16 }}>
              <BirthDateFields initial={birthDate} onChange={setBirthDate} />
            </div>

            <label className="onb-consent" style={{ marginTop: 16 }}>
              <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
              <span>
                אני מאשר/ת את{' '}
                <Link href="/terms" target="_blank" rel="noopener">
                  תנאי השימוש
                </Link>{' '}
                ואת{' '}
                <Link href="/privacy" target="_blank" rel="noopener">
                  מדיניות הפרטיות
                </Link>
                .
              </span>
            </label>

            {error && (
              <p className="onb-err" role="alert" style={{ marginTop: 12 }}>
                {error}
              </p>
            )}
            <div className="onb-grow" />
            <button type="button" className="onb-btn" disabled={!profileReady || busy} onClick={() => void submit()}>
              {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <>המשך <ArrowLeft size={18} aria-hidden="true" /></>}
            </button>
          </section>
        )}

        {step === 'success' && (
          <section className="onb-screen onb-done" key="success" aria-label="ברוך הבא">
            <div className="onb-grow" />
            <span className="onb-check" aria-hidden="true">
              <Check size={52} strokeWidth={2.4} />
            </span>
            <h1 className="onb-title" style={{ textAlign: 'center', fontSize: 32, marginTop: 22 }}>
              הכל מוכן!
            </h1>
            <p className="onb-sub" style={{ textAlign: 'center' }}>
              ברוך הבא למשפחת onefan · {teamName}
            </p>
            <div className="onb-grow" />
            <button type="button" className="onb-btn" onClick={() => { router.replace(dest); router.refresh() }}>
              כניסה לאפליקציה <ArrowLeft size={18} aria-hidden="true" />
            </button>
          </section>
        )}
      </div>
    </div>
  )
}
