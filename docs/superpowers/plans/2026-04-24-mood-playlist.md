# MoodPlay Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page Next.js web app where users pick an emoji mood and optional genres to get a 20-track Spotify playlist displayed in-app.

**Architecture:** A Next.js 14 App Router project where a `'use client'` page component manages state and POSTs to a Route Handler at `/api/spotify/recommendations`. The Route Handler fetches a Spotify client-credentials token server-side, calls the Spotify Recommendations API, and returns the track list. No database, no user auth.

**Tech Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Jest, React Testing Library

---

## File Map

```
app/
├── layout.tsx                         ← metadata, Inter font, body wrapper
├── page.tsx                           ← 'use client' — state + fetch orchestration
├── globals.css                        ← Tailwind directives (unchanged from scaffold)
└── components/
    ├── MoodPicker.tsx                 ← 15-emoji grid, single-select
    ├── GenreTags.tsx                  ← 18-genre pills, max 2 selectable
    ├── GenerateButton.tsx             ← disabled + spinner states
    ├── PlaylistResults.tsx            ← renders track list or empty message
    └── TrackCard.tsx                  ← album art, title, artist, duration, Spotify link
app/api/spotify/recommendations/
└── route.ts                           ← POST handler: token fetch + recommendations
lib/
├── types.ts                           ← SpotifyTrack interface
└── moodMap.ts                         ← MOODS[], GENRES[], getMoodByEmoji()
next.config.ts                         ← modify: add i.scdn.co to remotePatterns
.env.local                             ← SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET
__tests__/
├── lib/moodMap.test.ts
├── api/recommendations.test.ts
└── components/
    ├── MoodPicker.test.tsx
    ├── GenreTags.test.tsx
    ├── GenerateButton.test.tsx
    ├── TrackCard.test.tsx
    └── PlaylistResults.test.tsx
jest.config.ts
jest.setup.ts
```

> **Note on `page.tsx`:** The spec lists this as a "server component" but it requires `useState` for mood/genre/tracks/loading/error state, so it must be a `'use client'` component.

---

## Task 1: Scaffold Next.js project

**Files:**
- Create: project root (all scaffold files)
- Create: `jest.config.ts`
- Create: `jest.setup.ts`
- Create: `.env.local`

- [ ] **Step 1: Scaffold the Next.js app**

