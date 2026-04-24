import { NextResponse } from 'next/server'
import { getMoodByEmoji } from '@/lib/moodMap'

export async function POST(request: Request) {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'spotify_config_missing' }, { status: 500 })
  }

  let mood: string
  let genres: string[]
  try {
    const body = await request.json()
    mood = body.mood
    genres = Array.isArray(body.genres) ? body.genres : []
  } catch {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400 })
  }
  const moodEntry = getMoodByEmoji(mood)

  if (!moodEntry) {
    return NextResponse.json({ error: 'invalid_mood' }, { status: 400 })
  }

  const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
    },
    body: 'grant_type=client_credentials',
  })

  if (!tokenRes.ok) {
    return NextResponse.json({ error: 'spotify_auth_failed' }, { status: 500 })
  }

  const { access_token } = await tokenRes.json()
  const seedGenres: string[] = genres?.length > 0 ? genres.slice(0, 2) : [moodEntry.defaultGenre]

  const params = new URLSearchParams({
    seed_genres: seedGenres.join(','),
    target_valence: String(moodEntry.valence),
    target_energy: String(moodEntry.energy),
    target_tempo: String(moodEntry.tempo),
    limit: '20',
  })

  const recRes = await fetch(`https://api.spotify.com/v1/recommendations?${params}`, {
    headers: { Authorization: `Bearer ${access_token}` },
  })

  if (!recRes.ok) {
    return NextResponse.json({ error: 'spotify_fetch_failed' }, { status: 502 })
  }

  const { tracks } = await recRes.json()
  return NextResponse.json({ tracks })
}
