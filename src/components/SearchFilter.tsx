import { useState } from 'react'
import type { District } from '@/types'

type Shield = 1 | 2 | 3

const SHIELD_OPTIONS: { value: Shield; label: string }[] = [
  { value: 1, label: 'Canto I – III (Safe)' },
  { value: 2, label: 'Canto I – VI' },
  { value: 3, label: 'Full Unredacted Access' },
]

const FILTER_PILLS: { label: string; value: string }[] = [
  { label: 'All (26)', value: 'all' },
  { label: 'LCB Route', value: 'route' },
  { label: 'Classified', value: 'classified' },
]

interface SearchFilterProps {
  query: string
  spoilerLevel: Shield
  filter: string
  districts: District[]
  onChange: (next: { query?: string; spoilerLevel?: Shield; filter?: string }) => void
}

export function SearchFilter({
  query,
  spoilerLevel,
  filter,
  districts,
  onChange,
}: SearchFilterProps) {
  const [shieldOpen, setShieldOpen] = useState(false)
  const shieldLabel = SHIELD_OPTIONS.find((o) => o.value === spoilerLevel)?.label

  const routeCount = districts.filter((d) => d.lcbStopOrder != null).length
  const classifiedCount = districts.filter((d) => d.status === 'classified').length

  const pillActive = (value: string) => filter === value

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end">
      <div className="flex flex-col sm:flex-row gap-3 w-full">
        <div className="flex-1 relative">
          <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ash text-xs pointer-events-none font-mono">
            [SEARCH]
          </div>
          <input
            className="input-terminal w-full pl-8 pr-3 py-1.5 rounded-none"
            placeholder="district / wing / syndicate"
            value={query}
            onChange={(e) => onChange({ query: e.target.value })}
          />
        </div>
        <div className="relative w-full sm:w-64">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShieldOpen(!shieldOpen)
            }}
            className="flex items-center justify-between w-full input-terminal pl-3 pr-3 py-1.5 text-xs font-mono text-offwhite hover:border-gold transition"
          >
            <span>{shieldLabel}</span>
            <span className="text-ash">▼</span>
          </button>
          {shieldOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-charcoal border border-ash/30 z-10 flex flex-col">
              {SHIELD_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  onClick={() => {
                    setShieldOpen(false)
                    onChange({ spoilerLevel: o.value })
                  }}
                  className="px-3 py-2 text-left text-xs font-mono hover:bg-gold/10 hover:text-gold border-b border-ash/10 last:border-0"
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 w-full">
        {FILTER_PILLS.map((pill) => {
          let extra = ''
          if (pill.value === 'route') extra = ` (${routeCount})`
          if (pill.value === 'classified') extra = ` (${classifiedCount})`
          return (
            <button
              key={pill.value}
              onClick={() => onChange({ filter: pill.value })}
              className={`filter-pill ${pillActive(pill.value) ? 'active' : ''}`}
            >
              {pill.label}{extra}
            </button>
          )
        })}
      </div>
    </div>
  )
}
