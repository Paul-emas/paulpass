import { useCallback, useEffect, useRef, useState } from 'react'

// Copies text and flips `isCopied` on for `resetAfterMs` (for "Copied" feedback).
export function useCopyToClipboard(resetAfterMs = 2000) {
  const [isCopied, setIsCopied] = useState(false)
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const copy = useCallback(
    async (text) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        return
      }
      setIsCopied(true)
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setIsCopied(false), resetAfterMs)
    },
    [resetAfterMs]
  )

  return { isCopied, copy }
}
