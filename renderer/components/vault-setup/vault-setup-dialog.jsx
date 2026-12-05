import { useState } from 'react'
import { Dialog } from '../ui/dialog.jsx'
import { UnderlineTabs } from '../ui/underline-tabs.jsx'
import { CreateVaultForm } from './create-vault-form.jsx'
import { JoinVaultForm } from './join-vault-form.jsx'

const SETUP_MODES = [
  { value: 'create', label: 'Create vault' },
  { value: 'join', label: 'Join with key' }
]

export function VaultSetupDialog({ onClose, onCreateVault, onJoinVault }) {
  const [mode, setMode] = useState('create')

  return (
    <Dialog title='Vault setup' onClose={onClose} className='max-w-md gap-5'>
      <UnderlineTabs
        label='Vault setup mode'
        options={SETUP_MODES}
        value={mode}
        onChange={setMode}
        className='gap-6'
      />
      {mode === 'create' ? (
        <CreateVaultForm onSubmit={onCreateVault} />
      ) : (
        <JoinVaultForm onSubmit={onJoinVault} />
      )}
    </Dialog>
  )
}