Run from `/Users/lano/Projects/Apps/demo-project`:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
```
When prompted: accept all defaults. If asked about `src/` directory: **No**. If asked about import alias: keep `@/*`.

- [ ] **Step 2: Install Jest and React Testing Library**

```bash
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event ts-jest @types/jest
```

- [ ] **Step 3: Create `jest.config.ts`**

```typescript
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  testEnvironment: 'jsdom',
  setupFilesAfterFramework: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}

export default createJestConfig(config)
```

- [ ] **Step 4: Create `jest.setup.ts`**

```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Add test script to `package.json`**

In `package.json`, ensure the `scripts` section includes:
```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 6: Create `.env.local`**

```bash
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
```

> To get credentials: go to https://developer.spotify.com/dashboard → create an app → copy Client ID and Client Secret. No redirect URI needed for client credentials flow.

- [ ] **Step 7: Verify scaffold compiles**

```bash
npm run build
```
Expected: build succeeds (may show a "no pages found" warning — ignore it).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js project with Jest"
```

---

## Task 2: Types (`lib/types.ts`)

**Files:**
- Create: `lib/types.ts`
- Create: `__tests__/lib/types.test.ts` (type-level only, no runtime test needed)

This file has no logic to test — it's pure TypeScript interfaces. We define it early so all subsequent files can import from it.

- [ ] **Step 1: Create `lib/types.ts`**

```typescript
export interface SpotifyTrack {
  id: string
  name: string
  duration_ms: number
  external_urls: {
    spotify: string
  }
  album: {
    name: string
    images: { url: string; width: number; height: number }[]
  }
  artists: { name: string }[]
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/types.ts
git commit -m "feat: add SpotifyTrack type"
```

---

## Task 3: Mood map (`lib/moodMap.ts`)

**Files:**
- Create: `lib/moodMap.ts`
- Create: `__tests__/lib/moodMap.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/lib/moodMap.test.ts`:

```typescript
import { MOODS, GENRES, getMoodByEmoji } from '@/lib/moodMap'

describe('MOODS', () => {
  it('contains exactly 15 entries', () => {
    expect(MOODS).toHaveLength(15)
  })

  it('each mood has valid valence and energy between 0 and 1', () => {
    MOODS.forEach(({ emoji, valence, energy }) => {
      expect(valence).toBeGreaterThanOrEqual(0)
      expect(valence).toBeLessThanOrEqual(1)
      expect(energy).toBeGreaterThanOrEqual(0)
      expect(energy).toBeLessThanOrEqual(1)
    })
  })

  it('each mood has a positive tempo', () => {
    MOODS.forEach(({ tempo }) => {
      expect(tempo).toBeGreaterThan(0)
    })
  })

  it('each mood has a non-empty defaultGenre', () => {
    MOODS.forEach(({ defaultGenre }) => {
      expect(defaultGenre.length).toBeGreaterThan(0)
    })
  })
})

describe('GENRES', () => {
  it('contains exactly 18 genres', () => {
    expect(GENRES).toHaveLength(18)
  })
})

describe('getMoodByEmoji', () => {
  it('returns the correct mood for a known emoji', () => {
    const mood = getMoodByEmoji('😊')
    expect(mood).toBeDefined()
    expect(mood?.label).toBe('Happy')
    expect(mood?.valence).toBe(0.85)
    expect(mood?.energy).toBe(0.75)
    expect(mood?.tempo).toBe(120)
    expect(mood?.defaultGenre).toBe('pop')
  })

  it('returns undefined for an unknown emoji', () => {
    expect(getMoodByEmoji('🐉')).toBeUndefined()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/lib/moodMap.test.ts
```
Expected: FAIL — `Cannot find module '@/lib/moodMap'`

- [ ] **Step 3: Create `lib/moodMap.ts`**

```typescript
export interface MoodEntry {
  emoji: string
  label: string
  valence: number
  energy: number
  tempo: number
  defaultGenre: string
}

export const MOODS: MoodEntry[] = [
  { emoji: '😊', label: 'Happy',       valence: 0.85, energy: 0.75, tempo: 120, defaultGenre: 'pop' },
  { emoji: '😢', label: 'Sad',         valence: 0.15, energy: 0.25, tempo: 70,  defaultGenre: 'indie' },
  { emoji: '😤', label: 'Angry',       valence: 0.20, energy: 0.90, tempo: 150, defaultGenre: 'metal' },
  { emoji: '😌', label: 'Calm',        valence: 0.60, energy: 0.25, tempo: 75,  defaultGenre: 'ambient' },
  { emoji: '🥳', label: 'Hype',        valence: 0.90, energy: 0.95, tempo: 140, defaultGenre: 'pop' },
  { emoji: '😴', label: 'Sleepy',      valence: 0.45, energy: 0.10, tempo: 60,  defaultGenre: 'ambient' },
  { emoji: '😎', label: 'Cool',        valence: 0.65, energy: 0.55, tempo: 100, defaultGenre: 'hip-hop' },
  { emoji: '🥺', label: 'Tender',      valence: 0.50, energy: 0.20, tempo: 72,  defaultGenre: 'soul' },
  { emoji: '😍', label: 'Romantic',    valence: 0.75, energy: 0.40, tempo: 85,  defaultGenre: 'r&b' },
  { emoji: '🤔', label: 'Pensive',     valence: 0.35, energy: 0.35, tempo: 90,  defaultGenre: 'jazz' },
  { emoji: '😶', label: 'Numb',        valence: 0.30, energy: 0.30, tempo: 80,  defaultGenre: 'indie' },
  { emoji: '🔥', label: 'Intense',     valence: 0.50, energy: 0.95, tempo: 160, defaultGenre: 'rock' },
  { emoji: '💔', label: 'Heartbroken', valence: 0.10, energy: 0.20, tempo: 65,  defaultGenre: 'blues' },
  { emoji: '🌙', label: 'Nocturnal',   valence: 0.40, energy: 0.45, tempo: 88,  defaultGenre: 'lo-fi' },
  { emoji: '⚡', label: 'Electric',    valence: 0.70, energy: 0.98, tempo: 155, defaultGenre: 'electronic' },
]

export const GENRES: string[] = [
  'pop', 'rock', 'hip-hop', 'jazz', 'classical', 'electronic',
  'r&b', 'indie', 'metal', 'lo-fi', 'latin', 'soul', 'punk',
  'blues', 'reggae', 'country', 'funk', 'ambient',
]

export function getMoodByEmoji(emoji: string): MoodEntry | undefined {
  return MOODS.find(m => m.emoji === emoji)
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- __tests__/lib/moodMap.test.ts
```
Expected: PASS — 6 tests pass.

- [ ] **Step 5: Commit**

```bash
git add lib/moodMap.ts __tests__/lib/moodMap.test.ts
git commit -m "feat: add mood map config and tests"
```

---

## Task 4: Route Handler (`app/api/spotify/recommendations/route.ts`)

**Files:**
- Create: `app/api/spotify/recommendations/route.ts`
- Create: `__tests__/api/recommendations.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/api/recommendations.test.ts`:

```typescript
/**
 * @jest-environment node
 */
