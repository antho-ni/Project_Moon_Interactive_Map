import { useCallback, useEffect, useState } from 'react'
import { ThreeMap } from './components/ThreeMap'
import { DossierPanel } from './components/DossierPanel'
import { DistrictDetail } from './components/DistrictDetail'
import { DistrictIndex } from './components/DistrictIndex'
import { IntroStory } from './components/IntroStory'
import { Cinematic } from './components/Cinematic'
import districts from '@/data/districts.json'
import districtLore from '@/data/district-lore.json'

type View = 'map' | 'detail'
type AppState = 'boot' | 'story' | 'cinematic' | 'app'

function App() {
  const [appState, setAppState] = useState<AppState>('boot')
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | null>(null)
  const [view, setView] = useState<View>('map')

  useEffect(() => {
    const t = setTimeout(() => setAppState('story'), 800)
    return () => clearTimeout(t)
  }, [])

  const selectedLore = districtLore.find((d) => d.id === selectedDistrictId) ?? null

  const ringText = selectedLore?.keyDetails.ring ? selectedLore.keyDetails.ring : ''

  const onEnterDistrict = useCallback(() => {
    setView('detail')
  }, [])

  const onExitDistrict = useCallback(() => {
    setView('map')
  }, [])

  const enterCinematic = useCallback(() => {
    setAppState('cinematic')
  }, [])

  const enterApp = useCallback(() => {
    setAppState('app')
  }, [])

  return (
    <div className="relative w-full h-full min-h-svh text-offwhite overflow-hidden">
      <div className="app-bg" />
      <div className="noise-overlay" />
      <div className="coord-grid" />

      {/* Boot overlay */}
      <div
        className={`fixed inset-0 z-50 bg-obsidian flex flex-col items-center justify-center transition-opacity duration-300 ${
          appState === 'boot' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="font-mono text-[10px] text-ash tracking-widest uppercase">lcd intranet // boot sequence</div>
          <div className="h-px w-24 bg-gold" />
          <div className="font-display text-xs text-gold tracking-widest">INITIALIZING NAVIGATION TERMINAL</div>
        </div>
      </div>

      {/* Intro story */}
      {appState === 'story' && <IntroStory onComplete={enterCinematic} />}

      {/* Cinematic transition */}
      {appState === 'cinematic' && <Cinematic onComplete={enterApp} />}

      {/* Title top-left */}
      <header className="absolute top-0 left-0 z-30 flex flex-col gap-1 px-5 py-4 corner-bracket-red tl pointer-events-none">
        <h1 className="limbus-title text-gold">LCB NAVIGATION TERMINAL</h1>
        <p className="eyebrow text-xs">lcd intranet // district map // 26 sectors</p>
      </header>

      {appState === 'app' && (
        <>
          {view === 'map' ? (
            <main className="relative z-10 w-full h-full">
              <ThreeMap
                onDistrictSelect={(id) => setSelectedDistrictId(id)}
                selectedDistrictId={selectedDistrictId}
                highlightedIds={null}
              />
            </main>
          ) : (
            <DistrictDetail district={selectedLore!} onClose={onExitDistrict} />
          )}

          {view === 'map' && (
            <>
              {/* Bottom UI row: info card left, district index right */}
              <div className="absolute bottom-0 left-0 right-0 z-30 flex gap-4 px-5 pb-4 pointer-events-none">
                {/* Info card (dossier) bottom-left */}
                <section
                  className={`limbus-card w-[320px] max-w-full pointer-events-auto flex flex-col corner-bracket-red tl p-4`}
                >
                  {selectedDistrictId ? (
                    <>
                      <p className="eyebrow">{ringText.charAt(0).toUpperCase() + ringText.slice(1).toLowerCase()}</p>
                      <div className="flex items-center baseline gap-3 mb-2">
                        <span className="big-letter">{String.fromCharCode(64 + selectedDistrictId)}</span>
                        <span className="district-name">{selectedLore?.wing.toUpperCase()}</span>
                      </div>
                      <dl className="grid grid-cols-2 gap-2 text-xs mt-2 mb-3 border-t border-line/40 pt-2">
                        <dt className="eyebrow text-[10px]">Ring</dt>
                        <dd className="font-mono text-[11px] text-offwhite">{ringText.toUpperCase()}</dd>
                        <dt className="eyebrow text-[10px]">Status</dt>
                        <dd className="font-mono text-[11px]">
                          <span className={`status-badge ${
                            selectedLore?.keyDetails.hazardLevel === 'EXTREME HAZARD' ? 'status-visited' :
                            selectedLore?.keyDetails.hazardLevel === 'WARNING' ? 'status-known' :
                            selectedLore?.keyDetails.hazardLevel === 'REDACTED' ? 'status-classified' : 'status-known'
                          }`}>
                            {selectedLore?.keyDetails.hazardLevel.toUpperCase()}
                          </span>
                        </dd>
                      </dl>
                      <p className="eyebrow text-[10px] mb-1">Backstreets advisory</p>
                      <p className="font-mono text-[11px] text-ash leading-relaxed">
                        {selectedLore?.advisory}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="eyebrow">SELECT A DISTRICT</p>
                      <div className="flex items-center baseline gap-3 mb-2">
                        <span className="big-letter opacity-30">—</span>
                        <span className="district-name text-ash">District</span>
                      </div>
                      <p className="font-mono text-[11px] text-ash leading-relaxed mt-3">
                        Click a sector on the map to open its intelligence file.
                      </p>
                    </>
                  )}
                </section>

                {/* District index bottom-right */}
                <DistrictIndex
                  districts={districts}
                  selectedId={selectedDistrictId}
                  onSelect={setSelectedDistrictId}
                  className="pointer-events-auto w-[380px] max-w-full self-end"
                />
              </div>
            </>
          )}

          {selectedDistrictId && view === 'map' && (
            <DossierPanel
              district={selectedLore!}
              spoilerLevel={1}
              onClose={() => setSelectedDistrictId(null)}
              onEnterDistrict={onEnterDistrict}
            />
          )}
        </>
      )}
    </div>
  )
}

export default App
