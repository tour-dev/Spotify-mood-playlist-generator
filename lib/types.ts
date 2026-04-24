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
