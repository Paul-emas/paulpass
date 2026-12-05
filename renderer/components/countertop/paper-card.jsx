import { cx } from '../../lib/class-names.js'

// A paper slip lying on the countertop; pulls out of the jar when it mounts.
export function PaperCard({
  as: Element = 'article',
  paper = 'password',
  className,
  children,
  ...props
}) {
  return (
    <Element
      className={cx(
        'flex flex-col p-5 rounded-lg border-2 shadow-lg animate-slip-out',
        paper === 'note' ? 'bg-paper-note' : 'bg-paper-password',
        'dark:bg-dark-surface-container text-paper-ink dark:text-dark-on-surface',
        'border-light-outline/25 dark:border-dark-outline-variant/60',
        className
      )}
      {...props}
    >
      {children}
    </Element>
  )
}
