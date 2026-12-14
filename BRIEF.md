# BRIEF — Morning Ops Board for a window film installer

> Protogen P301 · Operational dashboard · Owner: Megan · Build window: Dec 10–15, 2026
>
> **Status:** v3 (Dec 11): updated from an industry operations manager interview. Items marked **[CHECK]** are still assumptions to confirm before they shape the build.

---

## 1. The company (fictional)

**Harbor & Pine Window Film** is a made-up, family-run window film and glass coatings installer based in West Michigan, with a second base on the east side of the state. ~14 field staff (a small full-time team plus an on-call pool for busy weeks), 1–2 people per site, and one shop/warehouse.

They sell and install three kinds of film across two markets:

| Product line | What it does | Typical customer |
|---|---|---|
| Solar / heat control (dyed, carbon, ceramic) | Cuts heat, glare and UV | Homes, offices, storefronts |
| **Safety & security** (4, 8, 14 mil) | Holds broken glass together; slows break-ins | Schools, banks, retail, government |
| **Decorative & privacy** (frosted, gradient, printed) | Privacy, branding, style | Offices, clinics, homes |

| Market | Job size | Notes |
|---|---|---|
| **Residential** | 50–400 sq ft, half a day | Scheduled weeks out |
| **Commercial** | 300–8,000+ sq ft, 1–10 days | Site access, lifts, after-hours work |


No real company names, logos, customers, prices or film brands appear anywhere in this project. All film product names are invented.

---

## 2. The user

**Dana Ruiz, Operations Manager** (fictional persona)

- Arrives at the shop around **6:45 AM**, before the team heads out at 7:30.
- Has ~30 minutes to make sure every person has work, the right film, the right truck and a safe plan for the day.
- Today she works from a whiteboard, a shared calendar, a spreadsheet for inventory and a pile of texts. Problems show up when a person is already on site.
- Uses a **desktop monitor at the shop** in the morning and her **phone** the rest of the day. **[CHECK]** Is the morning check done at a desk, on a tablet in the warehouse, or on a phone in the truck?

Her morning starts with three things: a calendar of everything happening today, quotes nobody has responded to, and new work that hasn't been assigned yet.

**What a good morning looks like for Dana:** in 2 minutes she knows what is wrong today, and in 10 minutes she has fixed or delegated it.

---

## 3. Dana's morning questions (what the dashboard must answer)

Ranked by urgency. The layout follows this order.

1. **Is anything going to go wrong today?** (one list of flags, most serious first)
2. **Who needs me to do something today?** Personal asks from the owner, regional manager and office manager (approvals, reports, meetings, replies), summarized from email. These are to-dos, not job problems, so they stay separate from flags.
3. **Is any work unassigned?** Jobs today or later this week with no person on them.
4. **Is every job today covered?** Which person, which site, what time, what's being installed.
5. **Do we have the film?** For today's jobs and tomorrow's pull list: what's needed, what's on hand, and which box it's in (need, have, box). Then the rest of the week, and what needs reordering.
6. **Can exterior and cold-weather jobs go ahead?** Nothing can be installed outside below freezing (32°F). Interior glass can frost too (sunrooms, storefronts, unheated rooms). **[CHECK]** At what interior temperature does glass frost in practice?
7. **How are this week's numbers?** Leads, dollars quoted, quotes sold, jobs installing, and dollars scheduled, each one clickable.
8. **What did we finish yesterday?** Jobs closed, square feet installed, anything left unfinished.
9. **Which warranty callbacks are open or overdue, and is there a pattern?** Callbacks counted by issue type (bubbles, edge lift, haze or curing, dust under film, peeling, scratch).
10. **Which quotes need a nudge?** Quotes nobody has responded to, aging quotes, big quotes about to expire.

Questions 1–6 are "act now". 7–10 are "keep an eye on". This split drives the layout (see §7).

---

## 4. Key flows (what a reviewer will click through)

