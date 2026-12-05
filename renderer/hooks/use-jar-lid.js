import { useCallback, useEffect, useRef, useState } from 'react'

const LID_OPEN_MS = 520

export function useJarLid() {
  const [isLidOpen, setIsLidOpen] = useState(false)
  const closeTimer = useRef(null)

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const liftLid = useCallback(() => {
    setIsLidOpen(true)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setIsLidOpen(false), LID_OPEN_MS)
  }, [])

  return { isLidOpen, liftLid }
}
