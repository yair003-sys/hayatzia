'use client'

import { useCallback, useRef, useState, type CSSProperties } from 'react'

/**
 * TikTok-style tap reactions for the live match room (owner 2026-12-05). Tapping an emoji sends a little burst of that
 * emoji floating up and fading. It's instant and local — no round trip — so rapid tapping feels great; broadcasting a
 * fan's reactions to everyone in the room is a later step (it needs a realtime broadcast policy).
 */
const EMOJI = ['🔥', '❤️', '⚽', '💪', '👏', '😤'] as const
type Floater = { id: number; emoji: string; x: number; dur: number; drift: number; rot: number }

export function TapReactions() {
  const [floaters, setFloaters] = useState<Floater[]>([])
  const nextId = useRef(0)

  const pop = useCallback((emoji: string) => {
    const count = 2 + Math.floor(Math.random() * 2) // 2–3 per tap
    const batch: Floater[] = Array.from({ length: count }, () => ({
      id: nextId.current++,
      emoji,
      x: 50 + (Math.random() * 44 - 22),
      dur: 1500 + Math.random() * 900,
      drift: Math.random() * 60 - 30,
      rot: Math.random() * 40 - 20,
    }))
    setFloaters((f) => [...f.slice(-40), ...batch])
    for (const b of batch) {
      window.setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== b.id)), b.dur + 60)
    }
  }, [])

  return (
    <div className="tap-reactions">
      <div className="tap-floaters" aria-hidden="true">
        {floaters.map((f) => (
          <span
            key={f.id}
            className="tap-float"
            style={{ left: `${f.x}%`, animationDuration: `${f.dur}ms`, '--drift': `${f.drift}px`, '--rot': `${f.rot}deg` } as CSSProperties}
          >
            {f.emoji}
          </span>
        ))}
      </div>
      <div className="tap-bar" role="group" aria-label="תגובות מהירות">
        {EMOJI.map((e) => (
          <button key={e} type="button" className="tap-btn" onClick={() => pop(e)} aria-label={`שליחת ${e}`}>
            {e}
          </button>
        ))}
      </div>
    </div>
  )
}
