import { useEffect, useRef, useState } from 'react'
import { useVault } from '../hooks/use-vault.js'
import { useJarLid } from '../hooks/use-jar-lid.js'
import { UpdateBanner } from './update-banner.jsx'
import { TopBar } from './top-bar/index.jsx'
import { JarStage } from './jar/jar-stage.jsx'
import { CookieJar } from './jar/cookie-jar.jsx'
import { ItemsPanel } from './items-panel/items-panel.jsx'
import { SlipViewer } from './countertop/slip-viewer.jsx'

// Matches the slip-in animation so the slip "lands" before it shows up.
const SLIP_DROP_MS = 460

// Holds only the state several components share: which slip is out on the
// countertop, whether the items panel is open, and the slip in flight.
export function App() {
  const { vault, slips, addSlip, removeSlip, createVault, joinVault } = useVault()
  const { isLidOpen, liftLid } = useJarLid()

  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [activeSlipId, setActiveSlipId] = useState(null)
  const [fallingSlip, setFallingSlip] = useState(null)

  const dropTimer = useRef(null)
  useEffect(() => () => clearTimeout(dropTimer.current), [])

  const activeSlip = slips.find((slip) => slip.id === activeSlipId) ?? null

  function toggleJar() {
    liftLid()
    setIsPanelOpen((isOpen) => !isOpen)
  }

  function pullOutSlip(slipId) {
    liftLid()
    setActiveSlipId(slipId)
  }

  function putBackSlip() {
    liftLid()
    setActiveSlipId(null)
  }

  function removeSlipFromJar(slipId) {
    liftLid()
    removeSlip(slipId)
    if (slipId === activeSlipId) setActiveSlipId(null)
  }

  function dropSlipInJar(draft) {
    liftLid()
    setFallingSlip({ id: Date.now(), title: draft.title })
    clearTimeout(dropTimer.current)
    dropTimer.current = setTimeout(() => {
      const slip = addSlip(draft)
      setFallingSlip(null)
      setActiveSlipId(slip.id)
    }, SLIP_DROP_MS)
  }

  function resetJar(fill) {
    fill()
    setActiveSlipId(null)
  }

  return (
    <div className='min-h-screen flex flex-col gap-6 max-w-5xl mx-auto px-6 py-6 lg:px-8'>
      <UpdateBanner />

      <TopBar
        vault={vault}
        onCreateVault={(details) => resetJar(() => createVault(details))}
        onJoinVault={(details) => resetJar(() => joinVault(details))}
        onDropSlip={dropSlipInJar}
      />

      <main className='grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 items-start'>
        <JarStage isPanelOpen={isPanelOpen} slipCount={slips.length} peerCount={vault.peerCount}>
          <CookieJar
            slips={slips}
            activeSlipId={activeSlipId}
            isLidOpen={isLidOpen}
            fallingSlip={fallingSlip}
            onToggle={toggleJar}
            onSelectSlip={pullOutSlip}
          />
          {activeSlip && (
            <div className='w-full max-w-sm'>
              <SlipViewer
                key={activeSlip.id}
                slip={activeSlip}
                onPutBack={putBackSlip}
                onRemove={removeSlipFromJar}
              />
            </div>
          )}
        </JarStage>

        {isPanelOpen && (
          <ItemsPanel
            slips={slips}
            activeSlipId={activeSlipId}
            onSelectSlip={pullOutSlip}
            onRemoveSlip={removeSlipFromJar}
            onClose={() => setIsPanelOpen(false)}
          />
        )}
      </main>
    </div>
  )
}
