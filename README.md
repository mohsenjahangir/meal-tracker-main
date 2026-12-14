# Nourish — Personal Nutrition Journal

A responsive nutrition journal built with React 19, TypeScript and Vite. Log meals, explore category patterns through an interactive CSS 3D visualization, review weekly calorie trends, set personal targets, and search recipe ideas through the DummyJSON Recipes API.

**Live demo:** https://meal-tracker-main.vercel.app/  
**Source code:** https://github.com/mohsenjahangir/meal-tracker-main

## Highlights

- Create, update and delete meal entries with validation.
- Persistent food journal using browser Local Storage.
- Editable daily calorie target, saved between visits.
- Daily progress summary alongside all-time meal statistics.
- One-tap meal templates for common breakfast, lunch, snack and dinner entries.
- Quick calorie-goal presets and an adjustable daily water target.
- Copyable daily summaries and full food-log exports in CSV or JSON.
- Search, category and date filters (today, last seven days or all entries), plus sorting.
- One-tap repeat logging for meals you eat regularly.
- Seven-day calorie trend chart with logged-day and average summaries.
- Interactive CSS 3D meal-mix explorer with category filters and live entry totals.
- Data-driven visual states, keyboard-accessible category controls, and reduced-motion support.
- Debounced recipe search with request cancellation, recipe details (ingredients and method) and one-tap logging of a serving into the journal.
- Animated recipe-search skeletons, plus empty and error states.
- Responsive layout and accessible controls.

## Tech stack

React 19 · TypeScript (strict) · Vite · React Context · custom hooks · Zod (runtime validation of API responses) · Fetch + AbortController · Local Storage · Supabase Auth (optional) · Vitest · Testing Library · Playwright · ESLint

## Run locally

```bash
npm install
npm run dev
```

## Environment variables

Optional. The journal works fully without them; they only enable the optional sign-in dialog.

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |

## Development commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Strict TypeScript project check |
| `npm test` | Vitest unit and component tests |
| `npm run e2e` | Playwright journeys on desktop and a 390px mobile viewport (recipe API mocked) |
| `npm run build` / `npm run preview` | Production build and local preview |

First-time e2e setup: `npx playwright install chromium`, or `PW_CHANNEL=chrome npm run e2e` to use an installed Chrome.

## Testing

- **Unit tests:** statistics, streaks, weekly totals and the weekly grid; log filtering and sorting; frequent-meal detection; CSV export (quoting and spreadsheet-formula neutralisation); meal validation; recipe schema and recipe-to-meal mapping.
- **Hook tests:** the recipe search hook (minimum query length, debouncing into one request, aborting stale requests, service errors and malformed payloads).
- **Component and context tests:** add/edit/delete/clear through the meals provider with persistence and corrupted-storage recovery; the meal form's validation and templates.
- **End-to-end tests:** add, edit, delete and reload; search and category filtering; recipe search with details and logging a serving; recipe error and retry; persisted goals and water; the optional account dialog.

## Architecture

```text
src/
  components/   Presentational panels (goals, hydration, stats, charts, forms, recipes, account dialog)
  context/      MealsProvider (state + persistence) and the useMeals hook
  hooks/        useRecipes, useDebouncedValue, useLocalStorage, useNumberSetting, useAuth, useModalBehavior
  lib/          Pure business logic: nutrition stats, filtering, CSV, validation, recipes, storage
  services/     Recipe API client with typed errors
  types/        Domain types and the Zod recipe schema
e2e/            Playwright specs
```

- **Business logic is pure and shared.** Streaks, weekly totals, filters and exports live in `lib/nutrition.ts` with injected clocks, so they are deterministic to test and not duplicated across components.
- **Validation happens in one place.** `validateMealInput` is used by the provider for add and edit; the form only displays its message.
- **External data is validated at runtime.** The recipe response is parsed with Zod; optional details default to empty rather than being invented.
- **The search hook derives its loading state** instead of setting state inside an effect, which makes stale responses impossible; requests are debounced and aborted on change.
- **Persisted settings** use a `useSyncExternalStore`-based hook, so server and first client render always agree and values update across tabs. Existing stored values from earlier versions keep working.
- **Accessibility.** Dialogs trap focus and restore it on close; toggles expose `aria-pressed`; progress meters use `role="progressbar"`; charts have text alternatives.

## Data and privacy

Meal entries, goals and water intake are stored in the current browser. They are not sent to a backend and do not sync across devices. Recipe suggestions are retrieved from the public [DummyJSON Recipes API](https://dummyjson.com/docs/recipes).

## Limitations

- The app tracks calories only. Neither user entries nor the recipe API provide reliable macronutrient data, so no macro charts are shown rather than inventing values.
- Calorie values are user-entered estimates. This is a food-journaling tool, not medical or dietary advice.