| # | Flow | Steps | Done when |
|---|---|---|---|
| F1 | **Morning scan** | Open dashboard → read the Today summary → read the flags list | Dana can name today's top problem without clicking anything |
| F2 | **Fix a flagged job** | Click a flag (e.g. "Job today is one person short") → job detail opens → see people, film, site notes → move an installer who has spare time onto it → flag clears | Flag count goes down; change is visible on the calendar |
| F3 | **Check film for the week** | Open Inventory → see on-hand vs. needed this week → filter "short" → mark a roll as "Reorder requested" | Status changes to Reordered; the related job flag shows "Reorder requested" instead of "Short" |
| F4 | **Follow up a callback** | All jobs → "Open callbacks" quick view → open a job with a "Callback open" badge → read the callback details → schedule a person and date | The job leaves the Open callbacks view once the callback is closed |
| F5 | **Chase a quote** | All jobs → "Quotes to chase" quick view → open the quote job → mark "Followed up" | Quote moves out of the Quotes to chase view |
| F6 | **Filter by market** | On the All jobs page, toggle Residential / Commercial | All jobs numbers and the table update together |
| F7 | **Assign work from the calendar** | Open Calendar → click an open slot → choose a job from the unassigned list → pick a person → save | The job shows on that person's day; the Unassigned count goes down |
| F8 | **Assign work from the job** | Open an unassigned job → pick a date → pick a person → save | The job leaves the Unassigned group and appears on the calendar |
| F9 | **Drill into a weekly number** | On the This-week strip, click "Sold" → All jobs filtered to the Sold stage → click a job | The list shows the jobs behind the number's stage |
| F10 | **Handle a request** | In "Who needs you today", open a request → mark it done, or snooze it to a day you pick | Done requests leave today's list; snoozed ones return on the chosen day |
| F11 | **Stage tomorrow's film** | Open Film inventory → Tomorrow's pull list → check each roll as pulled → see need, have, box, and which jobs need it | Every line is checked off or marked short |
| F12 | **Spot a callback pattern** | All jobs → "Open callbacks" quick view → open each job and read its callback's issue type | Dana can name the most common issue type within 10 seconds. **Open:** the issue-type chart lived on the removed Callbacks page and has no home yet |
| F13 | **Confirm a site** | Open a flagged job (site not confirmed) → call the site → mark Confirmed, or Reschedule with a note | The flag clears on Confirmed; a Reschedule note shows on the job and the job moves on the calendar |

Changes made in the demo are saved in the browser only (no real database). A **"Reset demo"** control restores the starting data so every reviewer sees the same story.

---

## 5. Alerts & flags (the rules)

Flags are computed from the data, not typed in. Three severity levels:

| Severity | Meaning | Example rules |
|---|---|---|
| **Blocker** (red) | Today's job cannot happen as planned | Job below its minimum people count · film needed today not in stock · exterior install with forecast temperature below freezing · job today with no person assigned · job today with site not confirmed |
| **Warning** (amber) | Will become a problem this week if ignored | Film for a job later this week is short · roll stock below reorder point · callback open past target (7 days) · job tomorrow with site not confirmed (call ahead) · frost-prone interior glass (sunrooms, storefronts, unheated rooms) with forecast below freezing · job later this week with no person assigned |
| **Heads-up** (neutral) | Worth knowing | Quote over $10k with no response in 10+ days · quote expiring within 5 days · tomorrow's first job starts before 7:00 |

**Unassigned** is its own group in the flag list. A job today with no person is a Blocker. A job later this week with no person is a Warning.

**Cold weather** works on freezing, not a glass-temperature minimum. Exterior installs are blocked when the forecast is below 32°F. Frost-prone interior glass gets a Warning on freezing mornings.

**Personal requests are not flags.** Asks from the owner, regional manager and office manager appear under "Who needs you today" in the Act now zone (§7).

**Confirmed:** a callback should be scheduled within 7 days. That's the target flagged in the Warning rule.

**[CHECK]** Real thresholds: what counts as a big quote? Does each film have its own reorder point? At what interior temperature does frost-prone glass become a real risk?

---

## 6. Empty, edge and error states

| Situation | What Dana sees |
|---|---|
| **No flags** | A calm "All clear for today" message with the count of jobs checked, not a blank box |
| **No jobs today** (Sunday, holiday) | "No installs scheduled today" + the next scheduled day and a link to it |
| **No callbacks / no aging quotes** | Short positive message ("No open callbacks — nice.") |
| **No unassigned work** | "Everyone has work. Nothing is waiting for a person." |
| **Slow sales week** | "No quotes sold this week yet." The leads and open quotes stay visible below it, not a row of zeros |
| **Nothing to pull for tomorrow** | "Nothing to pull for tomorrow. No film needed." with a link to tomorrow's jobs |
| **Too few callbacks for a chart** | A short note with the count so far and the minimum needed to show a pattern. The minimum is 5 callbacks. |
| **Filter returns nothing** | "No commercial jobs match this filter" + a one-click "Clear filter" |
| **Job with no person assigned** | Shown on the calendar with an "Unassigned" pill, and counted as a Blocker when it's today |
| **Very long customer / site names** | Truncate with full name on hover/tap |
| **Huge commercial job (multi-day)** | Shows "Day 2 of 4" instead of repeating as a new job |
| **Data failed to load** | Plain-language error + Retry button |
| **Small screen** | Flags and Today's schedule stack first; tables become cards (see §8) |

