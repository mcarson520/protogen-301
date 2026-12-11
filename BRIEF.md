# BRIEF — Morning Ops Board for a window film installer

> Protogen P301 · Operational dashboard · Owner: Megan · Build window: Dec 10–15, 2026
>
> **Status:** v2 (Dec 10): look and feel chosen. Items marked **[CHECK]** are assumptions to confirm with an industry operations manager before they shape the build.

---

## 1. The company (fictional)

**Harbor & Pine Window Film** is a made-up, family-run window film and glass coatings installer based in West Michigan, with a second crew base on the east side of the state. ~14 field staff, 5 install crews, one shop/warehouse.

They sell and install three kinds of film across three markets:

| Product line | What it does | Typical customer |
|---|---|---|
| **Solar / heat control** (dyed, carbon, ceramic) | Cuts heat, glare and UV | Homes, offices, storefronts, cars |
| **Safety & security** (4, 8, 14 mil) | Holds broken glass together; slows break-ins | Schools, banks, retail, government |
| **Decorative & privacy** (frosted, gradient, printed) | Privacy, branding, style | Offices, clinics, homes |

| Market | Job size | Notes |
|---|---|---|
| **Residential** | 50–400 sq ft, half a day | Scheduled weeks out |
| **Commercial** | 300–8,000+ sq ft, 1–10 days | Site access, lifts, after-hours work |
| **Automotive** | 1 vehicle, 1–3 hours, done at the shop | Walk-ins and same-day bookings |

No real company names, logos, customers, prices or film brands appear anywhere in this project. All film product names are invented.

---

## 2. The user

**Dana Ruiz, Operations Manager** (fictional persona)

- Arrives at the shop around **6:45 AM**, before crews roll out at 7:30.
- Has ~30 minutes to make sure every crew has a job, the right film, the right truck and a safe plan for the day.
- Today she works from a whiteboard, a shared calendar, a spreadsheet for inventory and a pile of texts. Problems show up when a crew is already on site.
- Uses a **desktop monitor at the shop** in the morning and her **phone** the rest of the day. **[CHECK]** Is the morning check done at a desk, on a tablet in the warehouse, or on a phone in the truck?

**What a good morning looks like for Dana:** in 2 minutes she knows what is wrong today, and in 10 minutes she has fixed or delegated it.

---

## 3. Dana's morning questions (what the dashboard must answer)

Ranked by urgency. The layout follows this order.

1. **Is anything going to go wrong today?** (one list of flags, most serious first)
2. **Is every job today covered?** Which crew, which site, what time, what's being installed.
3. **Do we have the film?** For today's jobs, and for the rest of the week. What needs reordering.
4. **Can exterior and cold-weather jobs go ahead?** Michigan winter: film adhesive needs a minimum glass temperature. **[CHECK]** what minimum temperature they actually use, and whether interior installs are affected by cold glass.
5. **What did we finish yesterday?** Jobs closed, square feet installed, anything left unfinished.
6. **Which warranty callbacks are open or overdue?**
7. **Which quotes need a nudge?** Aging quotes, big quotes about to expire.

Questions 1–4 are "act now". 5–7 are "keep an eye on". This split drives the layout (see §7).

---

## 4. Key flows (what a reviewer will click through)

| # | Flow | Steps | Done when |
|---|---|---|---|
| F1 | **Morning scan** | Open dashboard → read the Today summary → read the flags list | Dana can name today's top problem without clicking anything |
| F2 | **Fix a flagged job** | Click a flag (e.g. "Crew 3 is short one installer") → job detail opens → see crew, film, site notes → reassign an installer from a crew with slack → flag clears | Flag count goes down; change is visible on the schedule |
| F3 | **Check film for the week** | Open Inventory → see on-hand vs. needed this week → filter "short" → mark a roll as "Reorder requested" | Status changes to Reordered; the related job flag shows "Reorder requested" instead of "Short" |
| F4 | **Follow up a callback** | Open Callbacks → sort by days open → open an overdue one → schedule a crew/date → status becomes Scheduled | Overdue count goes down |
| F5 | **Chase a quote** | Open Quotes → filter "No response 10+ days" → mark "Followed up" with a note | Quote moves out of the aging list |
| F6 | **Filter by market** | Toggle Residential / Commercial / Automotive anywhere | All numbers and lists update together |

