# MoodPlay

Pick an emoji mood, optionally select up to 2 genres, and get a 20-track Spotify playlist — no login required.

## Setup

### 1. Create a Spotify App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Click **Create app**
3. Fill in any name and description; set the Redirect URI to `http://localhost:3000` (required by the form, not used by this app)
4. Select **Web API** under APIs used
5. Click **Save**
6. On the app page, click **Settings** → copy your **Client ID** and **Client Secret**

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```bash
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
```

Replace the placeholder values with the credentials from your Spotify app. This file is gitignored — never commit it.

### 3. Install dependencies and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

- Credentials stay server-side; the browser never sees them
- A fresh access token is fetched per request using the [Client Credentials](https://developer.spotify.com/documentation/web-api/tutorials/client-credentials-flow) flow — no user login needed
- Tracks are fetched from `/v1/search` using a query built from the selected mood and genres

## Running tests

```bash
npm test
```

## Tech stack

- Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4
- Spotify Web API (Client Credentials)
- Jest 30 + React Testing Library
