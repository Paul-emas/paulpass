import { cx } from '../../lib/class-names.js'

const TAB_TONES = {
  paper: {
    selected:
      'border-light-inverse-primary dark:border-dark-primary text-paper-ink dark:text-dark-on-surface',
    idle: 'border-transparent text-paper-ink-muted dark:text-dark-on-surface-variant'
  },
  surface: {
    selected:
      'border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface',
    idle: cx(
      'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant',
      'hover:text-light-on-surface dark:hover:text-dark-on-surface'
    )
  }
}

export function UnderlineTabs({ options, value, onChange, label, tone = 'paper', className }) {
  const styles = TAB_TONES[tone]
  return (
    <div
      role='tablist'
      aria-label={label}
      className={cx(
        'flex items-center border-b-2 border-light-outline/15 dark:border-dark-outline-variant/40',
        className
      )}
    >
      {options.map((option) => {
        const isSelected = option.value === value
        return (
          <button
            key={option.value}
            type='button'
            role='tab'
            aria-selected={isSelected}
            onClick={() => onChange(option.value)}
            className={cx(
              'pb-2 border-b-2 font-label text-label-sm',
              isSelected ? styles.selected : styles.idle
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
