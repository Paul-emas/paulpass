import { useEffect, useState } from 'react'
import { useJarLid } from '../../hooks/use-jar-lid.js'
import { Transition } from '../ui/transition.jsx'
import { CookieJar } from './cookie-jar.jsx'
import { SyncStatus } from './sync-status.jsx'
import { ItemsPanel } from '../items-panel/items-panel.jsx'
import { SlipViewer } from '../countertop/slip-viewer.jsx'

export function JarController({
  slips,
  activeSlip,
  fallingSlip,
  peerCount,
  onSelectSlip,
  onPutBackSlip,
  onRemoveSlip
}) {
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const { isLidOpen, liftLid } = useJarLid()

  useEffect(() => {
    if (fallingSlip) liftLid()
  }, [fallingSlip, liftLid])

  const activeSlipId = activeSlip?.id ?? null

  function toggleJar() {
    liftLid()
    setIsPanelOpen((isOpen) => !isOpen)
  }

  function closePanel() {
    liftLid()
    setIsPanelOpen(false)
  }

  function selectSlip(slipId) {
    liftLid()
    onSelectSlip(slipId)
  }

  function putBackSlip() {
    liftLid()
    onPutBackSlip()
  }

  function removeSlip(slipId) {
    liftLid()
    onRemoveSlip(slipId)
  }

  return (
    <section className='flex-1 flex flex-col justify-between gap-6'>
      <div className='flex flex-col md:flex-row items-center justify-center my-auto'>
        <div className='grid w-full max-w-md md:w-80 lg:w-md shrink-0'>
          <Transition
            show={!isPanelOpen}
            enterClassName='animate-jar-in'
            exitClassName='animate-jar-out'
            className='col-start-1 row-start-1 flex flex-col items-center gap-2'
          >
            <CookieJar
              slips={slips}
              activeSlipId={activeSlipId}
              isLidOpen={isLidOpen}
              fallingSlip={fallingSlip}
              onToggle={toggleJar}
              onSelectSlip={selectSlip}
            />
            <p className='font-label text-label-sm text-center text-light-on-surface-variant dark:text-dark-on-surface-variant'>
              Click the cookie jar to open the item list
            </p>
          </Transition>
          <Transition
            show={isPanelOpen}
            enterClassName='animate-panel-in'
            exitClassName='animate-panel-out'
            className='col-start-1 row-start-1'
          >
            <ItemsPanel
              slips={slips}
              activeSlipId={activeSlipId}
              onSelectSlip={selectSlip}
              onRemoveSlip={removeSlip}
              onClose={closePanel}
            />
          </Transition>
        </div>

        <Transition
          show={Boolean(activeSlip)}
          enterClassName='animate-fade-in md:animate-countertop-in'
          exitClassName='animate-fade-out md:animate-countertop-out'
          className='w-full max-w-sm pt-8 md:w-auto md:max-w-none md:pt-0 md:pl-6 lg:pl-8 md:overflow-hidden'
        >
          {activeSlip && (
            <div className='w-full md:w-88 lg:w-sm'>
              <SlipViewer
                key={activeSlip.id}
                slip={activeSlip}
                onPutBack={putBackSlip}
                onRemove={removeSlip}
              />
            </div>
          )}
        </Transition>
      </div>

      <footer className='flex items-center justify-between gap-4 pt-3 border-t-2 border-light-outline/20 dark:border-dark-outline-variant/40 text-light-on-surface-variant dark:text-dark-on-surface-variant'>
        <div className='flex items-center gap-4'>
          <span className='font-label text-label-sm'>End-to-end encrypted</span>
          <SyncStatus peerCount={peerCount} />
        </div>
        <span className='font-label text-label-sm tabular-nums'>
          {slips.length} {slips.length === 1 ? 'slip' : 'slips'}
        </span>
      </footer>
    </section>
  )
}
