import type { DemoData, Job, Market } from '../data/types'

export type Severity = 'blocker' | 'warning' | 'headsUp'

export interface Flag {
  id: string
  severity: Severity
  title: string
  detail: string
  action: string
  market: Market | null
  target: { page: 'jobs' | 'inventory' | 'callbacks' | 'quotes'; id: string }
}

export interface FlagResult {
  flags: Flag[]
  jobsToday: number
}

const SEVERITY_ORDER: Record<Severity, number> = { blocker: 0, warning: 1, headsUp: 2 }

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000)
}

export function computeFlags(data: DemoData, today: string): FlagResult {
  const { thresholds } = data.company
  const flags: Flag[] = []
  const active = data.jobs.filter((j) => j.status !== 'done')
  const dated = active.filter((j): j is Job & { date: string } => j.date !== null)
  const jobsToday = dated.filter((j) => j.date === today)
  const upcoming = dated.filter((j) => j.date > today)
  const tomorrowDate = new Date(Date.parse(`${today}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
  const personById = new Map(data.people.map((p) => [p.id, p]))

  for (const job of jobsToday) {
    const assigned = job.assignedPeopleIds.map((id) => personById.get(id)).filter((p) => p !== undefined)
    const present = assigned.filter((p) => p.todayStatus !== 'out_sick' && p.todayStatus !== 'unavailable').length

    if (assigned.length === 0) {
      flags.push({
        id: `unassigned-${job.id}`,
        severity: 'blocker',
        title: `${job.id} has no one assigned`,
        detail: `${job.client} starts at ${job.start} with nobody on it.`,
        action: 'Assign a person from the calendar.',
        market: job.market,
        target: { page: 'jobs', id: job.id },
      })
    } else if (present < job.minPeople) {
      flags.push({
        id: `short-${job.id}`,
        severity: 'blocker',
        title: `${job.id} is short a person`,
        detail: `${job.client} needs ${job.minPeople}. ${present} available today.`,
        action: 'Move someone from a job with slack or call on-call.',
        market: job.market,
        target: { page: 'jobs', id: job.id },
      })
    }

    for (const need of job.film) {
      const sku = data.skus.find((s) => s.sku === need.sku)
      if (sku && sku.onHand < need.rolls) {
        flags.push({
          id: `film-today-${job.id}-${sku.sku}`,
          severity: 'blocker',
          title: `${sku.sku} not in stock for ${job.id}`,
          detail: `Needs ${need.rolls}, on hand ${sku.onHand}.`,
          action: 'Get the film before the installers leave the shop.',
          market: job.market,
          target: { page: 'inventory', id: sku.sku },
        })
      }
    }
  }

  // Site ready / access confirmed: blocker today, warning tomorrow so there is time to call ahead
  for (const job of dated.filter((j) => j.date === today || j.date === tomorrowDate)) {
    if (job.siteAccessConfirmed === true) continue
    const isToday = job.date === today
    flags.push({
      id: `site-${job.id}`,
      severity: isToday ? 'blocker' : 'warning',
      title: `${job.id} site not confirmed`,
      detail: job.accessNote || `${job.client} has not confirmed the site is ready for installers.`,
      action: 'Call the site and mark Confirmed or Reschedule.',
      market: job.market,
      target: { page: 'jobs', id: job.id },
    })
  }

  for (const job of upcoming.filter((j) => j.assignedPeopleIds.length === 0)) {
    flags.push({
      id: `unassigned-${job.id}`,
      severity: 'warning',
      title: `${job.id} has no one assigned`,
      detail: `${job.client} on ${job.date}.`,
      action: 'Assign a person.',
      market: job.market,
      target: { page: 'jobs', id: job.id },
    })
  }

  // Exterior jobs below freezing: blocker at any date the forecast shows it
  for (const job of dated.filter((j) => j.install === 'exterior' && j.date >= today)) {
    const day = data.weather.forecast[job.baseId]?.find((f) => f.date === job.date)
    if (day && day.highF < thresholds.exteriorMinGlassTempF) {
      flags.push({
        id: `exterior-temp-${job.id}`,
        severity: 'blocker',
        title: `${job.id} exterior install is below freezing`,
        detail: `Forecast high ${day.highF}°F. Exterior work needs ${thresholds.exteriorMinGlassTempF}°F or warmer.`,
        action: 'Reschedule or confirm the cold-weather plan.',
        market: job.market,
        target: { page: 'jobs', id: job.id },
      })
    }
  }

  // Interior glass that can frost: warning when the overnight low reaches the frost-risk line
  for (const job of upcoming.concat(jobsToday).filter((j) => j.install === 'interior' && j.glassCanFrost)) {
    const night = data.weather.forecast[job.baseId]?.find((f) => f.date === job.date)
    if (night && night.lowF <= thresholds.frostRiskLowF) {
      flags.push({
        id: `frost-${job.id}`,
        severity: 'warning',
        title: `${job.id} glass may frost`,
        detail: `Forecast low ${night.lowF}°F on ${job.date}. Frost-prone interior glass at ${job.client}.`,
        action: 'Check the room is heated and the film can go on.',
        market: job.market,
        target: { page: 'jobs', id: job.id },
      })
    }
  }

  // Film: one message per SKU. Short this week beats below reorder point.
  for (const sku of data.skus) {
    const usedToday = jobsToday.reduce((sum, j) => sum + (j.film.find((f) => f.sku === sku.sku)?.rolls ?? 0), 0)
    const later = upcoming
      .flatMap((j) => j.film.filter((f) => f.sku === sku.sku).map((f) => ({ job: j, rolls: f.rolls })))
      .sort((a, b) => (a.job.filmNeededBy ?? a.job.date).localeCompare(b.job.filmNeededBy ?? b.job.date))
    const neededThisWeek = later.reduce((s, n) => s + n.rolls, 0)
    const remaining = sku.onHand - usedToday

    const shortJob = (() => {
      let left = remaining
      for (const need of later) {
        left -= need.rolls
        if (left < 0) return need.job
      }
      return null
    })()

    if (shortJob) {
      flags.push({
        id: `film-short-${sku.sku}`,
        severity: 'warning',
        title: sku.reorderRequested ? `${sku.sku} reorder requested` : `${sku.sku} short for ${shortJob.id}`,
        detail: `Needs ${neededThisWeek} rolls this week, ${remaining} available after today.`,
        action: sku.reorderRequested ? 'Waiting on delivery.' : 'Mark a reorder.',
        market: null,
        target: { page: 'inventory', id: sku.sku },
      })
    } else if (remaining - neededThisWeek < sku.reorderPoint) {
      flags.push({
        id: `reorder-${sku.sku}`,
        severity: 'warning',
        title: sku.reorderRequested ? `${sku.sku} reorder requested` : `${sku.sku} below reorder point`,
        detail: `${remaining - neededThisWeek} left after this week's jobs. Reorder at ${sku.reorderPoint}.`,
        action: sku.reorderRequested ? 'Waiting on delivery.' : 'Mark a reorder.',
        market: null,
        target: { page: 'inventory', id: sku.sku },
      })
    }
  }

  for (const cb of data.callbacks) {
    if (cb.status !== 'open') continue
    const age = daysBetween(cb.openedOn, today)
    if (age > thresholds.callbackTargetDays) {
      flags.push({
        id: `callback-${cb.id}`,
        severity: 'warning',
        title: `${cb.id} open ${age} days`,
        detail: `${cb.client}: ${cb.issue}. Target is ${thresholds.callbackTargetDays} days.`,
        action: 'Schedule a person and date.',
        market: null,
        target: { page: 'callbacks', id: cb.id },
      })
    }
  }

  for (const q of data.quotes) {
    if (q.status !== 'open' || q.followedUp) continue
    const reasons: string[] = []
    const quietDays = daysBetween(q.sentOn, today)
    const expiresIn = daysBetween(today, q.expiresOn)
    if (q.amountUsd > thresholds.bigQuoteUsd && quietDays >= thresholds.quoteNoResponseDays) {
      reasons.push(`no response in ${quietDays} days`)
    }
    if (expiresIn <= thresholds.quoteExpiryWarningDays) {
      reasons.push(`expires in ${expiresIn} days`)
    }
    if (reasons.length > 0) {
      flags.push({
        id: `quote-${q.id}`,
        severity: 'headsUp',
        title: `${q.id} ${q.client}: $${q.amountUsd.toLocaleString('en-US')}`,
        detail: `${reasons.join(', ')}.`,
        action: 'Follow up and note it.',
        market: q.market,
        target: { page: 'quotes', id: q.id },
      })
    }
  }

  const tomorrow = dated
    .filter((j) => j.date === tomorrowDate && j.start !== null)
    .sort((a, b) => (a.start ?? '').localeCompare(b.start ?? ''))[0]
  if (tomorrow && tomorrow.start !== null && tomorrow.start < thresholds.earlyStartTime) {
    flags.push({
      id: `early-start-${tomorrow.id}`,
      severity: 'headsUp',
      title: `${tomorrow.id} starts at ${tomorrow.start} tomorrow`,
      detail: `Before the ${thresholds.earlyStartTime} cutoff. Check the people and truck tonight.`,
      action: 'Confirm the people are ready.',
      market: tomorrow.market,
      target: { page: 'jobs', id: tomorrow.id },
    })
  }

  flags.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
  return { flags, jobsToday: jobsToday.length }
}
