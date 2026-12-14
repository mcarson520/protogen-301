# Decisions

## Visual design (Clear Glass theme)

Source of truth for colors: [src/theme/tokens.ts](../src/theme/tokens.ts). Vuetify theme is defined in [src/plugins/vuetify.ts](../src/plugins/vuetify.ts).

| Token | Hex | Use |
|---|---|---|
| Glass teal (`teal`) | #00616B | Primary accent, success |
| Sun yellow (`sunYellow`) | #FFC93C | Accent for backgrounds only, never text |
| Background | #F4F8F8 | Page background |
| Surface | #FFFFFF | Cards and panels |
| Text | #1C2B2F | Body text |
| Muted text | #4F6266 | Secondary text |
| Blocker | #B3261E | Red severity, always with a text label |
| Warning | #8A4B00 | Amber severity, always with a text label |
| Heads-up | #4F6266 | Neutral severity, always with a text label |

- All text color pairs meet WCAG AA (4.5:1). This is enforced by [tokens.test.ts](../src/theme/tokens.test.ts).
- Red and amber are used only for problems. The accent colors separate sections, and everything else stays neutral.
- Amber is a dark brown (#8A4B00) rather than a bright amber so that it passes contrast on white.

## Typography

- System UI font stack, no web fonts to load.
- `.num` class applies tabular numbers so figures line up in columns.
- Touch targets for buttons and list items are at least 44px tall.
- Styles live in [base.css](../src/styles/base.css).

## Data loading

- Mock JSON is read through Vite's `import.meta.glob`, so files stay in `/data` and ship with the build. No copy step.
- `?scenario=empty` loads `scenario-empty.json`.
- Demo edits are stored per record in localStorage under `morning-ops-board:demo-edits` and merged over the loaded data. "Reset demo" clears them.
- A failed load shows a plain-language error with Retry.

## Design direction

- Vuetify 3 (3.13.8). Global defaults set rounded corners on cards, sheets, and alerts (xl), and pill buttons, in [vuetify.ts](../src/plugins/vuetify.ts).
- Cards and tables have soft shadows. Clickable cards lift on hover with a teal glow. Buttons press down slightly on click.
- Hover and press motion is turned off when the user prefers reduced motion.
- Today's top row shows three KPIs only: Jobs today, Open callbacks, and Quotes to chase. Each has a plain-language hint. Blockers, warnings, and heads-ups stay in Act now, where each one has its own label and explanation.
- Open callbacks counts every callback that is not closed, including scheduled ones. The hint counts open callbacks past the 7-day target.
- On phones (under 768px), the KPI strip scrolls sideways with snap points, per brief §9.
- Callbacks carry a market tag (residential or commercial). People and Film are not filtered by market.
- The market filter (All, Residential, Commercial) lives only on the Jobs page. It is not in the app bar. This overrides brief F6 and §9, which said the filter applies everywhere. Today, Quotes, and Callbacks show all markets.
- Schedule and Jobs are two pages. Schedule (`/schedule`) is a 7-day time-grid calendar with no market filter. Blocks are colored by the worst flag severity, and unassigned jobs are tinted. Clicking a block opens details and crew assignment. All jobs (`/jobs`) is a searchable table of every job, open and closed, sorted by date. It has the market toggle and filters for search text, status, date range, sq ft range, total billed range, and film used. Crew assignment and flag rows are on the Schedule dialog, not this table.
- "Total billed" means material cost + labor cost + markup. The demo uses a flat 25% markup on cost. The 12 closed jobs from Oct to Dec 2026 (J-0961 to J-0972) are invented demo history, added so search and filters have closed jobs to find.
- **Flags live in one module.** `src/flags/flags.ts` computes every flag for Today and Schedule. It is not a separate `src/flags.ts`, which would make imports ambiguous.
- **Job today with no one stays a Blocker.** Tomorrow's unassigned jobs use the Unassigned severity. Later-week unassigned jobs are not flagged, to keep the list short.
- **Quote flag is for big quotes only.** It fires on a quote over the big-quote threshold with no reply in 10+ days. The expiry-within-5-days reason was removed from the flag list (it stays as a KPI hint on Today).
- **Early-start heads-up is kept** even though it is not in the flag spec list. It is typed as people.
- **Lead flag links to Quotes** because there is no leads page yet.
- Automotive was removed from the product per the product owner ("we don't do car tints"). Its jobs, quote, film SKU, and market option are gone. Crew 5 is kept with no specialties. This overrides the Automotive market listed in the brief.

## Ops manager interview (Dec 11)

- **People, not crews.** Staffing is 1–2 people per site with an on-call pool. Jobs are assigned to individual people. Full notes in [industry-expert-notes.md](industry-expert-notes.md).
- **Personal requests are separate from flags.** "Who needs what" (owner, regional manager, office manager) sits in its own box beside Blockers in Act now, and is never a job flag. It shows only asks due today or tomorrow, with a Done button. Done is saved in the browser, and Reset demo clears it. Sender names and roles are fictional, and each ask has a due time.
- **Today is short on purpose.** Today shows Act now, Today's jobs, This week, and tomorrow's film. Callbacks and quotes to chase live in All jobs.
- **Exterior cold rule is below freezing (32°F).** Interior glass that can frost (sunrooms, storefronts, unheated rooms) is a warning.
- **Film pull list uses need, have, box** for tomorrow's jobs, with the jobs that need each film.
- **Callbacks track issue type** (bubbles, edge lift, haze/curing, dust under film, peeling, scratch) and show a chart by type.
- **Navigation (v3.7):** Today, Schedule, All jobs, Film inventory. People, Quotes and Callbacks pages were removed. Their old links redirect to All jobs with the matching filter. See the job-stage decision below.

## Job stages and All jobs (Dec 14)

- **Every job moves through stages:** Lead, Quote, Sold, Scheduled, Done, with Callback as a badge on the original job. **Why:** the ops manager thinks in jobs. Quotes and callbacks are moments in a job's life, not separate things. Callbacks stay linked to their job through `originalJobId`.
- **Quick views are the main way in.** All jobs has All, Quotes to chase, Sold not scheduled, Unassigned, and Open callbacks. Filters live in the URL so links and the back button work.
- **Callbacks stay on the Callbacks view** (the All jobs Open callbacks view), including the issue-type chart.
- **Leads belong to a salesperson, not an installer.** Three fictional salespeople (Jim, John, Kenny) own every lead, and the salesperson can be changed on the lead's detail page. **Why:** a lead always has a salesperson. Installers only join once the lead becomes a booked job.
- **The This-week Sold tile and its filter use the same rule:** quotes sold in the last 7 days. **Why:** the tile's number should match the list it opens.

