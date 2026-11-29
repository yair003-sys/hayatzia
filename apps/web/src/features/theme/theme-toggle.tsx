'use client'

import { useSyncExternalStore } from 'react'
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { type Theme, readTheme, setTheme, subscribeTheme } from './theme'

const OPTIONS: ReadonlyArray<{ value: Theme; label: string; Icon: LucideIcon }> = [
  { value: 'light', label: 'בהיר', Icon: Sun },
  { value: 'dark', label: 'כהה', Icon: Moon },
  { value: 'system', label: 'מכשיר', Icon: Monitor },
]

/** Light / dark / system segmented control. Reads the store with useSyncExternalStore (no hydration flash). */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => 'system' as Theme)
  return (
    <div className="ds-seg" role="radiogroup" aria-label="ערכת נושא">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          className="ds-seg-btn"
          onClick={() => setTheme(value)}
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  )
}
