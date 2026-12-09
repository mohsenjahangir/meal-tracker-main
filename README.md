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
- Debounced recipe search with request cancellation.
- Animated recipe-search skeletons, plus empty and error states.
- Responsive layout and accessible controls.

## Tech stack

React 19 · TypeScript · Vite · React Context · Custom Hooks · Fetch API · AbortController · Local Storage · CSS 3D Transforms · Responsive UI

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
npm run lint
```

## Engineering notes

- Meal state is centralized in a typed React Context and persisted whenever the collection changes.
- Recipe search is debounced and cancels stale requests with `AbortController`; API payloads are checked at runtime before use.
- The 3D meal-mix view is built with native CSS perspective and transforms, so it adds no WebGL dependency or unnecessary bundle weight.
- Category totals are calculated from the user's actual log. The visualization does not invent macro-nutrient values.
- The interface supports responsive layouts, semantic controls, visible keyboard focus, and reduced-motion preferences.

## Data and privacy

Meal entries and the daily target are stored in the current browser. They are not sent to a backend and do not sync across devices. Recipe suggestions are retrieved from the public [DummyJSON Recipes API](https://dummyjson.com/docs/recipes).

## Notes

Calorie values are user-entered estimates. This portfolio demo is a food-journaling tool, not medical or dietary advice.
