# Nourish — Meal Tracker

A responsive personal food journal built with React, TypeScript, and Vite. Users can log meals, edit or remove entries, filter and sort their food log, review calorie summaries, and explore recipe suggestions from the DummyJSON Recipes API.

## Features

- Create, update, and delete meal entries
- Client-side validation and duplicate detection
- Persistent meal data using browser Local Storage
- Runtime validation when reading persisted data and external API responses
- Search, category filtering, and sorting
- Dashboard metrics: meal count, total calories, average calories, and categories
- Debounced recipe search with `AbortController` request cancellation
- Responsive layout and accessible form labels / action names

## Tech stack

- React 19
- TypeScript
- Vite
- React Context and custom hooks
- Fetch API, AbortController
- CSS, Local Storage

## Getting started

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Lint:

```bash
npm run lint
```

## Data and privacy

Meal entries are stored locally in the current browser using Local Storage. They are not sent to a backend. Recipe suggestions are fetched from the public DummyJSON API when a search query contains at least two characters.

## Project structure

```text
src/
  components/       Meal form, meal list, and editable meal item
  context/          Meals provider and useMeals hook
  hooks/            Recipe search hook
  lib/              Local Storage parsing and persistence
  types/            Domain types
```

## Known limitations

- There is no account system or cross-device synchronization.
- Calorie values are user-entered or supplied by the recipe API and should be treated as estimates, not medical or dietary advice.
