import { useState } from 'react'
import { Dialog } from '../ui/dialog.jsx'
import { PrimaryButton } from '../ui/button.jsx'
import { TextField } from '../ui/text-field.jsx'
import { UnderlineTabs } from '../ui/underline-tabs.jsx'

const SLIP_TYPES = [
  { value: 'password', label: 'Password' },
  { value: 'note', label: 'Note' }
]

// Modal form for writing a new password or note slip.
export function NewSlipDialog({ onDrop, onClose }) {
  const [slipType, setSlipType] = useState('password')
  const [title, setTitle] = useState('')
  const [username, setUsername] = useState('')
  const [secret, setSecret] = useState('')

  const isPassword = slipType === 'password'

  function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim() || !secret.trim()) return
    onDrop({
      type: slipType,
      title: title.trim(),
      subtitle: isPassword ? username.trim() || 'Saved login' : 'Private note',
      secret: secret.trim()
    })
  }

  return (
    <Dialog
      title='New paper slip'
      titleSize='title'
      onClose={onClose}
      onSubmit={handleSubmit}
      className='max-w-sm gap-3.5'
    >
      <UnderlineTabs
        label='Slip type'
        options={SLIP_TYPES}
        value={slipType}
        onChange={setSlipType}
        className='gap-4'
      />

      <TextField
        label='Title'
        required
        autoFocus
        placeholder='e.g. Fastmail or Door Code'
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />

      {isPassword && (
        <TextField
          label='Username or email'
          placeholder='you@domain.com'
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      )}

      <TextField
        label={isPassword ? 'Password' : 'Note content'}
        mono
        required
        placeholder='Enter secret value'
        value={secret}
        onChange={(event) => setSecret(event.target.value)}
      />

      <PrimaryButton type='submit' size='lg' icon='south' iconSize={18} className='w-full'>
        Drop in jar
      </PrimaryButton>
    </Dialog>
  )
}
