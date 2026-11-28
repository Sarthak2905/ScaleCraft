// A CRUD *factory*: instead of writing the same 7 handlers for 7 models (49 near-identical
// functions), we write them once and generate a controller per model:
//   const serviceController = createCrudController(Service, { label: 'Service', slug: true })
import { ApiError } from '../utils/ApiError.js'
import { deleteImagesLater } from '../utils/storage.js'

const OBJECT_ID = /^[a-f\d]{24}$/i
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const DEFAULT_SORT = { order: 1, createdAt: -1 }

/**
 * @param {import('mongoose').Model} Model
 * @param {object} options
 * @param {string} options.label          Human name for messages ("Project")
 * @param {boolean} [options.slug]        Model has a slug → public GET accepts id OR slug
 * @param {string[]} [options.searchFields] Fields for admin ?search=
 * @param {(query) => object} [options.publicFilter] Turns query params into a Mongo filter
 * @param {string[]} [options.imageFields]  Fields holding { url, publicId } → old files get deleted
 */
export const createCrudController = (Model, { label, slug = false, searchFields = [], publicFilter, imageFields = [] }) => {
  const notFound = () => new ApiError(404, `${label} not found`)
  const imageIds = (doc) => imageFields.map((f) => doc.get(`${f}.publicId`)).filter(Boolean)

  const byIdOrSlug = (value) => (OBJECT_ID.test(value) ? { _id: value } : slug ? { slug: value } : { _id: value })

  return {
    // GET /api/<resource>  — public, published only
    listPublic: async (req, res) => {
      const filter = { isPublished: true, ...(publicFilter ? publicFilter(req.query) : {}) }
      const data = await Model.find(filter).sort(DEFAULT_SORT).select('-__v').lean()
      res.json({ success: true, count: data.length, data })
    },

    // GET /api/<resource>/:idOrSlug  — public, published only
    getOnePublic: async (req, res) => {
      const doc = await Model.findOne({ ...byIdOrSlug(req.params.idOrSlug), isPublished: true })
        .select('-__v')
        .lean()
      if (!doc) throw notFound()
      res.json({ success: true, data: doc })
    },

    // GET /api/<resource>/admin/all?search=&published=true|false  — admin, includes drafts
    listAll: async (req, res) => {
      const filter = {}
      const { search, published } = req.query
      if (published === 'true') filter.isPublished = true
      if (published === 'false') filter.isPublished = false
      if (search && searchFields.length) {
        const rx = new RegExp(escapeRegex(String(search).slice(0, 100)), 'i')
        filter.$or = searchFields.map((f) => ({ [f]: rx }))
      }
      const data = await Model.find(filter).sort(DEFAULT_SORT).select('-__v').lean()
      res.json({ success: true, count: data.length, data })
    },

    // GET /api/<resource>/admin/:id  — admin
    getOneAdmin: async (req, res) => {
      const doc = await Model.findById(req.params.id)
      if (!doc) throw notFound()
      res.json({ success: true, data: doc })
    },

    // POST /api/<resource>  — admin
    create: async (req, res) => {
      // New items go to the end of the list unless an order was given
      if (req.body.order === undefined) {
        const last = await Model.findOne().sort({ order: -1 }).select('order').lean()
        req.body.order = last ? last.order + 1 : 0
      }
      const doc = await Model.create(req.body)
      res.status(201).json({ success: true, message: `${label} created`, data: doc })
    },

    // PATCH /api/<resource>/:id  — admin
    // Load → set → save (instead of findByIdAndUpdate) so schema hooks like slug generation run.
    update: async (req, res) => {
      const doc = await Model.findById(req.params.id)
      if (!doc) throw notFound()
      const before = imageIds(doc)
      doc.set(req.body)
      await doc.save()
      // Image replaced or removed → delete the old file (after a successful save, never before)
      const after = imageIds(doc)
      deleteImagesLater(before.filter((id) => !after.includes(id)))
      res.json({ success: true, message: `${label} updated`, data: doc })
    },

    // DELETE /api/<resource>/:id  — admin
    remove: async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id)
      if (!doc) throw notFound()
      deleteImagesLater(imageIds(doc)) // its images go too
      res.json({ success: true, message: `${label} deleted`, id: doc._id })
    },

    // PATCH /api/<resource>/admin/reorder  body: { ids: [...] }  — admin (drag-and-drop in Phase 7)
    reorder: async (req, res) => {
      const { ids } = req.body
      const result = await Model.bulkWrite(
        ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: index } } } }))
      )
      res.json({ success: true, message: `${label} order saved`, matched: result.matchedCount })
    },
  }
}
