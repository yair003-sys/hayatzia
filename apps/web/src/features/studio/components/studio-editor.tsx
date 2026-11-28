'use client'
import { useCallback, useEffect, useReducer, useRef, useState, type ChangeEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, Copy, Pause, Play, Plus, Redo2, Scissors, Trash2, Undo2 } from 'lucide-react'
import { clipAt, MAX_STUDIO_CLIPS, MIN_SEG_SEC, segDuration, totalDuration, type StudioClip } from '../schema'
import { canRedo, canUndo, initStudio, studioReducer } from '../timeline'
import { filesToClips, newId } from '../media'

const fmt = (s: number) => {
  const t = Math.max(0, Math.round(s))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export function StudioEditor() {
  // A fixed project id at init (newId() calls crypto, which is rejected during prerender); clips get ids on the client.
  const [studio, dispatch] = useReducer(studioReducer, undefined, () => initStudio({ id: 'draft', clips: [] }))
  const clips = studio.present.clips
  const total = totalDuration(clips)

  const [sel, setSel] = useState<string | null>(null)
  const [head, setHead] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [busy, setBusy] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const active = clips.length ? clipAt(clips, Math.min(head, Math.max(0, total - 0.01))) : null
  const activeClip = active ? clips[active.index]! : null

  // ── pick media ──────────────────────────────────────────────────────────────
  const onPick = useCallback(async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setBusy(true)
    const added = await filesToClips(files)
    if (added.length) dispatch({ type: 'add', clips: added })
    setBusy(false)
    e.target.value = ''
  }, [])

  // ── preview playback: a wall-clock playhead that drives one <video>, swapping src per segment ──
  useEffect(() => {
    if (!playing || clips.length === 0) return
    let raf = 0
    const anchorWall = performance.now()
    const anchorHead = head >= total ? 0 : head
    let lastIndex = -1
    const tick = () => {
      const h = anchorHead + (performance.now() - anchorWall) / 1000
      if (h >= total) {
        setHead(total)
        setPlaying(false)
        videoRef.current?.pause()
        return
      }
      setHead(h)
      const at = clipAt(clips, h)
      const v = videoRef.current
      if (at && v) {
        const clip = clips[at.index]!
        if (at.index !== lastIndex) {
          lastIndex = at.index
          if (clip.kind === 'video') {
            if (!v.src.endsWith(clip.url)) v.src = clip.url
            v.playbackRate = clip.speed
            try {
              v.currentTime = clip.inSec + at.offset * clip.speed
            } catch {
              /* seek before metadata — the paused-sync effect will catch up */
            }
            void v.play().catch(() => {})
          } else {
            v.pause()
          }
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // head is captured once as the anchor; re-running on every head change would restart the loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, clips, total])

  // While paused, show the exact frame under the playhead.
  useEffect(() => {
    if (playing) return
    const v = videoRef.current
    if (!v || !activeClip || activeClip.kind !== 'video' || !active) return
    if (!v.src.endsWith(activeClip.url)) v.src = activeClip.url
    v.playbackRate = activeClip.speed
    const target = activeClip.inSec + active.offset * activeClip.speed
    const seek = () => {
      try {
        v.currentTime = target
      } catch {
        /* not ready */
      }
    }
    if (v.readyState >= 1) seek()
    else v.addEventListener('loadedmetadata', seek, { once: true })
  }, [head, playing, activeClip, active])

  const togglePlay = () => {
    if (clips.length === 0) return
    setPlaying((p) => !p)
  }

  const selClip = sel ? clips.find((c) => c.id === sel) ?? null : null
  const selIndex = sel ? clips.findIndex((c) => c.id === sel) : -1

  const doSplit = () => {
    const target = selClip ?? activeClip
    if (!target) return
    const a = clipAt(clips, head)
    if (!a || clips[a.index]!.id !== target.id) return
    const atSrc = target.inSec + a.offset * target.speed
    dispatch({ type: 'split', id: target.id, atSrc, newId: newId() })
  }

  return (
    <div className="studio">
      <header className="st-top">
        <Link href="/square" className="st-icon" aria-label="חזרה לכיכר">
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
        <b className="st-title">עורך הסרטונים</b>
        <div className="st-top-end">
          <button className="st-icon" onClick={() => dispatch({ type: 'undo' })} disabled={!canUndo(studio)} aria-label="בטל">
            <Undo2 className="size-5" aria-hidden="true" />
          </button>
          <button className="st-icon" onClick={() => dispatch({ type: 'redo' })} disabled={!canRedo(studio)} aria-label="בצע שוב">
            <Redo2 className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="st-stage">
        {clips.length === 0 ? (
          <button className="st-empty" onClick={() => fileRef.current?.click()} disabled={busy}>
            <Plus className="size-8" aria-hidden="true" />
            <b>{busy ? 'טוען…' : 'בחר סרטונים ותמונות'}</b>
            <span>עד {MAX_STUDIO_CLIPS} קטעים · וידאו ותמונות</span>
          </button>
        ) : (
          <div className="st-screen">
            <video
              ref={videoRef}
              playsInline
              className={`st-media filt-${activeClip?.filter ?? 'none'}`}
              hidden={activeClip?.kind === 'image'}
            />
            {activeClip?.kind === 'image' && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activeClip.url} alt="" className={`st-media filt-${activeClip.filter}`} />
            )}
            <button className="st-play" onClick={togglePlay} aria-label={playing ? 'השהה' : 'נגן'}>
              {playing ? <Pause className="size-7 fill-current" aria-hidden="true" /> : <Play className="size-7 fill-current" aria-hidden="true" />}
            </button>
            <span className="st-time" dir="ltr">{fmt(head)} / {fmt(total)}</span>
          </div>
        )}
      </div>

      {clips.length > 0 && (
        <>
          <div className="st-toolbar">
            <ToolBtn icon={<Scissors className="size-5" />} label="פיצול" onClick={doSplit} disabled={!activeClip} />
            <ToolBtn icon={<Copy className="size-5" />} label="שכפול" onClick={() => sel && dispatch({ type: 'duplicate', id: sel, newId: newId() })} disabled={!sel || clips.length >= MAX_STUDIO_CLIPS} />
            <ToolBtn icon={<Trash2 className="size-5" />} label="מחיקה" onClick={() => { if (sel) { dispatch({ type: 'remove', id: sel }); setSel(null) } }} disabled={!sel} />
            <ToolBtn icon={<Plus className="size-5" />} label="הוספה" onClick={() => fileRef.current?.click()} disabled={clips.length >= MAX_STUDIO_CLIPS || busy} />
          </div>

          <Timeline
            clips={clips}
            total={total}
            head={head}
            sel={sel}
            onSeek={(t) => { setPlaying(false); setHead(t) }}
            onSelect={(id, start) => { setSel(id); setPlaying(false); setHead(start) }}
            onTrim={(id, inSec, outSec) => dispatch({ type: 'trim', id, inSec, outSec })}
            onMove={(from, to) => dispatch({ type: 'reorder', from, to })}
            selIndex={selIndex}
          />
        </>
      )}

      <input ref={fileRef} type="file" accept="video/*,image/*" multiple hidden onChange={onPick} />
    </div>
  )
}

function ToolBtn({ icon, label, onClick, disabled }: { icon: ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button className="st-tool" onClick={onClick} disabled={disabled}>
      {icon}
      <span>{label}</span>
    </button>
  )
}

// ── timeline ────────────────────────────────────────────────────────────────────
function Timeline({
  clips,
  total,
  head,
  sel,
  selIndex,
  onSeek,
  onSelect,
  onTrim,
  onMove,
}: {
  clips: StudioClip[]
  total: number
  head: number
  sel: string | null
  selIndex: number
  onSeek: (t: number) => void
  onSelect: (id: string, start: number) => void
  onTrim: (id: string, inSec: number, outSec: number) => void
  onMove: (from: number, to: number) => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)

  const seekFromX = (clientX: number) => {
    const el = trackRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    // RTL: the track starts on the right, so measure from the right edge.
    const frac = Math.min(1, Math.max(0, (r.right - clientX) / r.width))
    onSeek(frac * total)
  }

  // Drag a trim handle of the selected clip. side 'in' moves the start, 'out' moves the end.
  const dragHandle = (clip: StudioClip, side: 'in' | 'out') => (e: ReactPointerEvent) => {
    e.stopPropagation()
    const el = trackRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const secPerPx = (total / r.width) * clip.speed // timeline px → source seconds
    const start0 = clip.inSec
    const end0 = clip.outSec
    const x0 = e.clientX
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => {
      const dSrc = (x0 - ev.clientX) * secPerPx // RTL: leftward drag = forward in time
      if (side === 'in') onTrim(clip.id, Math.min(start0 + dSrc, end0 - MIN_SEG_SEC), end0)
      else onTrim(clip.id, start0, Math.max(end0 + dSrc, start0 + MIN_SEG_SEC))
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  // Cumulative start time of each clip on the timeline (pure — no reassigned closure variable).
  const starts = clips.map((_, i) => clips.slice(0, i).reduce((n, c) => n + segDuration(c), 0))

  return (
    <div className="st-tl">
      <div className="st-tl-track" ref={trackRef} onPointerDown={(e) => seekFromX(e.clientX)}>
        {clips.map((c, i) => {
          const w = total > 0 ? (segDuration(c) / total) * 100 : 0
          const on = c.id === sel
          return (
            <div
              key={c.id}
              className={`st-clip${on ? ' st-clip-on' : ''}`}
              style={{ width: `${w}%` }}
              onPointerDown={(e) => { e.stopPropagation(); onSelect(c.id, starts[i]!) }}
            >
              <Thumb clip={c} />
              <span className="st-clip-dur">{fmt(segDuration(c))}</span>
              {on && <span className="st-handle st-handle-in" onPointerDown={dragHandle(c, 'in')} />}
              {on && <span className="st-handle st-handle-out" onPointerDown={dragHandle(c, 'out')} />}
            </div>
          )
        })}
        <span className="st-playhead" style={{ insetInlineStart: `${total > 0 ? (head / total) * 100 : 0}%` }} aria-hidden="true" />
      </div>
      {sel && (
        <div className="st-reorder">
          <button className="st-mini" onClick={() => selIndex > 0 && onMove(selIndex, selIndex - 1)} disabled={selIndex <= 0}>הזז →</button>
          <button className="st-mini" onClick={() => selIndex < clips.length - 1 && onMove(selIndex, selIndex + 1)} disabled={selIndex < 0 || selIndex >= clips.length - 1}>← הזז</button>
        </div>
      )}
    </div>
  )
}

function Thumb({ clip }: { clip: StudioClip }) {
  if (clip.kind === 'image') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={clip.url} alt="" className="st-thumb" />
  }
  return <video src={`${clip.url}#t=${clip.inSec.toFixed(2)}`} muted playsInline preload="metadata" className="st-thumb" />
}