import { POST } from '@/app/api/spotify/recommendations/route'

const mockTrack = {
  id: 'track1',
  name: 'Test Track',
  duration_ms: 210000,
  external_urls: { spotify: 'https://open.spotify.com/track/track1' },
  album: {
    name: 'Test Album',
    images: [{ url: 'https://i.scdn.co/image/test', width: 300, height: 300 }],
  },
  artists: [{ name: 'Test Artist' }],
}

function makeRequest(body: object) {
  return new Request('http://localhost/api/spotify/recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('POST /api/spotify/recommendations', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      SPOTIFY_CLIENT_ID: 'test-client-id',
      SPOTIFY_CLIENT_SECRET: 'test-client-secret',
    }
  })

  afterEach(() => {
    process.env = originalEnv
    jest.restoreAllMocks()
  })

  it('returns 500 when env vars are missing', async () => {
    delete process.env.SPOTIFY_CLIENT_ID
    const res = await POST(makeRequest({ mood: '😊', genres: [] }))
    expect(res.status).toBe(500)
    const body = await res.json()
    expect(body.error).toBe('spotify_config_missing')
  })

  it('returns 400 for an unknown mood emoji', async () => {
    const res = await POST(makeRequest({ mood: '🐉', genres: [] }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toBe('invalid_mood')
  })

  it('returns 500 when Spotify token fetch fails', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(null, { status: 401 })
    )
    const res = await POST(makeRequest({ mood: '😊', genres: [] }))
    expect(res.status).toBe(500)
    const body = await res.json()
    expect(body.error).toBe('spotify_auth_failed')
  })

  it('returns 502 when recommendations fetch fails', async () => {
    jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'tok', token_type: 'Bearer' }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(null, { status: 429 })
      )
    const res = await POST(makeRequest({ mood: '😊', genres: ['pop'] }))
    expect(res.status).toBe(502)
    const body = await res.json()
    expect(body.error).toBe('spotify_fetch_failed')
  })

  it('returns tracks on success with user-selected genres', async () => {
    jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'tok', token_type: 'Bearer' }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ tracks: [mockTrack] }), { status: 200 })
      )
    const res = await POST(makeRequest({ mood: '😊', genres: ['pop', 'jazz'] }))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.tracks).toHaveLength(1)
    expect(body.tracks[0].id).toBe('track1')
  })

  it('uses mood defaultGenre as seed when no genres selected', async () => {
    let capturedUrl = ''
    jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'tok', token_type: 'Bearer' }), { status: 200 })
      )
      .mockImplementationOnce(async (url: RequestInfo | URL) => {
        capturedUrl = url.toString()
        return new Response(JSON.stringify({ tracks: [mockTrack] }), { status: 200 })
      })
    await POST(makeRequest({ mood: '😊', genres: [] }))
    expect(capturedUrl).toContain('seed_genres=pop')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- __tests__/api/recommendations.test.ts
```
Expected: FAIL — `Cannot find module '@/app/api/spotify/recommendations/route'`

- [ ] **Step 3: Create `app/api/spotify/recommendations/route.ts`**

```typescript
import { NextResponse } from 'next/server'
import { getMoodByEmoji } from '@/lib/moodMap'

export async function POST(request: Request) {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'spotify_config_missing' }, { status: 500 })
  }

  const { mood, genres } = await request.json()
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- __tests__/api/recommendations.test.ts
```
Expected: PASS — 6 tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/api/spotify/recommendations/route.ts __tests__/api/recommendations.test.ts
git commit -m "feat: add Spotify recommendations route handler"
```

---

## Task 5: TrackCard component

