import {
  Check,
  Glasses,
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Scissors,
  Shirt,
  Sparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PixelAvatar } from '@/components/ui/PixelAvatar'
import type { AvatarCategory, AvatarLook } from '@/features/avatar/types'
import { cn } from '@/lib/cn'
import {
  AVATAR_PRESETS,
  BACKGROUNDS,
  CLOTHING_COLOURS,
  HAIR_COLOURS,
  PREVIEW_USER,
  SKIN_TONES,
} from '@/fixtures/preview-data'

interface CategoryDefinition {
  id: AvatarCategory
  label: string
  icon: LucideIcon
  heading: string
  helper: string
}

const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'preset',
    label: 'Presets',
    icon: Sparkles,
    heading: 'Starting presets',
    helper: 'Ten starting characters. Pick one, then make it yours.',
  },
  {
    id: 'skin',
    label: 'Skin',
    icon: Palette,
    heading: 'Skin tone',
    helper: 'Choose a base tone for your character.',
  },
  {
    id: 'hair',
    label: 'Hair',
    icon: Scissors,
    heading: 'Hair colour',
    helper: 'Hair silhouettes unlock through progression. Colour is free.',
  },
  {
    id: 'clothing',
    label: 'Clothing',
    icon: Shirt,
    heading: 'Clothing colour',
    helper: 'Top colour for this preview. Outfits unlock with levels.',
  },
  {
    id: 'background',
    label: 'Background',
    icon: ImageIcon,
    heading: 'Background',
    helper: 'The scene behind your character.',
  },
  {
    id: 'accessories',
    label: 'Accessories',
    icon: Glasses,
    heading: 'Accessories',
    helper: 'Earned cosmetics will live here.',
  },
]

type ColourField = 'skin' | 'hair' | 'top' | 'background'

const COLOUR_OPTIONS: Partial<
  Record<AvatarCategory, { field: ColourField; options: typeof SKIN_TONES }>
> = {
  skin: { field: 'skin', options: SKIN_TONES },
  hair: { field: 'hair', options: HAIR_COLOURS },
  clothing: { field: 'top', options: CLOTHING_COLOURS },
  background: { field: 'background', options: BACKGROUNDS },
}

export function AvatarPage() {
  const [category, setCategory] = useState<AvatarCategory>('preset')
  const [look, setLook] = useState<AvatarLook>(PREVIEW_USER.look)
  const [presetId, setPresetId] = useState<string | null>('maya')

  const activeCategory = CATEGORIES.find((item) => item.id === category) ?? CATEGORIES[0]
  const activePreset = AVATAR_PRESETS.find((preset) => preset.id === presetId)
  const presetName = activePreset?.name ?? 'Custom look'
  const colourOptions = COLOUR_OPTIONS[category]

  function selectPreset(id: string) {
    const preset = AVATAR_PRESETS.find((candidate) => candidate.id === id)
    if (!preset) return
    setLook(preset.look)
    setPresetId(preset.id)
  }

  function applyColour(field: ColourField, value: string) {
    setLook((current) => ({ ...current, [field]: value }))
    setPresetId(null)
  }

  function resetLook() {
    setLook(PREVIEW_USER.look)
    setPresetId('maya')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Avatar studio"
        description="A small character that grows with your focus. Choose a starting point, then adjust the palette."
        actions={
          <Badge tone="warm" size="md">
            Preview sprite
          </Badge>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex justify-center border-b border-line bg-canvas-sunken p-6 sm:p-8">
            <PixelAvatar
              look={look}
              label={`Preview avatar for ${presetName}`}
              size={224}
              rounded={false}
              className="border border-line"
            />
          </div>
          <CardContent>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-ink">{presetName}</p>
                <p className="mt-0.5 text-xs text-ink-subtle">
                  Level {PREVIEW_USER.level} · Preview sprite
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={resetLook}>
                <RotateCcw aria-hidden="true" size={14} />
                Reset
              </Button>
            </div>
            <p className="mt-4 border-t border-line pt-3 text-xs text-ink-subtle">
              Final layered pixel art, saving and unlock rules arrive in Phase 4. Nothing here is
              stored yet.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="grid gap-5 md:grid-cols-[11rem_minmax(0,1fr)]">
              <div
                role="group"
                aria-label="Customisation category"
                className="grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-1"
              >
                {CATEGORIES.map((item) => {
                  const Icon = item.icon
                  const selected = item.id === category
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCategory(item.id)}
                      className={cn(
                        'inline-flex min-h-10 w-full items-center gap-2 rounded-control px-2 text-left text-sm font-medium transition-colors duration-150 md:px-3',
                        selected
                          ? 'bg-accent-soft text-ink'
                          : 'text-ink-subtle hover:bg-canvas-sunken hover:text-ink',
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        size={16}
                        strokeWidth={selected ? 2 : 1.75}
                        className={selected ? 'text-accent-strong' : undefined}
                      />
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-ink">{activeCategory?.heading}</h2>
                <p className="mt-1 text-xs text-ink-subtle">{activeCategory?.helper}</p>

                {category === 'preset' ? (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {AVATAR_PRESETS.map((preset) => {
                      const selected = preset.id === presetId
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => selectPreset(preset.id)}
                          className={cn(
                            'flex items-center gap-2.5 rounded-control border p-2 text-left transition-colors duration-150',
                            selected
                              ? 'border-accent-strong bg-accent-soft'
                              : 'border-line hover:bg-canvas',
                          )}
                        >
                          <PixelAvatar
                            look={preset.look}
                            label={`${preset.name} preview sprite`}
                            size={40}
                            className="shrink-0"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-ink">
                              {preset.name}
                            </span>
                            <span className="block text-[11px] text-ink-subtle">
                              {preset.presentation === 'masculine'
                                ? 'Masculine-presenting'
                                : 'Feminine-presenting'}
                            </span>
                          </span>
                          {selected ? (
                            <Check aria-hidden="true" size={16} className="shrink-0 text-ink" />
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                ) : null}

                {colourOptions ? (
                  <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                    {colourOptions.options.map((option) => {
                      const selected = look[colourOptions.field] === option.value
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={selected}
                          aria-label={`${option.name}${selected ? ', selected' : ''}`}
                          onClick={() => applyColour(colourOptions.field, option.value)}
                          className="group flex flex-col items-center gap-1.5 rounded-control p-1.5 transition-colors hover:bg-canvas"
                        >
                          <span
                            style={{ backgroundColor: option.value }}
                            className={cn(
                              'flex size-11 items-center justify-center rounded-avatar border transition-shadow',
                              selected
                                ? 'border-ink ring-2 ring-accent-strong ring-offset-2'
                                : 'border-line group-hover:border-ink-subtle',
                            )}
                          >
                            {selected ? (
                              <span className="flex size-5 items-center justify-center rounded-full bg-surface">
                                <Check aria-hidden="true" size={12} className="text-ink" />
                              </span>
                            ) : null}
                          </span>
                          <span className="text-[11px] text-ink-subtle">{option.name}</span>
                        </button>
                      )
                    })}
                  </div>
                ) : null}

                {category === 'accessories' ? (
                  <div className="mt-4">
                    <EmptyState
                      icon={<Glasses aria-hidden="true" size={18} />}
                      title="No accessories yet"
                      description="Hats, glasses and headphones unlock as you level up. The cosmetic catalog arrives with the full avatar system."
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
