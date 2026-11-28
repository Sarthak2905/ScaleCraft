# Phase 7 — Admin CMS (Content Management + Lead Inbox)

## Goal
Everything on the website is now editable from `/admin`, and leads are managed like a mini CRM:

- **Content** (Services, Projects, Team, Testimonials, Clients, Case Studies, FAQs): create, edit, delete, publish/unpublish, drag to reorder, search, filter, feature projects
- **Inquiries**: inbox with status tabs, search, unread filter, pagination; detail page with reply/call/WhatsApp, status pipeline, internal notes, delete

Changes appear on the public website immediately.

---

## Part 1: One CMS for 7 content types (config-driven UI)

Writing 7 list pages + 7 forms would be ~2,000 lines of near-duplicate JSX. Instead, **one config file describes each type**, and two generic components read it:

```
lib/cmsConfig.js          CMS.services = { label, singular, fields: [...], row: (item) => {...}, searchFields, toggles }
        │
        ├── ResourcePage  → list, search, filters, drag-to-reorder, toggles, delete, opens the form
        └── ResourceForm  → builds the form + Zod schema from `fields`
                 └── FormField → renders one field by `type`
```

App.jsx: `<Route path="services" element={<ResourcePage resource="services" />} />` (×7, in a loop).

**Adding an 8th content type later** = one entry in `cmsConfig.js` + model/route on the server. No new React pages.

> **Interview tip:** this is "configuration over code". The same idea powers real CMSs (Strapi, Sanity) and admin generators (React-Admin). The server side already did the same with the CRUD factories in Phase 3.

### A field definition

```js
{ name: 'title', label: 'Title', type: 'text', required: true, max: 80, placeholder: 'Web Development' }
```

| `type` | Widget | Used for |
|---|---|---|
| `text`, `url`, `textarea` | Inputs (textarea shows a `55/400` counter) | most fields |
| `tags` | Chips: type + Enter (or comma), Backspace removes last | service features, project tech |
| `switch` | Toggle (`role="switch"`) | Published, Featured |
| `rating` | 5 clickable stars | testimonials |
| `image` | URL + live preview (**becomes an uploader in Phase 8**) | cover, photo, logo |
| `icon` | Grid of the 10 allowed icons | services |
| `gradient` | 12 color swatches | service card color |

`buildSchema(fields)` turns the list into a **Zod schema** automatically, so client validation always matches the form. The server still validates everything again (Phase 3).

### Why `<Controller>` for some fields?
`register()` works with native `<input>`/`<textarea>`/`<select>`. Tags, switches, stars and pickers are custom components holding arrays/booleans/numbers, so `Controller` bridges them to react-hook-form (`value` + `onChange`).

### Cache updates: what happens when you click "Save"

```
useUpdateItem → PATCH /api/services/:id
  onSuccess:
    toast("Service saved")
    invalidateQueries(['admin','content','services'])  → admin list + dashboard counts refetch
    invalidateQueries(['content','services'])          → public Home/Services/Footer refetch
```

The second line is why changes show on the website **right away** (same browser) instead of after the 5-minute cache.

### Optimistic updates (instant UI)
The publish switch, featured star and drag-and-drop update the screen **before** the server answers:

```
onMutate:  cancel refetches → save a snapshot → write the new value into the cache
onError:   restore the snapshot + error toast   (switch flips back)
onSettled: invalidate → refetch the real data
```

> **Interview tip:** be ready to explain optimistic updates, and *when not* to use them. We don't use them for create/delete, where the server generates ids and slugs.

### Drag-and-drop reordering (@dnd-kit)
- Drag with the **☰ handle** (mouse/touch), or **keyboard**: Tab to the handle → Space → ↑/↓ → Space. Accessible by default.
- `arrayMove` builds the new order → `PATCH /:resource/admin/reorder { ids }` → server sets `order = index`.
- **Disabled while searching/filtering**: `order` covers the whole list, and dragging within a filtered subset would be ambiguous. The hint says "Clear search and filters to reorder."
- `PointerSensor` with `distance: 5` means a click on the handle doesn't accidentally start a drag.

