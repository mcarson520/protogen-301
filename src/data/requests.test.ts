import { describe, expect, it } from 'vitest'
import { formatDueTime, prioritizeRequests } from './requests'
import type { Request } from './types'

const base: Request = {
  id: 'R-x',
  from: 'owner',
  fromName: 'Gail Whitford',
  fromRole: 'Owner',
  kind: 'approval',
  title: 'Approve something',
  detail: '',
  dueOn: '2026-12-16',
  dueTime: '09:00',
  status: 'open',
  snoozedUntil: null,
}

const TODAY = '2026-12-15'

describe('prioritizeRequests', () => {
  it('hides done requests and snoozed requests until their snooze ends', () => {
    const requests: Request[] = [
      { ...base, id: 'done', status: 'done' },
      { ...base, id: 'snoozed', status: 'snoozed', snoozedUntil: '2026-12-16' },
      { ...base, id: 'back', status: 'snoozed', snoozedUntil: '2026-12-15' },
      { ...base, id: 'open' },
    ]
    expect(prioritizeRequests(requests, TODAY).map((r) => r.id)).toEqual(['back', 'open'])
  })

  it('orders by due time across people, not grouped by person', () => {
    const requests: Request[] = [
      { ...base, id: 'late', dueOn: '2026-12-19', dueTime: '12:00' },
      { ...base, id: 'other', fromName: 'Lena Ortiz', fromRole: 'Office manager', dueOn: '2026-12-17' },
      { ...base, id: 'soon', dueOn: '2026-12-16', dueTime: '09:00' },
    ]
    expect(prioritizeRequests(requests, TODAY).map((r) => r.id)).toEqual(['soon', 'other', 'late'])
  })
})

describe('formatDueTime', () => {
  it('drops the minutes on the hour and keeps them otherwise', () => {
    expect(formatDueTime('09:00')).toBe('9 AM')
    expect(formatDueTime('12:00')).toBe('12 PM')
    expect(formatDueTime('17:30')).toBe('5:30 PM')
  })
})
