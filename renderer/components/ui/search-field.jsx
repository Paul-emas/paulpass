import { cx } from '../../lib/class-names.js'
import { Icon } from './icon.jsx'

// Pill-shaped input with a leading search icon.
export function SearchField({ value, onChange, placeholder }) {
  return (
    <label className='relative flex items-center'>
      <Icon
        name='search'
        size={18}
        className='absolute left-3.5 pointer-events-none text-paper-ink-muted dark:text-dark-on-surface-variant'
      />
      <input
        type='search'
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cx(
          'w-full rounded-full border-2 pl-10 pr-4 py-2 text-body-md',
          'border-light-outline/25 dark:border-dark-outline-variant',
          'bg-light-inverse-surface dark:bg-dark-surface-container-high',
          'text-paper-ink dark:text-dark-on-surface',
          'placeholder:text-paper-ink-muted dark:placeholder:text-dark-on-surface-variant',
          'focus:border-light-inverse-primary dark:focus:border-dark-primary',
          'focus:ring-1 focus:ring-light-inverse-primary'
        )}
      />
    </label>
  )
}
