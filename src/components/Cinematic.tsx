import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

interface CinematicProps {
  onComplete: () => void
}

export function Cinematic({ onComplete }: CinematicProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const container = containerRef.current!
      const content = container.querySelector('.cinematic-content')!

      const tl = gsap.timeline({ onComplete })

      // Smooth cinematic zoom into the city
      tl.to(content, {
        scale: 6,
        opacity: 0,
        filter: 'blur(20px)',
        duration: 1.6,
        ease: 'power3.inOut',
      })

      tl.to(
        container,
        {
          opacity: 0,
          duration: 0.6,
          onComplete,
        },
        '<0.6'
      )
    },
    { scope: containerRef, dependencies: [] }
  )

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#0a0a0a] flex items-center justify-center pointer-events-none"
    >
      <div className="cinematic-content text-center">
        <div className="w-px h-40 bg-gradient-to-b from-gold/40 to-transparent mb-6" />
        <h2 className="cinematic-title font-display text-3xl text-gold tracking-widest">
          LCB NAVIGATION TERMINAL
        </h2>
        <p className="font-mono text-xs text-ash tracking-widest mt-2">
          ESTABLISHING CONNECTION //
        </p>
      </div>
    </div>
  )
}
