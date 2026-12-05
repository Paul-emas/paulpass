const Autopass = require('autopass')
const Corestore = require('corestore')
const path = require('bare-path')
const storage = require('bare-storage')
const FramedStream = require('framed-stream')
const { isBareKit } = require('which-runtime')

// Pipe protocol (JSON in FramedStream frames, see electron/main.js):
//   →worker  { id, method, params }
//   worker→  { id, result } | { id, error }   reply to a request
//   worker→  { event: 'update' }              vault changed (local or remote)

const argv = (i) => Bare.argv[i + (isBareKit ? 0 : 2)]
const dir = argv(4) || storage.persistent()

const pipe = new FramedStream(Bare.IPC)
const store = new Corestore(path.join(dir, 'pear-runtime', 'pass'))

// Pairing needs a store that has no vault of its own yet, so each pair joins
// into a fresh corestore namespace and this core records which namespace is
// active across restarts.
const active = store.get({ name: 'autopass-active', valueEncoding: 'utf-8' })

let pass = null
let opening = open()
let pairing = null

async function open() {
  await active.ready()
  // No record yet = the original vault in the root namespace. Always hand
  // Autopass a session: closing a vault closes its store, which must not take
  // down the root store shared by the next vault and the `active` core.
  const ns = active.length > 0 ? await active.get(active.length - 1) : null
  use(new Autopass(ns === null ? store.session() : store.namespace(ns)))
  await pass.ready()
}

function use(next) {
  pass = next
  pass.on('update', () => send({ event: 'update' }))
}

async function ready() {
  await opening
  return pass
}

const methods = {
  async invite() {
    return (await ready()).createInvite()
  },

  async add({ key, value }) {
    if (typeof key !== 'string' || key === '') throw new Error('key is required')
    await (await ready()).add(key, String(value ?? ''))
    return true
  },

  async get({ key }) {
    return (await ready()).get(key)
  },

  async list() {
    const entries = []
    for await (const { key, value } of (await ready()).list()) entries.push({ key, value })
    return entries
  },

  async remove({ key }) {
    await (await ready()).remove(key)
    return true
  },

  async pair({ invite }) {
    if (typeof invite !== 'string' || invite === '') throw new Error('invite is required')
    if (pairing !== null) throw new Error('already pairing')
    await ready()

    const ns = 'vault-' + Date.now()
    pairing = Autopass.pair(store.namespace(ns), invite.trim())
    try {
      const next = await pairing.finished()
      await next.ready()
      const prev = pass
      await active.append(ns)
      use(next)
      opening = Promise.resolve()
      await prev.close()
      send({ event: 'update' })
      return true
    } finally {
      pairing = null
    }
  }
}

function send(msg) {
  pipe.write(JSON.stringify(msg))
}

pipe.on('data', async (data) => {
  let msg
  try {
    msg = JSON.parse(data.toString())
  } catch {
    console.log('autopass worker: ignoring non-JSON message', data.toString())
    return
  }

  const { id, method, params } = msg
  const fn = Object.hasOwn(methods, method) ? methods[method] : null
  if (fn === null) return send({ id, error: 'unknown method: ' + method })

  try {
    send({ id, result: await fn(params || {}) })
  } catch (err) {
    send({ id, error: err.message })
  }
})
