'use client'
import { TrackCard } from './TrackCard'
import type { SpotifyTrack } from '@/lib/types'

export function PlaylistResults({ tracks }: { tracks: SpotifyTrack[] }) {
  if (tracks.length === 0) {
    return (
      <p className="text-white/70 text-center py-8">
        No tracks found for this combo — try a different mood or genre.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {tracks.map(track => (
        <TrackCard key={track.id} track={track} />
      ))}
    </div>
  )
}
