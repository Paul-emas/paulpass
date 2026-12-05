import { useState } from 'react'
import { useCopyToClipboard } from '../../hooks/use-copy-to-clipboard.js'
import { Icon } from '../ui/icon.jsx'
import { IconButton, LinkButton, PrimaryButton } from '../ui/button.jsx'
import { DialogTransition } from '../ui/dialog.jsx'
import { PaperCard } from './paper-card.jsx'
import { MasterPasswordDialog } from './master-password-dialog.jsx'

const MASKED_SECRET = '••••••••••••••'

// The pulled-out slip. Render with key={slip.id} so reveal/copy state resets
// (and the pull-out animation replays) whenever a different slip is picked.
export function SlipViewer({ slip, onPutBack, onRemove }) {
  const [isRevealed, setIsRevealed] = useState(false)
  const [isUnlockDialogOpen, setIsUnlockDialogOpen] = useState(false)
  const { isCopied, copy } = useCopyToClipboard(1800)

  const isPassword = slip.type === 'password'
  const typeLabel = isPassword ? 'Password' : 'Note'
  const isSecretVisible = !isPassword || isRevealed

  function handleRevealToggle() {
    if (isRevealed) setIsRevealed(false)
    else setIsUnlockDialogOpen(true)
  }

  return (
    <PaperCard paper={slip.type} className='gap-4'>
      <header className='flex items-start justify-between gap-3'>
        <div className='flex flex-col gap-0.5 min-w-0'>
          <span className='self-start font-label text-label-sm text-light-secondary dark:text-dark-primary'>
            {typeLabel}
          </span>
          <h2 className='truncate font-headline text-headline-md text-paper-ink dark:text-dark-on-surface'>
            {slip.title}
          </h2>
          <p className='truncate font-body text-body-md text-paper-ink-muted dark:text-dark-on-surface-variant'>
            {slip.subtitle}
          </p>
        </div>
        <IconButton icon='close' label='Put slip back in jar' onClick={onPutBack} />
      </header>

      <div className='flex flex-col gap-1.5 p-3.5 rounded-md border-2 bg-light-primary-container/60 dark:bg-dark-surface-container-high border-light-outline/15 dark:border-dark-outline-variant/40'>
        <div className='flex items-center justify-between gap-2'>
          <span className='font-label text-label-sm text-paper-ink-muted dark:text-dark-on-surface-variant'>
            {typeLabel}
          </span>
          {isPassword && (
            <LinkButton icon={isRevealed ? 'visibilityOff' : 'lock'} onClick={handleRevealToggle}>
              {isRevealed ? 'Hide' : 'Unlock to show'}
            </LinkButton>
          )}
        </div>
        <div className='break-all font-mono text-mono-md text-paper-ink dark:text-dark-on-surface'>
          {isSecretVisible ? slip.secret : MASKED_SECRET}
        </div>
      </div>

      <footer className='flex items-center justify-between gap-2 pt-1'>
        <PrimaryButton icon={isCopied ? 'check' : 'copy'} onClick={() => copy(slip.secret)}>
          {isCopied ? 'Copied' : 'Copy'}
        </PrimaryButton>
        <button
          type='button'
          onClick={() => onRemove(slip.id)}
          className='inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full font-label text-label-sm text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container transition-colors duration-state-change'
        >
          <Icon name='delete' size={15} />
          <span>Remove</span>
        </button>
      </footer>

      <DialogTransition isOpen={isUnlockDialogOpen}>
        <MasterPasswordDialog
          onCancel={() => setIsUnlockDialogOpen(false)}
          onUnlock={() => {
            setIsRevealed(true)
            setIsUnlockDialogOpen(false)
          }}
        />
      </DialogTransition>
    </PaperCard>
  )
}
