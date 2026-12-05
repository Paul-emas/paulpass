export function SyncStatus({ peerCount }) {
  return (
    <span className='inline-flex items-center gap-1.5 font-label text-label-sm text-light-tertiary dark:text-dark-tertiary'>
      <span
        aria-hidden='true'
        className='w-2 h-2 rounded-full bg-light-tertiary dark:bg-dark-tertiary'
      />
      <span>
        {peerCount} {peerCount === 1 ? 'peer' : 'peers'}
      </span>
    </span>
  )
}
