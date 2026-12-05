import { useCallback, useEffect, useState } from 'react'

const bridge = window.bridge
const autopass = bridge.autopass
const decoder = new TextDecoder('utf-8')

export const AUTOPASS_WORKER = '/workers/autopass.js'

export function Autopass() {
  const [entries, setEntries] = useState([])
  const [status, setStatus] = useState('')

  const refreshList = useCallback(async () => {
    try {
      const list = await autopass.list()
      setEntries(list)
      setStatus(list.length === 0 ? 'No entries yet' : '')
    } catch (err) {
      setStatus('Could not list entries: ' + err.message)
    }
  }, [])

  useEffect(() => {
    bridge.startWorker(AUTOPASS_WORKER)

    const offStderr = bridge.onWorkerStderr(AUTOPASS_WORKER, (data) => {
      console.error('worker stderr', '[', AUTOPASS_WORKER, ']:', decoder.decode(data))
    })
    const offExit = bridge.onWorkerExit(AUTOPASS_WORKER, (code) => {
      console.error('autopass worker exited with code', code)
      setStatus('Autopass worker stopped (code ' + code + ')')
    })
    // The worker pushes { event: 'update' } whenever the vault changes,
    // locally or from a paired device.
    const offIpc = bridge.onWorkerIPC(AUTOPASS_WORKER, (data) => {
      let msg
      try {
        msg = JSON.parse(decoder.decode(data))
      } catch {
        return
      }
      if (msg.event === 'update') refreshList()
    })

    refreshList()

    return () => {
      offStderr()
      offExit()
      offIpc()
    }
  }, [refreshList])

  const onError = (prefix) => (err) => setStatus(prefix + ': ' + err.message)

  return (
    <>
      <Invite />
      <Pair onPaired={refreshList} />
      <AddEntry onAdded={refreshList} onError={onError('Add failed')} />
      <GetEntry />
      <section>
        <h2>Entries</h2>
        <ul id='entries'>
          {entries.map((entry) => (
            <Entry
              key={entry.key}
              entry={entry}
              onRemoved={refreshList}
              onError={onError('Remove failed')}
            />
          ))}
        </ul>
        <p className='status'>{status}</p>
      </section>
    </>
  )
}

function Invite() {
  const [invite, setInvite] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    autopass
      .invite()
      .then((inv) => !cancelled && setInvite(inv))
      .catch((err) => !cancelled && setError(err.message))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section>
      <h2>Invite another device</h2>
      <div className='mono'>
        {error ? 'Could not create invite: ' + error : (invite ?? 'Loading…')}
      </div>
      <button disabled={!invite} onClick={() => navigator.clipboard.writeText(invite)}>
        Copy
      </button>
    </section>
  )
}

function Pair({ onPaired }) {
  const [invite, setInvite] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function onSubmit(evt) {
    evt.preventDefault()
    const ok = confirm(
      'Pairing switches this device to the other vault. Entries in the current vault ' +
        'will no longer be shown. Continue?'
    )
    if (!ok) return

    setBusy(true)
    setStatus('Pairing… keep the other device open')
    try {
      await autopass.pair(invite)
      setInvite('')
      setStatus('Paired')
      onPaired()
    } catch (err) {
      setStatus('Pairing failed: ' + err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h2>Pair with another vault</h2>
      <form onSubmit={onSubmit}>
        <input
          placeholder='Paste invite'
          required
          value={invite}
          onChange={(evt) => setInvite(evt.target.value)}
        />
        <button type='submit' disabled={busy}>
          Pair
        </button>
      </form>
      <p className='status'>{status}</p>
    </section>
  )
}

function AddEntry({ onAdded, onError }) {
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')

  async function onSubmit(evt) {
    evt.preventDefault()
    try {
      await autopass.add(key, value)
      setKey('')
      setValue('')
      onAdded()
    } catch (err) {
      onError(err)
    }
  }

  return (
    <section>
      <h2>Add entry</h2>
      <form onSubmit={onSubmit}>
        <input placeholder='Key' required value={key} onChange={(e) => setKey(e.target.value)} />
        <input placeholder='Value' value={value} onChange={(e) => setValue(e.target.value)} />
        <button type='submit'>Add</button>
      </form>
    </section>
  )
}

function GetEntry() {
  const [key, setKey] = useState('')
  const [result, setResult] = useState('')

  async function onSubmit(evt) {
    evt.preventDefault()
    try {
      const entry = await autopass.get(key)
      setResult(entry === null ? 'No entry for "' + key + '"' : entry.value)
    } catch (err) {
      setResult('Get failed: ' + err.message)
    }
  }

  return (
    <section>
      <h2>Get entry</h2>
      <form onSubmit={onSubmit}>
        <input placeholder='Key' required value={key} onChange={(e) => setKey(e.target.value)} />
        <button type='submit'>Get</button>
      </form>
      <p className='status'>{result}</p>
    </section>
  )
}

function Entry({ entry, onRemoved, onError }) {
  const [busy, setBusy] = useState(false)

  async function onRemove() {
    setBusy(true)
    try {
      await autopass.remove(entry.key)
      onRemoved()
    } catch (err) {
      setBusy(false)
      onError(err)
    }
  }

  return (
    <li>
      <span className='key'>{entry.key}</span>
      <span className='value'>{entry.value}</span>
      <button disabled={busy} onClick={onRemove}>
        Remove
      </button>
    </li>
  )
}
