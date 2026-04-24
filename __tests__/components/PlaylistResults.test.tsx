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
