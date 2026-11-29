import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import type { DistrictLore } from '@/types'
import DistrictSeal from './DistrictSeal'

type Shield = 1 | 2 | 3

type Tab = 'overview' | 'factions' | 'logs'

function shouldRedact(level: number, shield: Shield) {
  return level > shield
}

interface RedactedBlockProps {
  text: string
  level: number
  shield: Shield
}

function RedactedBlock({ text, level, shield }: RedactedBlockProps) {
  const barRef = useRef<HTMLDivElement>(null)
  const redact = shouldRedact(level, shield)

  useGSAP(
    () => {
      if (!redact) return
      const bar = barRef.current
      if (!bar) return
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: 'left center',
          duration: 0.25,
          ease: 'power2.out',
        }
      )
    },
    { dependencies: [redact] }
  )

  if (!redact) return <span className="text-offwhite font-sans text-sm leading-relaxed">{text}</span>

  return (
    <span className="flex items-center gap-1.5">
      <span className="font-mono text-[10px] text-crimson">[REDACTED]</span>
      <div className="redact-wrapper h-[0.9em] min-w-[6em]">
        <div ref={barRef} className="redacted-bar">
          ████████████████████████████████████
        </div>
      </div>
    </span>
  )
}

interface DossierPanelProps {
  district: DistrictLore | null
  spoilerLevel: Shield
  onClose: () => void
  onEnterDistrict: () => void
}

