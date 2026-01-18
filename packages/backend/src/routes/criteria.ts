import { Router } from 'express'
import { getDb } from '../db/index.js'
import { criteria } from '../db/schema.js'

const router = Router()

// GET /api/criteria - List all evaluation criteria
router.get('/', async (_req, res) => {
  try {
    const db = await getDb()
    const result = await db.select().from(criteria).orderBy(criteria.id)

    // Parse sub_categories JSON
    const parsed = result.map((c) => ({
      ...c,
      sub_categories: c.subCategories ? JSON.parse(c.subCategories) : null,
    }))

    res.json(parsed)
  } catch (err) {
    console.error('Error fetching criteria:', err)
    res.status(500).json({ message: 'Failed to fetch criteria' })
  }
})

export default router
