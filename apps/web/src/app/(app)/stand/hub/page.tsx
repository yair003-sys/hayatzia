import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { Suspense } from 'react'
import { CalendarDays, Car, ChevronLeft, HeartHandshake, Music, Shirt } from 'lucide-react'
import {
  ActivityTiles,
  ChatSection,
  FanFavoritesSection,
  FansOfWeekSection,
  HomeHeader,
  HotSection,
  MiniTableSection,
  PlayersSection,
  Skel,
  StoriesSection,
  StoriesSkeleton,
} from '@/features/home/components/sections'
import { nextClubFixture } from '@/features/home/schema'
import { displayTeam } from '@/features/matches/api-teams'
import { kickoffDay, kickoffTime } from '@/features/matches/format'
import { getLeague } from '@/features/matches/server/queries'
import { getSessionProfile } from '@/features/profile/server/queries'
import { teamAccent } from '@/features/stand-home/schema'
import { clubApiIds, getStandHome } from '@/features/stand-home/server/queries'
import { LoadError } from '@/components/load-error'
import { features } from '@/lib/flags'

export const metadata: Metadata = { title: { absolute: 'onefan' } }

export default function Page() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <Home />
    </Suspense>
  )
}

function HomeSkeleton() {
  return (
    <div className="hm space-y-4" aria-hidden="true">
      <div className="skeleton h-12 rounded-2xl" />
      <StoriesSkeleton />
      <div className="skeleton h-[66px] rounded-[18px]" />
      <div className="skeleton h-40 rounded-[22px]" />
    </div>
  )
}

/**
 * The home (redesign 2026-10-14, owner's sketch): header, stories, live tiles, next match, players in the fans' eyes,
 * hot in the Square, the club chat, a mini table and the fans of the week. Each section streams in its own <Suspense>
 * and always shows, in the sketch's order, with an empty state when there is no data yet (owner); only the next-match
 * card and the mini table are left out without a match or a table. The earlier home's other sections follow below.
 */
async function Home() {
  const s = await getSessionProfile()
  if (s.status !== 'ready') return <h1 className="t-page">onefan</h1>
  const { team, userId } = s
  const acc = teamAccent(team.bar)
  const theme = { '--t-acc': acc.accent, '--t-acc2': acc.accent2, '--t-rgb': acc.rgb, '--t-text': acc.text, '--t-on': acc.on } as CSSProperties
  return (
    <div className="sh hm space-y-4" style={theme}>
      <HomeHeader team={team} userId={userId} />
      <Suspense fallback={<StoriesSkeleton />}>
        <StoriesSection team={team} userId={userId} nick={s.nick} />
      </Suspense>
      <ActivityTiles team={team} />
      <Suspense fallback={<Skel h="h-[300px]" />}>
        <PlayersSection team={team} userId={userId} />
      </Suspense>
      <Suspense fallback={<Skel h="h-[150px]" />}>
        <FanFavoritesSection team={team} userId={userId} />
      </Suspense>
      <Suspense fallback={<Skel h="h-[210px]" />}>
        <HotSection team={team} userId={userId} nick={s.nick} />
      </Suspense>
      <Suspense fallback={<Skel h="h-[220px]" />}>
        <ChatSection team={team} />
      </Suspense>
      <Suspense fallback={<Skel h="h-[160px]" />}>
        <MiniTableSection team={team} />
      </Suspense>
      <Suspense fallback={<Skel h="h-[150px]" />}>
        <FansOfWeekSection team={team} />
      </Suspense>
      <Suspense fallback={<Skel h="h-44" />}>
        <StandHome />
      </Suspense>
    </div>
  )
}

const clock = () => Date.now()

/** A count whose read failed shows a dash (and the home offers "נסה שוב"), never a made-up 0. */
const shownCount = (n: number | null) => (n === null ? '—' : n)

/** The earlier home's sections that the sketch does not replace (live games, match day, trips, links, sample XI). */
async function StandHome() {
  const s = await getSessionProfile()
  if (s.status !== 'ready') return null
  const team = s.team
  // The live match, the next-match card and the match ticket all live on the home now (owner 2026-12-05) — the
  // community keeps only the fan/utility sections, so nothing appears on both screens. We still need the next match,
  // for the trips card's "next match" line and for the trips count.
  const plan = getLeague().then((league) => {
    const ids = clubApiIds(league, team.id)
    const next = league ? nextClubFixture(league.fixtures, ids, clock()) : null
    return { league, ids, next }
  })
  const [{ league, ids, next }, data] = await Promise.all([
    plan,
    getStandHome(
      team.id,
      s.userId,
      plan.then((p) => p.next?.id ?? null),
    ),
  ])
  const nameOf = (apiId: number) => displayTeam(apiId, league?.teams[String(apiId)]?.name)

  return (
    <div className="space-y-4">
      {features.rides && (
        <Link href="/stand/trips" className="sh-card">
          <span className="sh-card-h">
            <Car className="size-5" aria-hidden="true" />
            <b>נוסעים למשחק</b>
            <span className="sh-chip open">{shownCount(data.trips)} נסיעות</span>
            <ChevronLeft className="size-4 text-dim" aria-hidden="true" />
          </span>
          {next ? (
            <span className="sh-pv">
              <b>המשחק הבא:</b> {ids.includes(next.h) ? 'בבית' : 'בחוץ'} מול {nameOf(ids.includes(next.h) ? next.a : next.h).short} ·{' '}
              {kickoffDay(next.t)} {kickoffTime(next.t)}
            </span>
          ) : (
            <span className="sh-pv">אין משחק קרוב</span>
          )}
          <span className="sh-pv">מוצאים פרטנרים לנסיעה, ומתאמים בשיחה פרטית</span>
        </Link>
      )}

      <nav className="sh-tiles" aria-label="עוד">
        {features.events && (
          <Link href="/stand/events" className="sh-tile">
            <i aria-hidden="true"><CalendarDays className="size-5" strokeWidth={1.75} /></i>
            <b>אירועים</b>
            <span>{shownCount(data.events)} קרובים</span>
          </Link>
        )}
        {features.market && (
          <Link href="/stand/market" className="sh-tile">
            <i aria-hidden="true"><Shirt className="size-5" strokeWidth={1.75} /></i>
            <b>שוק אוהדים</b>
            <span>{shownCount(data.market)} מודעות</span>
          </Link>
        )}
        <Link href="/stand/chants" className="sh-tile">
          <i aria-hidden="true"><Music className="size-5" strokeWidth={1.75} /></i>
          <b>שירי הקהל</b>
          <span>{shownCount(data.chants)} שירים</span>
        </Link>
        {features.campaigns && (
          <Link href="/campaigns" className="sh-tile">
            <i aria-hidden="true"><HeartHandshake className="size-5" strokeWidth={1.75} /></i>
            <b>קמפיינים</b>
            <span>תרומות למטרה</span>
          </Link>
        )}
      </nav>
      {[
        ...(features.rides ? [data.trips] : []),
        ...(features.events ? [data.events] : []),
        ...(features.market ? [data.market] : []),
        data.chants,
      ].includes(null) && <LoadError compact />}
    </div>
  )
}
