/**
 * Reads password recovery mail from the local Mailpit instance that ships with the
 * Supabase CLI stack (`npx supabase start`). No credentials are involved, nothing is
 * fetched from a hosted project, and the extracted link is refused unless it points at
 * this machine's GoTrue verify endpoint.
 */
const MAILPIT_ORIGIN = 'http://127.0.0.1:54324'
const LOCAL_HOSTNAMES = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])
const RESET_SUBJECT = 'Reset your password'
const POLL_INTERVAL_MS = 250
const TIMEOUT_MS = 20_000

interface MailpitAddress {
  Address: string
}

export interface MailpitSummary {
  ID: string
  Subject: string
  To: MailpitAddress[]
  Created: string
}

interface MailpitMessage extends MailpitSummary {
  Text: string
}

interface MailpitList {
  messages: MailpitSummary[]
}

async function fetchJson<T>(path: string): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${MAILPIT_ORIGIN}${path}`)
  } catch {
    throw new Error(
      `Could not reach Mailpit at ${MAILPIT_ORIGIN}. Run "npx supabase start" and retry.`,
    )
  }

  if (!response.ok) {
    throw new Error(`Mailpit ${path} returned ${response.status}. Is the local stack running?`)
  }

  return (await response.json()) as T
}

/** Reset emails addressed to one account, newest first. */
export async function resetMessagesFor(address: string): Promise<MailpitSummary[]> {
  const { messages } = await fetchJson<MailpitList>('/api/v1/messages?limit=100')
  const target = address.toLowerCase()

  return messages
    .filter(
      (message) =>
        message.Subject === RESET_SUBJECT &&
        message.To.some((recipient) => recipient.Address.toLowerCase() === target),
    )
    .sort((left, right) => right.Created.localeCompare(left.Created))
}

/** Pulls the verify URL out of the plain-text body GoTrue sends. */
export function extractRecoveryLink(text: string): string | null {
  const match = text.match(/\(\s*(https?:\/\/[^)\s]+)\s*\)/)
  return match ? match[1] : null
}

/** Refuses links that are not this machine's auth server before any navigation. */
export function assertLocalRecoveryLink(link: string): URL {
  const url = new URL(link)

  if (!LOCAL_HOSTNAMES.has(url.hostname)) {
    throw new Error(`Refusing to open a recovery link for ${url.hostname}: local Supabase only.`)
  }

  if (!url.pathname.startsWith('/auth/v1/verify')) {
    throw new Error(`Refusing to open ${url.pathname}: not a GoTrue verify endpoint.`)
  }

  return url
}

/**
 * Waits for the newest recovery email for one address. Each test uses its own account,
 * because Supabase invalidates earlier links when a newer one is requested.
 */
export async function waitForRecoveryLink(address: string): Promise<string> {
  const deadline = Date.now() + TIMEOUT_MS

  while (Date.now() < deadline) {
    const [newest] = await resetMessagesFor(address)

    if (newest) {
      const message = await fetchJson<MailpitMessage>(`/api/v1/message/${newest.ID}`)
      const link = extractRecoveryLink(message.Text)

      if (link) return assertLocalRecoveryLink(link).toString()
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
  }

  throw new Error(`No recovery email for ${address} arrived within ${TIMEOUT_MS}ms.`)
}
