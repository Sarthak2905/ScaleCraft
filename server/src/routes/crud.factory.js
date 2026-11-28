// Builds the standard router for a content resource.
// ORDER MATTERS: '/admin/...' and any extra routes are registered BEFORE '/:idOrSlug',
// otherwise Express would treat "admin" or "categories" as a slug.
import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { reorderSchema } from '../validators/content.validators.js'

export const createCrudRouter = ({ controller: c, schemas, extraPublicRoutes }) => {
  const router = Router()

  // Extra public routes specific to one resource (e.g. GET /projects/categories)
  if (extraPublicRoutes) extraPublicRoutes(router)

  // ----- Admin (protected) -----
  router.get('/admin/all', protect, c.listAll)
  router.patch('/admin/reorder', protect, validate(reorderSchema), c.reorder)
  router.get('/admin/:id', protect, c.getOneAdmin)
  router.post('/', protect, validate(schemas.create), c.create)
  router.patch('/:id', protect, validate(schemas.update), c.update)
  router.delete('/:id', protect, c.remove)

  // ----- Public -----
  router.get('/', c.listPublic)
  router.get('/:idOrSlug', c.getOnePublic)

  return router
}
