import { useState } from 'react'
import { OutlineButton } from '../ui/button.jsx'
import { DialogTransition } from '../ui/dialog.jsx'
import { JoinVaultDialog } from './join-vault-dialog.jsx'

export function JoinVaultButton({ onJoinVault, isJoining }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const closeDialog = () => setIsDialogOpen(false)

  return (
    <>
      <OutlineButton icon='swap' disabled={isJoining} onClick={() => setIsDialogOpen(true)}>
        {isJoining ? 'Joining…' : 'Join vault'}
      </OutlineButton>
      <DialogTransition isOpen={isDialogOpen}>
        <JoinVaultDialog
          onClose={closeDialog}
          onJoin={(key) => {
            closeDialog()
            onJoinVault(key)
          }}
        />
      </DialogTransition>
    </>
  )
}
