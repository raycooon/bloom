import type { ButtonHTMLAttributes } from 'react'

import { buttonStyles } from '@/components/ui/button-styles'
import type { ButtonSize, ButtonVariant } from '@/components/ui/button-styles'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  )
}
