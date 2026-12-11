import type { DemoData, Market } from '../data/types'

export type Severity = 'blocker' | 'warning' | 'headsUp'

export interface Flag {
  id: string
  severity: Severity
  title: string
  detail: string
  action: string
  market: Market | null
  target: { page: 'schedule' | 'inventory' | 'callbacks' | 'quotes'; id: string }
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
  const jobsToday = active.filter((j) => j.date === today)
  const upcoming = active.filter((j) => j.date > today)

  for (const job of jobsToday) {
    if (job.crewId === null) {
      flags.push({
        id: `no-crew-${job.id}`,
        severity: 'blocker',
        title: `${job.id} has no crew`,
        detail: `${job.client} starts at ${job.start} with nobody assigned.`,
        action: 'Assign a crew or a floater.',
        market: job.market,
        target: { page: 'schedule', id: job.id },
      })
    } else {
      const available = data.people.filter((p) => p.crewId === job.crewId && p.status === 'available').length
      if (available < job.minCrew) {
        flags.push({
          id: `short-crew-${job.id}`,
          severity: 'blocker',
          title: `${job.crewId} is short for ${job.id}`,
          detail: `${job.client} needs ${job.minCrew} installers. ${available} available.`,
          action: 'Move an installer from a crew with slack.',
          market: job.market,
          target: { page: 'schedule', id: job.id },
        })
      }
    }

    for (const need of job.film) {
      const sku = data.skus.find((s) => s.sku === need.sku)
      if (sku && sku.onHand < need.rolls) {
        flags.push({
          id: `film-today-${job.id}-${sku.sku}`,
          severity: 'blocker',
          title: `${sku.sku} not in stock for ${job.id}`,
          detail: `Needs ${need.rolls}, on hand ${sku.onHand}.`,
          action: 'Get the film before the crew leaves the shop.',
          market: job.market,
          target: { page: 'inventory', id: sku.sku },
        })
      }
    }
  }

  // Exterior jobs below the minimum glass temperature: blocker on the day, warning before it
  for (const job of active.filter((j) => j.install === 'exterior' && j.date >= today)) {
    const day = data.weather.forecast[job.baseId]?.find((f) => f.date === job.date)
    if (day && day.highF < thresholds.exteriorMinGlassTempF) {
      flags.push({
        id: `exterior-temp-${job.id}`,
        severity: job.date === today ? 'blocker' : 'warning',
        title: `${job.id} exterior install is too cold`,
        detail: `Forecast high ${day.highF}°F. Minimum glass temperature is ${thresholds.exteriorMinGlassTempF}°F.`,
        action: 'Reschedule or confirm the cold-weather plan.',
        market: job.market,
        target: { page: 'schedule', id: job.id },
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

  for (const job of upcoming) {
    if (job.siteAccessRequired && job.siteAccessConfirmed === false) {
      flags.push({
        id: `site-access-${job.id}`,
        severity: 'warning',
        title: `${job.id} site access not confirmed`,
        detail: `${job.client} on ${job.date}.`,
        action: 'Call the site and mark access confirmed.',
        market: job.market,
        target: { page: 'schedule', id: job.id },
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
        action: 'Schedule a crew and date.',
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

  const tomorrow = active
    .filter((j) => daysBetween(today, j.date) === 1)
    .sort((a, b) => a.start.localeCompare(b.start))[0]
  if (tomorrow && tomorrow.start < thresholds.earlyStartTime) {
    flags.push({
      id: `early-start-${tomorrow.id}`,
      severity: 'headsUp',
      title: `${tomorrow.id} starts at ${tomorrow.start} tomorrow`,
      detail: `Before the ${thresholds.earlyStartTime} cutoff. Check the crew and truck tonight.`,
      action: 'Confirm the crew is ready.',
      market: tomorrow.market,
      target: { page: 'schedule', id: tomorrow.id },
    })
  }

  for (const job of upcoming) {
    const crew = data.crews.find((c) => c.id === job.crewId)
    if (job.lift && crew && !crew.lift) {
      flags.push({
        id: `lift-${job.id}`,
        severity: 'headsUp',
        title: `${job.id} needs a lift, ${crew.id} is not lift-certified`,
        detail: `${job.client} on ${job.date}. Confirm a certified crew or a lift before the day.`,
        action: 'Check lift certification with the scheduler.',
        market: job.market,
        target: { page: 'schedule', id: job.id },
      })
    }
  }

  flags.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
  return { flags, jobsToday: jobsToday.length }
}