**Files:**
- Create: `app/components/TrackCard.tsx`
- Create: `__tests__/components/TrackCard.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/TrackCard.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import { TrackCard } from '@/app/components/TrackCard'
import type { SpotifyTrack } from '@/lib/types'

const mockTrack: SpotifyTrack = {
  id: '1',
  name: 'Bohemian Rhapsody',
  duration_ms: 354000,
  external_urls: { spotify: 'https://open.spotify.com/track/1' },
  album: {
    name: 'A Night at the Opera',
    images: [
      { url: 'https://i.scdn.co/image/large', width: 640, height: 640 },
      { url: 'https://i.scdn.co/image/medium', width: 300, height: 300 },
    ],
  },
  artists: [{ name: 'Queen' }],
}

describe('TrackCard', () => {
  it('renders the track name', () => {
    render(<TrackCard track={mockTrack} />)
    expect(screen.getByText('Bohemian Rhapsody')).toBeInTheDocument()
  })

  it('renders the artist name', () => {
    render(<TrackCard track={mockTrack} />)
    expect(screen.getByText('Queen')).toBeInTheDocument()
  })

  it('renders formatted duration', () => {
    render(<TrackCard track={mockTrack} />)
    expect(screen.getByText('5:54')).toBeInTheDocument()
  })

  it('renders a link to Spotify', () => {
    render(<TrackCard track={mockTrack} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', 'https://open.spotify.com/track/1')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('joins multiple artist names with a comma', () => {
    const multi = {
      ...mockTrack,
      artists: [{ name: 'Artist A' }, { name: 'Artist B' }],
    }
    render(<TrackCard track={multi} />)
    expect(screen.getByText('Artist A, Artist B')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- __tests__/components/TrackCard.test.tsx
```
Expected: FAIL — `Cannot find module '@/app/components/TrackCard'`

- [ ] **Step 3: Create `app/components/TrackCard.tsx`**

```typescript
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- __tests__/components/TrackCard.test.tsx
```
Expected: PASS — 5 tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/components/TrackCard.tsx __tests__/components/TrackCard.test.tsx
git commit -m "feat: add TrackCard component"
```

---

## Task 6: PlaylistResults component

**Files:**
- Create: `app/components/PlaylistResults.tsx`
- Create: `__tests__/components/PlaylistResults.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/PlaylistResults.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import { PlaylistResults } from '@/app/components/PlaylistResults'
import type { SpotifyTrack } from '@/lib/types'

const makeTrack = (id: string, name: string): SpotifyTrack => ({
  id,
  name,
  duration_ms: 180000,
  external_urls: { spotify: `https://open.spotify.com/track/${id}` },
  album: { name: 'Album', images: [{ url: 'https://i.scdn.co/image/x', width: 300, height: 300 }] },
  artists: [{ name: 'Artist' }],
})

