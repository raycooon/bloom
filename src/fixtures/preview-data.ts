/**
 * PHASE 1 PREVIEW FIXTURES — NOT PRODUCTION DATA.
 *
 * These values exist only to review layout, typography and visual identity before
 * the backend exists. Screens using them render a "Preview data" badge. Replace this
 * module with Supabase-backed queries in later phases and delete it once every page
 * has real data.
 */
import type { FocusDay } from '@/features/analytics/types'
import type { AvatarLook, AvatarPreset, CosmeticColour } from '@/features/avatar/types'
import type { FriendActivity, PreviewFriend } from '@/features/friends/types'
import type { LeaderboardEntry, League, LeaderboardPeriod } from '@/features/leaderboard/types'
import type { Achievement, SessionPreview } from '@/features/profile/types'
import { addDays, formatDayLabel, formatWeekRange, startOfWeekMonday, toDateKey } from '@/lib/date'

/** Single preview clock so greetings and sample days agree with each other. */
export const PREVIEW_NOW = new Date()

export const SKIN_TONES: CosmeticColour[] = [
  { id: 'almond', name: 'Almond', value: '#f2d3b3' },
  { id: 'sand', name: 'Sand', value: '#e3b98f' },
  { id: 'honey', name: 'Honey', value: '#c98d63' },
  { id: 'clay', name: 'Clay', value: '#a86a44' },
  { id: 'chestnut', name: 'Chestnut', value: '#7d4b2e' },
  { id: 'espresso', name: 'Espresso', value: '#5c3721' },
]

export const HAIR_COLOURS: CosmeticColour[] = [
  { id: 'ink', name: 'Ink', value: '#2f2a26' },
  { id: 'espresso', name: 'Espresso', value: '#4a3325' },
  { id: 'chestnut', name: 'Chestnut', value: '#6b4a2f' },
  { id: 'caramel', name: 'Caramel', value: '#a97245' },
  { id: 'wheat', name: 'Wheat', value: '#d9b382' },
  { id: 'plum', name: 'Plum', value: '#7c5a72' },
]

export const CLOTHING_COLOURS: CosmeticColour[] = [
  { id: 'sage', name: 'Sage', value: '#a7c7a1' },
  { id: 'clay', name: 'Clay', value: '#c98d72' },
  { id: 'slate', name: 'Slate', value: '#5b6d7a' },
  { id: 'mustard', name: 'Mustard', value: '#d9b46a' },
  { id: 'lilac', name: 'Lilac', value: '#b79bbd' },
  { id: 'oat', name: 'Oat', value: '#e3dccb' },
]

export const BACKGROUNDS: CosmeticColour[] = [
  { id: 'paper', name: 'Paper', value: '#f0f1ea' },
  { id: 'meadow', name: 'Meadow', value: '#d9e8d2' },
  { id: 'sand', name: 'Sand', value: '#e9cfa8' },
  { id: 'lilac', name: 'Lilac', value: '#d7b9d8' },
  { id: 'linen', name: 'Linen', value: '#e7e0d2' },
]

const MAYA_LOOK: AvatarLook = {
  skin: '#c98d63',
  hair: '#6b4a2f',
  hairStyle: 'long',
  top: '#a7c7a1',
  bottom: '#5c6f80',
  shoes: '#4a3b32',
  background: '#d9e8d2',
}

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
    look: MAYA_LOOK,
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

function presetLook(id: string): AvatarLook {
  const preset = AVATAR_PRESETS.find((candidate) => candidate.id === id)
  if (!preset) throw new Error(`Unknown preview avatar preset: ${id}`)
  return preset.look
}

export const PREVIEW_USER = {
  id: 'preview-user',
  username: 'maya',
  displayName: 'Maya',
  level: 7,
  xp: 1240,
  xpToNext: 2000,
  streak: 6,
  longestStreak: 14,
  totalHours: 42,
  totalSessions: 128,
  joinedLabel: 'Joined September 2026',
  look: MAYA_LOOK,
}

export const FRIENDS: PreviewFriend[] = [
  {
    id: 'friend-sofia',
    displayName: 'Sofia Ramirez',
    username: 'sofia',
    level: 12,
    weeklyMinutes: 320,
    streak: 4,
    look: presetLook('iris'),
  },
  {
    id: 'friend-dev',
    displayName: 'Dev Patel',
    username: 'devp',
    level: 9,
    weeklyMinutes: 260,
    streak: 11,
    look: presetLook('rowan'),
  },
  {
    id: 'friend-aiko',
    displayName: 'Aiko Tanaka',
    username: 'aiko',
    level: 14,
    weeklyMinutes: 210,
    streak: 21,
    look: presetLook('ada'),
  },
  {
    id: 'friend-lucas',
    displayName: 'Lucas Meyer',
    username: 'lucasm',
    level: 5,
    weeklyMinutes: 140,
    streak: 2,
    look: presetLook('ellis'),
  },
]

