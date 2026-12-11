# Progress log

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
