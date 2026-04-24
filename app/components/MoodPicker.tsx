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
