import { useEffect, useRef } from 'react'

import type { AvatarLook } from '@/features/avatar/types'
import { cn } from '@/lib/cn'
import { AVATAR_SIZE, drawAvatar } from '@/lib/pixel-avatar'

export interface PixelAvatarProps {
  look: AvatarLook
  label: string
  size?: number
  className?: string
  rounded?: boolean
}

/**
 * Preview-only avatar. Final layered PNG compositing replaces this in Phase 4;
 * nearest-neighbour scaling keeps the sprite crisp at every size.
 */
export function PixelAvatar({
  look,
  label,
  size = 40,
  className,
  rounded = true,
}: PixelAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d')
    if (!context) return
    drawAvatar(context, look)
  }, [look])

  return (
    <canvas
      ref={canvasRef}
      width={AVATAR_SIZE}
      height={AVATAR_SIZE}
      role="img"
      aria-label={label}
      className={cn('[image-rendering:pixelated]', rounded && 'rounded-avatar', className)}
      style={{ width: size, height: size }}
    />
  )
}
