// The slip that drops through the jar mouth when a new one is saved.
export function FallingSlip({ title }) {
  return (
    <div className='absolute top-16 left-1/2 -translate-x-1/2 z-20 w-48 p-3 rounded-md border-2 shadow-md pointer-events-none animate-slip-in bg-paper-password dark:bg-dark-surface-container-high text-paper-ink dark:text-dark-on-surface border-light-outline/30 dark:border-dark-outline'>
      <span className='block truncate font-label text-label-sm'>{title}</span>
    </div>
  )
}