Changes made in the demo are saved in the browser only (no real database). A **"Reset demo"** control restores the starting data so every reviewer sees the same story.

---

## 5. Alerts & flags (the rules)

Flags are computed from the data, not typed in. Three severity levels:

| Severity | Meaning | Example rules |
|---|---|---|
| **Blocker** (red) | Today's job cannot happen as planned | Crew below minimum size for the job · film needed today not in stock · exterior install with forecast glass temp below minimum · no crew assigned |
| **Warning** (amber) | Will become a problem this week if ignored | Film for a job later this week is short · roll stock below reorder point · callback open past target (7 days) · commercial job missing site-access confirmation |
| **Heads-up** (neutral) | Worth knowing | Quote over $10k with no response in 10+ days · quote expiring within 5 days · tomorrow's first job starts before 7:00 |

**[CHECK]** Real thresholds: how many days is "too long" for a callback? What counts as a big quote? Does each film have its own reorder point?

---

## 6. Empty, edge and error states

| Situation | What Dana sees |
|---|---|
| **No flags** | A calm "All clear for today" message with the count of jobs checked, not a blank box |
| **No jobs today** (Sunday, holiday) | "No installs scheduled today" + the next scheduled day and a link to it |
| **No callbacks / no aging quotes** | Short positive message ("No open callbacks — nice.") |
| **Filter returns nothing** | "No automotive jobs today" + a one-click "Clear filter" |
| **Job with no crew assigned** | Shown in the schedule with an "Unassigned" pill and counted as a Blocker |
| **Very long customer / site names** | Truncate with full name on hover/tap |
| **Huge commercial job (multi-day)** | Shows "Day 2 of 4" instead of repeating as a new job |
| **Data failed to load** | Plain-language error + Retry button |
| **Small screen** | Flags and Today's schedule stack first; tables become cards (see §8) |

A hidden **demo switcher** (e.g. `?scenario=empty`) loads the empty-day data so reviewers can see these states.

---

## 7. Information layout

**Navigation:** Today · Schedule · People · Film inventory · Callbacks · Quotes. A market filter (Residential / Commercial / Auto) applies everywhere.

**The Today page has two clearly separate zones:**

- **Act now.** Problems that need a decision before crews roll out, most serious first. Each one says what's wrong, where, and the one thing to do about it.
- **For review.** Everything that's just good to know: yesterday's output, who's where, film levels, callbacks and quotes. Visually quieter, so it never competes with the problems.

Within "For review", **people/jobs and film inventory are separate sections**, so it's always obvious whether you're looking at who's working or what's on the shelf.

Design decisions:
- **Problems before numbers.** Dana's first question is "what's wrong", not "how are we doing".
- **A hard line between "act" and "review".** If everything looks equally urgent, nothing is.
- **People, not crews.** Dana moves individual installers between sites (for example, a floater covering for someone out sick), so she needs to see each person and where they are. **[CHECK]** how many people typically work one site.

---

## 8. Look and feel

**Clear, calm and practical, like looking through clean glass.** Light and airy, with plenty of space, so it reads quickly at 6:45 AM and doesn't feel like a generic software template.

- **Color tied to the trade:** a cool glass teal for the main accent, and a warm sun yellow nodding to solar film. Everything else stays neutral.
- **Color means something.** Red and orange are only for problems, always with a text label too. Accent colors help tell the sections apart.
- **Plain, highly readable type** with numbers that line up in columns.
- **Accessible:** WCAG AA contrast, large touch targets, readable text on phones.

Visual details (exact colors, fonts, spacing) will be fine-tuned during the build and recorded in `docs/decisions.md`.

---

## 9. Responsive plan

