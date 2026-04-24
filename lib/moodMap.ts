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
