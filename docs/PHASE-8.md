# Phase 8 — Image Uploads (Cloudinary)

## Goal
Replace "paste an image URL" with real uploads for project covers, team photos, testimonial avatars and client logos: drag & drop, click, or paste, with progress, validation, and **automatic cleanup** so your storage only holds images that are actually used.

## How an upload works

```
Admin picks / drops / pastes an image in the form
  │  client checks type + size first (no wasted upload)
  ▼
POST /api/uploads  (multipart/form-data: folder=team, image=<file>)
  ├─ protect          → admins only (runs BEFORE the file is read)
  ├─ uploadLimiter    → 60 uploads / 15 min
  ├─ multer (memory)  → max 5 MB, 1 file, JPG/PNG/WebP/GIF only
  └─ createUpload
       ├─ isRealImage(buffer)  → checks the file's first bytes ("magic numbers")
       └─ uploadImage()        → Cloudinary (or local disk in dev)
            → 201 { url, publicId }
  ▼
Form stores { url, publicId } in the field → preview shows → admin clicks Save
  ▼
PATCH /api/team/:id { avatar: { url, publicId } } → old image deleted after the save
```

**Why upload *before* Save?** The admin sees the real preview immediately, and the save request stays small JSON. The catch is images that never get saved, handled below.

## Storage drivers (`server/src/utils/storage.js`)

The rest of the app only calls `uploadImage()` and `deleteImage()`; it doesn't know where files go.

| Driver | When | Files live in | `publicId` |
|---|---|---|---|
| **cloudinary** | `CLOUDINARY_*` set | your Cloudinary account, `scalecraft/<folder>/…` | `scalecraft/team/abc123` |
| **local** | no Cloudinary + development | `server/uploads/<folder>/<uuid>.jpg`, served at `/uploads/…` | `local:team/<uuid>.jpg` |
| none | no Cloudinary + **production** | uploads return 503 | — |

Local mode lets you build and test without an account. It's refused in production because Render's disk is wiped on every deploy, so the images would disappear.

> **Interview tip:** this is the *adapter / strategy pattern*: one interface, swappable implementations. Switching to AWS S3 later means writing one more driver; nothing else changes.

## Keeping storage clean (no orphan files)

| Situation | What deletes the unused file |
|---|---|
| Image replaced in an existing item, then **Save** | Server: `update` compares old vs new `publicId` **after** a successful save (CRUD factory `imageFields`) |
| Image removed, then Save | Same as above |
| Item **deleted** | Server: `remove` deletes all its images |
| Image uploaded, then **Cancel / Discard** | Client: `ResourceForm` tracks this session's uploads; on unmount without saving → `DELETE /api/uploads` for each |
| Uploaded twice before saving (changed mind) | Client: on save, deletes session uploads that aren't the final value |
| `DELETE /api/uploads` on an image still used by any item | Server refuses with **409**, a safety net against client bugs |

Old files are deleted **after** the save succeeds, never before, so a failed save can't leave an item pointing at a deleted image.

## Security checks

| Attack | Defence |
|---|---|
| Upload without logging in | `protect` runs before multer, so the file is never even read |
| `.html` / `.exe` renamed to `.png` with a fake `Content-Type` | Magic-number check → "This file isn't a valid image" (**tested**) |
| SVG with `<script>` | SVG not allowed. It's XML that can run JavaScript on your domain (**tested**) |
| Huge file to fill memory | multer `fileSize` 5 MB → 400 "Image is too large" (**tested**) |
| `DELETE { publicId: "local:../.env" }` | Must match our id format → 400; plus a path-traversal guard in `deleteImage` (**tested**, `.env` untouched) |
| `folder=../../etc` | Whitelisted folders only → falls back to `misc` (**tested**) |
| `image.url: "javascript:alert(1)"` | Zod: must be `https://…` or `/uploads/…` (**tested**) |
| Upload spam | `uploadLimiter`: 60 / 15 min |

## Faster images on the public site
Cloudinary can resize and convert **through the URL**. `client/src/lib/image.js`:

