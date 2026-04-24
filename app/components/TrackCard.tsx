'use client'
import Image from 'next/image'
import type { SpotifyTrack } from '@/lib/types'

function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function TrackCard({ track }: { track: SpotifyTrack }) {
  const albumImage = track.album.images[1]?.url ?? track.album.images[0]?.url
  const artist = track.artists.map(a => a.name).join(', ')

  return (
    <div className="flex items-center gap-4 rounded-xl bg-white/10 backdrop-blur-md p-3">
      {albumImage && (
        <Image
          src={albumImage}
          alt={track.album.name}
          width={56}
          height={56}
          sizes="56px"
          className="rounded-lg shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-white font-medium truncate">{track.name}</p>
        <p className="text-white/70 text-sm truncate">{artist}</p>
      </div>
      <span className="text-white/50 text-sm shrink-0">{formatDuration(track.duration_ms)}</span>
      <a
        href={track.external_urls.spotify}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 bg-[#1DB954] text-black text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-[#1ed760] transition-colors"
      >
        ▶ Spotify
      </a>
    </div>
  )
}
