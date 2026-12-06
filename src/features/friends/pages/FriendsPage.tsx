import { Flame, Search, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PixelAvatar } from '@/components/ui/PixelAvatar'
import { Tabs } from '@/components/ui/Tabs'
import { TextField } from '@/components/ui/TextField'
import { tabId, tabPanelId } from '@/components/ui/tab-ids'
import { ActivityFeed } from '@/features/friends/components/ActivityFeed'
import type { PreviewFriend } from '@/features/friends/types'
import { formatMinutes } from '@/lib/date'
import { FRIEND_ACTIVITY, FRIENDS, SUGGESTED_FRIENDS } from '@/fixtures/preview-data'

const TAB_ID_BASE = 'friends'
const FRIEND_TABS = ['friends', 'requests', 'suggested'] as const
type FriendTab = (typeof FRIEND_TABS)[number]

function isFriendTab(value: string): value is FriendTab {
  return FRIEND_TABS.some((tab) => tab === value)
}

function FriendRow({ friend }: { friend: PreviewFriend }) {
  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <PixelAvatar
        look={friend.look}
        label={`${friend.displayName} preview avatar`}
        size={44}
        className="shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{friend.displayName}</p>
        <p className="truncate text-xs text-ink-subtle">
          @{friend.username} · Level {friend.level} · {formatMinutes(friend.weeklyMinutes)} this
          week
        </p>
      </div>
      <span
        className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-subtle"
        aria-label={`${friend.streak}-day streak`}
      >
        <Flame aria-hidden="true" size={14} className="text-accent-ink" />
        {friend.streak}
      </span>
    </li>
  )
}

export function FriendsPage() {
  const [tab, setTab] = useState<FriendTab>('friends')
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()
  const visibleFriends = normalizedQuery
    ? FRIENDS.filter((friend) =>
        `${friend.displayName} ${friend.username}`.toLowerCase().includes(normalizedQuery),
      )
    : FRIENDS

  const tabs = [
    { value: 'friends', label: 'Friends', count: FRIENDS.length },
    { value: 'requests', label: 'Requests', count: 0 },
    { value: 'suggested', label: 'Suggested', count: SUGGESTED_FRIENDS.length },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Friends"
        description="Study alongside people who get it. Your circle, their wins and a little friendly momentum."
        preview
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <TextField
            id="friend-search"
            name="friend-search"
            type="search"
            label="Search friends"
            placeholder="Search by name or username…"
            icon={<Search />}
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            hint="Search filters your friends list. This preview has no directory yet."
            autoComplete="off"
          />

          <Card>
            <CardContent className="pt-5">
              <Tabs
                items={tabs}
                value={tab}
                onChange={(value) => {
                  if (isFriendTab(value)) setTab(value)
                }}
                idBase={TAB_ID_BASE}
                label="Friend sections"
              />

              <p role="status" className="sr-only">
                {tab === 'friends' ? `${visibleFriends.length} friends shown` : ''}
              </p>

              <div
                role="tabpanel"
                id={tabPanelId(TAB_ID_BASE, tab)}
                aria-labelledby={tabId(TAB_ID_BASE, tab)}
                className="mt-3"
              >
                {tab === 'friends' ? (
                  visibleFriends.length > 0 ? (
                    <ul className="divide-y divide-line">
                      {visibleFriends.map((friend) => (
                        <FriendRow key={friend.id} friend={friend} />
                      ))}
                    </ul>
                  ) : (
                    <EmptyState
                      icon={<Search aria-hidden="true" size={18} />}
                      title="No friends match"
                      description={`Nothing matched “${query.trim()}”. Try another name or username.`}
                      action={
                        <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                          Clear search
                        </Button>
                      }
                    />
                  )
                ) : null}

                {tab === 'requests' ? (
                  <EmptyState
                    icon={<UserPlus aria-hidden="true" size={18} />}
                    title="No pending requests"
                    description="Incoming and outgoing requests will appear here once accounts are connected. Nothing is waiting right now."
                  />
                ) : null}

                {tab === 'suggested' ? (
                  <div>
                    <p className="mb-1 text-xs text-ink-subtle">
                      Suggested students appear once accounts are connected. This list is sample
                      data for the layout.
                    </p>
                    <ul className="divide-y divide-line">
                      {SUGGESTED_FRIENDS.map((friend) => (
                        <li
                          key={friend.id}
                          className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                        >
                          <PixelAvatar
                            look={friend.look}
                            label={`${friend.displayName} preview avatar`}
                            size={44}
                            className="shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink">
                              {friend.displayName}
                            </p>
                            <p className="truncate text-xs text-ink-subtle">
                              @{friend.username} · Level {friend.level} ·{' '}
                              {formatMinutes(friend.weeklyMinutes)} this week
                            </p>
                          </div>
                          <Badge tone="outline" size="sm">
                            Suggested
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="min-w-0 space-y-4">
          <Card>
            <CardHeader
              title="Friend activity"
              description="Consented wins from your circle."
              action={
                <Badge tone="neutral" size="sm">
                  <Users aria-hidden="true" size={12} />
                  {FRIENDS.length}
                </Badge>
              }
            />
            <CardContent>
              <ActivityFeed items={FRIEND_ACTIVITY} />
              <p className="mt-4 border-t border-line pt-3 text-xs text-ink-subtle">
                Sample activity. A real feed will respect each friend's privacy settings.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
