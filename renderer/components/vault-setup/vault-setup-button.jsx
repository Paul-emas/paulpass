import { useState } from 'react'
import { OutlineButton } from '../ui/button.jsx'
import { DialogTransition } from '../ui/dialog.jsx'
import { VaultSetupDialog } from './vault-setup-dialog.jsx'

// "Create / Join" trigger; owns whether its dialog is open.
export function VaultSetupButton({ onCreateVault, onJoinVault }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const closeDialog = () => setIsDialogOpen(false)

  return (
    <>
      <OutlineButton icon='swap' onClick={() => setIsDialogOpen(true)}>
        Create / Join
      </OutlineButton>
      <DialogTransition isOpen={isDialogOpen}>
        <VaultSetupDialog
          onClose={closeDialog}
          onCreateVault={(vault) => {
            onCreateVault(vault)
            closeDialog()
          }}
          onJoinVault={(vault) => {
            onJoinVault(vault)
            closeDialog()
          }}
        />
      </DialogTransition>
    </>
  )
}
