import { useCallback, useState } from 'react'
import { SAMPLE_SLIPS, SAMPLE_VAULT } from '../data/sample-slips.js'

// Vault data source. Currently in-memory demo data; this is the one place to
// swap in the autopass worker (window.bridge.autopass) later.
export function useVault() {
  const [vault, setVault] = useState(SAMPLE_VAULT)
  const [slips, setSlips] = useState(SAMPLE_SLIPS)

  const addSlip = useCallback((draft) => {
    const slip = { id: crypto.randomUUID(), ...draft }
    setSlips((current) => [slip, ...current])
    return slip
  }, [])

  const removeSlip = useCallback((slipId) => {
    setSlips((current) => current.filter((slip) => slip.id !== slipId))
  }, [])

  const fillWithSampleSlips = useCallback(() => setSlips(SAMPLE_SLIPS), [])
  const emptyJar = useCallback(() => setSlips([]), [])

  const createVault = useCallback(({ name, key }) => {
    setVault((current) => ({ ...current, name, key }))
    setSlips([])
  }, [])

  const joinVault = useCallback(({ key }) => {
    setVault((current) => ({ ...current, name: 'Synced Jar', key }))
    setSlips(SAMPLE_SLIPS)
  }, [])

  return {
    vault,
    slips,
    addSlip,
    removeSlip,
    fillWithSampleSlips,
    emptyJar,
    createVault,
    joinVault
  }
}
