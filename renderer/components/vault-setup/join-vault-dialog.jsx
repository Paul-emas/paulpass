import { useState } from 'react'
import { Dialog } from '../ui/dialog.jsx'
import { PrimaryButton } from '../ui/button.jsx'
import { TextField } from '../ui/text-field.jsx'

export function JoinVaultDialog({ onJoin, onClose }) {
  const [vaultKey, setVaultKey] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const key = vaultKey.trim()
    if (key) onJoin(key)
  }

  return (
    <Dialog
      title='Join a vault'
      titleIcon='key'
      titleSize='title'
      onClose={onClose}
      onSubmit={handleSubmit}
      className='max-w-sm gap-4'
    >
      <p className='font-body text-body-md text-paper-ink-muted dark:text-dark-on-surface-variant'>
        Paste the vault key copied on the other device. Joining switches this device to that vault,
        so the slips in this jar will no longer be shown.
      </p>
      <TextField
        label='Vault key'
        mono
        required
        autoFocus
        placeholder='Paste vault key'
        value={vaultKey}
        onChange={(event) => setVaultKey(event.target.value)}
      />
      <PrimaryButton type='submit' size='lg' className='w-full'>
        Join vault
      </PrimaryButton>
    </Dialog>
  )
}
