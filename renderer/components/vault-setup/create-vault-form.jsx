import { useState } from 'react'
import { useCopyToClipboard } from '../../hooks/use-copy-to-clipboard.js'
import { generateVaultKey } from '../../lib/vault-key.js'
import { PrimaryButton, LinkButton } from '../ui/button.jsx'
import { TextField, FIELD_LABEL_CLASS } from '../ui/text-field.jsx'

export function CreateVaultForm({ onSubmit }) {
  const [vaultName, setVaultName] = useState('Studio Secrets')
  const [vaultKey, setVaultKey] = useState(generateVaultKey)
  const [masterPassword, setMasterPassword] = useState('')
  const { isCopied, copy } = useCopyToClipboard(1500)

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({ name: vaultName.trim() || 'New Jar', key: vaultKey })
  }

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
      <TextField
        label='Vault name'
        required
        value={vaultName}
        onChange={(event) => setVaultName(event.target.value)}
      />

      <div className='flex flex-col gap-1'>
        <div className='flex items-center justify-between'>
          <span className={FIELD_LABEL_CLASS}>Generated vault key</span>
          <LinkButton onClick={() => setVaultKey(generateVaultKey())}>Regenerate</LinkButton>
        </div>
        <div className='flex items-center justify-between gap-2 px-3.5 py-2 rounded-md border-2 border-light-outline-variant/50 dark:border-dark-outline-variant bg-light-primary-container/60 dark:bg-dark-surface-container-high'>
          <code className='truncate font-mono text-mono-sm text-paper-ink dark:text-dark-on-surface'>
            {vaultKey}
          </code>
          <LinkButton className='shrink-0' onClick={() => copy(vaultKey)}>
            {isCopied ? 'Copied' : 'Copy'}
          </LinkButton>
        </div>
      </div>

      <TextField
        label='Master password'
        type='password'
        required
        placeholder='Set master password'
        value={masterPassword}
        onChange={(event) => setMasterPassword(event.target.value)}
      />

      <PrimaryButton type='submit' size='lg' className='w-full'>
        Create vault
      </PrimaryButton>
    </form>
  )
}