```
…/image/upload/v17/scalecraft/projects/a.jpg
…/image/upload/f_auto,q_auto,w_800,c_limit/v17/scalecraft/projects/a.jpg
```
- `f_auto` → serves WebP/AVIF to browsers that support it
- `q_auto` → smart compression
- `w_800` → a 4000 px phone photo is never downloaded for a 400 px card

Used in `ProjectImage` (800), `Avatar` (160/240), client logos (240), admin thumbnails (96), upload previews (480). Non-Cloudinary URLs pass through unchanged. Uploads are also capped at 1600 px on Cloudinary when stored.

## The uploader (`ImageUploadField.jsx`)
- Drop zone: **click**, **drag & drop**, or **paste** (Ctrl+V), keyboard accessible (Enter/Space)
- Instant client checks: type and size, with a clear message ("That image is 6.3 MB. The limit is 5 MB.")
- Progress bar (`onUploadProgress`), then preview with **Replace** / **Remove**
- "Use an image URL instead" for external images (e.g. a client's logo on their CDN)
- Save button is disabled while an upload is running
- Folder per field: `projects`, `team`, `testimonials`, `clients`

## Files

**Server: new:** `utils/storage.js`, `middleware/upload.js` (multer + magic numbers), `controllers/upload.controller.js`, `routes/upload.routes.js`
**Server: changed:** `config/env.js` (`env.cloudinary`), `app.js` (serves `/uploads` in local mode), `controllers/crud.factory.js` (`imageFields` cleanup), `routes/content.routes.js`, `routes/index.js`, `middleware/errorHandler.js` (multer errors), `middleware/rateLimit.js` (`uploadLimiter`), `validators/content.validators.js` (image URL rule), `.env.example`
**Client: new:** `components/admin/fields/ImageUploadField.jsx`, `components/admin/fields/styles.js`, `api/upload.api.js`, `lib/image.js`
**Client: changed:** `FormField.jsx`, `ResourceForm.jsx` (upload tracking + cleanup), `cmsConfig.js` (folders + help text), `ProjectImage.jsx`, `Avatar.jsx`, `pages/Clients.jsx`, `pages/About.jsx`, `ResourcePage.jsx`, `vite.config.js` (`/uploads` proxy)
**Root:** `.gitignore` adds `uploads/`
**Packages (server):** `cloudinary`, `multer`

## Setting up Cloudinary (free plan is plenty)
1. Sign up at cloudinary.com → **Dashboard** → copy *Cloud name*, *API Key*, *API Secret*.
2. In `server/.env`:
   ```
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=123456789012345
   CLOUDINARY_API_SECRET=your-secret
   CLOUDINARY_FOLDER=scalecraft
   ```
3. Restart the server. `GET /api/uploads/config` (while logged in) shows `"driver":"cloudinary"`.

Never put the API secret in the client or commit it. It only lives in `server/.env` (and Render's environment settings later).

## How to test Phase 8

1. `cd server && npm install` (cloudinary, multer). No new client packages.
2. `npm run dev`. Works **without** Cloudinary (local mode) and **with** it.

| Test | Expected |
|---|---|
| Team → New → drag a photo onto "Photo" | Progress → preview; save → photo on the About page |
| Try a PDF, or a photo over 5 MB | Clear error, nothing uploaded |
| Upload a photo, then **Cancel → Discard** | Local: file gone from `server/uploads/team`. Cloudinary: gone from Media Library |
| Projects → edit → Replace image → Save | New image on site; old file deleted (server terminal: `🗑️ Deleted image …`) |
| Replace twice before saving | Only the final image remains in storage |
| Delete a project with an uploaded image | Its file is deleted too |
| "Use an image URL instead" → paste an https URL | Saved as-is (nothing uploaded) |
| With Cloudinary: right-click a project image on the public site → Open image in new tab | URL contains `f_auto,q_auto,w_800` |
| Logged out: `curl -F image=@photo.jpg http://localhost:5000/api/uploads` | 401 |
