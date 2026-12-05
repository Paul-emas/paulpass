import { JarArtwork, JarGlassHighlight } from './jar-artwork.jsx'
import { JarSlip } from './jar-slip.jsx'
import { FallingSlip } from './falling-slip.jsx'

// The interactive glass jar: click it to toggle the items panel, click a slip
// inside to pull it out.
export function CookieJar({ slips, activeSlipId, isLidOpen, fallingSlip, onToggle, onSelectSlip }) {
  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onToggle()
    }
  }

  return (
    <div
      role='button'
      tabIndex={0}
      aria-label='Click cookie jar to toggle item list'
      onClick={onToggle}
      onKeyDown={handleKeyDown}
      className='group relative w-[288px] h-[378px] md:w-80 md:h-105 shrink-0 flex items-center justify-center focus:outline-none'
    >
      <JarArtwork isLidOpen={isLidOpen} />

      {slips.length > 0 ? (
        <div className='absolute inset-x-[16%] top-[38%] bottom-[9%] flex flex-col-reverse items-center justify-start -space-y-2.5 overflow-hidden rounded-xl px-2.5 py-2'>
          {slips.map((slip, index) => (
            <JarSlip
              key={slip.id}
              slip={slip}
              tiltIndex={index}
              isActive={slip.id === activeSlipId}
              onSelect={onSelectSlip}
            />
          ))}
        </div>
      ) : (
        <div className='absolute inset-x-14 top-52 flex flex-col items-center gap-1 text-center pointer-events-none'>
          <span className='font-headline text-title-md text-light-on-surface dark:text-dark-on-surface'>
            Jar is empty
          </span>
        </div>
      )}

      <JarGlassHighlight />

      {/* key restarts the drop animation for every new slip */}
      {fallingSlip && <FallingSlip key={fallingSlip.id} title={fallingSlip.title} />}
    </div>
  )
}