A hidden **demo switcher** (e.g. `?scenario=empty`) loads the empty-day data so reviewers can see these states.

---

## 7. Information layout

**Navigation:** Today · Schedule · All jobs · Film inventory. Every job moves through stages: Lead → Quote → Sold → Scheduled → Done, with Callback as an open-callback badge on the original job. Quotes and callbacks are moments in a job's life, not separate pages. Old links (/people, /quotes, /callbacks) redirect to All jobs with the matching filter. A market filter (Residential / Commercial) applies only on the All jobs page.

**The Today page, top to bottom:**

- **Act now.** A tinted panel with two side-by-side boxes (stacked on phones, with full-width 44px rows):
  - **Blockers · N.** Only blockers: customer name, one detail line (time and reason, e.g. "1:00 PM · J-1044 has no one assigned"), and one action link.
  - **Who needs what · N.** Only personal asks from the owner, regional manager and office manager that are due today or tomorrow: the ask, "Name, Role · due time", and a Done button.
- **Today's jobs.** Who is on each job today, with unassigned jobs marked.
- **This week.** Four tiles: Leads (last 7 days), Quoted, Sold, and Jobs installing (Mon–Sat bars).
- **Film to pull for tomorrow.** Full width: film, box, need, on hand, and short or OK.
- Yesterday's output sits at the bottom. Open callbacks and quotes to chase live in All jobs, not on Today.

**Personal asks are not job problems.** They sit in their own box, so they never hide a real blocker.

Design decisions:
- **Problems before numbers.** Dana's first question is "what's wrong", not "how are we doing".
- **A hard line between "act" and "review".** If everything looks equally urgent, nothing is.
- **People, not teams.** Nobody is locked to a team. Jobs are assigned to individual people, and they move between sites (for example, a floater covering for someone out sick), so Dana needs to see each person and where they are. A site typically has 1–2 people.
- **Personal asks are not job problems.** They sit in their own list, so they never hide a real job flag.

---

## 8. Look and feel

**Clear, calm and practical, like looking through clean glass.** Light and airy, with plenty of space, so it reads quickly at 6:45 AM and doesn't feel like a generic software template.

- **Color tied to the trade:** a cool glass teal for the main accent, and a warm sun yellow nodding to solar film. Everything else stays neutral.
- **Color means something.** Red and orange are only for problems, always with a text label too. Accent colors help tell the sections apart.
- **Plain, highly readable type** with numbers that line up in columns.
- **Accessible:** WCAG AA contrast, large touch targets, readable text on phones.
- **Soft depth:** rounded corners, gentle shadows and subtle hover motion, kept light so the page still feels calm.

Visual details (exact colors, fonts, spacing) will be fine-tuned during the build and recorded in `docs/decisions.md`.

---

## 9. Responsive plan

| Width | Layout |
|---|---|
| Desktop (≥1200px) | Act now on top, full width; people and film side by side below |
| Tablet (768–1199px) | Single column: Act now, Today's jobs, this-week strip, Film; tables scroll sideways with names pinned |
| Phone (<768px) | Flags as stacked cards; All jobs rows become cards; quick views scroll sideways and filters open in a full-screen sheet; nav moves to a bottom bar with the same four tabs; this-week strip scrolls sideways |

---

## 10. Scope

**In scope (must ship by Dec 15):** Today page, Schedule (assign from a slot or from the job), All jobs with stages, quick views and filters (replaces the People, Callbacks and Quotes pages), job detail, Film inventory with tomorrow's pull list, "Who needs you today" (mock summaries); flags engine; flows F1–F12; empty/edge states; responsive layout; password-protected deploy; README, LICENSE, AI scaffolding.

**Nice to have (only if time allows):** print-friendly daily assignment sheet, dark/light toggle, simple chart of sq ft installed per day over the last 2 weeks, keyboard shortcuts.

