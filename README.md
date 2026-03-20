# Whitney Explorer

![React Native](https://img.shields.io/badge/React%20Native-0.84.1-61DAFB?logo=react&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.3-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22.11.0-339933?logo=node.js&logoColor=white)

A React Native app for browsing the Whitney Museum of American Art's permanent collection — 27,000+ artworks, searchable and sortable, built from scratch against the museum's public API.

<p align="center">
  <img src="assets/demo-20260320.gif" alt="Whitney Explorer demo" width="300" />
</p>

---

## Stack

React Native 0.84.1 (New Architecture) · React 19.2.3 · TypeScript 5.8.3 · React Navigation · `react-native-render-html`

---

## Technical Highlights

### State management with `useReducer`

All fetch state — loading, error, pagination, search, and sort — lives in a single reducer in a custom `useArtworks` hook. State transitions are explicit and exhaustively typed rather than scattered across multiple `useState` calls.

```ts
type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; artworks: Artwork[]; totalCount: number }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'SET_SORT'; sort: ArtworkSort }
  | { type: 'SUBMIT_SEARCH'; query: string }
  // ...
```

### Stale closure prevention

`fetchPage` never reads from `state.*` internally — every caller passes current values as arguments. This avoids the hook trap where a memoized callback closes over stale state, which is especially tricky when sort and search can change independently.

### Request cancellation with `AbortController`

Every fetch cancels the previous in-flight request before starting. Rapidly switching sort options or submitting searches won't produce race conditions or out-of-order results.

### Custom query string builder

The Whitney API is backed by [Ransack](https://github.com/activerecord-hackery/ransack) and requires bracket-syntax params (`q[s]`, `q[title_cont]`) sent literally. `URLSearchParams` percent-encodes brackets (`q%5Bs%5D`), which the API rejects. A small manual builder keeps keys unencoded while still encoding values:

```ts
function buildQueryString(params: Record<string, string>): string {
  return Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
}
```

The correct sort values (including that the API requires `RANDOM()`, not `random`) were found by inspecting live API responses directly.

### Virtualized grid with pagination

`FlatList` with a fixed `numColumns={2}` — kept static intentionally, since changing it at runtime forces a full unmount/remount cycle. Header and footer go in `ListHeaderComponent`/`ListFooterComponent` rather than a wrapping `ScrollView`, which avoids the nested virtualised list warning. Pagination renders an ellipsis-aware page picker.

### Platform-specific UI

Sort uses `ActionSheetIOS` on iOS for the native feel. On Android, a custom `Modal` sheet renders instead. The presentation layer branches; the logic underneath doesn't.

---

## Project Structure

```
src/
  models/Artwork.ts          — types and sort option definitions
  services/artworkService.ts — API calls, query builder, snake_case mapping
  hooks/useArtworks.ts       — all state logic (useReducer + AbortController)
  screens/
    CollectionScreen.tsx     — grid, search, sort, pagination
    ArtworkDetailScreen.tsx  — detail view with rendered HTML description
  components/
    ArtworkGridItem.tsx      — thumbnail card
```

---

## Running Locally

Requires the [React Native environment](https://reactnative.dev/docs/set-up-your-environment) — Xcode for iOS, Android Studio for Android.

```sh
npm install
bundle exec pod install   # iOS native deps

npm start                 # Metro bundler
npm run ios               # or: npm run android
```
