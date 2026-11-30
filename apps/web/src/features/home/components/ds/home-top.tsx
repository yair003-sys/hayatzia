import { Suspense } from 'react'
import Link from 'next/link'
import type { Route } from 'next'
import { connection } from 'next/server'
import { BarChart3, Car, Clapperboard, Flag, MessageSquare, Play, Search, type LucideIcon } from 'lucide-react'
import { Bell } from '@/features/activity/components/bell'
import { getUnreadCount } from '@/features/activity/server/queries'
import { getHotClips } from '../../server/queries'
import { shortCount, type Clip } from '@/features/square/schema'
import { getLiveCampaigns } from '@/features/campaigns/server/queries'
import type { Team } from '@/features/teams/data'

/**
 * New home — top sections on the design-system token layer (.ds, light + dark). Owner spec 2026-11-29. Everything is
 * wired to the real systems (no mock data): the only placeholder is the stadium hero photo behind the campaign card.
 * The remaining sections (next match, wall, trips, ratings, songs) are kept from the existing home below.
 */
const nf = (n: number) => n.toLocaleString('he-IL')

function Crown() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="ds-crown">
      <path d="M3 8l4 3 5-6 5 6 4-3-2 11H5L3 8z" fill="currentColor" />
    </svg>
  )
}

// ── header: bell · logo · search ────────────────────────────────────────────────────
export function DsHeader({ userId }: { userId: string }) {
  return (
    <header className="ds-hdr">
      <Suspense fallback={<span className="ds-hbtn" aria-hidden="true" />}>
        <HeaderBell userId={userId} />
      </Suspense>
      <Link href="/stand" className="ds-logo" aria-label="onefan">
        <Crown />
        <b dir="ltr">ONE<span>FAN</span></b>
      </Link>
      <Link href={'/stand/market' as Route} className="ds-hbtn" aria-label="חיפוש">
        <Search size={22} strokeWidth={2} aria-hidden="true" />
      </Link>
    </header>
  )
}

async function HeaderBell({ userId }: { userId: string }) {
  const count = await getUnreadCount()
  return (
    <span className="ds-hbtn">
      <Bell inline meId={userId} count={count} />
    </span>
  )
}

// ── user + team row ─────────────────────────────────────────────────────────────────
export function DsUserRow({
  nick,
  avatarUrl,
  team,
  points,
  birthday = false,
}: {
  nick: string
  avatarUrl: string | null
  team: Team
  points: number
  birthday?: boolean
}) {
  return (
    <div className="ds-urow">
      <Link href="/me" className="ds-user" aria-label="הפרופיל שלי">
        <span className="ds-ava" data-bday={birthday ? '' : undefined}>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="" />
          ) : (
            <span className="ds-ava-fallback">{nick.slice(0, 1)}</span>
          )}
          {birthday && <span className="ds-bday-cake" aria-hidden="true">🎂</span>}
        </span>
        <span className="ds-hey">
          <span className="ds-greet">
            {birthday ? `מזל טוב, ${nick}!` : `היי, ${nick} 👋`}
          </span>
          <span className="ds-points">{birthday ? 'חוגגים היום יום הולדת 🎉' : `נקודות ${nf(points)}`}</span>
        </span>
      </Link>
      <Link href="/me" className="ds-team" aria-label={`הקבוצה שלי: ${team.name}`}>
        <span className="ds-crest" style={{ background: `linear-gradient(145deg, ${team.bar}, ${team.bg})` }} aria-hidden="true" />
        {team.name}
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Link>
    </div>
  )
}

// ── quick actions (real routes only) ────────────────────────────────────────────────
const QUICK: ReadonlyArray<{ href: Route; label: string; Icon: LucideIcon; chat?: boolean }> = [
  { href: '/matches/predict', label: 'הצבעות', Icon: BarChart3 },
  { href: '/inbox', label: 'צ׳אט', Icon: MessageSquare, chat: true },
  { href: '/campaigns', label: 'קמפיינים', Icon: Flag },
  { href: '/square', label: 'הכיכר', Icon: Clapperboard },
  { href: '/stand/trips', label: 'טרמפים', Icon: Car },
]

export function DsQuickActions() {
  return (
    <nav className="ds-qa" aria-label="פעולות מהירות">
      {QUICK.map(({ href, label, Icon, chat }) => (
        <Link key={href} href={href} className="ds-qc">
          {chat ? (
            <Suspense fallback={null}>
              <ChatBadge />
            </Suspense>
          ) : null}
          <Icon size={21} strokeWidth={2} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  )
}

async function ChatBadge() {
  const count = await getUnreadCount()
  if (!count) return null
  return <span className="ds-qbadge">{count > 99 ? '99+' : count}</span>
}

// ── campaign hero (cinematic) ───────────────────────────────────────────────────────
export async function DsCampaignHero() {
  await connection()
  const campaigns = await getLiveCampaigns(1)
  const c = campaigns[0]
  if (!c) return null
  return (
    <Link href={`/campaigns/${c.id}` as Route} className="ds-camp" aria-label={`קמפיין: ${c.title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/onboarding/stadium.webp" alt="" className="ds-camp-bg" />
      <span className="ds-camp-ov" aria-hidden="true" />
      <span className="ds-camp-ct">
        <b className="ds-camp-kick">הקמפיין פעיל!</b>
        <span className="ds-camp-title">{c.title}</span>
        <span className="ds-camp-btn">
          לפרטי הקמפיין
          <Play size={12} className="fill-current" aria-hidden="true" />
        </span>
      </span>
    </Link>
  )
}

// ── square reels preview ────────────────────────────────────────────────────────────
export async function DsReels({ meId, teamId }: { meId: string; teamId: string }) {
  await connection()
  const clips = await getHotClips(meId, teamId, 4)
  if (!clips || clips.length === 0) return null
  return (
    <section className="ds-sec" aria-label="הכיכר">
      <div className="ds-sech">
        <h2 className="ds-sect">
          <span className="ds-sect-ic">
            <Play size={13} className="fill-current" aria-hidden="true" />
          </span>
          הכיכר
        </h2>
        <Link href="/square" className="ds-more">
          לכל הסרטונים
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
      </div>
      <div className="ds-reels">
        {clips.map((c) => (
          <Link key={c.id} href={`/square?c=${c.id}` as Route} className="ds-reel" aria-label="סרטון בכיכר">
            <ReelThumb clip={c} />
            <span className="ds-reel-g" aria-hidden="true" />
            <span className="ds-reel-views">
              <Play size={12} className="fill-current" aria-hidden="true" />
              {shortCount(c.views_count)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function ReelThumb({ clip }: { clip: Clip }) {
  if (!clip.url) return <span className="ds-reel-ph" aria-hidden="true" />
  if (clip.kind === 'video') {
    return <video src={`${clip.url}#t=0.1`} muted playsInline preload="metadata" className="ds-reel-media" aria-hidden="true" />
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={clip.url} alt="" className="ds-reel-media" loading="lazy" />
}