export const SUGGESTED_FRIENDS: PreviewFriend[] = [
  {
    id: 'suggested-priya',
    displayName: 'Priya Nair',
    username: 'priya',
    level: 8,
    weeklyMinutes: 180,
    streak: 3,
    look: presetLook('zoe'),
  },
  {
    id: 'suggested-omar',
    displayName: 'Omar Haddad',
    username: 'omar',
    level: 6,
    weeklyMinutes: 120,
    streak: 1,
    look: presetLook('noah'),
  },
  {
    id: 'suggested-nia',
    displayName: 'Nia Brooks',
    username: 'nia',
    level: 10,
    weeklyMinutes: 240,
    streak: 8,
    look: presetLook('lena'),
  },
]

export const FRIEND_ACTIVITY: FriendActivity[] = [
  {
    id: 'activity-sofia',
    displayName: 'Sofia',
    username: 'sofia',
    summary: 'focused for 50 minutes on Biology',
    timeLabel: '12m ago',
    look: presetLook('iris'),
  },
  {
    id: 'activity-dev',
    displayName: 'Dev',
    username: 'devp',
    summary: 'reached a 7-day streak',
    timeLabel: '1h ago',
    look: presetLook('rowan'),
  },
  {
    id: 'activity-aiko',
    displayName: 'Aiko',
    username: 'aiko',
    summary: 'reached level 14',
    timeLabel: '3h ago',
    look: presetLook('ada'),
  },
  {
    id: 'activity-nia',
    displayName: 'Nia',
    username: 'nia',
    summary: 'unlocked a new background',
    timeLabel: 'Yesterday',
    look: presetLook('lena'),
  },
]

const WEEKLY_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'lb-sofia',
    username: 'sofia',
    displayName: 'Sofia Ramirez',
    level: 12,
    xp: 2480,
    previousRank: 2,
    look: presetLook('iris'),
  },
  {
    id: 'lb-dev',
    username: 'devp',
    displayName: 'Dev Patel',
    level: 9,
    xp: 2150,
    previousRank: 1,
    look: presetLook('rowan'),
  },
  {
    id: 'lb-aiko',
    username: 'aiko',
    displayName: 'Aiko Tanaka',
    level: 14,
    xp: 1890,
    previousRank: 4,
    look: presetLook('ada'),
  },
  {
    id: 'lb-maya',
    username: PREVIEW_USER.username,
    displayName: `${PREVIEW_USER.displayName} (you)`,
    level: PREVIEW_USER.level,
    xp: 1430,
    previousRank: 6,
    look: PREVIEW_USER.look,
  },
  {
    id: 'lb-lucas',
    username: 'lucasm',
    displayName: 'Lucas Meyer',
    level: 5,
    xp: 1310,
    previousRank: 3,
    look: presetLook('ellis'),
  },
  {
    id: 'lb-nia',
    username: 'nia',
    displayName: 'Nia Brooks',
    level: 10,
    xp: 1180,
    previousRank: 7,
    look: presetLook('lena'),
  },
  {
    id: 'lb-omar',
    username: 'omar',
    displayName: 'Omar Haddad',
    level: 6,
    xp: 940,
    previousRank: 5,
    look: presetLook('noah'),
  },
  {
    id: 'lb-priya',
    username: 'priya',
    displayName: 'Priya Nair',
    level: 8,
    xp: 720,
    previousRank: 8,
    look: presetLook('zoe'),
  },
]

const DAILY_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'lb-daily-aiko',
    username: 'aiko',
    displayName: 'Aiko Tanaka',
    level: 14,
    xp: 240,
    previousRank: 1,
    look: presetLook('ada'),
  },
  {
    id: 'lb-daily-maya',
    username: PREVIEW_USER.username,
    displayName: `${PREVIEW_USER.displayName} (you)`,
    level: PREVIEW_USER.level,
    xp: 180,
    previousRank: 4,
    look: PREVIEW_USER.look,
  },
  {
    id: 'lb-daily-dev',
    username: 'devp',
    displayName: 'Dev Patel',
    level: 9,
    xp: 150,
    previousRank: 2,
    look: presetLook('rowan'),
  },
  {
    id: 'lb-daily-sofia',
    username: 'sofia',
    displayName: 'Sofia Ramirez',
    level: 12,
    xp: 120,
    previousRank: 3,
    look: presetLook('iris'),
  },
  {
    id: 'lb-daily-nia',
    username: 'nia',
    displayName: 'Nia Brooks',
    level: 10,
    xp: 90,
    previousRank: 6,
    look: presetLook('lena'),
  },
  {
    id: 'lb-daily-lucas',
    username: 'lucasm',
    displayName: 'Lucas Meyer',
    level: 5,
    xp: 60,
    previousRank: 5,
    look: presetLook('ellis'),
  },
  {
    id: 'lb-daily-priya',
    username: 'priya',
    displayName: 'Priya Nair',
    level: 8,
    xp: 45,
    previousRank: 8,
    look: presetLook('zoe'),
  },
  {
    id: 'lb-daily-omar',
    username: 'omar',
    displayName: 'Omar Haddad',
    level: 6,
    xp: 30,
    previousRank: 7,
    look: presetLook('noah'),
  },
]