describe('PlaylistResults', () => {
  it('renders all track cards', () => {
    const tracks = [makeTrack('1', 'Song One'), makeTrack('2', 'Song Two')]
    render(<PlaylistResults tracks={tracks} />)
    expect(screen.getByText('Song One')).toBeInTheDocument()
    expect(screen.getByText('Song Two')).toBeInTheDocument()
  })

  it('shows empty message when tracks array is empty', () => {
    render(<PlaylistResults tracks={[]} />)
    expect(
      screen.getByText(/no tracks found for this combo/i)
    ).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- __tests__/components/PlaylistResults.test.tsx
```
Expected: FAIL — `Cannot find module '@/app/components/PlaylistResults'`

- [ ] **Step 3: Create `app/components/PlaylistResults.tsx`**

```typescript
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- __tests__/components/PlaylistResults.test.tsx
```
Expected: PASS — 2 tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/components/PlaylistResults.tsx __tests__/components/PlaylistResults.test.tsx
git commit -m "feat: add PlaylistResults component"
```

---

## Task 7: MoodPicker component

**Files:**
- Create: `app/components/MoodPicker.tsx`
- Create: `__tests__/components/MoodPicker.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/MoodPicker.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MoodPicker } from '@/app/components/MoodPicker'

describe('MoodPicker', () => {
  it('renders all 15 mood buttons', () => {
    render(<MoodPicker selected={null} onSelect={jest.fn()} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(15)
  })

  it('calls onSelect with the emoji when a mood is clicked', async () => {
    const onSelect = jest.fn()
    render(<MoodPicker selected={null} onSelect={onSelect} />)
    await userEvent.click(screen.getByTitle('Happy'))
    expect(onSelect).toHaveBeenCalledWith('😊')
  })

  it('applies selected styling to the active mood', () => {
    render(<MoodPicker selected="😊" onSelect={jest.fn()} />)
    const happyButton = screen.getByTitle('Happy')
    expect(happyButton.className).toContain('bg-white/30')
  })

  it('does not apply selected styling to unselected moods', () => {
    render(<MoodPicker selected="😊" onSelect={jest.fn()} />)
    const sadButton = screen.getByTitle('Sad')
    expect(sadButton.className).not.toContain('bg-white/30')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- __tests__/components/MoodPicker.test.tsx
```
Expected: FAIL — `Cannot find module '@/app/components/MoodPicker'`

- [ ] **Step 3: Create `app/components/MoodPicker.tsx`**

```typescript
'use client'
import { MOODS } from '@/lib/moodMap'

interface Props {
  selected: string | null
  onSelect: (emoji: string) => void
}

export function MoodPicker({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-white/80 text-sm font-semibold uppercase tracking-widest mb-3">
        How are you feeling?
      </h2>
      <div className="grid grid-cols-5 gap-3">
        {MOODS.map(({ emoji, label }) => (
          <button
            key={emoji}
            onClick={() => onSelect(emoji)}
            title={label}
            className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
              selected === emoji
                ? 'bg-white/30 scale-110 shadow-lg'
                : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <span className="text-2xl">{emoji}</span>
            <span className="text-white/70 text-xs">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- __tests__/components/MoodPicker.test.tsx
```
Expected: PASS — 4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/components/MoodPicker.tsx __tests__/components/MoodPicker.test.tsx
git commit -m "feat: add MoodPicker component"
```

---

## Task 8: GenreTags component

**Files:**
- Create: `app/components/GenreTags.tsx`
- Create: `__tests__/components/GenreTags.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/GenreTags.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GenreTags } from '@/app/components/GenreTags'

describe('GenreTags', () => {
  it('renders all 18 genre tags', () => {
    render(<GenreTags selected={[]} onToggle={jest.fn()} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(18)
  })

  it('calls onToggle with the genre when a tag is clicked', async () => {
    const onToggle = jest.fn()
    render(<GenreTags selected={[]} onToggle={onToggle} />)
    await userEvent.click(screen.getByText('pop'))
    expect(onToggle).toHaveBeenCalledWith('pop')
  })

  it('disables unselected tags when 2 are already selected', () => {
    render(<GenreTags selected={['pop', 'jazz']} onToggle={jest.fn()} />)
    const rockButton = screen.getByText('rock')
    expect(rockButton).toBeDisabled()
  })

  it('does not disable already-selected tags when 2 are selected', () => {
    render(<GenreTags selected={['pop', 'jazz']} onToggle={jest.fn()} />)
    expect(screen.getByText('pop')).not.toBeDisabled()
    expect(screen.getByText('jazz')).not.toBeDisabled()
  })

  it('applies selected styling to selected genres', () => {
    render(<GenreTags selected={['pop']} onToggle={jest.fn()} />)
    const popButton = screen.getByText('pop')
    expect(popButton.className).toContain('bg-white')
    expect(popButton.className).toContain('text-[#6C63FF]')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- __tests__/components/GenreTags.test.tsx
```
Expected: FAIL — `Cannot find module '@/app/components/GenreTags'`

- [ ] **Step 3: Create `app/components/GenreTags.tsx`**

```typescript
'use client'
import { GENRES } from '@/lib/moodMap'

interface Props {
  selected: string[]
  onToggle: (genre: string) => void
}

export function GenreTags({ selected, onToggle }: Props) {
  return (
    <div>
      <h2 className="text-white/80 text-sm font-semibold uppercase tracking-widest mb-3">
        Genre <span className="font-normal normal-case">(optional, up to 2)</span>
      </h2>
      <div className="flex flex-wrap gap-2">
        {GENRES.map(genre => {
          const isSelected = selected.includes(genre)
          const isDisabled = !isSelected && selected.length >= 2
          return (
            <button
              key={genre}
              onClick={() => !isDisabled && onToggle(genre)}
              disabled={isDisabled}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                isSelected
                  ? 'bg-white text-[#6C63FF]'
                  : isDisabled
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {genre}
            </button>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- __tests__/components/GenreTags.test.tsx
```
Expected: PASS — 5 tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/components/GenreTags.tsx __tests__/components/GenreTags.test.tsx
git commit -m "feat: add GenreTags component"
```

---

## Task 9: GenerateButton component

**Files:**
- Create: `app/components/GenerateButton.tsx`
- Create: `__tests__/components/GenerateButton.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/GenerateButton.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GenerateButton } from '@/app/components/GenerateButton'

describe('GenerateButton', () => {
  it('renders "Generate Playlist" when not loading', () => {
    render(<GenerateButton disabled={false} loading={false} onClick={jest.fn()} />)
    expect(screen.getByText('Generate Playlist')).toBeInTheDocument()
  })

  it('renders loading text when loading is true', () => {
    render(<GenerateButton disabled={false} loading={true} onClick={jest.fn()} />)
    expect(screen.getByText(/finding tracks/i)).toBeInTheDocument()
  })

  it('is disabled when disabled prop is true', () => {
    render(<GenerateButton disabled={true} loading={false} onClick={jest.fn()} />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('is disabled when loading is true', () => {
    render(<GenerateButton disabled={false} loading={true} onClick={jest.fn()} />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('calls onClick when clicked and not disabled', async () => {
    const onClick = jest.fn()
    render(<GenerateButton disabled={false} loading={false} onClick={onClick} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const onClick = jest.fn()
    render(<GenerateButton disabled={true} loading={false} onClick={onClick} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- __tests__/components/GenerateButton.test.tsx
```
Expected: FAIL — `Cannot find module '@/app/components/GenerateButton'`

- [ ] **Step 3: Create `app/components/GenerateButton.tsx`**

```typescript
'use client'

interface Props {
  disabled: boolean
  loading: boolean
  onClick: () => void
}

export function GenerateButton({ disabled, loading, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full py-4 rounded-2xl font-bold text-lg transition-all bg-white text-[#6C63FF] disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shadow-lg"
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <span className="animate-spin inline-block w-5 h-5 border-2 border-[#6C63FF] border-t-transparent rounded-full" />
          Finding tracks...
        </span>
      ) : (
        'Generate Playlist'
      )}
    </button>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- __tests__/components/GenerateButton.test.tsx
```
Expected: PASS — 6 tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/components/GenerateButton.tsx __tests__/components/GenerateButton.test.tsx
git commit -m "feat: add GenerateButton component"
```

---

## Task 10: Page (`app/page.tsx`)

**Files:**
- Modify: `app/page.tsx` (replace scaffold default content)

No unit test for the page — its logic is tested through the component and route handler tests above. We verify it works manually in Task 12.

- [ ] **Step 1: Replace `app/page.tsx`**

```typescript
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
    <main className="min-h-screen bg-gradient-to-br from-[#6C63FF] to-[#FF6584] p-6">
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
```

- [ ] **Step 2: Run full test suite to ensure nothing broke**

```bash
npm test
```
Expected: All tests pass.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: add main page with mood/genre/generate flow"
```

---

## Task 11: Layout, config, and env setup

**Files:**
- Modify: `app/layout.tsx`
- Modify: `next.config.ts`

- [ ] **Step 1: Update `app/layout.tsx`**

Replace the contents of `app/layout.tsx`:

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MoodPlay',
  description: 'Pick a mood, get a Spotify playlist.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 2: Update `next.config.ts` to allow Spotify CDN images**

Replace the contents of `next.config.ts`:

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.scdn.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
}

export default nextConfig
```

- [ ] **Step 3: Verify `.env.local` has real credentials**

Open `.env.local` and confirm `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` contain actual values from your Spotify Developer Dashboard (https://developer.spotify.com/dashboard). The app will not work without real credentials.

- [ ] **Step 4: Run full test suite**

```bash
npm test
```
Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx next.config.ts
git commit -m "feat: configure layout, metadata, and Spotify image CDN"
```

---

## Task 12: Smoke test

- [ ] **Step 1: Start the dev server**

```bash
npm run dev
```
Expected: Server starts on `http://localhost:3000`

- [ ] **Step 2: Verify the golden path in a browser**

Open `http://localhost:3000` and check:
1. Purple-pink gradient background renders
2. 15 emoji mood buttons visible in a grid
3. 18 genre pill tags visible below
4. "Generate Playlist" button is disabled (greyed out)
5. Click an emoji → button becomes active
6. Click "Generate Playlist" → spinner appears
7. After ~1-2s, 20 track cards appear with album art, name, artist, duration, and "▶ Spotify" links
8. Each "▶ Spotify" link opens the correct track on `open.spotify.com` in a new tab
9. Change the mood/genre selection and click Generate again → results update

- [ ] **Step 3: Verify the empty result edge case**

There is no easy manual way to force 0 results from Spotify, but confirm the error state works by temporarily breaking the route handler URL (change the URL in `route.ts` to an invalid endpoint), generating, and confirming the error message appears. Revert afterwards.

- [ ] **Step 4: Run final test suite**

```bash
npm test
```
Expected: All tests pass.

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: MoodPlay - mood-based Spotify playlist app complete"
```
