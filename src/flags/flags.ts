import type { DemoData, Job, Market } from '../data/types'

export type Severity = 'blocker' | 'warning' | 'headsUp' | 'unassigned'

export type FlagType = 'people' | 'site' | 'film' | 'weather' | 'callback' | 'quote' | 'lead'

export interface Flag {
  id: string
  severity: Severity
  type: FlagType
  title: string
  detail: string
  action: string
  market: Market | null
  target: { page: 'jobs' | 'inventory'; id: string }
}

export interface FlagResult {
  flags: Flag[]
  jobsToday: number
}

// Blockers on one job that were live before a change and whose type has no blocker left after it.
// A replacement blocker of the same type (e.g. "no one assigned" becoming "short an installer") is not a completion.
export function clearedJobBlockers(before: Flag[], after: Flag[], jobId: string): Flag[] {
  const onJob = (f: Flag) => f.severity === 'blocker' && f.target.page === 'jobs' && f.target.id === jobId
  const openTypes = new Set(after.filter(onJob).map((f) => f.type))
  return before.filter((f) => onJob(f) && !openTypes.has(f.type))
}

const SEVERITY_ORDER: Record<Severity, number> = { blocker: 0, warning: 1, headsUp: 2, unassigned: 3 }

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

    const assignedOut = assigned.filter((p) => p.todayStatus === 'out_sick' || p.todayStatus === 'unavailable')

    if (assigned.length === 0) {
      flags.push({
        id: `unassigned-${job.id}`,
        severity: 'blocker',
        type: 'people',
        title: `${job.id} has no one assigned`,
        detail: `${job.client} starts at ${job.start} with nobody on it.`,
        action: 'Assign an installer',
        market: job.market,
        target: { page: 'jobs', id: job.id },
      })
    } else if (assignedOut.length > 0) {
      const names = assignedOut.map((p) => p.name)
      const who = names.length === 1 ? `${names[0]} is out` : `${names.join(' and ')} are out`
      flags.push({
        id: `out-${job.id}`,
        severity: 'blocker',
        type: 'people',
        title: `${job.id} is short: ${who}`,
        detail: `${job.client} needs ${job.minPeople}. ${present} available today.`,
        action: 'Assign an installer',
        market: job.market,
        target: { page: 'jobs', id: job.id },
      })
    } else if (present < job.minPeople) {
      flags.push({
        id: `short-${job.id}`,
        severity: 'blocker',
        type: 'people',
        title: `${job.id} is short an installer`,
        detail: `${job.client} needs ${job.minPeople}. ${present} available today.`,
        action: 'Add installer',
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
          type: 'film',
          title: `${sku.sku} not in stock for ${job.id}`,
          detail: `Needs ${need.rolls}, on hand ${sku.onHand}.`,
          action: 'Get the film',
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
      type: 'site',
      title: `${job.id} site not confirmed`,
      detail: job.accessNote || `${job.client} has not confirmed the site is ready for installers.`,
      action: 'Call to confirm',
      market: job.market,
      target: { page: 'jobs', id: job.id },
    })
  }

  // Tomorrow's jobs with nobody assigned: time to assign before the morning
  for (const job of dated.filter((j) => j.date === tomorrowDate && j.assignedPeopleIds.length === 0)) {
    flags.push({
      id: `unassigned-${job.id}`,
      severity: 'unassigned',
      type: 'people',
      title: `${job.id} has no one assigned`,
      detail: `${job.client} starts tomorrow with nobody on it.`,
      action: 'Assign an installer from the job or calendar.',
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
        type: 'weather',
        title: `${job.id} exterior install is below freezing`,
        detail: `Forecast high ${day.highF}°F. Exterior work needs ${thresholds.exteriorMinGlassTempF}°F or warmer.`,
        action: 'Reschedule',
        market: job.market,
        target: { page: 'jobs', id: job.id },
      })
    }
  }

  // Frost-prone interior glass: warning when the morning low is below freezing
  for (const job of dated.filter((j) => j.install === 'interior' && j.glassCanFrost && j.date >= today)) {
    const night = data.weather.forecast[job.baseId]?.find((f) => f.date === job.date)
    if (night && night.lowF < thresholds.frostRiskLowF) {
      flags.push({
        id: `frost-${job.id}`,
        severity: 'warning',
        type: 'weather',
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
        type: 'film',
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
        type: 'film',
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
        type: 'callback',
        title: `${cb.id} open ${age} days`,
        detail: `${cb.client}: ${cb.issue}. Target is ${thresholds.callbackTargetDays} days.`,
        action: 'Schedule an installer and date.',
        market: null,
        target: { page: 'jobs', id: cb.originalJobId },
      })
    }
  }

  for (const q of data.quotes) {
    if (q.status !== 'open' || q.followedUp) continue
    const quietDays = daysBetween(q.sentOn, today)
    if (q.amountUsd > thresholds.bigQuoteUsd && quietDays >= thresholds.quoteNoResponseDays) {
      flags.push({
        id: `quote-${q.id}`,
        severity: 'headsUp',
        type: 'quote',
        title: `${q.id} ${q.client}: $${q.amountUsd.toLocaleString('en-US')}`,
        detail: `No response in ${quietDays} days.`,
        action: 'Follow up and note it.',
        market: q.market,
        target: { page: 'jobs', id: q.id },
      })
    }
  }

  for (const lead of data.leads) {
    if (lead.status !== 'new' || lead.assignedTo !== null) continue
    if (daysBetween(lead.createdOn, today) > 6) continue
    flags.push({
      id: `lead-${lead.id}`,
      severity: 'unassigned',
      type: 'lead',
      title: `${lead.id} ${lead.client} has no one assigned`,
      detail: `New ${lead.market} lead from ${lead.source} on ${lead.createdOn}.`,
      action: 'Assign a salesperson.',
      market: lead.market,
      target: { page: 'jobs', id: lead.id },
    })
  }

  const tomorrow = dated
    .filter((j) => j.date === tomorrowDate && j.start !== null)
    .sort((a, b) => (a.start ?? '').localeCompare(b.start ?? ''))[0]
  if (tomorrow && tomorrow.start !== null && tomorrow.start < thresholds.earlyStartTime) {
    flags.push({
      id: `early-start-${tomorrow.id}`,
      severity: 'headsUp',
      type: 'people',
      title: `${tomorrow.id} starts at ${tomorrow.start} tomorrow`,
      detail: `Before the ${thresholds.earlyStartTime} cutoff. Check the installers and truck tonight.`,
      action: 'Confirm the installers are ready.',
      market: tomorrow.market,
      target: { page: 'jobs', id: tomorrow.id },
    })
  }

  flags.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
  return { flags, jobsToday: jobsToday.length }
}
