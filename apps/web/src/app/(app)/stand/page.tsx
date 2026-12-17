import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import { getSessionProfile } from '@/features/profile/server/queries'
import { getLeague } from '@/features/matches/server/queries'
import { getFanCard, getMyPhotos } from '@/features/me/server/queries'
import { DsCampaignHero, DsHeader, DsQuickActions, DsReels, DsUserRow } from '@/features/home/components/ds/home-top'
import { NextMatchCard, RatingsAndSongs, TripsTeaser, WallPreview } from '@/features/home/components/v2/sections'

export const metadata: Metadata = { title: { absolute: 'onefan' } }

// The home — redesigned on the design-system tokens (.ds, light + dark; owner spec 2026-11-29). The new top sections
// are fully wired; the existing match/wall/trips/ratings sections are kept below (in their .home2 scope) so no content
// is lost while the rest migrates.
export default function Page() {
  return (
    <div className="ds ds-home">
      <Suspense fallback={<HomeSkeleton />}>
        <Home />
      </Suspense>
    </div>
  )
}

async function Home() {
  const s = await getSessionProfile()
  if (s.status !== 'ready') return <h1 className="t-page">onefan</h1>
  const league = await getLeague()
  const season = league?.league.season ?? null
  const [card, photos] = await Promise.all([getFanCard(s.userId, s.team.id, season), getMyPhotos(s.userId)])
  const { team } = s
  return (
    <>
      <DsHeader userId={s.userId} />
      <DsUserRow nick={s.nick} avatarUrl={photos.avatarUrl} team={team} points={card?.points ?? 0} birthday={s.birthdayToday} />
      <section className="of-welcome" aria-labelledby="of-welcome-title">
        <div className="of-welcome-content">
          <span className="of-eyebrow">ONEFAN</span>
          <h1 id="of-welcome-title">כל אוהדי הכדורגל.<br />במקום אחד.</h1>
          <p>המשחקים, הקולות והרגעים של האוהדים.</p>
          <Link href="/matches" className="of-welcome-cta">למרכז המשחקים</Link>
        </div>
      </section>
      <DsQuickActions />
      <div className="home2">
        <div className="h2-main">
          <Suspense fallback={<div className="skeleton h-56 rounded-[22px]" aria-hidden="true" />}>
            <NextMatchCard team={team} />
          </Suspense>
        </div>
      </div>
      <main className="ds-home-main">
        <Suspense fallback={<div className="skeleton h-[150px] rounded-[18px]" aria-hidden="true" />}>
          <DsCampaignHero />
        </Suspense>
        <Suspense fallback={<div className="skeleton h-44 rounded-2xl" aria-hidden="true" />}>
          <DsReels meId={s.userId} teamId={team.id} />
        </Suspense>
      </main>
      <div className="home2">
        <main className="h2-main">
          <Suspense fallback={<div className="skeleton h-40 rounded-2xl" aria-hidden="true" />}>
            <WallPreview clubShort={team.short} />
          </Suspense>
          <Suspense fallback={<div className="skeleton h-24 rounded-2xl" aria-hidden="true" />}>
            <TripsTeaser team={team} userId={s.userId} />
          </Suspense>
          <Suspense fallback={<div className="skeleton h-28 rounded-2xl" aria-hidden="true" />}>
            <RatingsAndSongs team={team} userId={s.userId} />
          </Suspense>
        </main>
      </div>
    </>
  )
}

function HomeSkeleton() {
  return (
    <div className="ds-home-main pt-4" aria-hidden="true">
      <div className="skeleton h-14 rounded-2xl" />
      <div className="skeleton h-[150px] rounded-[18px]" />
      <div className="skeleton h-44 rounded-2xl" />
      <div className="skeleton h-56 rounded-[22px]" />
    </div>
  )
}