### Slide-over form + safety nets
- Form opens in a right-hand panel (full screen on phones), so the list stays in context.
- **Unsaved changes?** Esc / ✕ / Cancel / backdrop → "Discard changes?" dialog (uses react-hook-form's `isDirty`).
- **Delete** → custom `ConfirmDialog` (not `window.confirm`: consistent look, loading state, accessible `role="alertdialog"`).
- Server validation errors (400 `details`) are mapped onto the matching field with `setError`, e.g. `image.url`.

### Server change
`content.validators.js` now only accepts service colors matching the Tailwind safelist (`from-blue-500 to-indigo-600` style). Before, an API request could save `bg-red-500` and the card would render with no color.

---

## Part 2: Lead inbox

### Inquiries list: filters live in the URL
`/admin/inquiries?status=won&search=raj&unread=true&page=2`
- Refresh keeps your filters, the back button works, and the dashboard links straight to "unread" or a pipeline status.
- `useSearchParams` reads/writes them; changing any filter resets to page 1.
- Search is **debounced** (`useDebounce`, 300 ms), so typing "rahul" makes 1 request, not 5.
- `keepPreviousData`: the list dims while the next page/filter loads instead of flashing a skeleton.
- Status tabs show live counts from `/inquiries/stats`. Spam is excluded from "All".

### Inquiry detail
| Feature | How |
|---|---|
| Opening it marks it read | Server's `GET /:id` sets `readAt`; the page then refreshes the sidebar badge + lists once. `staleTime: 0` so every visit refetches. |
| **Reply by email** | `mailto:` with subject "Re: Your inquiry to ScaleCraft" and "Hi {first name}," prefilled |
| **Call / WhatsApp** | `tel:` link; `wa.me/91XXXXXXXXXX` (adds 91 to 10-digit Indian numbers) with a greeting |
| Status pipeline | 6 buttons; the result is written straight into the cache from the response (no extra GET) |
| Internal notes | Add (Ctrl+Enter), delete; shows author + time |
| Mark unread | Returns to the inbox, badge goes back up |
| Delete | Confirm dialog suggests marking Spam/Lost instead to keep a record |
| Deleted / wrong id | Friendly "doesn't exist" message, no retry loop on 404 |

---

## Bugs found while testing (and fixed)
| Found | Fix |
|---|---|
| Home page showed only 3 featured projects (`.slice(0, 3)`). Starring a 4th did nothing visible. | Shows up to 6, and the form's help text says so. |
| Broken thumbnail URL left an empty gap in the admin list | Falls back to initials (same as the public `Avatar`). |
| A note without a date would print "Invalid Date" | Date helpers return `''` for missing or invalid dates. |

## Files

**New (client):**
| File | Purpose |
|---|---|
| `lib/cmsConfig.js` | Every content type's fields, list row, search fields, toggles + `buildSchema`, `toFormValues`, `toPayload`, `GRADIENTS` |
| `components/admin/cms/ResourcePage.jsx` | Generic list page (search, filters, dnd reorder, toggles, delete, slide-over) |
| `components/admin/cms/ResourceForm.jsx` | Generic form (react-hook-form + generated Zod) |
| `components/admin/fields/FormField.jsx` | Field widgets: tags, switch, rating, icon & gradient pickers, image URL with preview |
| `components/admin/SlideOver.jsx` | Side panel (Esc, backdrop, body-scroll lock) |
| `components/admin/ConfirmDialog.jsx` | Accessible confirm modal |
| `pages/admin/Inquiries.jsx`, `pages/admin/InquiryDetail.jsx` | Lead inbox |
| `api/cms.api.js` | Create/update/delete/reorder + inquiry actions |
| `hooks/useCms.js` | Content mutations, optimistic toggles & reorder, cache invalidation |
| `hooks/useInquiryAdmin.js` | Inquiry detail + actions |
| `hooks/useDebounce.js` | Debounced value |

**Changed:** `App.jsx` (real routes), `main.jsx` (`<Toaster>`), `hooks/useAdmin.js`, `lib/format.js`, `pages/Home.jsx` (up to 6 featured), `server/src/validators/content.validators.js` (color check)

**New packages:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `sonner` (toasts)

## How to test Phase 7

1. `cd client && npm install`
2. `npm run dev` → log in at http://localhost:5173/admin

**Content**
| Test | Expected |
|---|---|
| Services → **New service** → Create with empty form | "Title is required", "Short description is required" |
| Fill it in, pick an icon + color, add 3 features (Enter), switch **Published off**, Create | Toast; row appears with **Draft** badge; *not* on the public site |
| Flip its switch on in the list | Instantly on; refresh the public Services page → it's there |
| Edit → change the title → Save | Public title changes; the URL slug stays the same |
| Edit → type something → press **Esc** | "Discard changes?" |
| Drag a row by ☰ (or keyboard: Tab → Space → ↓ → Space) | "Order saved"; public page shows the new order |
| Type in search | Drag handles disappear: "Clear search and filters to reorder" |
| Delete → confirm | Gone from admin + website |
| Projects → ⭐ a project | Appears on the Home page's featured section |
| New project → type a **new** category | After saving, it's a filter button on the public Projects page |
| Project link `javascript:alert(1)` | "Must start with http:// or https://" |
| Testimonials → set 3 stars → Save | Home shows 3 stars |
| Dashboard | Content cards show updated counts + drafts |

**Inquiries**
| Test | Expected |
|---|---|
| Submit the public contact form, open Inquiries | New row, bold with a blue dot; badge +1 |
| Click tabs / type in search / tick "Unread only" | List filters; URL updates; refresh keeps filters |
| Open an inquiry | Badge −1; "Reply by email" opens your mail app prefilled |
| With a phone number | Call + WhatsApp buttons work |
| Add a note, change status to Contacted | Toasts; dashboard pipeline updates |
| Mark unread | Back to inbox, bold again, badge +1 |
| Delete → confirm | Gone; visiting its URL shows "doesn't exist" |
| Phone width | Lists, slide-over form and detail page all usable |
