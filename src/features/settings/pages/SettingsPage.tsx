import { Bell, Moon, ShieldCheck, Sun } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'

export function SettingsPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        description="Preferences for your Bloom space. Controls appear as the features behind them are built."
      />

      <Card>
        <CardHeader title="Appearance" description="How Bloom looks on this device." />
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between gap-3 rounded-control border border-line px-3 py-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-accent-strong"
              >
                <Sun size={16} />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">Light</p>
                <p className="text-xs text-ink-subtle">Warm paper and sage accents.</p>
              </div>
            </div>
            <Badge tone="accent" size="sm">
              Active
            </Badge>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-control border border-dashed border-line px-3 py-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-canvas-sunken text-ink-subtle"
              >
                <Moon size={16} />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">Dark</p>
                <p className="text-xs text-ink-subtle">Tokens are prepared, not enabled.</p>
              </div>
            </div>
            <Badge tone="outline" size="sm">
              Prepared
            </Badge>
          </div>

          <p className="pt-1 text-xs text-ink-subtle">
            Theme switching arrives with saved user settings so the choice survives a refresh.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Notifications" description="What Bloom tells you, and when." />
        <CardContent>
          <EmptyState
            icon={<Bell aria-hidden="true" size={18} />}
            title="Notifications arrive with accounts"
            description="Session reminders, streak milestones and league results will be configurable here. Browser notifications will always ask permission first."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Account" description="Profile, security and privacy." />
        <CardContent>
          <EmptyState
            icon={<ShieldCheck aria-hidden="true" size={18} />}
            title="Accounts arrive in the next phase"
            description="Sign-in, profile editing, privacy controls and password recovery will live here. Nothing on this page is connected to an account yet."
          />
        </CardContent>
      </Card>
    </div>
  )
}
