import { useState } from 'react'
import { PrimaryButton } from '../ui/button.jsx'
import { TextField } from '../ui/text-field.jsx'

export function JoinVaultForm({ onSubmit }) {
  const [vaultKey, setVaultKey] = useState('')
  const [masterPassword, setMasterPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({ key: vaultKey.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
      <TextField
        label='Vault key'
        mono
        required
        placeholder='hk-xxxx-xxxx-xxxx-xxxx'
        value={vaultKey}
        onChange={(event) => setVaultKey(event.target.value)}
      />
      <TextField
        label='Master password'
        type='password'
        required
        placeholder='Enter vault master password'
        value={masterPassword}
        onChange={(event) => setMasterPassword(event.target.value)}
      />
      <PrimaryButton type='submit' size='lg' className='w-full'>
        Join vault
      </PrimaryButton>
    </form>
  )
}
