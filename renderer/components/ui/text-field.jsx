import { cx } from '../../lib/class-names.js'

export const FIELD_LABEL_CLASS =
  'font-label text-label-sm text-paper-ink-muted dark:text-dark-on-surface-variant'

const INPUT_CLASS = cx(
  'w-full rounded-md border-2 px-3.5 py-2',
  'border-light-outline-variant/50 dark:border-dark-outline-variant',
  'bg-light-inverse-surface dark:bg-dark-surface-container-high',
  'text-paper-ink dark:text-dark-on-surface',
  'placeholder:text-paper-ink-muted dark:placeholder:text-dark-on-surface-variant',
  'focus:border-light-inverse-primary dark:focus:border-dark-primary',
  'focus:ring-1 focus:ring-light-inverse-primary'
)

// Labelled text input on paper surfaces. `mono` is for keys and secrets.
export function TextField({ label, mono = false, type = 'text', ...inputProps }) {
  return (
    <label className='flex flex-col gap-1'>
      {label && <span className={FIELD_LABEL_CLASS}>{label}</span>}
      <input
        type={type}
        className={cx(INPUT_CLASS, mono ? 'font-mono text-mono-md' : 'text-body-md')}
        {...inputProps}
      />
    </label>
  )
}
