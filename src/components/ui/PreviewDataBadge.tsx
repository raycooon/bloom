import { Sparkles } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'

/**
 * Marks screens that render fixture data while the product has no backend yet.
 * Remove only when the page is backed by real data.
 */
export function PreviewDataBadge() {
  return (
    <Badge tone="outline" size="md" title="Sample data for layout review">
      <Sparkles aria-hidden="true" size={12} />
      Preview data
    </Badge>
  )
}
