'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Suspense } from 'react'
import { Home, MessageSquare, Plus, Shield, Users, type LucideIcon } from 'lucide-react'
import type { Route } from 'next'

type Tab = { href: Route; labelKey: string; icon: LucideIcon; main?: boolean }

/** Owner, 2026-11-29 (design-system home): five tabs matching the onefan mockup — home · chat · create (centre) ·
 *  community · profile. "Create" is the raised middle button and goes to the Square (where posts are made). */
export const TABS: readonly Tab[] = [
  { href: '/stand', labelKey: 'home', icon: Home },
  { href: '/inbox', labelKey: 'chat', icon: MessageSquare },
  { href: '/square', labelKey: 'create', icon: Plus, main: true },
  { href: '/stand/hub', labelKey: 'community', icon: Users },
  { href: '/me', labelKey: 'profile', icon: Shield },
]

/** The home (/stand) matches only exactly, so its many sub-routes (/stand/wall, /stand/hub, …) don't all light it up;
 *  every other tab matches itself or a child path. */
export function activeTab(pathname: string): Route | null {
  return TABS.find((t) => pathname === t.href || (t.href !== '/stand' && pathname.startsWith(`${t.href}/`)))?.href ?? null
}

/** Pure view: the same markup is the static shell (no active tab) and the live bar. A floating rectangle of tiles,
 *  each an icon over its Hebrew label; "create", in the middle, is the raised purple button. */
function TabBarView({ active }: { active: Route | null }) {
  const t = useTranslations('nav')
  return (
    <nav aria-label={t('main')} className="tb-pill">
      <ul>
        {TABS.map(({ href, labelKey, icon: Icon, main }) => {
          const on = active === href
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={on ? 'page' : undefined}
                data-main={main ? '' : undefined}
                className="tb-link"
              >
                <span className="tb-icon">
                  <Icon aria-hidden className="size-[1.25rem]" strokeWidth={main ? 2.4 : 2} />
                </span>
                <span className="tb-label">{t(labelKey)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function LiveTabBar() {
  return <TabBarView active={activeTab(usePathname())} />
}

/** The pathname is request data on dynamic routes, so the live bar streams in over an identical static shell. */
export function TabBar() {
  return (
    <Suspense fallback={<TabBarView active={null} />}>
      <LiveTabBar />
    </Suspense>
  )
}