| Width | Layout |
|---|---|
| Desktop (≥1200px) | Act now on top, full width; people and film side by side below |
| Tablet (768–1199px) | Single column: Act now, KPIs, People, Film; tables scroll sideways with names pinned |
| Phone (<768px) | Flags as stacked cards; people list becomes cards grouped by site; nav moves to a bottom bar; KPI strip scrolls sideways |

---

## 10. Scope

**In scope (must ship by Dec 15):** Today page, Schedule (week list), People, Film inventory, Callbacks, Quotes; flags engine; flows F1–F6; empty/edge states; responsive layout; password-protected deploy; README, LICENSE, AI scaffolding.

**Nice to have (only if time allows):** print-friendly "crew sheet", dark/light toggle, simple chart of sq ft installed per day over the last 2 weeks, keyboard shortcuts.

**Tech:** Vue 3 + Vite + TypeScript, Vue Router, Vuetify 3, Chart.js; hosted on Vercel behind a password gate (see `docs/decisions.md`).

**Out of scope:** real login/accounts, real database, real weather API, editing customers or creating new quotes, invoicing, mapping/routing.

---

## 11. Data

Mock JSON lives in `/data`. Demo "today" is frozen at **Tuesday, Dec 15, 2026, 6:45 AM** so the story is always the same. `scripts/make-mock-data.py` regenerates the files and prints which shortages the data produces.

| File | Contents |
|---|---|
| `company.json` | Fictional company, bases, goals, thresholds |
| `crews.json` | 5 crews, 14 people, trucks, skills, who's out today |
| `jobs.json` | Yesterday + this week's jobs across all 3 markets |
| `film-inventory.json` | Invented film SKUs, rolls on hand, reorder points |
| `quotes.json` | Open quotes and their age |
| `callbacks.json` | Warranty callbacks |
| `weather.json` | Mock 5-day forecast for both bases |
| `scenario-empty.json` | A quiet day for testing empty states |

The story baked into the data (what a reviewer should discover):

| Flag | Severity | Where it comes from | How Dana fixes it |
|---|---|---|---|
| Crew 2 has 2 of 3 installers for the school security job (Luis out sick) | Blocker | `crews.json` P06 + `jobs.json` J-1042 | Move floater Grace Kim (East) onto Crew 2 |
| Lindqvist frosted privacy job at 1 PM has no crew | Blocker | J-1044 `crewId: null` | Assign Crew 3 after their morning job, or Derek + a partner |
| 14 mil security film: need 4 rolls Thu, have 3 | Warning | J-1052 + SEC-14CL-60 | Mark reorder requested |
| Credit union job Thu: early site access not confirmed | Warning | J-1052 `siteAccessConfirmed: false` | Mark confirmed after calling |
| Thursday storefront exterior install: forecast high 19°F | Warning | J-1051 exterior + `weather.json` | Reschedule or confirm plan |
| Saturday EV needs windshield film; last roll used today | Warning | J-1047 + J-1060 + AUTO-CER70-40 | Reorder |
| 8 mil security film will drop below reorder point | Warning | J-1042 + SEC-8CL-60 | Reorder |
| Vasquez bubbling callback open 11 days (target 7) | Warning | CB-208 | Schedule a crew |
| Riverbend Office Tower $48.6k quote quiet 16 days, expires in 5 | Heads-up | Q-3117 | Mark followed up |
| Library stairwell carry-over (from yesterday's partial job) needs a lift; Crew 4 isn't lift-certified | Open design question | J-1038 / J-1058 | Decide if skill mismatch should be a flag |

---

## 12. Success criteria

- A first-time reviewer can say what the top problem is within 10 seconds of opening the site.
- Every flag leads to a screen where it can be resolved in 3 clicks or fewer.
- Every list has a designed empty state.
- Works at 375px, 768px and 1440px wide.

## 13. Open questions

See `docs/questions-for-industry-expert.md`.

## 14. Change log

- **Dec 10** — v1 drafted (demo date set to Tue Dec 15 so "yesterday" is a normal workday): user, questions, flows, flags, states, layout, 3 design directions, mock data.
- **Dec 10 (later)** — v2: chose a light "clear glass" look with teal and sun-yellow accents; split Today into Act now / For review; show individual people instead of crews; added People page.
