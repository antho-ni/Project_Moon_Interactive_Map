import { useState } from 'react'

function DistrictSeal({ letter, ring, hazardLevel }: { letter: string; ring: string; hazardLevel: string }) {
  const [errored, setErrored] = useState(false)

  // Generate a procedural district seal on canvas
  const getSealDataUrl = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 200
    canvas.height = 200
    const ctx = canvas.getContext('2d')!
    
    // Ring colors
    const ringColors: Record<string, string> = {
      core: '#ff3b3b',
      nest: '#ff6b6b',
      backstreets: '#ff9a9a',
      outskirts: '#ff4a4a',
    }
    const sealColor = ringColors[ring] || '#ff3b3b'

    // Outer seal circle
    ctx.fillStyle = '#0d0505'
    ctx.fillRect(0, 0, 200, 200)
    
    // Seal border ring
    ctx.beginPath()
    ctx.arc(100, 100, 85, 0, Math.PI * 2)
    ctx.fillStyle = sealColor
    ctx.fill()
    ctx.strokeStyle = '#ff3b3b'
    ctx.lineWidth = 4
    ctx.stroke()
    
    // Inner circle
    ctx.beginPath()
    ctx.arc(100, 100, 60, 0, Math.PI * 2)
    ctx.fillStyle = '#0d0505'
    ctx.fill()
    
    // District letter
    ctx.fillStyle = sealColor
    ctx.font = 'bold 64px "Bebas Neue", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(letter, 100, 100)

    // Hazard level small text
    ctx.fillStyle = '#ff3b3b'
    ctx.font = '10px "IBM Plex Mono", monospace'
    ctx.fillText(hazardLevel.toUpperCase(), 100, 175)

    return canvas.toDataURL()
  }

  return (
    <figure className="relative w-full aspect-video rounded border border-line/30 overflow-hidden bg-[#0d0505]">
      {errored ? (
        <div className="flex flex-col items-center justify-center h-full p-4">
          <span className="font-mono text-[10px] text-ash mb-2">SEAL UNAVAILABLE</span>
        </div>
      ) : (
        <img
          src={getSealDataUrl()}
          alt={`District ${letter} seal`}
          className="w-full h-full object-cover"
          onError={() => setErrored(true)}
        />
      )}
      <figcaption className="absolute bottom-0 left-0 right-0 p-2 bg-[#0d0505]/90 backdrop-blur text-[10px] text-ash font-mono text-center">
        DISTRICT SEAL — {letter}
      </figcaption>
    </figure>
  )
}

export default DistrictSeal
