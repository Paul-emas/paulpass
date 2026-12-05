import { useRef, useState } from 'react'
import { cx } from '../../lib/class-names.js'

export function Transition({ show, enterClassName, exitClassName, className, children }) {
  const [isMounted, setIsMounted] = useState(show)
  if (show && !isMounted) setIsMounted(true)

  const lastShownChildren = useRef(children)
  if (show) lastShownChildren.current = children

  function handleAnimationEnd(event) {
    if (!show && event.target === event.currentTarget) setIsMounted(false)
  }

  if (!isMounted) return null
  return (
    <div
      inert={!show}
      onAnimationEnd={handleAnimationEnd}
      className={cx(className, show ? enterClassName : exitClassName)}
    >
      {show ? children : lastShownChildren.current}
    </div>
  )
}
