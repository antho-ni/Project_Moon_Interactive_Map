import { useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(SplitText, DrawSVGPlugin)

export function TerminalBoot({
  containerRef,
  onComplete,
}: {
  containerRef: React.RefObject<HTMLElement | null>
  onComplete: () => void
}) {
  const doneRef = useRef(false)

  const forceComplete = useRef<() => void>(() => {
    if (!doneRef.current) {
      doneRef.current = true
      onComplete()
    }
  })

  useEffect(() => {
    const t = setTimeout(forceComplete.current, 3000)
    return () => clearTimeout(t)
  }, [])

  useGSAP(
    () => {
      try {
        const root = containerRef.current
        if (!root) {
          forceComplete.current()
          return
        }

        const sectors = gsap.utils.toArray<Element>('.sector-group', root)
        const rings = gsap.utils.toArray<Element>('.boundary-ring', root)
        const header = root.querySelector<HTMLElement>('.hud-title')

        const tl = gsap.timeline({ onComplete: forceComplete.current })

        if (header) {
          const split = new SplitText(header, { type: 'chars,words' })
          gsap.set(split.chars, { opacity: 0 })
          tl.to(split.chars, {
            opacity: 1,
            duration: 0.04,
            stagger: 0.015,
            ease: 'power2.out',
          }, 'start')
        }

        if (sectors.length) {
          tl.fromTo(
            sectors,
            { scale: 0.92, opacity: 0, transformOrigin: 'center' },
            {
              scale: 1,
              opacity: 1,
              duration: 0.35,
              stagger: 0.018,
              ease: 'power2.out',
            },
            'start+=0.05'
          )
        }

        if (rings.length) {
          tl.to(
            rings,
            {
              drawSVG: '0% 100%',
              duration: 1.2,
              stagger: 0.12,
              ease: 'power2.out',
            },
            'start+=0.15'
          )
        }

        if (!header && !sectors.length && !rings.length) {
          tl.to({}, { duration: 0.6, onComplete: forceComplete.current })
        }
      } catch {
        forceComplete.current()
      }
    },
    { scope: containerRef, dependencies: [] }
  )

  return null
}
