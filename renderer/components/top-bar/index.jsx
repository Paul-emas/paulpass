import { VaultKeyPill } from './vault-key-pill.jsx'
import { ThemeToggle } from './theme-toggle.jsx'
import { NewSlipButton } from '../new-slip/new-slip-button.jsx'

export function TopBar({ vault, onDropSlip }) {
  return (
    <header className='flex flex-wrap items-center gap-2.5'>
      <VaultKeyPill vaultKey={vault.key} />
      <ThemeToggle />
      <div className='ml-auto'>
        <NewSlipButton onDropSlip={onDropSlip} />
      </div>
    </header>
  )
}
