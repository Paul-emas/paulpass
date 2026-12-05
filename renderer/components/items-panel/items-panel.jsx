import { useMemo, useState } from 'react'
import { IconButton } from '../ui/button.jsx'
import { SearchField } from '../ui/search-field.jsx'
import { UnderlineTabs } from '../ui/underline-tabs.jsx'
import { SlipListItem } from './slip-list-item.jsx'

const SLIP_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'password', label: 'Passwords' },
  { value: 'note', label: 'Notes' }
]

function matchesSlip(slip, filter, query) {
  if (filter !== 'all' && slip.type !== filter) return false
  if (!query) return true
  const needle = query.toLowerCase()
  return slip.title.toLowerCase().includes(needle) || slip.subtitle.toLowerCase().includes(needle)
}

// Right-hand list of every slip, with search and type filter.
export function ItemsPanel({ slips, activeSlipId, onSelectSlip, onRemoveSlip, onClose }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const visibleSlips = useMemo(
    () => slips.filter((slip) => matchesSlip(slip, filter, query.trim())),
    [slips, filter, query]
  )

  return (
    <aside className='lg:col-span-5 flex flex-col gap-4 p-6 rounded-xl border-2 bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline/25 dark:border-dark-outline-variant/60'>
      <div className='flex items-center justify-between gap-3'>
        <div className='flex items-baseline gap-2.5'>
          <h2 className='font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface'>
            Items
          </h2>
          <span className='font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant'>
            {slips.length}
          </span>
        </div>
        <IconButton icon='close' label='Close item list' tone='surface' onClick={onClose} />
      </div>

      <SearchField value={query} onChange={setQuery} placeholder='Search passwords and notes' />

      <UnderlineTabs
        label='Filter items by type'
        tone='surface'
        options={SLIP_FILTERS}
        value={filter}
        onChange={setFilter}
        className='gap-5'
      />

      {visibleSlips.length > 0 ? (
        <div className='flex flex-col max-h-110 overflow-y-auto divide-y divide-light-outline/15 dark:divide-dark-outline-variant/30'>
          {visibleSlips.map((slip) => (
            <SlipListItem
              key={slip.id}
              slip={slip}
              isActive={slip.id === activeSlipId}
              onSelect={onSelectSlip}
              onRemove={onRemoveSlip}
            />
          ))}
        </div>
      ) : (
        <p className='max-w-xs mx-auto py-10 px-4 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant'>
          {slips.length === 0
            ? 'Your jar is empty — drop your first password or note inside.'
            : 'No slips match your search.'}
        </p>
      )}
    </aside>
  )
}
