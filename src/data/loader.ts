import type { Callback, Company, Crew, DemoData, FilmSku, Job, Person, Quote, Weather } from './types'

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

  const [company, crewFile, jobFile, inventory, quoteFile, callbackFile, weather] = await Promise.all([
    readFile<Company>('company.json'),
    readFile<{ crews: Crew[]; people: Person[] }>('crews.json'),
    readFile<{ jobs: Job[] }>('jobs.json'),
    readFile<{ skus: FilmSku[] }>('film-inventory.json'),
    readFile<{ quotes: Quote[] }>('quotes.json'),
    readFile<{ callbacks: Callback[] }>('callbacks.json'),
    readFile<Weather>('weather.json'),
  ])

  return {
    company,
    crews: crewFile.crews,
    people: crewFile.people,
    jobs: jobFile.jobs,
    skus: inventory.skus,
    quotes: quoteFile.quotes,
    callbacks: callbackFile.callbacks,
    weather,
  }
}
