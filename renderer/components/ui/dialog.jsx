import { createContext, useContext, useEffect, useId, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../lib/class-names.js'
import { Icon } from './icon.jsx'
import { IconButton } from './button.jsx'

const DialogTransitionContext = createContext({ isClosing: false, onExited: () => {} })

/**
 * Keeps a dialog mounted while it zooms out, then unmounts it (which also resets
 * any form state inside). Use instead of `{isOpen && <SomeDialog />}`:
 *
 *   <DialogTransition isOpen={isOpen}><SomeDialog onClose={close} /></DialogTransition>
 */
export function DialogTransition({ isOpen, children }) {
  const [isMounted, setIsMounted] = useState(isOpen)
  if (isOpen && !isMounted) setIsMounted(true)

  const transition = useMemo(
    () => ({ isClosing: !isOpen, onExited: () => setIsMounted(false) }),
    [isOpen]
  )

  if (!isMounted) return null
  return (
    <DialogTransitionContext.Provider value={transition}>
      {children}
    </DialogTransitionContext.Provider>
  )
}

/**
 * Modal shell: dimmed backdrop, rounded panel, Escape to close; zooms and fades
 * in, and out too when wrapped in <DialogTransition>.
 * Pass `onSubmit` to render the panel itself as a <form>.
 * Portalled to <body>: a transformed ancestor (e.g. an animated paper slip)
 * would otherwise trap the fixed-position backdrop inside it.
 */
export function Dialog({
  title,
  titleIcon,
  titleSize = 'headline',
  onClose,
  onSubmit,
  className,
  children
}) {
  const titleId = useId()
  const { isClosing, onExited } = useContext(DialogTransitionContext)

  useEffect(() => {
    if (isClosing) return
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isClosing, onClose])

  function handlePanelAnimationEnd(event) {
    // Ignore animations bubbling up from inside the panel.
    if (isClosing && event.target === event.currentTarget) onExited()
  }

  const Panel = onSubmit ? 'form' : 'div'

  return createPortal(
    <div
      role='dialog'
      aria-modal='true'
      aria-labelledby={titleId}
      className={cx(
        'fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-container-lowest/60 backdrop-blur-sm',
        isClosing ? 'animate-backdrop-out pointer-events-none' : 'animate-backdrop-in'
      )}
    >
      <Panel
        onSubmit={onSubmit}
        onAnimationEnd={handlePanelAnimationEnd}
        className={cx(
          'w-full flex flex-col p-6 rounded-xl border-2 shadow-2xl',
          'bg-light-inverse-surface dark:bg-dark-surface-container',
          'text-light-inverse-on-surface dark:text-dark-on-surface',
          'border-light-outline/30 dark:border-dark-outline-variant',
          isClosing ? 'animate-dialog-out' : 'animate-dialog-in',
          className
        )}
      >
        <header className='flex items-center justify-between gap-3'>
          <div className='flex items-center gap-2'>
            {titleIcon && (
              <Icon
                name={titleIcon}
                className='text-light-inverse-primary dark:text-dark-primary'
              />
            )}
            <h2
              id={titleId}
              className={cx(
                'font-headline text-paper-ink dark:text-dark-on-surface',
                titleSize === 'headline' ? 'text-headline-md' : 'text-title-lg'
              )}
            >
              {title}
            </h2>
          </div>
          <IconButton icon='close' label='Close' onClick={onClose} />
        </header>
        {children}
      </Panel>
    </div>,
    document.body
  )
}
