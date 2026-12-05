import { cx } from '../../lib/class-names.js'
import { SyncStatus } from './sync-status.jsx'

// Left/centre column: the jar with its countertop, a hint, and the footer.
// The jar and countertop are passed in as children.
export function JarStage({ isPanelOpen, slipCount, peerCount, children }) {
  return (
    <section
      className={cx(
        'flex flex-col justify-between gap-6 md:min-h-155',
        isPanelOpen ? 'lg:col-span-7' : 'lg:col-span-12'
      )}
    >
      <div className='flex flex-col items-center gap-4 my-auto'>
        {/* With the items panel open the column is too narrow for jar + slip side
            by side on large screens, so the countertop moves under the jar. */}
        <div
          className={cx(
            'w-full flex flex-col md:flex-row items-center justify-center gap-8',
            isPanelOpen && 'lg:flex-col'
          )}
        >
          {children}
        </div>

        <p className='font-label text-label-sm text-center text-light-on-surface-variant dark:text-dark-on-surface-variant'>
          {isPanelOpen
            ? 'Select any paper slip to pull it out'
            : 'Click the cookie jar to open the item list'}
        </p>
      </div>

      <footer className='flex items-center justify-between gap-4 pt-3 border-t-2 border-light-outline/20 dark:border-dark-outline-variant/40 text-light-on-surface-variant dark:text-dark-on-surface-variant'>
        <div className='flex items-center gap-4'>
          <span className='font-label text-label-sm'>End-to-end encrypted</span>
          <SyncStatus peerCount={peerCount} />
        </div>
        <span className='font-label text-label-sm tabular-nums'>
          {slipCount} {slipCount === 1 ? 'slip' : 'slips'}
        </span>
      </footer>
    </section>
  )
}
