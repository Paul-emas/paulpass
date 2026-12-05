import { useEffect, useMemo, useRef, useState } from 'react'
import { Toaster, toast } from 'sonner'
import { useVault } from '../hooks/use-vault.js'
import { useBridgeStore } from '../bridge.js'
import { TopBar } from './top-bar/index.jsx'
import { JarController } from './jar/jar-controller.jsx'
import { PrimaryButton } from './ui/button.jsx'
import { Icon } from './ui/icon.jsx'

const SLIP_DROP_MS = 460

function toSlip({ key, value }) {
  try {
    const slip = JSON.parse(value)
    if (slip && typeof slip.title === 'string') return { ...slip, id: key }
  } catch {}
  return { id: key, type: 'password', title: key, subtitle: 'Saved entry', secret: value }
}

export function App() {
  const { vault } = useVault()
  const {
    entries,
    entriesError,
    addEntry,
    removeEntry,
    invite,
    inviteError,
    pair,
    pairStatus,
    pairError,
    updateStatus,
    updateError,
    applyUpdate,
    autopassExitCode
  } = useBridgeStore()

  const slips = useMemo(() => entries.map(toSlip), [entries])

  const [activeSlipId, setActiveSlipId] = useState(null)
  const [fallingSlip, setFallingSlip] = useState(null)

  const dropTimer = useRef(null)
  useEffect(() => () => clearTimeout(dropTimer.current), [])

  const activeSlip = slips.find((slip) => slip.id === activeSlipId) ?? null

  async function removeSlipFromJar(slipId) {
    const slip = slips.find((item) => item.id === slipId)
    const removing = removeEntry(slipId)
    if (slipId === activeSlipId) setActiveSlipId(null)
    if (await removing) toast.success('Slip deleted', { description: slip?.title })
    else toast.error(useBridgeStore.getState().entriesError)
  }

  function dropSlipInJar(draft) {
    const id = crypto.randomUUID()
    setFallingSlip({ id, title: draft.title })
    clearTimeout(dropTimer.current)
    dropTimer.current = setTimeout(async () => {
      const added = await addEntry(id, JSON.stringify(draft))
      setFallingSlip(null)
      if (added) setActiveSlipId(id)
      if (added) toast.success('Slip added', { description: draft.title })
      else toast.error(useBridgeStore.getState().entriesError)
    }, SLIP_DROP_MS)
  }

  async function joinVault(key) {
    setActiveSlipId(null)
    const toastId = toast.loading('Joining vault…', {
      description: 'Keep the other device open'
    })
    const joined = await pair(key)
    if (joined) toast.success('Joined vault', { id: toastId, description: null })
    else toast.error(useBridgeStore.getState().pairError, { id: toastId, description: null })
  }

  const notices = []
  if (updateStatus === 'updating') notices.push('Downloading an update…')
  if (updateStatus === 'failed') notices.push('Update failed: ' + updateError)
  if (pairStatus === 'pairing') notices.push('Joining vault… keep the other device open')
  if (pairStatus === 'failed') notices.push(pairError)
  if (inviteError) notices.push(inviteError)
  if (entriesError) notices.push(entriesError)
  if (autopassExitCode !== null) {
    notices.push('Autopass worker stopped (code ' + autopassExitCode + ')')
  }

  const isUpdateReady = updateStatus === 'ready' || updateStatus === 'applying'

  return (
    <div className='min-h-screen flex flex-col gap-6 max-w-5xl mx-auto px-6 py-6 lg:px-8'>
      <TopBar
        vault={{ ...vault, key: invite }}
        onJoinVault={joinVault}
        isJoining={pairStatus === 'pairing'}
        onDropSlip={dropSlipInJar}
      />

      {isUpdateReady && (
        <div
          role='status'
          className='flex items-center justify-between gap-4 px-4 py-2 rounded-full border-2 font-label text-label-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container border-light-outline/20 dark:border-dark-outline-variant/50'
        >
          <span>An update is ready.</span>
          <PrimaryButton size='sm' disabled={updateStatus === 'applying'} onClick={applyUpdate}>
            {updateStatus === 'applying' ? 'Updating…' : 'Apply update'}
          </PrimaryButton>
        </div>
      )}

      {notices.map((notice) => (
        <p
          key={notice}
          role='status'
          className='px-4 py-2 rounded-full border-2 font-label text-label-sm bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline/20 dark:border-dark-outline-variant/50'
        >
          {notice}
        </p>
      ))}

      <main className='flex-1 flex flex-col'>
        <JarController
          slips={slips}
          activeSlip={activeSlip}
          fallingSlip={fallingSlip}
          peerCount={vault.peerCount}
          onSelectSlip={setActiveSlipId}
          onPutBackSlip={() => setActiveSlipId(null)}
          onRemoveSlip={removeSlipFromJar}
        />
      </main>

      <Toaster
        position='top-center'
        icons={{
          success: <Icon name='check' size={16} />,
          error: <Icon name='close' size={16} />
        }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              'flex items-center gap-3 w-full px-4 py-3 rounded-3xl border-2 shadow-lg [--gray11:currentColor] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline/20 dark:border-dark-outline-variant/50',
            icon: 'relative flex items-center justify-center size-4 shrink-0',
            title: 'font-label text-label-sm',
            description:
              'font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant',
            success: '[&_[data-icon]]:text-light-tertiary dark:[&_[data-icon]]:text-dark-tertiary',
            error: '[&_[data-icon]]:text-light-error dark:[&_[data-icon]]:text-dark-error'
          }
        }}
      />
    </div>
  )
}
