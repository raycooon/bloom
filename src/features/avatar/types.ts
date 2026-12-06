export type HairStyle = 'short' | 'long' | 'bun'

/**
 * A complete avatar configuration. Asset ids and layer composition arrive with the
 * real renderer in Phase 4; this preview uses palette values directly.
 */
export interface AvatarLook {
  skin: string
  hair: string
  hairStyle: HairStyle
  top: string
  bottom: string
  shoes: string
  background: string
}

export type AvatarPresentation = 'masculine' | 'feminine'

export interface AvatarPreset {
  id: string
  name: string
  presentation: AvatarPresentation
  look: AvatarLook
}

export type AvatarCategory = 'preset' | 'skin' | 'hair' | 'clothing' | 'background' | 'accessories'

export interface CosmeticColour {
  id: string
  name: string
  value: string
}
