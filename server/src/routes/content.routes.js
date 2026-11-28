// Every content resource, generated from the two factories.
// Adding a new content type later = a model + a Zod schema + one entry here.
import { Service, Project, TeamMember, Testimonial, Client, CaseStudy, Faq } from '../models/index.js'
import { createCrudController } from '../controllers/crud.factory.js'
import { createCrudRouter } from './crud.factory.js'
import { schemas } from '../validators/content.validators.js'

// ---- Projects have two extras: filters + a categories list ----
const projectController = createCrudController(Project, {
  label: 'Project',
  slug: true,
  imageFields: ['image'],
  searchFields: ['title', 'description', 'category'],
  // GET /api/projects?category=E-commerce&featured=true
  publicFilter: ({ category, featured }) => ({
    ...(category && category !== 'All' && { category: String(category) }),
    ...(featured === 'true' && { isFeatured: true }),
  }),
})

const projectRouter = createCrudRouter({
  controller: projectController,
  schemas: schemas.project,
  extraPublicRoutes: (router) => {
    // GET /api/projects/categories → ["All", "AI Integration", "E-commerce", ...]
    router.get('/categories', async (req, res) => {
      const categories = (await Project.distinct('category', { isPublished: true })).sort()
      res.json({ success: true, data: ['All', ...categories] })
    })
  },
})

export const contentRouters = {
  '/services': createCrudRouter({
    controller: createCrudController(Service, { label: 'Service', slug: true, searchFields: ['title', 'description'] }),
    schemas: schemas.service,
  }),
  '/projects': projectRouter,
  '/team': createCrudRouter({
    controller: createCrudController(TeamMember, { label: 'Team member', searchFields: ['name', 'role'], imageFields: ['avatar'] }),
    schemas: schemas.teamMember,
  }),
  '/testimonials': createCrudRouter({
    controller: createCrudController(Testimonial, { label: 'Testimonial', searchFields: ['name', 'role', 'content'], imageFields: ['avatar'] }),
    schemas: schemas.testimonial,
  }),
  '/clients': createCrudRouter({
    controller: createCrudController(Client, { label: 'Client', searchFields: ['name'], imageFields: ['logo'] }),
    schemas: schemas.client,
  }),
  '/case-studies': createCrudRouter({
    controller: createCrudController(CaseStudy, { label: 'Case study', searchFields: ['client', 'industry'] }),
    schemas: schemas.caseStudy,
  }),
  '/faqs': createCrudRouter({
    controller: createCrudController(Faq, { label: 'FAQ', searchFields: ['question', 'answer'] }),
    schemas: schemas.faq,
  }),
}
