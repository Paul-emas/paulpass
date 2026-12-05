const bridge = window.bridge
const decoder = new TextDecoder('utf-8')

document.getElementById('v').innerText += bridge.pkg().version

function showUpdateReady() {
  document.getElementById('v').innerText = 'Update ready!'
  const btn = document.getElementById('update-btn')
  btn.style.display = 'inline-block'
  btn.onclick = async () => {
    btn.disabled = true
    btn.innerText = 'Updating...'
    try {
      await bridge.applyUpdate()
      await bridge.appAfterUpdate()
    } catch (err) {
      document.getElementById('v').innerText = 'Update failed: ' + err.message
      btn.style.display = 'none'
    }
  }
}

function onWorkerUpdaterEvent(name) {
  if (name === 'updating') {
    document.getElementById('v').innerText = 'UPDATING...'
    return
  }
  if (name === 'updated') showUpdateReady()
}

const workers = {
  main: '/workers/main.js',
  autopass: '/workers/autopass.js'
}

bridge.startWorker(workers.main)

let sentHello = false

const offWorkerStdout = bridge.onWorkerStdout(workers.main, (data) => {
  console.log('worker stdout', '[', workers.main, ']:', decoder.decode(data))
})

const offWorkerStderr = bridge.onWorkerStderr(workers.main, (data) => {
  console.error('worker stderr', '[', workers.main, ']:', decoder.decode(data))
})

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

// --- Autopass -------------------------------------------------------------

const autopass = bridge.autopass
const $ = (id) => document.getElementById(id)

bridge.onWorkerStderr(workers.autopass, (data) => {
  console.error('worker stderr', '[', workers.autopass, ']:', decoder.decode(data))
})

bridge.onWorkerExit(workers.autopass, (code) => {
  console.error('autopass worker exited with code', code)
  $('list-status').innerText = 'Autopass worker stopped (code ' + code + ')'
})

// The worker pushes { event: 'update' } whenever the vault changes, locally or
// from a paired device.
bridge.onWorkerIPC(workers.autopass, (data) => {
  let msg
  try {
    msg = JSON.parse(decoder.decode(data))
  } catch {
    return
  }
  if (msg.event === 'update') refreshList()
})

async function refreshInvite() {
  try {
    const invite = await autopass.invite()
    $('invite').innerText = invite
    $('copy-invite').disabled = false
  } catch (err) {
    $('invite').innerText = 'Could not create invite: ' + err.message
  }
}

async function refreshList() {
  try {
    const entries = await autopass.list()
    const ul = $('entries')
    ul.replaceChildren(...entries.map(renderEntry))
    $('list-status').innerText = entries.length === 0 ? 'No entries yet' : ''
  } catch (err) {
    $('list-status').innerText = 'Could not list entries: ' + err.message
  }
}

function renderEntry({ key, value }) {
  const li = document.createElement('li')
  const k = document.createElement('span')
  k.className = 'key'
  k.textContent = key
  const v = document.createElement('span')
  v.className = 'value'
  v.textContent = value
  const btn = document.createElement('button')
  btn.textContent = 'Remove'
  btn.onclick = async () => {
    btn.disabled = true
    try {
      await autopass.remove(key)
      await refreshList()
    } catch (err) {
      btn.disabled = false
      $('list-status').innerText = 'Remove failed: ' + err.message
    }
  }
  li.append(k, v, btn)
  return li
}

$('copy-invite').onclick = () => navigator.clipboard.writeText($('invite').innerText)

$('add-form').onsubmit = async (evt) => {
  evt.preventDefault()
  try {
    await autopass.add($('add-key').value, $('add-value').value)
    $('add-form').reset()
    await refreshList()
  } catch (err) {
    $('list-status').innerText = 'Add failed: ' + err.message
  }
}

$('get-form').onsubmit = async (evt) => {
  evt.preventDefault()
  const key = $('get-key').value
  try {
    const entry = await autopass.get(key)
    $('get-result').innerText = entry === null ? 'No entry for "' + key + '"' : entry.value
  } catch (err) {
    $('get-result').innerText = 'Get failed: ' + err.message
  }
}

$('pair-form').onsubmit = async (evt) => {
  evt.preventDefault()
  const ok = confirm(
    'Pairing switches this device to the other vault. Entries in the current vault ' +
      'will no longer be shown. Continue?'
  )
  if (!ok) return

  const btn = $('pair-form').querySelector('button')
  btn.disabled = true
  $('pair-status').innerText = 'Pairing… keep the other device open'
  try {
    await autopass.pair($('pair-invite').value)
    $('pair-form').reset()
    $('pair-status').innerText = 'Paired'
    await Promise.all([refreshInvite(), refreshList()])
  } catch (err) {
    $('pair-status').innerText = 'Pairing failed: ' + err.message
  } finally {
    btn.disabled = false
  }
}

bridge.startWorker(workers.autopass)
refreshInvite()
refreshList()
