import type { Metadata, Viewport } from 'next'
import { Frank_Ruhl_Libre, Heebo, Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { EnvBanner, shouldShowEnvBanner } from '@/components/env-banner'
import { OverflowGuard } from '@/components/overflow-guard'
import { env } from '@/lib/env'
import { DEFAULT_LOCALE, dirOf } from '@/i18n/config'
import { IntlProvider } from '@/i18n/components/intl-provider'
import { RegisterServiceWorker } from '@/features/pwa/register-sw'
import { THEME_SCRIPT } from '@/features/theme/theme'
import './globals.css'

const heebo = Heebo({ subsets: ['hebrew', 'latin'], weight: ['300', '400', '500', '600', '700'], variable: '--font-heebo', display: 'swap' })
// The onefan wordmark and numbers (brand guide: Inter). Hebrew text is Heebo.
const inter = Inter({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-inter', display: 'swap' })
// Serif for the fan's name on their card — a weightier, "match-programme" feel (profile redesign, 2026-10-31).
const frank = Frank_Ruhl_Libre({ subsets: ['hebrew', 'latin'], weight: ['700', '900'], variable: '--font-frank', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'onefan', template: '%s · onefan' },
  description: 'onefan: קהילת אוהדי ליגת העל',
  applicationName: 'onefan',
  appleWebApp: { capable: true, title: 'onefan', statusBarStyle: 'black-translucent' },
  icons: {
    icon: [
      { url: '/icons/logo.svg?v=onefan2', type: 'image/svg+xml' },
      { url: '/icons/favicon-32.png?v=onefan2', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png?v=onefan2',
  },
}

export const viewport: Viewport = {
  themeColor: '#09090b',
  colorScheme: 'dark',
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Israel-first: the shell renders statically in Hebrew (no per-request cookie read, so the static-shell model and
  // Cache Components stay intact). The whole i18n pipeline is wired and the catalogues are loaded; turning on dynamic
  // per-viewer locale switching is its own later stage (it makes the relevant routes dynamic).
  return (
    <html lang={DEFAULT_LOCALE} dir={dirOf(DEFAULT_LOCALE)} className={`${heebo.variable} ${inter.variable} ${frank.variable}`}>
      <body className="min-h-dvh">
        {/* Apply the stored light/dark choice before first paint (design system). No-op until a .ds screen renders. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <IntlProvider>
          <EnvBanner />
          {shouldShowEnvBanner(env.NEXT_PUBLIC_APP_ENV) && <OverflowGuard />}
          <RegisterServiceWorker />
          {children}
          <Analytics />
          <SpeedInsights />
        </IntlProvider>
      </body>
    </html>
  )
}