**Tech:** Vue 3 + Vite + TypeScript, Vue Router, Vuetify 3, Chart.js; hosted on Vercel behind a password gate (see `docs/decisions.md`).

**Out of scope:** real login/accounts, real database, real weather API, reading real email, editing customers or creating new quotes, invoicing, mapping/routing.

---

## 11. Data

Mock JSON lives in `/data`. Demo "today" is frozen at **Tuesday, Dec 15, 2026, 6:45 AM** so the story is always the same. The JSON files are the source of truth; edit them directly.

| File | Contents |
|---|---|
| `company.json` | Fictional company, bases, goals, thresholds |
| `people.json` | 12 installers: full-time and on-call. Base (1–2 per site), lift certification, who's out today |
| `salespeople.json` | Three fictional salespeople (Jim, John, Kenny). Every lead belongs to one |
| `jobs.json` | Yesterday, this week and tomorrow's jobs across both markets, each with its assigned person (or none) |
| `film-inventory.json` | Invented film SKUs, rolls on hand, box location per roll, reorder points |
| `quotes.json` | Open and sold quotes, their age, and sold dates |
| `leads.json` | Leads this week, each with a salesperson (`assignedTo`) |
| `callbacks.json` | Warranty callbacks, each with an issue type, linked to its original job (`originalJobId`) |
| `requests.json` | Mock personal requests from the owner (Kim Whitford) and the secretary (Agata Ortiz) (summaries, not real email) |
| `weather.json` | Mock 5-day forecast for both bases, with below-freezing days marked |
| `scenario-empty.json` | A quiet day for testing empty states |

The story baked into the data (what a reviewer should discover):

| Flag | Severity | Where it comes from | How Dana fixes it |
|---|---|---|---|
| School security job is down to 1 person (one out sick). That meets the 1-person minimum, so it's a Warning, not a Blocker. | Warning | `people.json` P06 + `jobs.json` J-1042 | Move floater Grace Kim (East) onto the job |
| Lindqvist frosted privacy job at 1 PM has no person | Blocker | J-1044 unassigned | Assign a free installer, or Derek + a partner |
| 14 mil security film: need 4 rolls Thu, have 3 | Warning | J-1052 + SEC-14CL-60 | Mark reorder requested |
| Credit union job Thu: early site access not confirmed | Warning | J-1052 `siteAccessConfirmed: false` | Mark confirmed after calling |
| Thursday storefront exterior install: forecast high 19°F (below freezing) | Blocker | J-1051 exterior + `weather.json` | Reschedule; exterior work can't go ahead below freezing |
| 8 mil security film will drop below reorder point | Warning | J-1042 + SEC-8CL-60 | Reorder |
| Vasquez bubbling callback open 11 days (target 7) | Warning | CB-208 | Schedule a person |
| Riverbend Office Tower $48.6k quote quiet 16 days, expires in 5 | Heads-up | Q-3117 | Mark followed up |
| Library stairwell carry-over (from yesterday's partial job) needs a lift; no free installer is lift-certified | Open design question | J-1038 / J-1058 | Decide if skill mismatch should be a flag |
| Two jobs later this week have no person | Warning | `jobs.json` (unassigned) | Assign from the calendar or the job |
| Owner asks for a quote approval; office manager asks for a weekly report | Personal request (not a flag) | `requests.json` | Mark done or snooze |
| Wednesday's jobs need 1 roll of decorative frost film; 2 on hand, box shown | Act now (tomorrow's pull list) | Wed jobs + DEC-FROST-30 | Pull and check off |
| Four of six open callbacks this month are bubbling | Review (callback chart) | `callbacks.json` | Show in the issue-type chart |
| Thursday sunroom job, forecast below freezing | Warning (frost-prone interior glass) | interior job + `weather.json` | Confirm the glass plan |
| Weekly strip: quotes sold and dollars quoted this week, beside leads and dollars scheduled | Review | `quotes.json`, `leads.json`, `jobs.json` | Click "Sold" to see the list |

The rows after the Library stairwell are planned demo additions for the data build.

---

## 12. Success criteria

- A first-time reviewer can say what the top problem is within 10 seconds of opening the site.
- Every flag leads to a screen where it can be resolved in 3 clicks or fewer.
- Every list has a designed empty state.
- Every number on the This-week strip opens its list in one click.
- Works at 375px, 768px and 1440px wide.

## 13. Open questions

Interview notes and what each answer changed: `docs/industry-expert-notes.md`. Open items: `docs/questions-for-industry-expert.md`.

