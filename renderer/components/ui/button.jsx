import { cx } from '../../lib/class-names.js'
import { Icon } from './icon.jsx'

const PRIMARY_SIZES = {
  sm: 'gap-1 px-3 py-1 text-label-sm',
  md: 'gap-1.5 px-5 py-2.5 text-label-sm',
  lg: 'gap-1.5 px-5 py-2.5 text-label-lg'
}

// Dark pill with lemon label: the main action of a surface.
export function PrimaryButton({
  icon,
  iconSize = 15,
  size = 'md',
  type = 'button',
  className,
  children,
  ...buttonProps
}) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center shrink-0 whitespace-nowrap rounded-full font-label',
        'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary',
        'hover:opacity-90 transition-colors duration-state-change',
        PRIMARY_SIZES[size],
        className
      )}
      {...buttonProps}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      <span>{children}</span>
    </button>
  )
}

// Bordered pill used for secondary actions in the top bar.
export function OutlineButton({ icon, type = 'button', className, children, ...buttonProps }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full font-label text-label-sm',
        'border-2 border-light-outline/30 dark:border-dark-outline-variant/60',
        'bg-light-surface-container-low/70 dark:bg-transparent',
        'text-light-on-surface dark:text-dark-on-surface',
        'hover:bg-light-surface-container-lowest dark:hover:bg-dark-surface-container-high',
        'transition-colors duration-state-change',
        className
      )}
      {...buttonProps}
    >
      {icon && <Icon name={icon} size={16} />}
      <span>{children}</span>
    </button>
  )
}

// Inline text action ("Regenerate", "Copy", "Unlock to show").
export function LinkButton({ icon, type = 'button', className, children, ...buttonProps }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center gap-1 font-label text-label-sm hover:underline',
        'text-light-inverse-primary dark:text-dark-primary',
        className
      )}
      {...buttonProps}
    >
      {icon && <Icon name={icon} size={15} />}
      <span>{children}</span>
    </button>
  )
}

const ICON_BUTTON_TONES = {
  paper: cx(
    'text-paper-ink-muted dark:text-dark-on-surface-variant',
    'hover:bg-light-primary-container dark:hover:bg-dark-surface-container-high',
    'hover:text-paper-ink dark:hover:text-dark-on-surface'
  ),
  surface: cx(
    'text-light-on-surface dark:text-dark-on-surface-variant',
    'hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
  )
}

// Round icon-only button; `label` is required because there is no visible text.
export function IconButton({
  icon,
  label,
  tone = 'paper',
  type = 'button',
  className,
  ...buttonProps
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full',
        'transition-colors duration-state-change',
        ICON_BUTTON_TONES[tone],
        className
      )}
      {...buttonProps}
    >
      <Icon name={icon} size={20} />
    </button>
  )
}
