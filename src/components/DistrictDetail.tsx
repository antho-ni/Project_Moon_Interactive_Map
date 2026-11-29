import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import type { DistrictImage, DistrictLore } from '@/types'
import DistrictSeal from './DistrictSeal'

gsap.registerPlugin()

interface DistrictDetailProps {
  district: DistrictLore
  onClose: () => void
}

function WikiImage({ src, caption }: { src: string; caption: string }) {
  const [errored, setErrored] = useState(false)
  return (
    <figure className="relative w-full aspect-video rounded border border-line/30 overflow-hidden bg-[#0d0505]">
      {errored ? (
        <div className="flex flex-col items-center justify-center h-full p-4">
          <span className="font-mono text-[10px] text-ash mb-2">IMAGE UNAVAILABLE</span>
          <span className="font-mono text-[10px] text-ash/60">{caption}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={caption}
          className="w-full h-full object-cover"
          onError={() => setErrored(true)}
        />
      )}
      <figcaption className="absolute bottom-0 left-0 right-0 p-2 bg-[#0d0505]/90 backdrop-blur text-[10px] text-ash font-mono text-center">
        {caption}
      </figcaption>
    </figure>
  )
}

export function DistrictDetail({ district, onClose }: DistrictDetailProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const panel = panelRef.current
      if (!panel) return
      gsap.fromTo(
        panel,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }
      )
      const items = gsap.utils.toArray('.detail-reveal', panel)
      gsap.fromTo(
        items,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.06, ease: 'power2.out', delay: 0.1 }
      )
    },
    { scope: panelRef, dependencies: [] }
  )

  const chip = (label: string, value: string) => (
    <div className="detail-chip">
      <span className="detail-chip-label">{label}</span>
      <span className="detail-chip-value">{value}</span>
    </div>
  )

  const images = district.images ?? []

  return (
    <div ref={panelRef} className="district-detail fixed inset-0 z-50 bg-[#0d0505]/96 backdrop-blur-md flex flex-col pointer-events-auto">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-line/40 corner-bracket-red tl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gold rounded flex items-center justify-center">
            <span className="text-[#0d0505] font-bold text-xl">{district.letter}</span>
          </div>
          <div>
            <h2 className="limbus-title text-gold text-2xl tracking-widest">
              DISTRICT {district.id} — {district.wing.toUpperCase()}
            </h2>
            <p className="eyebrow text-xs">
              QUARTER: {district.quarter.charAt(0).toUpperCase() + district.quarter.slice(1)}  •  RING: {district.keyDetails.ring.toUpperCase()}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:text-gold transition font-mono text-xs text-ash"
        >
          [EXIT DISTRICT]
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Overview */}
        <div className="detail-reveal space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-gold uppercase tracking-wider">OVERVIEW</h3>
          </div>
          <p className="font-body text-sm text-offwhite/90 leading-relaxed">
            {district.overview}
          </p>
        </div>

        {/* District Gallery */}
        <div className="detail-reveal space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-gold uppercase tracking-wider">DISTRICT GALLERY</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {images.length > 0 ? (
              images.map((img: DistrictImage, i: number) => (
                <WikiImage key={i} src={img.url} caption={img.caption} />
              ))
            ) : (
              <DistrictSeal
                letter={district.letter}
                ring={district.keyDetails.ring}
                hazardLevel={district.keyDetails.hazardLevel}
              />
            )}
          </div>
        </div>

        {/* Key details chips */}
        <div className="detail-reveal">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-gold uppercase tracking-wider">DISTRICT DATA</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {chip('WING', district.wing)}
            {chip('LETTER', district.letter)}
            {chip('QUARTER', district.quarter.toUpperCase())}
            {chip('RING', district.keyDetails.ring.toUpperCase())}
            {chip('HAZARD', district.keyDetails.hazardLevel)}
            {chip('SINGULARITY', district.singularity)}
          </div>
        </div>

        {/* Sinners Present */}
        {district.sinners && district.sinners.length > 0 && (
          <div className="detail-reveal space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-px h-4 bg-gold" />
              <h3 className="font-display text-sm text-gold uppercase tracking-wider">SINNERS PRESENT</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {district.sinners.map((sinner) => (
                <figure key={sinner.id} className="relative w-full aspect-square rounded border border-line/30 overflow-hidden bg-[#0a0a0b] flex items-center justify-center">
                  <span className="font-mono text-[10px] text-gold text-center p-2">{sinner.name}</span>
                  <figcaption className="absolute bottom-0 left-0 right-0 p-1 bg-[#0d0505]/90 backdrop-blur text-[9px] text-ash font-mono text-center">
                    {sinner.affiliation || ''}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {/* Nest */}
        <div className="detail-reveal space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-gold uppercase tracking-wider">THE NEST</h3>
          </div>
          <p className="font-body text-sm text-offwhite/85 leading-relaxed">
            {district.nestDescription}
          </p>
        </div>

        {/* Backstreets */}
        <div className="detail-reveal space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-gold uppercase tracking-wider">THE BACKSTREETS</h3>
          </div>
          <p className="font-body text-sm text-offwhite/85 leading-relaxed">
            {district.backstreetsDescription}
          </p>
        </div>

        {/* Factions */}
        <div className="detail-reveal space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-gold uppercase tracking-wider">FACTIONS &amp; SYNDICATES</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {district.factions.map((faction) => (
              <span key={faction} className="faction-chip">
                {faction}
              </span>
            ))}
          </div>
        </div>

        {/* LCB Appearance */}
        <div className="detail-reveal space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-gold uppercase tracking-wider">LIMBUS COMPANY APPEARANCE</h3>
          </div>
          <p className="font-mono text-sm text-gold">
            {district.lcbAppearance}
          </p>
        </div>

        {/* Advisory */}
        <div className="detail-reveal space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-px h-4 bg-gold" />
            <h3 className="font-display text-sm text-crimson uppercase tracking-wider">SURVIVAL ADVISORY</h3>
          </div>
          <div className="hazard-block p-4 rounded border border-crimson/40 text-sm text-offwhite/90 leading-relaxed" style={{
            backgroundImage: 'repeating-linear-gradient(45deg, #ff3b3b15, #ff3b3b15 8px, transparent 8px, transparent 16px)',
          }}>
            {district.advisory}
          </div>
        </div>

        <div className="pt-12">
          <p className="text-[10px] text-ash font-mono uppercase tracking-wider">
            lcb navigation terminal // district intelligence // spoiler shield active
          </p>
        </div>
      </div>
    </div>
  )
}
