# Progress log

## Dec 15 — Salespeople, sold filter, avatars
- Added three fictional salespeople (Jim, John, Kenny) in `data/salespeople.json`. Every lead has one (`assignedTo`). The lead detail page has a Salesperson picker that saves to the browser.
- The This-week Sold tile links to All jobs with "Sold in last 7 days", so its count matches the list. Dated sold quotes are filtered on `soldDate`.
- Initials avatars on "Who needs what". Requests now come from Kim Whitford (owner) and Agata Ortiz (secretary). Marcus Dunning was added as an installer.
- The Leads tile now shows 0 "not assigned yet", because every lead has a salesperson.
- Lint, 38 tests, type check, and build pass. Checked in the browser at desktop width: lead owners, picker persistence after reload, the sold filter count, and the Staff filter for Marcus. Not checked at phone width in this pass. Not committed.
- Open: confirm Kim's and Agata's surnames. Decide whether the "Who needs what" avatars should be photos or illustrations (currently initials).

## Dec 14 — Four tabs and job stages
- Nav is now Today, Schedule, All jobs, Film inventory (desktop tabs and phone bottom nav, no More menu).
- Removed the People, Quotes and Callbacks pages. /people, /quotes and /callbacks redirect to All jobs with the matching filter.
- Every job has a stage. Quotes became jobs at the Quote stage. Callbacks link to their job with `originalJobId`. Added 18 historical done jobs and two sold jobs with no date or person.
- All jobs rebuilt: quick views with counts, URL-synced filters, a table on desktop and cards on phones, a full-screen filter sheet on phones, and empty states with Clear filters. Added a job detail page with Assign, quote, and callbacks.
- Today's This-week tiles and Today blockers link to the matching filtered view or job page. The Schedule assign dialog has an Open job link.
- Checked in the browser: four tabs, redirects, callback quick view, job detail, empty state, the 375px filter sheet, and Today links. Fixed the sheet's "Show results" button, which had stretched into a circle.
- Lint, 37 tests, and build pass. Not committed.
- Open: callback issue-type chart needs a home. Confirmed means siteAccessConfirmed. Leads can't be assigned from the detail page yet.

## Dec 14 — Simplified Today page
- Act now is a tinted panel with Blockers and "Who needs what" side by side (stacked on phones, 44px rows, action text wraps).
- Renamed "People and jobs" to "Today's jobs" and moved it under Act now. Then This week, then Film to pull for tomorrow at full width.
- Removed the middle KPI tiles, Open callbacks, Quotes to chase, and the film-on-hand table from Today.
- Checked at 375 and 1440px: no horizontal overflow on phones. Done removes the ask and persists after reload. Reset demo restores it.
- Lint, tests, and build pass. Not committed yet.

## Dec 11 — Brief update from ops manager interview

**Done**
- Updated [BRIEF.md](../BRIEF.md) to v3: people instead of crews, Calendar with two assign paths, "Who needs you today," This-week strip with drill-downs, tomorrow's film pull list (need, have, box), callback issue types and chart, below-freezing exterior rule, frost-prone interior glass, Unassigned flag group, new empty states, and the new nav.
- Added [industry-expert-notes.md](industry-expert-notes.md) with the eight answers and what each changed.
- Added an interview entry to [decisions.md](decisions.md).
- Earlier today: All jobs page with search and filters (9e4112b).

**Next**
- Decide the open items below, then update the data (people.json, requests.json, leads.json, callbacks issue types, the pull list) and the Calendar/People screens.
- Deploy: the Vercel CLI is installed but not logged in from the agent environment. Import the repo at vercel.com/new, or run `vercel login` in a terminal and then `vercel link` and `vercel --prod`.

**Decided**
- Automotive removed from the brief. Market filter only on All jobs. All jobs stays in the nav. Security-job minimum is 1 person per site.
- Today's calendar gets its own section on the Today page, under Act now.
- Callback chart shows at 5 callbacks or more. Callback target is 7 days.
- Site-ready check on every job: Blocker today, Warning tomorrow.

**Open questions**
- Leads: only a number on the This-week strip for now. No leads list or drill-down is defined yet.
- Frost on interior glass uses the freezing rule for now; no separate glass temperature.

## Dec 11 (Act now) — Act now zone on Today

**Done**
- Act now zone at the top of Today, built from computed flags in `src/flags/flags.ts`. Blockers show as cards. Other flags show as a compact list with "Show more" after 3. Empty state reads "All clear for today" with the jobs-checked count.
- Flag rules added or changed: lead with no one assigned, tomorrow's unassigned jobs, strict below-32°F for exterior and frost, and big quotes only (10+ days, no reply).
- Checked at 375px, 768px and 1440px (no horizontal overflow), the Show more toggle, and the empty state.
- Lint, type check, tests (30 passing) and build pass.

**Not built yet**
- "Who needs you today" in Act now (open question: confirm placement).
- The rest of the brief screens: This-week strip, film pull list, callback chart, weather widget, Calendar day picker, and nav changes.

**Next**
- Confirm the warm panel tint, then build the For review cards.

## Dec 11 (later) — Mock data aligned with the brief, then simplified

**Done**
- Data in `/data` matches the brief: 11 people (5 full-time, 6 on-call) replace crews, jobs have assigned people, dollar value, site-access check and frost flag, plus leads, requests, callback issue types, sold dates, and film boxes. Dec 15 story kept.
- Simplified: one dollar value per job (no cost breakdown), generator script removed, auto tint tech removed, and three flag rules not in the brief cut (one person out, sold with no date, lift heads-up).
- Lint, type check, 25 tests, and build pass.

**Not built yet**
- Brief screens: This-week strip, Who needs you today, tomorrow's film pull list, callback chart, weather widget, Calendar day-picker flow, and the nav changes.
- Cost breakdown fields are still in `jobs.json` but are unused.

**Next**
- Build the brief screens, then deploy to Vercel (needs Megan to log in or import the repo).

## Dec 11 (Who needs you today) — Personal asks on Today

**Done**
- "Who needs you today" sits beside Act now on Today (two columns at 960px and wider, stacked below). Asks are grouped by person with name and role, soonest due first, with "by 9 AM" style due labels.
- Each ask has Done and Snooze till tomorrow. Changes save in localStorage, and the header "Reset demo" button restores them.
- Personal asks look different from job flags: a "Personal" chip and neutral outlined cards.
- Empty state: "Nobody's waiting on you right now."
- Checked at 1440px (no horizontal overflow) and after Reset demo. Lint, type check, 33 tests and build pass.

**Not built yet**
- Verify the empty state in the browser.
- Brief screens still open: This-week strip, film pull list, callback chart, weather widget, Calendar day picker, and nav changes.

**Next**
- Choose a treatment for Act now cards, then build the For review cards.

## Today page matched to Figma (node 1:78)

**Done**
- Company renamed to Florida Glass Coatings (app bar and company.json).
- Greeting is a large "Good morning David" heading, with the date and temperature chip at top right. The temperature comes from the West forecast in weather.json.
- "Act now" is now "Top priorities." Blockers have checkboxes (checked state is local to the visit). "Who needs what" rows have "See details" toggles that reveal the detail and Done.
- Blocker rows: checkbox, text, and action link. Action sits on the right on desktop and under the text on phones.
- Icon font added (`@mdi/font`), so checkboxes and other icons render.
- Lint, 38 tests, type check and build pass. Checked at 1440px and 375px.
