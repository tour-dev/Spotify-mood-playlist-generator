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
        new Response(JSON.stringify({ tracks: { items: [mockTrack] } }), { status: 200 })
      )
    const res = await POST(makeRequest({ mood: '😊', genres: ['pop', 'jazz'] }))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.tracks).toHaveLength(1)
    expect(body.tracks[0].id).toBe('track1')
  })

  it('returns 400 for an invalid request body', async () => {
    const req = new Request('http://localhost/api/spotify/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not-json',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toBe('invalid_request')
  })

  it('uses mood defaultGenre when no genres selected', async () => {
    let capturedUrl = ''
    jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'tok', token_type: 'Bearer' }), { status: 200 })
      )
      .mockImplementationOnce(async (url: RequestInfo | URL) => {
        capturedUrl = url.toString()
        return new Response(JSON.stringify({ tracks: { items: [mockTrack] } }), { status: 200 })
      })
    await POST(makeRequest({ mood: '😊', genres: [] }))
    expect(capturedUrl).toContain('/v1/search')
    expect(capturedUrl).toContain('pop')
  })
})
