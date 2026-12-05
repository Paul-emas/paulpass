import { create } from 'zustand'

const bridge = window.bridge
const decoder = new TextDecoder('utf-8')

const workers = {
  main: '/workers/main.js',
  autopass: '/workers/autopass.js'
}

bridge.startWorker(workers.main)
bridge.startWorker(workers.autopass)

const offWorkerStdout = bridge.onWorkerStdout(workers.main, (data) => {
  console.log('worker stdout', '[', workers.main, ']:', decoder.decode(data))
})

const offWorkerStderr = bridge.onWorkerStderr(workers.main, (data) => {
  console.error('worker stderr', '[', workers.main, ']:', decoder.decode(data))
})

let sentHello = false

const offWorkerIpc = bridge.onWorkerIPC(workers.main, (data) => {
  const message = decoder.decode(data)
  console.log('worker ipc', '[', workers.main, ']:', message)
  onWorkerUpdaterEvent(message)

  if (!sentHello) {
    sentHello = true
    bridge.writeWorkerIPC(workers.main, 'Hello from renderer')
  }
})

const offWorkerExit = bridge.onWorkerExit(workers.main, (code) => {
  console.log('Worker exited with code', code)
  offWorkerStdout()
  offWorkerStderr()
  offWorkerIpc()
  offWorkerExit()
})

bridge.onWorkerStderr(workers.autopass, (data) => {
  console.error('worker stderr', '[', workers.autopass, ']:', decoder.decode(data))
})

bridge.onWorkerExit(workers.autopass, (code) => {
  console.error('autopass worker exited with code', code)
})

const autopass = bridge.autopass

export const useBridgeStore = create((set, get) => ({
  version: bridge.pkg().version,
  updateStatus: 'idle',
  updateError: null,

  autopassExitCode: null,

  invite: null,
  inviteError: null,

  entries: [],
  entriesError: null,

  lookupResult: null,
  lookupError: null,

  pairStatus: 'idle',
  pairError: null,

  refreshInvite: async () => {
    try {
      const invite = await autopass.invite()
      set({ invite, inviteError: null })
    } catch (err) {
      set({ inviteError: 'Could not create invite: ' + err.message })
    }
  },

  refreshEntries: async () => {
    try {
      const entries = await autopass.list()
      set({ entries, entriesError: null })
    } catch (err) {
      set({ entriesError: 'Could not list entries: ' + err.message })
    }
  },

  addEntry: async (key, value) => {
    try {
      await autopass.add(key, value)
      await get().refreshEntries()
      return true
    } catch (err) {
      set({ entriesError: 'Add failed: ' + err.message })
      return false
    }
  },

  removeEntry: async (key) => {
    try {
      await autopass.remove(key)
      await get().refreshEntries()
      return true
    } catch (err) {
      set({ entriesError: 'Remove failed: ' + err.message })
      return false
    }
  },

  lookupEntry: async (key) => {
    try {
      const entry = await autopass.get(key)
      set({ lookupResult: { key, entry }, lookupError: null })
    } catch (err) {
      set({ lookupResult: null, lookupError: 'Get failed: ' + err.message })
    }
  },

  pair: async (invite) => {
    set({ pairStatus: 'pairing', pairError: null })
    try {
      await autopass.pair(invite)
      set({ pairStatus: 'paired' })
      await Promise.all([get().refreshInvite(), get().refreshEntries()])
      return true
    } catch (err) {
      set({ pairStatus: 'failed', pairError: 'Pairing failed: ' + err.message })
      return false
    }
  },

  applyUpdate: async () => {
    set({ updateStatus: 'applying', updateError: null })
    try {
      await bridge.applyUpdate()
      await bridge.appAfterUpdate()
    } catch (err) {
      set({ updateStatus: 'failed', updateError: err.message })
    }
  }
}))

function onWorkerUpdaterEvent(name) {
  if (name === 'updating') useBridgeStore.setState({ updateStatus: 'updating' })
  if (name === 'updated') useBridgeStore.setState({ updateStatus: 'ready' })
}

bridge.onWorkerExit(workers.autopass, (code) => {
  useBridgeStore.setState({ autopassExitCode: code })
})

bridge.onWorkerIPC(workers.autopass, (data) => {
  let msg
  try {
    msg = JSON.parse(decoder.decode(data))
  } catch {
    return
  }
  if (msg.event === 'update') useBridgeStore.getState().refreshEntries()
})

useBridgeStore.getState().refreshInvite()
useBridgeStore.getState().refreshEntries()
