import { useRef } from 'react'
import type { KeyboardEvent } from 'react'

import { cn } from '@/lib/cn'
import { tabId, tabPanelId } from '@/components/ui/tab-ids'

export interface TabItem {
  value: string
  label: string
  count?: number
}

export interface TabsProps {
  items: TabItem[]
  value: string
  onChange: (value: string) => void
  /** Prefix for tab and panel ids. Panels should use the exported helpers. */
  idBase: string
  label: string
  className?: string
}

export function Tabs({ items, value, onChange, idBase, label, className }: TabsProps) {
  const buttons = useRef(new Map<string, HTMLButtonElement>())

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = items.findIndex((item) => item.value === value)
    if (currentIndex === -1) return

    let nextIndex: number
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % items.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + items.length) % items.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = items.length - 1
    } else {
      return
    }

    event.preventDefault()
    const next = items[nextIndex]
    if (!next) return
    onChange(next.value)
    buttons.current.get(next.value)?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className={cn(
        'inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-control bg-canvas-sunken p-1',
        className,
      )}
    >
      {items.map((item) => {
        const selected = item.value === value
        return (
          <button
            key={item.value}
            ref={(node) => {
              if (node) buttons.current.set(item.value, node)
              else buttons.current.delete(item.value)
            }}
            type="button"
            role="tab"
            id={tabId(idBase, item.value)}
            aria-selected={selected}
            aria-controls={tabPanelId(idBase, item.value)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            className={cn(
              'inline-flex min-h-9 items-center gap-1.5 rounded-[0.5rem] px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150',
              selected ? 'bg-surface text-ink shadow-soft' : 'text-ink-subtle hover:text-ink',
            )}
          >
            {item.label}
            {typeof item.count === 'number' ? (
              <span className="text-xs font-normal text-ink-subtle">{item.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
