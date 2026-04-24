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
