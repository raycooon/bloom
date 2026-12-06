import type { AvatarLook, AvatarPreset } from '@/features/avatar/types'

/**
 * Ten starting configurations for the Phase 4 layered avatar engine. Profiles store
 * the preset id; the look below is the Phase 1 canvas approximation. Unknown or
 * future preset ids fall back to the first preset rather than breaking every screen.
 */
export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'rowan',
    name: 'Rowan',
    presentation: 'masculine',
    look: {
      skin: '#e3b98f',
      hair: '#4a3325',
      hairStyle: 'short',
      top: '#a7c7a1',
      bottom: '#5c6f80',
      shoes: '#4a3b32',
      background: '#f0f1ea',
    },
  },
  {
    id: 'ellis',
    name: 'Ellis',
    presentation: 'masculine',
    look: {
      skin: '#a86a44',
      hair: '#2f2a26',
      hairStyle: 'short',
      top: '#c98d72',
      bottom: '#3d423c',
      shoes: '#4a3b32',
      background: '#e7e0d2',
    },
  },
  {
    id: 'kai',
    name: 'Kai',
    presentation: 'masculine',
    look: {
      skin: '#c98d63',
      hair: '#6b4a2f',
      hairStyle: 'bun',
      top: '#e3dccb',
      bottom: '#6f7a5a',
      shoes: '#4a3b32',
      background: '#e9cfa8',
    },
  },
  {
    id: 'noah',
    name: 'Noah',
    presentation: 'masculine',
    look: {
      skin: '#5c3721',
      hair: '#2f2a26',
      hairStyle: 'short',
      top: '#5b6d7a',
      bottom: '#3d423c',
      shoes: '#e3dccb',
      background: '#d9e8d2',
    },
  },
  {
    id: 'theo',
    name: 'Theo',
    presentation: 'masculine',
    look: {
      skin: '#f2d3b3',
      hair: '#a97245',
      hairStyle: 'short',
      top: '#d9b46a',
      bottom: '#7a5b40',
      shoes: '#4a3b32',
      background: '#e7e0d2',
    },
  },
  {
    id: 'maya',
    name: 'Maya',
    presentation: 'feminine',
    look: {
      skin: '#c98d63',
      hair: '#6b4a2f',
      hairStyle: 'long',
      top: '#a7c7a1',
      bottom: '#5c6f80',
      shoes: '#4a3b32',
      background: '#d9e8d2',
    },
  },
  {
    id: 'iris',
    name: 'Iris',
    presentation: 'feminine',
    look: {
      skin: '#f2d3b3',
      hair: '#2f2a26',
      hairStyle: 'bun',
      top: '#b79bbd',
      bottom: '#3d423c',
      shoes: '#4a3b32',
      background: '#d7b9d8',
    },
  },
  {
    id: 'lena',
    name: 'Lena',
    presentation: 'feminine',
    look: {
      skin: '#7d4b2e',
      hair: '#4a3325',
      hairStyle: 'long',
      top: '#c98d72',
      bottom: '#7a5b40',
      shoes: '#e3dccb',
      background: '#e9cfa8',
    },
  },
  {
    id: 'zoe',
    name: 'Zoe',
    presentation: 'feminine',
    look: {
      skin: '#a86a44',
      hair: '#a97245',
      hairStyle: 'bun',
      top: '#e3dccb',
      bottom: '#6f7a5a',
      shoes: '#4a3b32',
      background: '#f0f1ea',
    },
  },
  {
    id: 'ada',
    name: 'Ada',
    presentation: 'feminine',
    look: {
      skin: '#e3b98f',
      hair: '#7c5a72',
      hairStyle: 'long',
      top: '#5b6d7a',
      bottom: '#5c6f80',
      shoes: '#4a3b32',
      background: '#e7e0d2',
    },
  },
]

export const DEFAULT_AVATAR_PRESET = 'rowan'

export function findAvatarPreset(id: string | null | undefined): AvatarPreset | undefined {
  return AVATAR_PRESETS.find((preset) => preset.id === id)
}

/** Falls back to a known preset so a stored id from a future palette still renders. */
export function avatarLookForPreset(id: string | null | undefined): AvatarLook {
  return (
    findAvatarPreset(id)?.look ??
    findAvatarPreset(DEFAULT_AVATAR_PRESET)?.look ??
    AVATAR_PRESETS[0]!.look
  )
}
