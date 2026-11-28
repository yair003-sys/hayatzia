import type { Metadata } from 'next'
import { StudioEditor } from '@/features/studio/components/studio-editor'

export const metadata: Metadata = { title: 'עורך הסרטונים' }

// ONEFAN Video Studio (owner spec 2026-11-28), stage 1b. A full-screen editor overlay reached from the Square's
// create button. It edits a non-destructive project on the device; export + publish come in 1c/1d.
export default function Page() {
  return <StudioEditor />
}
