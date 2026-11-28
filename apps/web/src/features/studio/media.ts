'use client'
import { IMAGE_DEFAULT_SEC, type StudioClip } from './schema'

// Turning picked files into project segments, on the device only (object URLs never leave the phone until export).

export function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `id-${Math.random().toString(36).slice(2)}`
}

/** Probe one picked file into a segment. Returns null for a type we can't decode — never a fake clip (owner rule). */
export async function fileToClip(file: File): Promise<StudioClip | null> {
  if (file.type.startsWith('image/')) {
    const url = URL.createObjectURL(file)
    return { id: newId(), sourceId: newId(), kind: 'image', url, srcDuration: IMAGE_DEFAULT_SEC, inSec: 0, outSec: IMAGE_DEFAULT_SEC, speed: 1, filter: 'none' }
  }
  if (file.type.startsWith('video/')) {
    const url = URL.createObjectURL(file)
    const dur = await videoDuration(url)
    if (dur == null) {
      URL.revokeObjectURL(url)
      return null
    }
    return { id: newId(), sourceId: newId(), kind: 'video', url, srcDuration: dur, inSec: 0, outSec: dur, speed: 1, filter: 'none' }
  }
  return null
}

/** The real duration of a video object URL via a throwaway <video>, or null if the browser can't decode it. */
function videoDuration(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.muted = true
    const done = (d: number | null) => {
      v.onloadedmetadata = null
      v.onerror = null
      resolve(d)
    }
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) && v.duration > 0 ? v.duration : null)
    v.onerror = () => done(null)
    v.src = url
  })
}

/** Probe several files in order, dropping the ones we can't decode. */
export async function filesToClips(files: FileList | File[]): Promise<StudioClip[]> {
  const out: StudioClip[] = []
  for (const f of Array.from(files)) {
    const c = await fileToClip(f)
    if (c) out.push(c)
  }
  return out
}
