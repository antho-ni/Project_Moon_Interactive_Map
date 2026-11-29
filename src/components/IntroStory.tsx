import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

const STORY_SCREENS = [
  {
    title: 'THE CITY',
    body: 'A sprawling, circular metropolis divided into 26 Districts. Each governed by a Wing — a powerful corporation that controls every aspect of life within its borders.',
    detail: 'The Head sits at the center, enforcing universal City Taboos. Beneath it, the Nest, Backstreets, and Outskirts form a labyrinth of power, poverty, and secrets.',
  },
  {
    title: 'THE TRILOGY',
    body: 'Three stories bound by one city. Lobotomy Corporation. Library of Ruina. Limbus Company.',
    detail: 'From the management of Abnormalities to the burning of the Library, and now the journey of twelve Sinners aboard the Mephistopheles — The City remembers.',
  },
  {
    title: 'THE SINNERS',
    body: 'Twelve individuals with pasts buried in blood and regret. Carrying their sins, they board the bus to navigate the Districts of The City.',
    detail: 'Each Wing holds echoes of their history. Each district holds a fragment of truth.',
  },
  {
    title: 'NAVIGATE',
    body: 'Use this terminal to explore the 26 Districts. Review intelligence dossiers. Trace the LCB Bus route. Survive the Backstreets.',
    detail: 'The City watches. Choose your path wisely.',
  },
]

interface StoryScreenProps {
  onComplete: () => void
}

export function IntroStory({ onComplete }: StoryScreenProps) {
  const [index, setIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const container = containerRef.current!
      const title = container.querySelector('.story-title')!
      const body = container.querySelector('.story-body')!
      const detail = container.querySelector('.story-detail')!

      gsap.fromTo(
        [title, body, detail],
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' }
      )
    },
    { scope: containerRef, dependencies: [index] }
  )

  const advance = () => {
    if (index >= STORY_SCREENS.length - 1) {
      onComplete()
    } else {
      setIndex(index + 1)
    }
  }

  const skip = () => {
    onComplete()
  }

  const screen = STORY_SCREENS[index]
  const isLast = index >= STORY_SCREENS.length - 1

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col items-center justify-center pointer-events-auto"
      onClick={advance}
    >
      <div className="absolute top-4 right-6">
        <button
          onClick={(e) => {
            e.stopPropagation()
            skip()
          }}
          className="px-2 py-1 text-xs font-mono text-ash hover:text-gold transition border border-line/30 rounded"
        >
          [SKIP]
        </button>
      </div>

      <div className="text-center max-w-md px-6">
        <h2 className="story-title font-display text-2xl text-gold tracking-widest mb-4">
          {screen.title}
        </h2>
        <p className="story-body font-body text-sm text-offwhite/90 leading-relaxed mb-2">
          {screen.body}
        </p>
        <p className="story-detail font-mono text-[10px] text-ash/60">{screen.detail}</p>

        <div className="mt-8 flex items-center gap-4 text-[10px] text-ash font-mono uppercase tracking-wider">
          <span>{index + 1} / {STORY_SCREENS.length}</span>
          <div className="w-px h-3 bg-line mx-2" />
          <span className={isLast ? 'text-gold' : 'text-ash'}>
            {isLast ? '[ENTER THE CITY]' : '[NEXT]'}
          </span>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[9px] text-ash/50 font-mono uppercase tracking-widest">
        {isLast ? 'CLICK ANYWHERE TO ENTER' : 'CLICK TO CONTINUE'}
      </div>
    </div>
  )
}
