import { useState } from 'react'
import { Dialog } from '../ui/dialog.jsx'
import { PrimaryButton } from '../ui/button.jsx'
import { TextField } from '../ui/text-field.jsx'

// UI-only gate: any non-empty password unlocks (there is no master password yet).
export function MasterPasswordDialog({ onUnlock, onCancel }) {
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (password.trim()) onUnlock()
  }

  return (
    <Dialog
      title='Master password required'
      titleIcon='lock'
      titleSize='title'
      onClose={onCancel}
      onSubmit={handleSubmit}
      className='max-w-sm gap-4'
    >
      <p className='font-body text-body-md text-paper-ink-muted dark:text-dark-on-surface-variant'>
        Enter your master password to reveal this slip.
      </p>
      <TextField
        type='password'
        required
        autoFocus
        aria-label='Master password'
        placeholder='Master password'
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <div className='flex items-center justify-end gap-2 pt-1'>
        <button
          type='button'
          onClick={onCancel}
          className='px-4 py-2 rounded-full font-label text-label-sm text-paper-ink-muted dark:text-dark-on-surface-variant hover:bg-light-primary-container dark:hover:bg-dark-surface-container-high'
        >
          Cancel
        </button>
        <PrimaryButton type='submit'>Unlock &amp; reveal</PrimaryButton>
      </div>
    </Dialog>
  )
}
