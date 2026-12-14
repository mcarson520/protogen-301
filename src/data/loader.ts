import type { Callback, Company, DemoData, FilmSku, Job, Lead, Person, Quote, Request, Salesperson, Weather } from './types'

const files = import.meta.glob<unknown>('../../data/*.json', { import: 'default' })

export type Scenario = 'default' | 'empty'

export function getScenario(search: string): Scenario {
  return new URLSearchParams(search).get('scenario') === 'empty' ? 'empty' : 'default'
}

async function readFile<T>(name: string): Promise<T> {
  const loader = files[`../../data/${name}`]
  if (!loader) throw new Error(`Missing data file: ${name}`)
  return (await loader()) as T
}

export async function loadDemoData(scenario: Scenario = 'default'): Promise<DemoData> {
  if (scenario === 'empty') {
    return readFile<DemoData>('scenario-empty.json')
  }

  const [company, peopleFile, salesFile, jobFile, inventory, quoteFile, callbackFile, leadFile, requestFile, weather] = await Promise.all([
    readFile<Company>('company.json'),
    readFile<{ people: Person[] }>('people.json'),
    readFile<{ salespeople: Salesperson[] }>('salespeople.json'),
    readFile<{ jobs: Job[] }>('jobs.json'),
    readFile<{ skus: FilmSku[] }>('film-inventory.json'),
    readFile<{ quotes: Quote[] }>('quotes.json'),
    readFile<{ callbacks: Callback[] }>('callbacks.json'),
    readFile<{ leads: Lead[] }>('leads.json'),
    readFile<{ requests: Request[] }>('requests.json'),
    readFile<Weather>('weather.json'),
  ])

  return {
    company,
    people: peopleFile.people,
    salespeople: salesFile.salespeople,
    jobs: jobFile.jobs,
    skus: inventory.skus,
    quotes: quoteFile.quotes,
    callbacks: callbackFile.callbacks,
    leads: leadFile.leads,
    requests: requestFile.requests,
    weather,
  }
}
