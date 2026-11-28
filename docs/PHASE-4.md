# Phase 4 — Frontend Reads From the API (React Query)

## Goal
Every page now gets its content from MongoDB through the API instead of `client/src/data/*.js` (that folder is deleted). The UI is identical when data loads, and now properly handles **loading**, **error** and **empty** states.

## Why React Query (instead of `useEffect` + `useState`)?

Fetching with `useEffect` yourself means writing loading/error state, retries, caching and race-condition handling **in every component**. React Query does all of it:

| Feature | What it means here |
|---|---|
| **Cache** | Home loads services → go to /services → shown instantly, **no second request**. The Footer and Services page share one request. |
| `staleTime: 5 min` | While you browse, cached data is reused instead of refetched. |
| **Deduplication** | Footer + Home both call `useServices()` at the same moment → only **1** network request. |
| `retry: 1` | A flaky request is retried once automatically before showing an error. |
| `placeholderData: keepPreviousData` | Switching project categories keeps the old grid (dimmed) until the new one arrives. No skeleton flash. |
| **Devtools** | Flower icon bottom-left (dev only): see every query, its status and cached data. Great for learning. |

> **Interview tip:** "Server state" (data that lives in the DB) and "client state" (UI things like which FAQ is open) are different problems. React Query manages server state; `useState` stays for client state (`openFaq`, `active` category).

## Data flow

```
Page component
  └─ useServices()                         hooks/useContent.js
       └─ useQuery({ queryKey: ['content','services','list',{}], queryFn })
            └─ fetchList('services')        api/content.api.js
                 └─ api.get('/services')    lib/api.js (Axios, baseURL '/api')
                      └─ Vite proxy → Express → MongoDB
```

Three layers, each with one job:
1. **`api/content.api.js`**: *how* to call the API (plain async functions, no React)
2. **`hooks/useContent.js`**: *how* to cache it (query keys + React Query options)
3. **Pages**: *what* to show

## The `QueryState` component

Every API section has 4 states. Instead of repeating if/else in every page:

```jsx
<QueryState query={useServices()} skeleton={<CardGridSkeleton count={6} />} empty="Services coming soon.">
  {(services) => services.map((svc) => <ServiceCard key={svc._id} {...svc} />)}
</QueryState>
```

| State | Shows |
|---|---|
| loading | Skeleton shaped like the real cards (no layout jump) |
| error | "Couldn't load this section" + **Try again** button (`refetch`). Technical message shown only in dev. |
| empty | Friendly "coming soon" message. On **Home**, empty sections are hidden entirely, heading included. |
| success | Your JSX, with the data |

The `children` is a *function* (render-prop pattern): it only runs once data exists, so you never write `data?.map` or worry about `undefined`.

## Fields that changed shape (static file → database)

| Before | After | Why |
|---|---|---|
| `key={x.id}` | `key={x._id}` | MongoDB's id |
| `project.image` (string) | `project.image?.url` | `{ url, publicId }` for Cloudinary in Phase 8 |
| `member.avatar`, `t.avatar` | `.avatar?.url` | same |
| `client.logo` (initials) | `client.initials`, or `client.logo.url` if uploaded | real logos supported now |
| `projects.slice(0, 3)` on Home | `useProjects({ featured: true })` | admin controls what's featured |
| hardcoded `categories` | `useProjectCategories()` | built from the categories that exist |
| filter in the browser | `GET /api/projects?category=` | server filters; each category cached separately |
| Footer service names hardcoded | from `useServices()` | always matches the real services |

## Bug found and fixed: Tailwind + dynamic classes
Service cards use gradient classes stored in the DB, e.g. `"from-blue-500 to-indigo-600"`. Tailwind only generates classes it **finds in your source files**. Once `data/services.js` was deleted, those classes vanished and the icon boxes lost their colors.
**Fix:** `safelist` in `tailwind.config.js` forces `from-/to-` + 17 colors × shades 400–700 to always be generated. In Phase 7 the admin picks colors from a dropdown of exactly these.

> **Remember this one.** It's a very common Tailwind bug: never build class names from data unless they're safelisted.

## Small robustness upgrades
- **`Avatar`**: shows initials if there's no photo or the image URL is broken.
- **`ProjectImage`**: gradient placeholder if there's no image or it fails.
- Social icons and project links only render if a URL exists. External links open in a new tab with `rel="noopener noreferrer"`.
- FAQ buttons have `aria-expanded` for screen readers.
- `TestimonialCard` extracted (it was duplicated in Home and Clients).
- Footer year is now automatic.
- React Query devtools moved to the bottom-left so they don't cover your scroll-to-top button; the API status pill sits beside them.

## Files

**New:** `lib/queryClient.js`, `api/content.api.js`, `hooks/useContent.js`, `lib/icons.js`, `components/ui/Skeleton.jsx`, `components/ui/QueryState.jsx`, `components/ui/Avatar.jsx`, `components/ui/ProjectImage.jsx`, `components/TestimonialCard.jsx`

**Changed:** `main.jsx` (QueryClientProvider + devtools), `pages/Home.jsx`, `pages/About.jsx`, `pages/Services.jsx`, `pages/Projects.jsx`, `pages/Clients.jsx`, `components/Footer.jsx`, `components/DevApiStatus.jsx` (position), `tailwind.config.js` (safelist), `package.json`

**Deleted:** `src/data/` (the content lives in `server/src/seed/data.js` and MongoDB now)

## How to test Phase 4

1. `cd client && npm install` (adds `@tanstack/react-query` + devtools)
2. Make sure content is seeded (`cd server && npm run seed:content`)
3. `npm run dev` from the root

| Test | Expected |
|---|---|
| Visit every page | Looks the same as before, with all content showing |
| **Prove it's from the DB:** in Compass, edit a service title → wait 5 min or hard-refresh (Ctrl+Shift+R) | New title on Home, Services **and** in the Footer |
| Set a service `isPublished: false` in Compass, refresh | It disappears from the site |
| Projects page → click categories | Grid filters; Network tab shows `?category=…`; clicking a category again = no new request (cached) |
| Open devtools (flower icon, bottom-left) | Queries like `["content","services","list",{}]`, status *success* |
| DevTools → Network → throttle "Slow 3G", refresh | Skeletons appear first, then content |
| **Stop the server** (Ctrl+C on the API), hard-refresh | "Couldn't load this section" + Try again. Start the server → click Try again → content loads |
| In Compass, set all FAQs `isPublished: false`, refresh Home | The whole FAQ section disappears (no empty heading) |
