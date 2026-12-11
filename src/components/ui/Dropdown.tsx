import { Fragment, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

import { cn } from '@/lib/cn'

export interface DropdownItem {
  label: string
  icon?: ReactNode
  to?: string
  onSelect?: () => void
  /** Destructive action styling. Text stays readable in every menu state. */
  tone?: 'default' | 'danger'
  /** Draws a divider above this item; the divider itself is not focusable. */
  separatorBefore?: boolean
  disabled?: boolean
}

export interface DropdownProps {
  label: string
  trigger: ReactNode
  items: DropdownItem[]
  align?: 'start' | 'end'
  side?: 'top' | 'bottom'
  className?: string
  triggerClassName?: string
}

export function Dropdown({
  label,
  trigger,
  items,
  align = 'start',
  side = 'bottom',
  className,
  triggerClassName,
}: DropdownProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<Array<HTMLElement | null>>([])

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && !containerRef.current?.contains(target)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  useEffect(() => {
    if (open) itemRefs.current[0]?.focus()
  }, [open])

  function closeAndReturnFocus() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      closeAndReturnFocus()
      return
    }

    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return

    event.preventDefault()
    const elements = itemRefs.current.filter((element): element is HTMLElement => Boolean(element))
    if (elements.length === 0) return

    const currentIndex = elements.indexOf(document.activeElement as HTMLElement)
    const direction = event.key === 'ArrowDown' ? 1 : -1
    const nextIndex =
      currentIndex === -1 ? 0 : (currentIndex + direction + elements.length) % elements.length

    elements[nextIndex]?.focus()
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((current) => !current)}
        className={triggerClassName}
      >
        {trigger}
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            'absolute z-50 min-w-48 rounded-card border border-line bg-surface p-1.5 shadow-float',
            align === 'end' ? 'right-0' : 'left-0',
            side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {items.map((item, index) => {
            const itemClass = cn(
              'flex w-full items-center gap-2.5 rounded-[0.5rem] px-3 py-2 text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-60',
              item.tone === 'danger'
                ? 'text-danger hover:bg-danger/10 focus-visible:bg-danger/10'
                : 'text-ink-subtle hover:bg-canvas-sunken hover:text-ink focus-visible:bg-canvas-sunken focus-visible:text-ink',
            )

            const setItemRef = (node: HTMLElement | null) => {
              itemRefs.current[index] = node
            }

            const separator = item.separatorBefore ? (
              <div
                role="separator"
                className="my-1 border-t border-line"
                key={`${item.label}-separator`}
              />
            ) : null

            if (item.to) {
              return (
                <Fragment key={item.label}>
                  {separator}
                  <NavLink
                    ref={setItemRef}
                    to={item.to}
                    role="menuitem"
                    className={itemClass}
                    onClick={() => setOpen(false)}
                  >
                    {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
                    {item.label}
                  </NavLink>
                </Fragment>
              )
            }

            return (
              <Fragment key={item.label}>
                {separator}
                <button
                  ref={setItemRef}
                  type="button"
                  role="menuitem"
                  className={itemClass}
                  disabled={item.disabled}
                  onClick={() => {
                    setOpen(false)
                    item.onSelect?.()
                  }}
                >
                  {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
                  {item.label}
                </button>
              </Fragment>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
