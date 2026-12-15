import type { DemoData } from './types'

const OUT_STATUSES = ['out_sick', 'unavailable']

// Installers who are out today are taken off today's jobs. Other dates are unchanged.
export function unassignOutInstallers(data: DemoData): DemoData {
  const today = data.company.demoNow.slice(0, 10)
  const out = new Set(data.people.filter((p) => OUT_STATUSES.includes(p.todayStatus)).map((p) => p.id))
  if (out.size === 0) return data
  return {
    ...data,
    jobs: data.jobs.map((job) =>
      job.date === today && job.assignedPeopleIds.some((id) => out.has(id))
        ? { ...job, assignedPeopleIds: job.assignedPeopleIds.filter((id) => !out.has(id)) }
        : job,
    ),
  }
}
