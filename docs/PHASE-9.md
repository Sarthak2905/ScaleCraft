# Phase 9 — Site Settings

## Goal
The last hardcoded text on the website (the template's San Francisco address, fake phone number, `href="#"` social icons, hero headline, stats, About story, page title) is now edited in **Admin → Site Settings**. Every admin sidebar item now works; no "coming soon" pages remain.

| Section | Where it shows on the site |
|---|---|
| **Brand**: site name, footer tagline | Navbar logo, footer, copyright line |
| **Contact**: email, phone, WhatsApp, address, Google Map, working hours | Contact page (clickable rows + map), footer |
| **Social media**: LinkedIn, Instagram, Facebook, X, GitHub, YouTube | Footer icons (only the ones with a link) |
| **Home hero**: badge, headline, highlighted line, subtitle | Top of the Home page |
| **Company stats** (0–4, reorderable) | Animated counters on Home + boxes on About |
| **About story** (blank line = new paragraph) | About page |
| **SEO**: page title, meta description | Browser tab + Google results |

## Design: a singleton document

Settings aren't a list, so there's exactly **one** document in the `settings` collection, found by `key: 'site'`.

```
GET /api/settings  (public)
  └─ getSiteSettings()
       ├─ found → return it
       └─ not found → create it from DEFAULT_SETTINGS (what the site showed before)
                      (if two first requests race, the unique index makes one fail → re-read)

PUT /api/settings  (admin)
  └─ protect → validate(settingsSchema) → set(body) → save → returns the new settings
```

**Why PUT (not PATCH)?** The admin form always sends the whole object. PUT means "replace with this", which is simpler to validate: every field is checked every time, with no partial updates.

**Why defaults = the old hardcoded values?** Deploying Phase 9 changes nothing visible until an admin edits something, so there are no surprises.

## Security details
- **Google Map:** the server only accepts `https://www.google.com/maps/embed?…`. That URL becomes an `<iframe>` on your site, and allowing any URL would let someone embed any website there.
- **Social links:** must be `https://`, so no `javascript:` links can be clicked by visitors.
- **WhatsApp:** digits only with country code (`919876543210`), used to build `wa.me` links.
- Extra or unknown fields in the body are stripped by Zod (tested with `hack` and `key`).

## Frontend

### `useSettings()`: one hook, used everywhere
```js
const { settings } = useSettings()   // never undefined
```
- Loaded once, cached 10 min, shared by Navbar, Footer, Home, About, Contact.
- If the API is down → `settings` = `lib/siteDefaults.js`, so the site still renders.

### No flash of old text
`PublicLayout` keeps the intro loading screen up until settings have loaded (or failed) **the first time**. Visitors never see "San Francisco" flash and then change to "Baramati".

### Bug found while testing: an infinite loading loop
With the API down, the site got stuck on "Loading…" forever:
1. Settings request fails → layout shows the page.
2. Navbar/Footer/Home mount and each call `useSettings()`.
3. React Query's `retryOnMount` re-fetches an errored query when a new component subscribes → status goes back to *pending*.
4. Layout sees *pending* → shows the loading screen (unmounting the page) → request fails → back to 1.

**Fix:** the layout waits for settings only once (a `useRef` flag), and the settings query uses `retryOnMount: false`.

> **Interview point:** a loading gate that re-checks a shared query can loop. Gate on "has it settled once", not on "is it loading right now".

### SEO
`useSeo()` in `PublicLayout` sets `document.title` and `<meta name="description">` from settings. Google renders JavaScript, so it sees them. (Phase 10 adds sensible defaults in `index.html` for crawlers that don't.)

### Admin page (`pages/admin/Settings.jsx`)
- One react-hook-form with 7 sections; Zod rules mirror the server's.
- **Stats editor** with `useFieldArray`: add (max 4), remove, move up/down.
- Live character counters (SEO title 70, description 170, …) with "aim for" hints.
- **Sticky save bar** slides up only when something changed (`isDirty`): *Discard* / *Save changes*; it says "Fix the highlighted fields" if validation fails.
- Leaving the tab with unsaved changes → the browser's "Leave site?" warning (`beforeunload`).
- After saving, the response goes straight into the React Query cache (`setQueryData`), so the public site in the same browser updates instantly.

### Second bug found: Discard did nothing
The form used react-hook-form's `values` prop with `toForm(data)`, which builds a *new object every render*. RHF kept re-syncing the form with `keepDirtyValues`, so the typed text survived "Discard".
**Fix:** no `values` prop. An effect calls `reset(toForm(data))` only when the saved version (`updatedAt`) changes, and the save handler resets explicitly. A background refetch also no longer wipes what you're typing.

## Files

**Server: new:** `models/Settings.js` (schema, `DEFAULT_SETTINGS`, `getSiteSettings`), `validators/settings.validators.js`, `controllers/settings.controller.js`, `routes/settings.routes.js`
**Server: changed:** `routes/index.js`, `models/index.js`

**Client: new:** `pages/admin/Settings.jsx`, `pages/admin/AdminNotFound.jsx`, `hooks/useSettings.js` (+ `whatsappLink`, `telLink`), `api/settings.api.js`, `lib/siteDefaults.js`, `lib/socials.js`
**Client: changed:** `layouts/PublicLayout.jsx` (wait for settings once, SEO), `components/Navbar.jsx`, `components/Footer.jsx`, `pages/Home.jsx` (hero + stats), `pages/About.jsx` (story + stats), `pages/Contact.jsx` (clickable rows, WhatsApp, hours, Google Map), `App.jsx`
**Client: deleted:** `pages/admin/ComingSoon.jsx`

No new packages.

## Getting your Google Map link
1. Open Google Maps → search your office address.
2. **Share** → **Embed a map** → **Copy HTML**.
3. Paste only the part inside `src="…"`. It starts with `https://www.google.com/maps/embed?pb=`.

## How to test Phase 9

`npm run dev`, log in, open **Site Settings**.

| Test | Expected |
|---|---|
| Page loads | All fields filled with the current site text |
| WhatsApp `+91 98765…`, LinkedIn `http://…`, empty headline, map `https://example.com` → Save | Error under each field; bar says "Fix the highlighted fields" |
| Fix them → Save | Toast "Settings saved — live on the website"; bar slides away |
| Change something → **Discard** | Back to the saved value |
| Change something → close the tab | Browser asks "Leave site?" |
| Public **Home** | New hero text; stats in your order; tab title = SEO title |
| Public **Contact** | Email/phone/WhatsApp rows are tappable; map appears if you pasted one |
| **Footer** | Only the social networks you filled in; your email/phone/address |
| **About** | Your story (blank line = new paragraph) and stats |
| Remove all stats → Save | Stats section disappears from Home |
| Stop the API server, open the site in a private window | Site loads with default text (no endless loading) |

> Fill these with real ScaleCraft details before launch: email, phone, Baramati address, Instagram link, honest stats.
