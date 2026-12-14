import type { Request } from './types'

// A request is shown when it is open, or when its snooze has ended.
export function isVisibleRequest(request: Request, today: string): boolean {
  if (request.status === 'open') return true
  return request.status === 'snoozed' && request.snoozedUntil !== null && request.snoozedUntil <= today
}

// Most urgent first: soonest due date and time, regardless of who sent it.
export function prioritizeRequests(requests: Request[], today: string): Request[] {
  return requests
    .filter((r) => isVisibleRequest(r, today))
    .sort((a, b) => `${a.dueOn} ${a.dueTime}`.localeCompare(`${b.dueOn} ${b.dueTime}`))
}

// "09:00" -> "9 AM", "17:30" -> "5:30 PM"
export function formatDueTime(time: string): string {
  const [hour, minute] = time.split(':').map(Number)
  const suffix = hour < 12 ? 'AM' : 'PM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return minute === 0 ? `${hour12} ${suffix}` : `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`
}
