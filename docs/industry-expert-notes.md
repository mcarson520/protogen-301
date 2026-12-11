# Industry expert notes

Interview with a fictional industry operations manager (Dec 11). Answers are paraphrased. No names, no real company, no real figures.

## What he said, and what it changed in the plan

1. **His morning starts with today's calendar, unanswered quotes, and unassigned new work.**
   - Changed: §2 adds a morning-start paragraph. §3 adds questions for unassigned work and quotes. The Today page leads with these.

2. **He wants a "This week" row he can click into: leads, dollars quoted, sold, jobs installing, dollars scheduled.**
   - Changed: §3 adds a weekly-numbers question. §4 adds F9 (drill into a weekly number). §7 adds the This-week strip to For review. §12 adds the one-click rule. "Sold" opens a list of sold quotes by date.

3. **Scheduling works two ways: pick a calendar slot and choose the job, or open the job and pick a date and person.**
   - Changed: §4 adds F7 (assign from calendar) and F8 (assign from job). §7 and §10 add the Calendar page to scope.

4. **Most useful: "who needs me today," meaning personal asks from the owner, regional manager and office manager, summarized from email.**
   - Changed: §3 adds a "who needs me today" question. §4 adds F10 (handle a request: done or snooze). §5 says personal requests are not flags. §7 places "Who needs you today" in Act now. §10 notes the demo uses mock summaries and real email is out of scope.

5. **He wants to see tomorrow's film pull list in the same format as his current system: need, have, box, plus which jobs need it.**
   - Changed: §3 adds a tomorrow's-film question. §4 adds F11 (stage tomorrow's film). §7 puts the pull list in For review. §11 adds this to the data.

6. **Callback issue types (bubbles, edge lift, haze/curing, dust under film, peeling, scratch) should be tracked, with a chart by type.**
   - Changed: §3 adds a callback-pattern question. §4 adds F12 (spot a callback pattern). §6 adds a "too few callbacks for a chart" empty state. §7 puts the chart on Callbacks. §11 adds issue types to `callbacks.json`.

7. **Staffing: a small full-time team plus an on-call pool, 1–2 people per site, no fixed crews, jobs assigned to people.**
   - Changed: crews are replaced with people throughout the brief (§1, §2, §7, §10, §11, and the story table). §7 "People, not teams." The 1–2 per site staffing is confirmed. The security-job minimum is 1 person per site, so that story row is a Warning, not a Blocker.

8. **Weather: nothing outside below freezing, and interior glass can frost too (sunrooms, storefronts, unheated rooms).**
   - Changed: §5 changes the exterior cold rule to below freezing (32°F). §5 adds frost-prone interior glass as a warning. §3 has a cold-weather question. §5 keeps a [CHECK] on the interior frost temperature. §11 adds a below-freezing story row.

9. **The most common thing that blows up a day is a site that isn't ready, or no one there to let installers in.**
   - Changed: every job (not just commercial) gets a site-ready / access-confirmed check. It's a Blocker if the job is today and a Warning if it's tomorrow, so there's time to call ahead. §4 adds F13 (Confirm a site): call, then mark Confirmed or Reschedule with a note, and the flag clears. §5 updated; change log v3.1.

## Open questions from this interview

- Interior frost temperature threshold (§3 and §5 [CHECK]).
- Minimum callbacks before the chart shows (§6 [CHECK]).
