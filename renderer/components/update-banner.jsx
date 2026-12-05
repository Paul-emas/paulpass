import { useEffect, useState } from 'react'
import { PrimaryButton } from './ui/button.jsx'

const bridge = window.bridge
const decoder = new TextDecoder('utf-8')

const MAIN_WORKER = '/workers/main.js'

// Module-level, not component state: StrictMode runs effects twice in dev and
// the greeting must only go out once.
let hasGreetedWorker = false

// OTA update notice. The main worker sends the pipe strings 'updating' /
// 'updated' (contract with the worker, see AGENTS.md). Hidden while idle.
export function UpdateBanner() {
  const [status, setStatus] = useState('idle') // idle | updating | ready | applying
  const [error, setError] = useState(null)

  useEffect(() => {
    bridge.startWorker(MAIN_WORKER)

    const offStdout = bridge.onWorkerStdout(MAIN_WORKER, (data) => {
      console.log('worker stdout', '[', MAIN_WORKER, ']:', decoder.decode(data))
    })
    const offStderr = bridge.onWorkerStderr(MAIN_WORKER, (data) => {
      console.error('worker stderr', '[', MAIN_WORKER, ']:', decoder.decode(data))
    })
    const offIpc = bridge.onWorkerIPC(MAIN_WORKER, (data) => {
      const message = decoder.decode(data)
      console.log('worker ipc', '[', MAIN_WORKER, ']:', message)
      if (message === 'updating') setStatus('updating')
      if (message === 'updated') setStatus('ready')

      if (!hasGreetedWorker) {
        hasGreetedWorker = true
        bridge.writeWorkerIPC(MAIN_WORKER, 'Hello from renderer')
      }
    })
    const offExit = bridge.onWorkerExit(MAIN_WORKER, (code) => {
      console.log('Worker exited with code', code)
    })

    return () => {
      offStdout()
      offStderr()
      offIpc()
      offExit()
    }
  }, [])

  async function applyUpdate() {
    setStatus('applying')
    try {
      await bridge.applyUpdate()
      await bridge.appAfterUpdate()
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  if (status === 'idle' && !error) return null

  let message = 'Downloading an update…'
  if (error) message = 'Update failed: ' + error
  else if (status === 'ready' || status === 'applying') message = 'An update is ready.'

  return (
    <div
      role='status'
      className='flex items-center justify-between gap-4 px-4 py-2 rounded-full border-2 font-label text-label-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container border-light-outline/20 dark:border-dark-outline-variant/50'
    >
      <span>{message}</span>
      {(status === 'ready' || status === 'applying') && (
        <PrimaryButton size='sm' disabled={status === 'applying'} onClick={applyUpdate}>
          {status === 'applying' ? 'Updating…' : 'Apply update'}
        </PrimaryButton>
      )}
    </div>
  )
}
