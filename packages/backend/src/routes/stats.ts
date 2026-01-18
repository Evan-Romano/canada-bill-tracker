import { Router } from 'express'
import { getDb } from '../db/index.js'
import { bills, overallScores } from '../db/schema.js'
import { sql, eq, or } from 'drizzle-orm'

const router = Router()

// GET /api/stats - Get dashboard statistics
router.get('/', async (_req, res) => {
  try {
    const db = await getDb()

    // Total bills
    const totalResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(bills)
    const totalBills = totalResult[0]?.count ?? 0

    // Evaluated bills (have an overall score)
    const evaluatedResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(overallScores)
    const evaluatedBills = evaluatedResult[0]?.count ?? 0

    // High concern bills (High or Critical)
    const highConcernResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(overallScores)
      .where(
        or(
          eq(overallScores.concernLevel, 'High'),
          eq(overallScores.concernLevel, 'Critical')
        )
      )
    const highConcernBills = highConcernResult[0]?.count ?? 0

    // Pending bills (not evaluated)
    const pendingBills = totalBills - evaluatedBills

    res.json({
      totalBills,
      evaluatedBills,
      highConcernBills,
      pendingBills,
    })
  } catch (err) {
    console.error('Error fetching stats:', err)
    res.status(500).json({ message: 'Failed to fetch stats' })
  }
})

export default router
