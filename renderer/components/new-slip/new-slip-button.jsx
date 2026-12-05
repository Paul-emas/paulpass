import { useState } from 'react'
import { PrimaryButton } from '../ui/button.jsx'
import { DialogTransition } from '../ui/dialog.jsx'
import { NewSlipDialog } from './new-slip-dialog.jsx'

// "New slip" trigger; owns whether its dialog is open.
export function NewSlipButton({ onDropSlip }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const closeDialog = () => setIsDialogOpen(false)

  return (
    <>
      <PrimaryButton size='lg' icon='add' iconSize={20} onClick={() => setIsDialogOpen(true)}>
        New slip
      </PrimaryButton>
      <DialogTransition isOpen={isDialogOpen}>
        <NewSlipDialog
          onClose={closeDialog}
          onDrop={(draft) => {
            closeDialog()
            onDropSlip(draft)
          }}
        />
      </DialogTransition>
    </>
  )
}
