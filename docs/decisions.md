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
