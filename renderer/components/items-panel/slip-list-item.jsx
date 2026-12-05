import { cx } from '../../lib/class-names.js'
import { Icon } from '../ui/icon.jsx'

export function SlipListItem({ slip, isActive, onSelect, onRemove }) {
  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) return // let the remove button handle its own keys
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(slip.id)
    }
  }

  function handleRemove(event) {
    event.stopPropagation() // removing must not also select the slip
    onRemove(slip.id)
  }

  return (
    <div
      role='button'
      tabIndex={0}
      aria-pressed={isActive}
      onClick={() => onSelect(slip.id)}
      onKeyDown={handleKeyDown}
      className={cx(
        'w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-md',
        'transition-colors duration-state-change',
        isActive
          ? 'border-2 bg-light-surface-container-lowest dark:bg-dark-surface-container-high border-light-outline/25 dark:border-dark-outline-variant/60'
          : 'hover:bg-light-surface-container-lowest/60 dark:hover:bg-dark-surface-container-high/50'
      )}
    >
      <div className='flex items-center gap-3 min-w-0'>
        <Icon
          name={slip.type === 'password' ? 'key' : 'note'}
          className={
            isActive
              ? 'text-light-primary dark:text-dark-tertiary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }
        />
        <div className='min-w-0'>
          <h3 className='truncate font-title text-title-md text-light-on-surface dark:text-dark-on-surface'>
            {slip.title}
          </h3>
          <p className='truncate font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant'>
            {slip.subtitle}
          </p>
        </div>
      </div>

      <button
        type='button'
        aria-label={'Remove ' + slip.title}
        onClick={handleRemove}
        className='shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition-colors text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-error-container dark:hover:bg-dark-error-container hover:text-light-on-error-container dark:hover:text-dark-on-error-container'
      >
        <Icon name='delete' size={16} />
      </button>
    </div>
  )
}
