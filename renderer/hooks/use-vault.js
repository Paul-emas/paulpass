import { useCallback, useMemo } from 'react'
import { useBridgeStore } from '../bridge.js'

function toSlip({ key, value }) {
  try {
    const slip = JSON.parse(value)
    if (slip && typeof slip.title === 'string') return { ...slip, id: key }
  } catch {}
  return { id: key, type: 'password', title: key, subtitle: 'Saved entry', secret: value }
}

export function useVault() {
  const { entries, invite, addEntry, removeEntry } = useBridgeStore()

  const slips = useMemo(() => entries.map(toSlip), [entries])
  const vault = useMemo(() => ({ key: invite, peerCount: 0 }), [invite])

  const addSlip = useCallback(
    async (draft) => {
      const id = crypto.randomUUID()
      const added = await addEntry(id, JSON.stringify(draft))
      return added ? { id, ...draft } : null
    },
    [addEntry]
  )

  const removeSlip = useCallback((slipId) => removeEntry(slipId), [removeEntry])

  return {
    vault,
    slips,
    addSlip,
    removeSlip
  }
}
