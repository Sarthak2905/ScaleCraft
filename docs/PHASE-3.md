# Phase 3 — Content Models, Public APIs & Seed

## Goal
Move everything in `client/src/data/*.js` into MongoDB, and give each content type:
- **public** read routes (the website will use these in Phase 4)
- **admin** create / update / delete / reorder routes, protected by `protect` from Phase 2 (the admin screens come in Phase 7)

## The big idea: factories instead of copy-paste

7 content types × 8 routes = 56 handlers that would be ~90% identical. Instead:

```
crud.factory.js (controller)   createCrudController(Model, options) → { listPublic, getOnePublic, listAll, getOneAdmin, create, update, remove, reorder }
crud.factory.js (router)       createCrudRouter({ controller, schemas }) → Express Router with the 8 routes + middleware
content.routes.js              calls both factories once per model
routes/index.js                mounts each router: /services, /projects, /team, ...
```

Fixing a bug or adding a feature (e.g. pagination) in the factory fixes it for all 7 types at once. Anything special (Projects' category filter) is passed in as an **option**, not by copying code.

> **Interview tip:** this is the DRY principle plus *higher-order functions* (functions that return functions). Good to mention when you explain the project.

## Every content document has

| Field | From | Purpose |
|---|---|---|
| `order` | `contentPlugin` | Manual display order (drag-and-drop in Phase 7). New items go to the end automatically. |
| `isPublished` | `contentPlugin` | `false` = draft: visible in admin, hidden from the public site. |
| `createdAt`, `updatedAt` | `timestamps` | Set by Mongoose. Clients can't fake them, because Zod strips them. |
| `slug` *(services, projects)* | `slugPlugin` | URL-friendly id: `/projects/flowdesk-crm-dashboard`. |
| `image` / `avatar` / `logo` | `imageSchema` | `{ url, publicId }`. `publicId` is for Cloudinary (Phase 8), so the old file can be deleted when replaced. |

### How slugs behave
- Created from the title when empty: `"FlowDesk – CRM Dashboard"` → `flowdesk-crm-dashboard`
- Duplicate? → `web-development-2`
- **Editing the title does NOT change the slug**, so links people shared keep working.
- An admin can set the slug explicitly; it gets cleaned: `"Cloud Hosting & DevOps!"` → `cloud-hosting-devops`

## Request flow example: admin creates a project

```
POST /api/projects  (cookie: sc_token)
  ├─ protect                    → logged in? else 401
  ├─ validate(projectCreate)    → Zod: required fields, max lengths, link must be http(s), strips unknown fields → 400 if bad
  └─ create (factory)
       ├─ no order given? → order = last order + 1
       ├─ Project.create(body)
       │    ├─ pre('validate') slugPlugin → generate unique slug
       │    └─ Mongoose validation (2nd safety net)
       └─ 201 { success, message: "Project created", data }
```

**Why validate twice (Zod + Mongoose)?** Zod guards the API boundary and gives friendly per-field messages to the admin form. Mongoose guards the database itself, including writes from seed scripts that never go through the API.

**Why `update` uses `findById → set → save` instead of `findByIdAndUpdate`:** `findByIdAndUpdate` skips document hooks, so slug cleanup wouldn't run.

## Files

**New:**

| File | Purpose |
|---|---|
| `models/plugins.js` | `imageSchema`, `contentPlugin` (order, isPublished, timestamps, clean JSON), `slugPlugin` |
| `models/Service.js` | title, description, icon (from `SERVICE_ICONS` list), features[], color |
| `models/Project.js` | title, description, image, tech[], category, link, isFeatured |
| `models/TeamMember.js` | name, role, bio, avatar, linkedin, twitter |
| `models/Testimonial.js` | name, role, avatar, content, rating (1–5) |
| `models/Client.js` | name, initials (auto from name if empty), logo, website |
| `models/CaseStudy.js` | client, industry, challenge, solution, result |
| `models/Faq.js` | question, answer |
| `models/index.js` | Single import point for all models |
| `utils/slugify.js` | Text → url-slug |
| `validators/content.validators.js` | Zod create/update schemas for all 7 + `reorderSchema` |
| `controllers/crud.factory.js` | The generic controller |
| `routes/crud.factory.js` | The generic router (**route order matters**: `/admin/*` and `/categories` come before `/:idOrSlug`) |
| `routes/content.routes.js` | Builds all 7 routers; adds Projects' filters and `/categories` |
| `seed/data.js` | Starter content, generated from your `client/src/data/*.js` |
| `scripts/seedContent.js` | Loads `seed/data.js` into MongoDB |

**Changed:** `routes/index.js` (mounts content routers), `package.json` (`seed:content`, `seed`), `docs/api-tests.http` (Phase 3 requests), `README.md`.

## How the seed script is safe
- `npm run seed:content` only fills **empty** collections. Run it as often as you like; it never overwrites edits you make in the admin panel.
- `npm run seed:content -- --fresh` wipes the 7 content collections and starts over. Admin accounts are never touched.
- The Home page showed the first 3 projects, so those 3 are seeded with `isFeatured: true`.

> ⚠️ **Sample content:** the team members, testimonials, clients and case studies are placeholders from the original template (stock photos, invented names and quotes). Replace them with real ScaleCraft people and real client feedback in the admin panel (Phase 7) before the site goes live.

## How to test Phase 3

1. Copy in the new files (no new npm packages this phase).
2. `cd server && npm run seed:content` → 7 lines of `✅ … inserted N`
3. Run it again → 7 lines of `⏭️ … skipped` (proves it's safe)
4. `npm run dev` from the root.
5. In the browser:

| URL | Expected |
|---|---|
| http://localhost:5000/api/services | `count: 6`, in the same order as your site |
| http://localhost:5000/api/projects/categories | `["All","AI Integration","Business Software","E-commerce","Web Development"]` |
| http://localhost:5000/api/projects?featured=true | NexCart, FlowDesk, MediLink |
| http://localhost:5000/api/projects/flowdesk-crm-dashboard | That one project |
| http://localhost:5000/api/projects/nope | 404 Project not found |
| http://localhost:5000/api/services/admin/all | 401 Not logged in |

6. Open `docs/api-tests.http`, send **login (#4)**, then the Phase 3 block top to bottom:
   - Create draft service → 201, and it's **not** in public `GET /services`
   - Publish → it now **is** in `GET /services`
   - Testimonial with `rating: 9` → 400 with `details.rating`
   - Delete → 200, then GET by slug → 404
7. **MongoDB Compass:** you should see 8 collections (`admins`, `services`, `projects`, `teammembers`, `testimonials`, `clients`, `casestudies`, `faqs`). Each services/projects document has a `slug`.

The frontend still uses the static files. That switch is Phase 4.
