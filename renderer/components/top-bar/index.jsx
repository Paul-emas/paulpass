import { VaultKeyPill } from './vault-key-pill.jsx'
import { VaultSetupButton } from '../vault-setup/vault-setup-button.jsx'
import { ThemeToggle } from './theme-toggle.jsx'
import { NewSlipButton } from '../new-slip/new-slip-button.jsx'

// Single row of page actions: vault controls and theme on the left, "New slip" on the right.
export function TopBar({ vault, onCreateVault, onJoinVault, onDropSlip }) {
  return (
    <header className='flex flex-wrap items-center gap-2.5'>
      <VaultKeyPill vaultKey={vault.key} />
      <VaultSetupButton onCreateVault={onCreateVault} onJoinVault={onJoinVault} />
      <ThemeToggle />
      <div className='ml-auto'>
        <NewSlipButton onDropSlip={onDropSlip} />
      </div>
    </header>
  )
}