## 14. Change log

- **Dec 10** — v1 drafted (demo date set to Tue Dec 15 so "yesterday" is a normal workday): user, questions, flows, flags, states, layout, 3 design directions, mock data.
- **Dec 10 (later)** — v2: chose a light "clear glass" look with teal and sun-yellow accents; split Today into Act now / For review; show individual people instead of crews; added People page.
- **Dec 11** — v3, from an industry operations manager interview: staffing is 1–2 people per site with no fixed crews, and jobs are assigned to people; added a Calendar with assign-from-slot and assign-from-job flows; added "Who needs you today" (personal requests kept separate from flags); added the This-week strip with drill-downs and a Quotes & sales page; added tomorrow's film pull list (need, have, box); added callback issue types and a chart; changed the cold rule to below freezing (32°F) and added frost-prone interior glass; added an Unassigned flag group and new empty states; nav now Today, Calendar, People, Film inventory, Callbacks, Quotes & sales. Details in `docs/industry-expert-notes.md`.
- **Dec 11 (later)** — v3.1, from the same interview: a site-ready / access-confirmed check on every job. Blocker if the job is today, Warning if tomorrow so there's time to call ahead. Added flow F13 (Confirm a site). Replaced the commercial-only site-access warning.
- **Dec 11 (Act now)** — v3.3: the Act now zone on Today is built from computed flags. Severities are Blocker, Warning, Heads-up and Unassigned. Each flag has a type (people, site, film, weather, callback, quote) and one action. Added a lead flag for new leads with no one assigned. Tomorrow's unassigned jobs are Unassigned; later-week unassigned jobs are no longer flagged. Frost and cold rules use strictly below 32°F. The quote flag is only for big quotes with no reply in 10+ days.
- **Dec 11 (Who needs you)** — v3.4: "Who needs you today" is built beside Act now on Today. Asks are grouped by person (name and role), soonest due first, with Done and Snooze till tomorrow. Changes are kept in the browser, and Reset demo clears them. Empty state: "Nobody's waiting on you right now."
- **Dec 14** — v3.5: "Who needs you today" moved to the top of Today, above the overview cards, and is a single checklist ordered by due time across people (not grouped by person). Checking an item marks it done. The "Personal" tag and its description were removed. Today greets the user with "Good morning David". Act now moves below the overview cards, full width.
- **Dec 14 (simplified Today)** — v3.6: Act now is a tinted panel with Blockers and "Who needs what" side by side (stacked on phones). Blockers show only blockers. "Who needs what" shows only asks due today or tomorrow, with Done (no Snooze). "People and jobs" is renamed "Today's jobs" and sits right after Act now. "This week" comes next, then "Film to pull for tomorrow" at full width. Removed from Today: the middle KPI tiles, Open callbacks, Quotes to chase, and the film-on-hand table. The weather widget was not on Today.
- **Dec 14 (four tabs, job stages)** — v3.7: nav reduced to Today, Schedule, All jobs and Film inventory. People, Quotes and Callbacks pages were removed, and their old links redirect to All jobs with the matching filter. Every job moves through stages (Lead, Quote, Sold, Scheduled, Done, Callback). Quotes become jobs at the Quote stage, and callbacks stay attached to their original job with a "Callback open" badge. All jobs has quick views (All, Quotes to chase, Sold not scheduled, Unassigned, Open callbacks), URL-synced filters, and a job detail page. **Why:** the ops manager thinks in jobs. Quotes and callbacks are moments in a job's life, not separate things. Callbacks stay on the Callbacks view, which keeps the issue-type chart.
- **Dec 15 (salespeople, sold filter)** — v3.8: three fictional salespeople (Jim, John, Kenny) own every lead, and a lead's salesperson can be changed on its detail page. The This-week Sold tile links to All jobs with "Sold in last 7 days", so its count matches the list. "Who needs what" rows show initials avatars. Kim Whitford (owner) and Agata Ortiz (secretary) replace the earlier Gail Whitford and Lena Ortiz in requests, and Marcus Dunning is an installer. **Why:** every lead has a salesperson, not an installer, and the tile and its list should agree.
- **Dec 11 (simplify)** — v3.2: dropped the cost breakdown (one dollar value per job), removed the generator script (JSON is the source of truth), removed the auto tint tech so the team is 11 installers, and cut three flag rules the brief doesn't list (one person out, sold with no date, lift heads-up).
