import { toast } from 'sonner'
import { useCopyToClipboard } from '../../hooks/use-copy-to-clipboard.js'
import { PrimaryButton } from '../ui/button.jsx'

export function VaultKeyPill({ vaultKey }) {
  const { isCopied, copy } = useCopyToClipboard(2000)

  if (!vaultKey) return null

  return (
    <div className='flex items-center gap-2.5 min-w-0'>
      <span className='shrink-0 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant'>
        Copy vault key to pair
      </span>
      <div className='flex items-center gap-2 min-w-0 pl-3.5 pr-1.5 py-1 rounded-full border-2 bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline/25 dark:border-dark-outline-variant/60'>
        <code className='truncate max-w-40 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface'>
          {vaultKey}
        </code>
        <PrimaryButton
          size='sm'
          icon={isCopied ? 'check' : 'copy'}
          iconSize={14}
          onClick={async () => {
            if (await copy(vaultKey)) toast.success('Vault key copied')
          }}
        >
          {isCopied ? 'Copied' : 'Copy key'}
        </PrimaryButton>
      </div>
    </div>
  )
}
