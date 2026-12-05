import { useCallback, useEffect, useRef, useState } from 'react'

export function useCopyToClipboard(resetAfterMs = 2000) {
  const [isCopied, setIsCopied] = useState(false)
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const copy = useCallback(
    async (text) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        return false
      }
      setIsCopied(true)
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setIsCopied(false), resetAfterMs)
      return true
    },
    [resetAfterMs]
  )

  return { isCopied, copy }
}
