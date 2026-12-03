# Nourish — Meal Tracker

A responsive personal food journal built with React, TypeScript and Vite. Users can log meals, edit or remove entries, filter and sort their food log, review calorie summaries, and explore recipe suggestions from the DummyJSON Recipes API.

**Live demo:** https://meal-tracker-main.vercel.app/  
**Source code:** https://github.com/mohsenjahangir/meal-tracker-main

## Highlights

- Create, update and delete meal entries.
- Client-side validation and duplicate detection.
- Persistent meal data using browser Local Storage.
- Runtime validation when reading persisted data and external API responses.
- Search, category filtering and sorting.
- Dashboard metrics: meal count, total calories, average calories and categories.
- Debounced recipe search with `AbortController` request cancellation.
- Responsive layout and accessible form labels and action names.

## Tech stack

React 19 · TypeScript · Vite · React Context · Custom Hooks · Fetch API · AbortController · CSS · Local Storage

## Run locally

```bash
npm install
npm run dev
```

## Build and lint

```bash
npm run build
npm run preview
npm run lint
```

## Project structure

```text
src/
  components/       Meal form, meal list and editable meal item
  context/          Meals provider and useMeals hook
  hooks/            Recipe search hook
  lib/              Local Storage parsing and persistence
  types/            Domain types
```

## Data flow and validation

- Meal entries are stored locally in the current browser using Local Storage; they are not sent to a backend.
- Persisted values and external API responses are runtime-validated before being used by the UI.
- Recipe suggestions are fetched from the public DummyJSON API when a search query contains at least two characters.
- Debounced requests use `AbortController` to cancel outdated network requests.

## Limitations

- There is no account system or cross-device synchronization.
- Calorie values are user-entered or supplied by the recipe API and are estimates, not medical or dietary advice.
