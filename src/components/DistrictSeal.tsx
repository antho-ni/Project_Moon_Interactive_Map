import { useState } from 'react'

function DistrictSeal({ letter, ring, hazardLevel }: { letter: string; ring: string; hazardLevel: string }) {
  const [errored, setErrored] = useState(false)

  // Generate a procedural district seal on canvas
  const getSealDataUrl = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 200
    canvas.height = 200
    const ctx = canvas.getContext('2d')!

    // Ring colors — gold/crimson based
    const ringColors: Record<string, string> = {
      core: '#d4af37',
      nest: '#c09a2b',
      backstreets: '#b38c26',
      outskirts: '#a82a30',
    }
    const sealColor = ringColors[ring] || '#d4af37'

    // Outer seal circle
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, 200, 200)

    // Seal border ring
    ctx.beginPath()
    ctx.arc(100, 100, 85, 0, Math.PI * 2)
    ctx.fillStyle = sealColor
    ctx.fill()
    ctx.strokeStyle = '#d4af37'
    ctx.lineWidth = 4
    ctx.stroke()

    // Inner circle
    ctx.beginPath()
    ctx.arc(100, 100, 60, 0, Math.PI * 2)
    ctx.fillStyle = '#0a0a0a'
    ctx.fill()

    // District letter
    ctx.fillStyle = sealColor
    ctx.font = 'bold 64px "Bebas Neue", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(letter, 100, 100)

    // Hazard level small text
    ctx.fillStyle = '#d62828'
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace'
    ctx.fillText(hazardLevel.toUpperCase(), 100, 175)

    return canvas.toDataURL()
  }

  return (
    <figure className="relative w-full aspect-video rounded border border-line/30 overflow-hidden bg-obsidian">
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
      <figcaption className="absolute bottom-0 left-0 right-0 p-2 bg-obsidian/90 backdrop-blur text-[10px] text-ash font-mono text-center">
        DISTRICT SEAL — {letter}
      </figcaption>
    </figure>
  )
}

export default DistrictSeal
