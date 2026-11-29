import { useCallback } from 'react'
import type { District } from '@/types'

interface DistrictIndexProps {
  districts: District[]
  selectedId: number | null
  onSelect: (id: number) => void
  className?: string
}

export function DistrictIndex({
  districts,
  selectedId,
  onSelect,
  className,
}: DistrictIndexProps) {
  const handleSelect = useCallback(
    (id: number) => {
      onSelect(id)
    },
    [onSelect]
  )

  return (
    <nav
      className={`limbus-card w-full max-w-md p-3 corner-bracket-red tl pointer-events-auto ${className ?? ''}`}
      aria-label="Districts"
    >
      <div className="grid grid-cols-9 gap-2 w-full">
        {districts.map((d) => {
          const letter = String.fromCharCode(64 + d.id)
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => handleSelect(d.id)}
              aria-pressed={selectedId === d.id}
              className="index-btn"
            >
              {letter}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
