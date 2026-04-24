'use client'
import { useState } from 'react'
import { MoodPicker } from './components/MoodPicker'
import { GenreTags } from './components/GenreTags'
import { GenerateButton } from './components/GenerateButton'
import { PlaylistResults } from './components/PlaylistResults'
import type { SpotifyTrack } from '@/lib/types'

export default function Home() {
  const [mood, setMood] = useState<string | null>(null)
  const [genres, setGenres] = useState<string[]>([])
  const [tracks, setTracks] = useState<SpotifyTrack[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleGenre(genre: string) {
    setGenres(prev =>
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    )
  }

  async function generate() {
    if (!mood) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/spotify/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood, genres }),
      })
      if (!res.ok) throw new Error('fetch_failed')
      const data = await res.json()
      setTracks(data.tracks ?? [])
    } catch {
      setError("Couldn't reach Spotify. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-linear-to-br from-[#6C63FF] to-[#FF6584] p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="text-center pt-8">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">MoodPlay</h1>
          <p className="text-white/70 mt-2">Pick a mood, get a playlist.</p>
        </header>

        <MoodPicker selected={mood} onSelect={setMood} />
        <GenreTags selected={genres} onToggle={toggleGenre} />
        <GenerateButton disabled={!mood} loading={loading} onClick={generate} />

        {error && (
          <p className="text-white text-center bg-white/10 rounded-xl py-4 px-6">{error}</p>
        )}

        {!error && tracks.length > 0 && <PlaylistResults tracks={tracks} />}
      </div>
    </main>
  )
}
