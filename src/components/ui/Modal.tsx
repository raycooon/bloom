import { useEffect, useId, useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/Button'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
}

export function Modal({ open, onClose, title, description, children, footer }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onClick={handleBackdropClick}
      className="m-auto w-[calc(100%-2rem)] max-w-md overscroll-contain rounded-card border border-line bg-surface p-0 text-ink shadow-float backdrop:bg-ink/40 open:animate-modal-in"
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5">
        <div>
          <h2 id={titleId} className="text-lg font-semibold tracking-tight">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="mt-1 text-sm text-ink-subtle">
              {description}
            </p>
          ) : null}
        </div>
        <Button
          variant="quiet"
          size="sm"
          aria-label="Close dialog"
          onClick={onClose}
          className="-mt-1 -mr-2 px-2"
        >
          <X aria-hidden="true" size={18} />
        </Button>
      </div>
      {children ? <div className="px-5 pt-4 text-sm text-ink-subtle">{children}</div> : null}
      {footer ? <div className="flex justify-end gap-2 px-5 pt-5 pb-5">{footer}</div> : null}
    </dialog>
  )
}
