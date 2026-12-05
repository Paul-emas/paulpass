import { cx } from '../../lib/class-names.js'
import { Icon } from '../ui/icon.jsx'

// Slips sit at slightly different angles so the jar looks hand-filled.
const SLIP_TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-1']

export function JarSlip({ slip, tiltIndex, isActive, onSelect }) {
  const isPassword = slip.type === 'password'

  function handleClick(event) {
    event.stopPropagation() // don't toggle the jar itself
    onSelect(slip.id)
  }

  return (
    <button
      type='button'
      onClick={handleClick}
      className={cx(
        'relative w-full px-3.5 py-2 rounded-md border-2 text-left shadow-md',
        'transition-transform duration-state-change',
        isPassword
          ? 'bg-paper-password dark:bg-dark-surface-container-high'
          : 'bg-paper-note dark:bg-dark-surface-container',
        SLIP_TILTS[tiltIndex % SLIP_TILTS.length],
        isActive
          ? 'border-light-primary dark:border-dark-primary ring-2 ring-light-primary/40 dark:ring-dark-primary/50 -translate-y-1 z-10'
          : 'border-light-outline/30 dark:border-dark-outline/50 hover:-translate-y-0.5 hover:z-10'
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <span className='truncate font-label text-label-sm text-paper-ink dark:text-dark-on-surface'>
          {slip.title}
        </span>
        <Icon
          name={isPassword ? 'key' : 'note'}
          size={15}
          className='text-paper-ink-muted dark:text-dark-on-surface-variant'
        />
      </div>
    </button>
  )
}
