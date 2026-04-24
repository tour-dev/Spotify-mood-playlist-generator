# Mood-Based Playlist — Design Spec
**Date:** 2026-04-24  
**Stack:** Next.js 14+ (App Router), React, TypeScript, Tailwind CSS  
**Spotify API:** Client Credentials flow, Recommendations endpoint

---

## 1. Overview

A single-page web app where a user picks an emoji mood and optional genre tags, then receives a 20-track Spotify playlist matching that mood. No login required. The result is displayed in-app; each track has an "Open in Spotify" link.

---

## 2. Architecture & Data Flow

```
Browser (React Client Component)
  │
  │  POST /api/spotify/recommendations
  │  { mood: "😊", genres: ["pop", "jazz"] }
  │
  ▼
Next.js Route Handler  (server-side)
  │
  ├── 1. POST https://accounts.spotify.com/api/token
  │        (client_credentials grant)
  │        → access_token
  │
  └── 2. GET https://api.spotify.com/v1/recommendations
              ?seed_genres=pop,jazz
              &target_valence=0.9
              &target_energy=0.8
              &target_tempo=120
              &limit=20
              → Track[]

Browser renders 20 TrackCards
  └── "Open in Spotify" → https://open.spotify.com/track/:id
```

**Key constraints:**
- `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` stored in `.env.local`, never sent to the browser
- Fresh token fetched per request (no persistence, no DB)
- No user data stored anywhere
- `seed_genres` = user-selected genres (if any) + mood's `defaultGenre` as fallback when none selected; Spotify requires ≥ 1 seed

---

## 3. Spotify Integration

### Mood → Audio Feature Mapping (`lib/moodMap.ts`)

Each mood includes a `defaultGenre` used as the seed when the user selects no genres (Spotify's Recommendations endpoint requires at least 1 seed).

| Emoji | Mood | valence | energy | tempo | defaultGenre |
|-------|------|---------|--------|-------|--------------|
| 😊 | Happy | 0.85 | 0.75 | 120 | pop |
| 😢 | Sad | 0.15 | 0.25 | 70 | indie |
| 😤 | Angry | 0.20 | 0.90 | 150 | metal |
| 😌 | Calm | 0.60 | 0.25 | 75 | ambient |
| 🥳 | Hype | 0.90 | 0.95 | 140 | pop |
| 😴 | Sleepy | 0.45 | 0.10 | 60 | ambient |
| 😎 | Cool | 0.65 | 0.55 | 100 | hip-hop |
| 🥺 | Tender | 0.50 | 0.20 | 72 | soul |
| 😍 | Romantic | 0.75 | 0.40 | 85 | r&b |
| 🤔 | Pensive | 0.35 | 0.35 | 90 | jazz |
| 😶 | Numb | 0.30 | 0.30 | 80 | indie |
| 🔥 | Intense | 0.50 | 0.95 | 160 | rock |
| 💔 | Heartbroken | 0.10 | 0.20 | 65 | blues |
| 🌙 | Nocturnal | 0.40 | 0.45 | 88 | lo-fi |
| ⚡ | Electric | 0.70 | 0.98 | 155 | electronic |

### Genre Seeds

User selects up to **2 genres** from this list (must match Spotify's available genre seeds):

`pop · rock · hip-hop · jazz · classical · electronic · r&b · indie · metal · lo-fi · latin · soul · punk · blues · reggae · country · funk · ambient`

The route handler passes these directly as `seed_genres`. Spotify accepts up to 5 total seeds; using max 2 leaves headroom for future expansion.

### Playlist size
20 tracks per generation (`limit=20`).

---

## 4. UI Components & Page Structure

### Page states
```
[ Idle ]  →  [ Loading ]  →  [ Results ]
```

### File structure
```
app/
├── page.tsx                  ← root server component
├── layout.tsx                ← global font + metadata
└── components/
    ├── MoodPicker.tsx        ← 15-emoji grid, single-select
    ├── GenreTags.tsx         ← 18-genre pill tags, max 2 selectable
    ├── GenerateButton.tsx    ← disabled until mood selected, spinner on load
    ├── PlaylistResults.tsx   ← wraps the track list
    └── TrackCard.tsx         ← album art, title, artist, duration, Spotify link
app/api/spotify/
└── route.ts                  ← Route Handler: token + recommendations
lib/
└── moodMap.ts                ← mood → audio feature config
```

### User flow
1. Land on page — gradient background, emoji grid, genre pills, disabled Generate button
2. Select one mood emoji → button enables
3. Optionally select up to 2 genres
4. Click Generate → POST `/api/spotify/recommendations` → spinner shown
5. 20 TrackCards render below with album art, track name, artist, duration, and per-track "▶ Open in Spotify" button
6. Change mood/genre and regenerate — results replace previous list

### Visual style
- Fixed purple→pink gradient background (`from-[#6C63FF] to-[#FF6584]`)
- Track cards use `backdrop-blur` glassmorphism (`bg-white/10 backdrop-blur-md`)
- Tailwind CSS throughout

---

## 5. Error Handling

### Route Handler
| Scenario | Response |
|----------|----------|
| Spotify token fetch fails | `500 { error: "spotify_auth_failed" }` |
| Recommendations fetch fails (rate limit, bad seed) | `502 { error: "spotify_fetch_failed" }` |
| Missing env vars | `500` with descriptive message |

### Client-side
| Scenario | UI |
|----------|-----|
| Network / fetch error | Inline message: *"Couldn't reach Spotify. Try again."* |
| Empty results (0 tracks) | *"No tracks found for this combo — try a different mood or genre."* |

**Out of scope:** retry logic, rate-limit backoff, offline detection.

---

## 6. Out of Scope

- Spotify user login / OAuth
- Saving playlists to a user's Spotify account
- Playlist history or favourites
- Mobile app
- Any database or persistent storage
