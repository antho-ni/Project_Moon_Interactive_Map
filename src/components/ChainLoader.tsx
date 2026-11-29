import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

interface ChainLoaderProps {
  onComplete: () => void
}

const CHAIN_COUNT = 6
const LINKS_PER_CHAIN = 10

export function ChainLoader({ onComplete }: ChainLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const container = containerRef.current!
      const links = gsap.utils.toArray<HTMLElement>('.chain-link', container)

      gsap.set(links, { y: 0, rotation: 0, opacity: 1, scale: 1 })

      const tl = gsap.timeline({ onComplete })

      for (let chain = 0; chain < CHAIN_COUNT; chain++) {
        const chainLinks = links.filter((_, i) => Math.floor(i / LINKS_PER_CHAIN) === chain)
        const breakTime = chain * 0.15

        tl.to(
          chainLinks,
          {
            y: (_, i) => i * 40 + 100,
            rotation: () => (Math.random() - 0.5) * 120,
            x: () => (Math.random() - 0.5) * 80,
            scale: 0.8,
            opacity: 0.6,
            duration: 0.6,
            ease: 'power2.inOut',
            stagger: 0.03,
          },
          breakTime
        )
      }

      tl.to(
        links,
        {
          y: '+=200',
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          stagger: 0.02,
        },
        'breakEnd'
      )

      tl.to(
        container,
        {
          opacity: 0,
          duration: 0.5,
          onComplete,
        },
        'breakEnd+=0.4'
      )
    },
    { scope: containerRef, dependencies: [] }
  )

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#0d0505] flex flex-col items-center justify-center pointer-events-none"
    >
      <div className="flex items-center justify-center w-full h-full relative">
        <div className="absolute top-1/4 flex justify-center w-full gap-16">
          {[...Array(CHAIN_COUNT)].map((_, i) => (
            <div
              key={i}
              className="relative w-4 h-4 bg-gold rounded-full shadow-[0_0_15px_rgba(255,59,59,0.6)] animate-pulse-gold"
            >
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-1 bg-gold" />
            </div>
          ))}
        </div>

        <div className="absolute top-1/4 left-0 right-0 h-full flex justify-center items-start gap-12 px-8">
          {[...Array(CHAIN_COUNT)].map((_, ci) => (
            <div key={ci} className="flex flex-col items-center gap-1">
              {[...Array(LINKS_PER_CHAIN)].map((_, li) => (
                <div
                  key={li}
                  className="chain-link w-6 h-6 rounded-full border-2 border-gold bg-[#0d0505] shadow-[0_0_8px_rgba(255,59,59,0.4)]"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 flex flex-col items-center gap-4">
        <div className="w-px h-24 bg-gradient-to-b from-gold/60 to-transparent" />
        <h1 className="font-display text-4xl text-gold tracking-widest uppercase shadow-[0_0_20px_rgba(255,59,59,0.5)]">
          LCB NAVIGATION TERMINAL
        </h1>
        <p className="font-mono text-xs text-ash tracking-widest uppercase">
          cd intranet // boot sequence // chain integrity check
        </p>
      </div>
    </div>
  )
}
