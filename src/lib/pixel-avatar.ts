import type { AvatarLook } from '@/features/avatar/types'

/**
 * Logical avatar resolution. The preview draws an original, unshaded placeholder
 * character at this size; final layered PNG assets replace it in Phase 4.
 */
export const AVATAR_SIZE = 32

const EYE_COLOUR = '#2b2f2a'
const DEFAULT_BACKGROUND = 'transparent'

function parseHex(hex: string): [number, number, number] | null {
  const value = hex.replace('#', '')
  if (value.length !== 6) return null
  const number = Number.parseInt(value, 16)
  if (Number.isNaN(number)) return null
  return [(number >> 16) & 0xff, (number >> 8) & 0xff, number & 0xff]
}

function toHex(channels: [number, number, number]): string {
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

function mix(hex: string, target: [number, number, number], amount: number): string {
  const channels = parseHex(hex)
  if (!channels) return hex
  const ratio = Math.min(Math.max(amount, 0), 1)
  const mixed: [number, number, number] = [
    Math.round(channels[0] + (target[0] - channels[0]) * ratio),
    Math.round(channels[1] + (target[1] - channels[1]) * ratio),
    Math.round(channels[2] + (target[2] - channels[2]) * ratio),
  ]
  return toHex(mixed)
}

export function shade(hex: string, amount: number): string {
  return mix(hex, [0, 0, 0], amount)
}

export function tint(hex: string, amount: number): string {
  return mix(hex, [255, 255, 255], amount)
}

/**
 * Paints the preview character onto a 32×32 canvas context.
 *
 * Alignment follows design.md: feet at y=30, eye line at y=13, head 12px wide.
 * Layer order mirrors the future compositor so the preview is a faithful stand-in.
 */
export function drawAvatar(context: CanvasRenderingContext2D, look: AvatarLook): void {
  const background = look.background || DEFAULT_BACKGROUND
  const skinShade = shade(look.skin, 0.14)
  const hairShade = shade(look.hair, 0.22)
  const hairLight = tint(look.hair, 0.16)
  const topShade = shade(look.top, 0.12)
  const bottomShade = shade(look.bottom, 0.14)
  const mouth = shade(look.skin, 0.45)

  function px(x: number, y: number, width: number, height: number, colour: string) {
    context.fillStyle = colour
    context.fillRect(x, y, width, height)
  }

  context.clearRect(0, 0, AVATAR_SIZE, AVATAR_SIZE)

  if (background !== DEFAULT_BACKGROUND) {
    px(0, 0, AVATAR_SIZE, AVATAR_SIZE, background)
    px(10, 31, 12, 1, shade(background, 0.07))
  }

  // Rear hair sits behind the body.
  if (look.hairStyle === 'long') {
    px(8, 7, 16, 15, look.hair)
    px(8, 20, 2, 4, hairShade)
    px(22, 20, 2, 4, hairShade)
  }

  // Legs and shoes.
  px(12, 26, 3, 4, look.bottom)
  px(17, 26, 3, 4, look.bottom)
  px(14, 26, 1, 4, bottomShade)
  px(17, 26, 1, 4, bottomShade)
  px(12, 30, 4, 1, look.shoes)
  px(16, 30, 4, 1, look.shoes)
  px(12, 30, 4, 1, shade(look.shoes, 0.08))

  // Torso, sleeves and hands.
  px(11, 19, 10, 7, look.top)
  px(11, 24, 10, 1, topShade)
  px(9, 19, 2, 4, look.top)
  px(21, 19, 2, 4, look.top)
  px(9, 22, 2, 1, topShade)
  px(21, 22, 2, 1, topShade)
  px(9, 23, 2, 2, look.skin)
  px(21, 23, 2, 2, look.skin)
  px(14, 19, 4, 1, topShade)

  // Neck and head.
  px(15, 17, 2, 2, skinShade)
  px(10, 7, 12, 10, look.skin)
  px(9, 12, 1, 3, look.skin)
  px(22, 12, 1, 3, look.skin)
  px(18, 15, 3, 1, skinShade)

  // Face.
  px(13, 13, 2, 2, EYE_COLOUR)
  px(17, 13, 2, 2, EYE_COLOUR)
  px(13, 13, 1, 1, tint(EYE_COLOUR, 0.55))
  px(17, 13, 1, 1, tint(EYE_COLOUR, 0.55))
  px(15, 15, 2, 1, mouth)

  // Front hair.
  if (look.hairStyle === 'bun') {
    px(14, 3, 4, 3, look.hair)
    px(15, 3, 2, 1, hairLight)
  }

  px(9, 6, 14, 3, look.hair)
  px(11, 6, 6, 1, hairLight)
  px(9, 9, 2, 4, look.hair)
  px(21, 9, 2, 4, look.hair)
  px(9, 12, 2, 1, hairShade)
  px(21, 12, 2, 1, hairShade)

  if (look.hairStyle === 'long') {
    px(8, 9, 2, 12, look.hair)
    px(22, 9, 2, 12, look.hair)
    px(8, 20, 1, 3, hairShade)
    px(23, 20, 1, 3, hairShade)
  }
}
