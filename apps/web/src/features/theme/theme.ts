/**
 * Theme store for the onefan design system (owner spec, 2026-11-29): light / dark / system.
 * The choice lives in localStorage; `data-theme` on <html> drives the `.ds` token layer (light is the base, an
 * explicit light/dark attribute overrides the device setting, and "system" removes the attribute so the media query
 * decides). A tiny inline script (THEME_SCRIPT) applies the stored choice before first paint to avoid a flash.
 */
export type Theme = 'light' | 'dark' | 'system'
export const THEME_KEY = 'onefan-theme'

export function readTheme(): Theme {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', theme)
}

const listeners = new Set<() => void>()

export function subscribeTheme(cb: () => void): () => void {
  listeners.add(cb)
  if (typeof window !== 'undefined') window.addEventListener('storage', cb)
  return () => {
    listeners.delete(cb)
    if (typeof window !== 'undefined') window.removeEventListener('storage', cb)
  }
}

export function setTheme(theme: Theme): void {
  try {
    if (theme === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* storage blocked — the in-memory apply below still takes effect for this session */
  }
  applyTheme(theme)
  listeners.forEach((l) => l())
}

/** Runs inline before first paint (rendered in the root layout) so the stored theme is applied with no flash. */
export const THEME_SCRIPT =
  "(function(){try{var t=localStorage.getItem('onefan-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();"
