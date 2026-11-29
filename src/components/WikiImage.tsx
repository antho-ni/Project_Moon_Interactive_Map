import { useState } from 'react'
import DistrictSeal from './DistrictSeal'

interface WikiImageProps {
  src: string
  caption: string
  letter: string
  ring: string
  hazardLevel: string
}

export function WikiImage({ src, caption, letter, ring, hazardLevel }: WikiImageProps) {
  const [loaded, setLoaded] = useState(true)
  return (
    <figure className="relative w-full aspect-video rounded border border-line/30 overflow-hidden bg-[#0a0a0b]">
      {loaded ? (
        <img
          src={src}
          alt={caption}
          className="w-full h-full object-cover"
          onError={() => setLoaded(false)}
        />
      ) : (
        <DistrictSeal letter={letter} ring={ring} hazardLevel={hazardLevel} />
      )}
      <figcaption className="absolute bottom-0 left-0 right-0 p-1 bg-[#0d0505]/90 backdrop-blur text-[9px] text-ash font-mono text-center">
        {caption}
      </figcaption>
    </figure>
  )
}
