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
