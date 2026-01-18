import { Router } from 'express'
import { getDb, saveDatabase } from '../db/index.js'
import { bills, evaluations, criteria, overallScores } from '../db/schema.js'
import { eq, sql, and, desc } from 'drizzle-orm'
import { syncBillsFromLegisinfo } from '../services/legisinfo.js'
import { evaluateBill } from '../services/evaluator.js'

const router = Router()

// GET /api/bills - List bills with pagination and filters
router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    const page = parseInt(req.query.page as string) || 1
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100)
    const offset = (page - 1) * limit
    const search = req.query.search as string
    const billType = req.query.type as string
    const concernLevel = req.query.concern as string

    // Build conditions
    const conditions = []
    if (search) {
      conditions.push(
        sql`(${bills.billNumber} LIKE ${`%${search}%`} OR ${bills.titleEn} LIKE ${`%${search}%`})`
      )
    }
    if (billType) {
      conditions.push(eq(bills.billType, billType))
    }

    // Query bills with overall scores
    const billsQuery = db
      .select({
        id: bills.id,
        bill_number: bills.billNumber,
        parliament: bills.parliament,
        session: bills.session,
        title_en: bills.titleEn,
        title_fr: bills.titleFr,
        sponsor: bills.sponsor,
        bill_type: bills.billType,
        status: bills.status,
        introduced_date: bills.introducedDate,
        summary: bills.summary,
        full_text_url: bills.fullTextUrl,
        created_at: bills.createdAt,
        updated_at: bills.updatedAt,
        total_score: overallScores.totalScore,
        concern_level: overallScores.concernLevel,
      })
      .from(bills)
      .leftJoin(overallScores, eq(bills.id, overallScores.billId))

    // Apply filters
    let query = conditions.length > 0
      ? billsQuery.where(and(...conditions))
      : billsQuery

    // Filter by concern level (post-join)
    if (concernLevel) {
      if (concernLevel === 'Not Evaluated') {
        query = query.where(sql`${overallScores.concernLevel} IS NULL`)
      } else {
        query = query.where(eq(overallScores.concernLevel, concernLevel))
      }
    }

    const result = await query
      .orderBy(desc(bills.introducedDate), desc(bills.id))
      .limit(limit)
      .offset(offset)

    // Get total count
    const countResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(bills)
      .leftJoin(overallScores, eq(bills.id, overallScores.billId))
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = countResult[0]?.count ?? 0

    res.json({
      bills: result,
      total,
      page,
      limit,
    })
  } catch (err) {
    console.error('Error fetching bills:', err)
    res.status(500).json({ message: 'Failed to fetch bills' })
  }
})

// GET /api/bills/:id - Get bill details with evaluations
router.get('/:id', async (req, res) => {
  try {
    const db = await getDb()
    const id = parseInt(req.params.id)

    // Get bill with overall score
    const billResult = await db
      .select({
        id: bills.id,
        bill_number: bills.billNumber,
        parliament: bills.parliament,
        session: bills.session,
        title_en: bills.titleEn,
        title_fr: bills.titleFr,
        sponsor: bills.sponsor,
        bill_type: bills.billType,
        status: bills.status,
        introduced_date: bills.introducedDate,
        summary: bills.summary,
        full_text_url: bills.fullTextUrl,
        created_at: bills.createdAt,
        updated_at: bills.updatedAt,
        total_score: overallScores.totalScore,
        concern_level: overallScores.concernLevel,
      })
      .from(bills)
      .leftJoin(overallScores, eq(bills.id, overallScores.billId))
      .where(eq(bills.id, id))
      .limit(1)

    if (billResult.length === 0) {
      return res.status(404).json({ message: 'Bill not found' })
    }

    // Get evaluations with criterion names
    const evals = await db
      .select({
        id: evaluations.id,
        bill_id: evaluations.billId,
        criterion_id: evaluations.criterionId,
        criterion_name: criteria.name,
        score: evaluations.score,
        rationale: evaluations.rationale,
        is_ai_generated: evaluations.isAiGenerated,
        created_at: evaluations.createdAt,
      })
      .from(evaluations)
      .innerJoin(criteria, eq(evaluations.criterionId, criteria.id))
      .where(eq(evaluations.billId, id))
      .orderBy(criteria.id)

    res.json({
      bill: billResult[0],
      evaluations: evals,
    })
  } catch (err) {
    console.error('Error fetching bill:', err)
    res.status(500).json({ message: 'Failed to fetch bill' })
  }
})

// POST /api/bills/sync - Sync bills from LEGISinfo
router.post('/sync', async (_req, res) => {
  try {
    const result = await syncBillsFromLegisinfo()
    res.json(result)
  } catch (err) {
    console.error('Error syncing bills:', err)
    res.status(500).json({ message: 'Failed to sync bills' })
  }
})

// POST /api/bills/:id/evaluate - Trigger AI evaluation
router.post('/:id/evaluate', async (req, res) => {
  try {
    const db = await getDb()
    const id = parseInt(req.params.id)

    // Get bill
    const billResult = await db
      .select()
      .from(bills)
      .where(eq(bills.id, id))
      .limit(1)

    if (billResult.length === 0) {
      return res.status(404).json({ message: 'Bill not found' })
    }

    await evaluateBill(billResult[0])
    res.json({ success: true })
  } catch (err) {
    console.error('Error evaluating bill:', err)
    res.status(500).json({ message: 'Failed to evaluate bill' })
  }
})

export default router
