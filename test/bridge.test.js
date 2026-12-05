import { describe, test, expect, jest, afterEach } from '@jest/globals'

const flush = () => new Promise((resolve) => setImmediate(resolve))

function createBridge(autopass = {}) {
  return {
    pkg: () => ({ version: '1.0.0' }),
    startWorker: jest.fn(),
    onWorkerStdout: jest.fn(() => jest.fn()),
    onWorkerStderr: jest.fn(() => jest.fn()),
    onWorkerIPC: jest.fn(() => jest.fn()),
    onWorkerExit: jest.fn(() => jest.fn()),
    writeWorkerIPC: jest.fn(),
    applyUpdate: jest.fn().mockResolvedValue(),
    appAfterUpdate: jest.fn().mockResolvedValue(),
    autopass: {
      invite: jest.fn().mockResolvedValue('invite-code'),
      pair: jest.fn().mockResolvedValue(true),
      add: jest.fn().mockResolvedValue(true),
      get: jest.fn().mockResolvedValue(null),
      list: jest.fn().mockResolvedValue([]),
      remove: jest.fn().mockResolvedValue(true),
      ...autopass
    }
  }
}

async function loadStore(autopass) {
  const bridge = createBridge(autopass)
  global.window = { bridge }
  let useBridgeStore
  jest.isolateModules(() => {
    useBridgeStore = require('../renderer/bridge.js').useBridgeStore
  })
  await flush()
  return { store: useBridgeStore, autopass: bridge.autopass }
}

afterEach(() => {
  delete global.window
})

describe('loading the invite', () => {
  test('loads the invite into the store on startup', async () => {
    const { store, autopass } = await loadStore()

    expect(autopass.invite).toHaveBeenCalledTimes(1)
    expect(store.getState().invite).toBe('invite-code')
    expect(store.getState().inviteError).toBeNull()
  })

  test('sets inviteError when the invite cannot be created', async () => {
    const { store } = await loadStore({
      invite: jest.fn().mockRejectedValue(new Error('worker offline'))
    })

    expect(store.getState().invite).toBeNull()
    expect(store.getState().inviteError).toBe('Could not create invite: worker offline')
  })

  test('refreshInvite replaces the invite and clears a previous error', async () => {
    const invite = jest
      .fn()
      .mockRejectedValueOnce(new Error('worker offline'))
      .mockResolvedValueOnce('fresh-invite')
    const { store } = await loadStore({ invite })

    expect(store.getState().inviteError).not.toBeNull()

    await store.getState().refreshInvite()

    expect(store.getState().invite).toBe('fresh-invite')
    expect(store.getState().inviteError).toBeNull()
  })
})

describe('adding a note', () => {
  const draft = { type: 'note', title: 'Wifi', subtitle: 'Home', secret: 'hunter2' }

  test('adds the note and refreshes entries', async () => {
    const saved = { key: 'note-1', value: JSON.stringify(draft) }
    const list = jest.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([saved])
    const { store, autopass } = await loadStore({ list })

    const added = await store.getState().addEntry('note-1', JSON.stringify(draft))

    expect(added).toBe(true)
    expect(autopass.add).toHaveBeenCalledWith('note-1', JSON.stringify(draft))
    expect(store.getState().entries).toEqual([saved])
    expect(store.getState().entriesError).toBeNull()
  })

  test('returns false and keeps entries when adding fails', async () => {
    const existing = { key: 'note-0', value: 'old' }
    const list = jest.fn().mockResolvedValue([existing])
    const { store } = await loadStore({
      list,
      add: jest.fn().mockRejectedValue(new Error('key is required'))
    })

    const added = await store.getState().addEntry('', 'value')

    expect(added).toBe(false)
    expect(store.getState().entriesError).toBe('Add failed: key is required')
    expect(store.getState().entries).toEqual([existing])
    expect(list).toHaveBeenCalledTimes(1)
  })
})

describe('removing a note', () => {
  test('removes the note and refreshes entries', async () => {
    const first = { key: 'note-1', value: 'one' }
    const second = { key: 'note-2', value: 'two' }
    const list = jest.fn().mockResolvedValueOnce([first, second]).mockResolvedValueOnce([second])
    const { store, autopass } = await loadStore({ list })

    expect(store.getState().entries).toEqual([first, second])

    const removed = await store.getState().removeEntry('note-1')

    expect(removed).toBe(true)
    expect(autopass.remove).toHaveBeenCalledWith('note-1')
    expect(store.getState().entries).toEqual([second])
  })

  test('returns false and sets entriesError when removing fails', async () => {
    const existing = { key: 'note-1', value: 'one' }
    const { store } = await loadStore({
      list: jest.fn().mockResolvedValue([existing]),
      remove: jest.fn().mockRejectedValue(new Error('autopass worker exited'))
    })

    const removed = await store.getState().removeEntry('note-1')

    expect(removed).toBe(false)
    expect(store.getState().entriesError).toBe('Remove failed: autopass worker exited')
    expect(store.getState().entries).toEqual([existing])
  })
})

describe('joining a vault', () => {
  test('pairs with the key, then reloads the invite and entries', async () => {
    const joined = { key: 'note-9', value: 'from the other device' }
    const list = jest.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([joined])
    const invite = jest.fn().mockResolvedValueOnce('old-invite').mockResolvedValueOnce('new-invite')
    const { store, autopass } = await loadStore({ list, invite })

    const paired = await store.getState().pair('vault-key')

    expect(paired).toBe(true)
    expect(autopass.pair).toHaveBeenCalledWith('vault-key')
    expect(store.getState().pairStatus).toBe('paired')
    expect(store.getState().invite).toBe('new-invite')
    expect(store.getState().entries).toEqual([joined])
  })

  test('returns false and sets pairError when pairing fails', async () => {
    const { store } = await loadStore({
      pair: jest.fn().mockRejectedValue(new Error('invalid invite'))
    })

    const paired = await store.getState().pair('bad-key')

    expect(paired).toBe(false)
    expect(store.getState().pairStatus).toBe('failed')
    expect(store.getState().pairError).toBe('Pairing failed: invalid invite')
  })
})