const FRIENDS_ENTRIES: LeaderboardEntry[] = [
  ...WEEKLY_ENTRIES.slice(0, 3),
  WEEKLY_ENTRIES[3],
  WEEKLY_ENTRIES[4],
].filter((entry): entry is LeaderboardEntry => Boolean(entry))

export const LEADERBOARDS: Record<LeaderboardPeriod, LeaderboardEntry[]> = {
  weekly: WEEKLY_ENTRIES,
  daily: DAILY_ENTRIES,
  friends: FRIENDS_ENTRIES,
}

const weekStart = startOfWeekMonday(PREVIEW_NOW)

export const PREVIEW_LEAGUE: League = {
  name: 'Gold',
  weekLabel: formatWeekRange(weekStart),
  rulesLabel: 'Top 3 promote · bottom 3 demote',
  endsLabel: `Resets ${formatDayLabel(addDays(weekStart, 6))}`,
}

function pseudoRandom(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

function createPreviewHeatmap(today: Date, totalDays: number): FocusDay[] {
  const days: FocusDay[] = []

  for (let index = 0; index < totalDays; index += 1) {
    const date = addDays(today, index - (totalDays - 1))
    const noise = pseudoRandom(index + 1)
    const isSunday = date.getDay() === 0
    const ceiling = isSunday ? 100 : 280
    const minutes = noise > 0.78 ? 0 : Math.round(noise * ceiling)
    const sessions = minutes === 0 ? 0 : Math.max(1, Math.round(minutes / 45))

    days.push({ date: toDateKey(date), minutes, sessions })
  }

  // Anchor the last two days so the dashboard totals read naturally in review.
  const todayEntry = days[days.length - 1]
  if (todayEntry) {
    todayEntry.minutes = 100
    todayEntry.sessions = 3
  }

  const yesterdayEntry = days[days.length - 2]
  if (yesterdayEntry) {
    yesterdayEntry.minutes = 60
    yesterdayEntry.sessions = 2
  }

  return days
}

export const HEATMAP_DAYS: FocusDay[] = createPreviewHeatmap(PREVIEW_NOW, 84)

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-focus',
    name: 'First focus',
    description: 'Finish your first focus session.',
    icon: 'sprout',
    unlocked: true,
    unlockedLabel: 'Unlocked 3 Nov',
  },
  {
    id: 'five-hours',
    name: '5 hours studied',
    description: 'Reach five hours of focused time.',
    icon: 'clock',
    unlocked: true,
    unlockedLabel: 'Unlocked 12 Nov',
  },
  {
    id: 'seven-day-streak',
    name: '7-day streak',
    description: 'Study seven days in a row.',
    icon: 'flame',
    unlocked: false,
  },
  {
    id: 'fifty-sessions',
    name: '50 sessions',
    description: 'Complete fifty focus sessions.',
    icon: 'stack',
    unlocked: true,
    unlockedLabel: 'Unlocked 24 Nov',
  },
  {
    id: 'hundred-hours',
    name: '100 hours studied',
    description: 'Reach one hundred hours of focused time.',
    icon: 'trophy',
    unlocked: false,
  },
  {
    id: 'early-bird',
    name: 'Early bird',
    description: 'Complete a session before 8am.',
    icon: 'sunrise',
    unlocked: true,
    unlockedLabel: 'Unlocked 18 Nov',
  },
  {
    id: 'night-owl',
    name: 'Night owl',
    description: 'Complete a session after 10pm.',
    icon: 'moon',
    unlocked: false,
  },
]

export const RECENT_SESSIONS: SessionPreview[] = [
  { id: 'session-1', subject: 'Biology', minutes: 50, whenLabel: 'Today, 09:10' },
  { id: 'session-2', subject: 'History', minutes: 25, whenLabel: 'Today, 08:05' },
  { id: 'session-3', subject: 'Calculus', minutes: 45, whenLabel: 'Yesterday, 18:30' },
  { id: 'session-4', subject: 'Reading', minutes: 30, whenLabel: 'Yesterday, 09:15' },
]
