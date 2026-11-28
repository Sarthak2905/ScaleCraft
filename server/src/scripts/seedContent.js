// Loads the starter content (src/seed/data.js) into MongoDB.
//   npm run seed:content            → fills only EMPTY collections (safe: never overwrites your edits)
//   npm run seed:content -- --fresh → DELETES all content and re-inserts the starter data
// Admin accounts are never touched.
import { connectDB, disconnectDB } from '../config/db.js'
import { Service, Project, TeamMember, Testimonial, Client, CaseStudy, Faq } from '../models/index.js'
import { seedData } from '../seed/data.js'

const fresh = process.argv.includes('--fresh')

const collections = [
  ['services', Service],
  ['projects', Project],
  ['team', TeamMember],
  ['testimonials', Testimonial],
  ['clients', Client],
  ['caseStudies', CaseStudy],
  ['faqs', Faq],
]

const run = async () => {
  await connectDB()
  if (fresh) console.log('⚠️  --fresh: wiping content collections first\n')

  for (const [key, Model] of collections) {
    if (fresh) await Model.deleteMany({})

    const existing = await Model.countDocuments()
    if (existing > 0) {
      console.log(`⏭️  ${Model.modelName.padEnd(12)} skipped (${existing} already in DB)`)
      continue
    }

    // One at a time (not insertMany) so schema hooks run — e.g. slug generation
    for (const item of seedData[key]) await Model.create(item)
    console.log(`✅ ${Model.modelName.padEnd(12)} inserted ${seedData[key].length}`)
  }
}

run()
  .catch((err) => {
    console.error('❌ Seed failed:', err.message)
    process.exitCode = 1
  })
  .finally(() => disconnectDB())
