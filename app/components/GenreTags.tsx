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