export function DossierPanel({ district, spoilerLevel, onClose, onEnterDistrict }: DossierPanelProps) {
  if (!district) return null

  const panelRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState<Tab>('overview')

  const redactAdvisory = shouldRedact(district.spoilerLevel, spoilerLevel)
  const redactFactions = shouldRedact(district.spoilerLevel, spoilerLevel)

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  useGSAP(
    () => {
      const panel = panelRef.current
      if (!panel) return
      gsap.fromTo(
        panel,
        { y: isMobile ? '100%' : '100%', opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }
      )
      const items = contentRef.current ? gsap.utils.toArray('.dossier-reveal', contentRef.current) : []
      gsap.fromTo(
        items,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.06, ease: 'power2.out', delay: 0.1 }
      )
    },
    { scope: panelRef, dependencies: [district, tab] }
  )

  if (!district) return null

  const ringLabel = district.keyDetails.ring.charAt(0).toUpperCase() + district.keyDetails.ring.slice(1)

  const hazardColor =
    district.keyDetails.hazardLevel === 'EXTREME HAZARD' ? 'status-visited' :
    district.keyDetails.hazardLevel === 'WARNING' ? 'status-known' :
    district.keyDetails.hazardLevel === 'REDACTED' ? 'status-classified' : 'status-known'

  return (
    <div
      ref={panelRef}
      className={`dossier-panel backdrop-blur-md bg-charcoal/85 border border-ash/30 z-30 flex flex-col shadow-[0_0_24px_rgba(0,0,0,0.6)] transition-all duration-300 ${
        isMobile
          ? 'fixed bottom-0 left-0 right-0 h-[48%] w-full border-t-0 rounded-t-none'
          : 'fixed top-0 right-0 h-full w-[400px] border-l-0 rounded-none'
      }`}
    >
      <div className="p-4 border-b border-ash/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-gold rounded-full" />
          <h2 className="dossier-title cinzel text-sm text-offwhite uppercase tracking-wider">
            INTELLIGENCE DOSSIER
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onClose}
            className="p-1.5 hover:text-gold transition font-mono text-[10px] text-ash"
          >
            [CLOSE]
          </button>
          <button
            onClick={onEnterDistrict}
            className="p-1.5 hover:text-gold transition font-mono text-[10px] text-gold border border-gold/30"
          >
            [ENTER]
          </button>
        </div>
      </div>

      {/* Telemetry header */}
      <div className="p-4 border-b border-ash/20 bg-charcoal/40">
        <div className="flex items-center justify-between mb-2">
          <span className="cinzel text-xs text-gold font-bold uppercase">{`DISTRICT ${district.id}`}</span>
          <span className={`status-badge ${hazardColor}`}>{district.keyDetails.hazardLevel.toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-ash">WING</span>
          <span className="cinzel text-xs text-offwhite">{district.wing.toUpperCase()}</span>
          <span className="font-mono text-[10px] text-ash">RING</span>
          <span className="font-mono text-[10px] text-gold">{ringLabel}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-ash/20">
        {['OVERVIEW', 'FACTIONS &amp; THREATS', 'LCB LOGS'].map((label) => {
          const value = label === 'OVERVIEW' ? 'overview' : label === 'FACTIONS & THREATS' ? 'factions' : 'logs'
          const active = tab === value
          return (
            <button
              key={label}
              onClick={() => setTab(value)}
              className={`tab-btn px-4 py-3 font-mono text-[10px] uppercase tracking-widest transition border-b-2 ${
                active
                  ? 'border-gold text-gold bg-gold/10'
                  : 'border-transparent text-ash hover:border-ash/40 hover:text-offwhite'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div ref={contentRef} className="dossier-scroll flex-1 overflow-y-auto p-4">
        {tab === 'overview' && (
          <>
            <div className="dossier-reveal mb-5">
              <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-1.5">SINGULARITY / INDUSTRY</div>
              <RedactedBlock text={district.singularity} level={district.spoilerLevel} shield={spoilerLevel} />
            </div>

            <div className="dossier-reveal mb-5">
              <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-1.5">SUMMARY</div>
              <RedactedBlock text={district.overview} level={district.spoilerLevel} shield={spoilerLevel} />
            </div>

            {district.images && district.images.length > 0 ? (
              <div className="dossier-reveal mb-5 space-y-2">
                <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-2">DISTRICT GALLERY</div>
                <div className="grid grid-cols-2 gap-2">
                  {district.images.map((img, i) => (
                    <figure
                      key={i}
                      className="relative w-full aspect-[4/3] rounded border border-line/30 overflow-hidden bg-[#0a0a0b]"
                    >
                      <img
                        src={img.url}
                        alt={img.caption}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                      <figcaption className="absolute bottom-0 left-0 right-0 p-1 bg-[#0d0505]/90 backdrop-blur text-[9px] text-ash font-mono text-center">
                        {img.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ) : (
              <div className="dossier-reveal mb-5 space-y-2">
                <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-2">DISTRICT GALLERY</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <DistrictSeal
                    letter={district.letter}
                    ring={district.keyDetails.ring}
                    hazardLevel={district.keyDetails.hazardLevel}
                  />
                </div>
              </div>
            )}

            <div className="dossier-reveal mb-5">
              <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-1.5">LIMBUS COMPANY APPEARANCE</div>
              <span className="font-mono text-xs text-gold">{district.lcbAppearance}</span>
            </div>

            {district.sinners && district.sinners.length > 0 && (
              <div className="dossier-reveal mb-5 space-y-2">
                <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-2">SINNERS PRESENT</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {district.sinners.map((sinner) => (
                    <figure key={sinner.id} className="relative w-full aspect-video rounded border border-line/30 overflow-hidden bg-[#0a0a0b] flex items-center justify-center">
                      <span className="font-mono text-[10px] text-gold text-center p-2">{sinner.name}</span>
                      <figcaption className="absolute bottom-0 left-0 right-0 p-1 bg-[#0d0505]/90 backdrop-blur text-[9px] text-ash font-mono text-center">
                        {sinner.affiliation || ''}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'factions' && (
          <>
            <div className="dossier-reveal mb-5">
              <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-1.5">KEY FACTIONS &amp; SYNDICATES</div>
              <div className="flex flex-wrap gap-1.5 mb-1">
                {district.factions.map((faction) => (
                  <span key={faction} className="faction-chip">
                    {faction}
                  </span>
                ))}
              </div>
              {redactFactions && (
                <p className="mt-2 font-mono text-[10px] text-crimson">Faction data above spoiler threshold — REDACTED</p>
              )}
            </div>

            <div className="dossier-reveal">
              <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-1.5">BACKSTREETS SURVIVAL ADVISORY</div>
              <div
                className={`hazard-block p-3 rounded border ${redactAdvisory ? 'border-crimson/40' : 'border-gold/30'}`}
                style={{
                  background: redactAdvisory
                    ? 'repeating-linear-gradient(45deg, #9E1B1B15, #9E1B1B15 8px, transparent 8px, transparent 16px)'
                    : 'repeating-linear-gradient(45deg, #D4AF3715, #D4AF3715 8px, transparent 8px, transparent 16px)',
                }}
              >
                <RedactedBlock text={district.advisory} level={district.spoilerLevel} shield={spoilerLevel} />
              </div>
            </div>
          </>
        )}

        {tab === 'logs' && (
          <>
            <div className="dossier-reveal mb-5">
              <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-1.5">LCB BUS ROUTE LOG — MEPHISTOPHELES</div>
              <div className="font-mono text-xs text-offwhite/80 leading-relaxed">
                {district.lcbAppearance !== 'Mentioned' && district.lcbAppearance !== 'Classified'
                  ? `Stop logged. Wing: ${district.wing}. Singularity: ${district.singularity}. Appearance: ${district.lcbAppearance}.\n\nTransit vector logged. ETA to next waypoint: classified.\n\n— Dante, Hand of the LCB`
                  : `No LCB Bus route transit recorded for this district. Not a scheduled stop on the Mephistopheles line.`}
              </div>
            </div>

            <div className="dossier-reveal">
              <div className="font-mono text-[10px] text-ash uppercase tracking-wider mb-1.5">SPOILER SHIELD STATUS</div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px]">CURRENT FILTER</span>
                <span className={`font-mono text-xs ${spoilerLevel === 1 ? 'text-gold' : spoilerLevel === 2 ? 'text-offwhite' : 'text-crimson'}`}>
                  {spoilerLevel === 1 ? 'CANTO I–III (SAFE)' : spoilerLevel === 2 ? 'CANTO I–VI' : 'FULL UNREDACTED'}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="p-3 border-t border-ash/20 text-[9px] text-ash font-mono uppercase tracking-wider">
        lcb navigation terminal // lcd intranet // spoiler shield active
      </div>
    </div>
  )
}
