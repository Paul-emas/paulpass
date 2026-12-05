// UI-only placeholder key in the design's `hk-xxxx-xxxx-xxxx-xxxx` shape.
export function generateVaultKey() {
  const groups = Array.from(crypto.getRandomValues(new Uint16Array(4)), (n) =>
    n.toString(16).padStart(4, '0')
  )
  return 'hk-' + groups.join('-')
}
