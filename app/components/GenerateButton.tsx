'use client'

interface Props {
  disabled: boolean
  loading: boolean
  onClick: () => void
}

export function GenerateButton({ disabled, loading, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full py-4 rounded-2xl font-bold text-lg transition-all bg-white text-[#6C63FF] disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shadow-lg"
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <span className="animate-spin inline-block w-5 h-5 border-2 border-[#6C63FF] border-t-transparent rounded-full" />
          Finding tracks...
        </span>
      ) : (
        'Generate Playlist'
      )}
    </button>
  )
}
