import Anthropic from '@anthropic-ai/sdk'
import { getDb, saveDatabase } from '../db/index.js'
import { criteria, evaluations, overallScores, type Bill } from '../db/schema.js'
import { eq } from 'drizzle-orm'

const anthropic = new Anthropic()

interface EvaluationResult {
  criterionId: number
  criterionName: string
  score: number
  rationale: string
}

interface EvaluationResponse {
  evaluations: EvaluationResult[]
}

const EVALUATION_PROMPT = `You are a constitutional and legislative analyst evaluating Canadian federal bills.
Analyze the bill and provide scores for each evaluation criterion.

SCORING SCALE:
- -2: Significant negative impact (serious concerns)
- -1: Minor negative impact (some concerns)
-  0: Neutral / No significant impact
- +1: Minor positive impact (beneficial)
- +2: Significant positive impact (strongly beneficial)

EVALUATION CRITERIA:

1. CHARTER COMPLIANCE
Evaluate impact on Charter of Rights and Freedoms:
- Fundamental Freedoms (s.2): religion, expression, assembly, association
- Democratic Rights (s.3-5): voting, elections
- Mobility Rights (s.6): movement, residence
- Legal Rights (s.7-14): life, liberty, security; search/seizure; detention; trial rights
- Equality Rights (s.15): discrimination protections
- Language Rights (s.16-22): official languages
- Minority Education Rights (s.23)

2. FEDERALISM & JURISDICTION
Does the bill respect the constitutional division of powers?
- Federal powers (s.91): trade, criminal law, banking, defence, etc.
- Provincial powers (s.92): property, civil rights, education, healthcare
- Consider POGG clause implications

3. INDIGENOUS RIGHTS (s.35)
Impact on Aboriginal and treaty rights:
- Duty to consult and accommodate
- UNDRIP alignment
- Traditional territory considerations
- Treaty obligations

4. PRIVACY IMPACT
Data and surveillance implications:
- Personal information collection
- Surveillance powers
- Information sharing between agencies
- Consent requirements
- Data retention policies

5. FISCAL RESPONSIBILITY
Financial implications:
- Direct costs to taxpayers
- Economic impacts (positive or negative)
- Long-term sustainability
- New taxes or fees

6. DEMOCRATIC ACCOUNTABILITY
Governance and oversight:
- Transparency provisions
- Parliamentary oversight mechanisms
- Delegated regulatory powers
- Reporting requirements
- Sunset clauses

7. ENVIRONMENTAL IMPACT
Environmental considerations:
- Climate change impact
- Sustainability measures
- Natural resource management
- Paris Agreement alignment

Provide your analysis as JSON with this exact structure:
{
  "evaluations": [
    {
      "criterionId": 1,
      "criterionName": "Charter Compliance",
      "score": <-2 to +2>,
      "rationale": "<Brief explanation citing specific provisions or concerns, 2-3 sentences>"
    },
    ... (all 7 criteria)
  ]
}

Be balanced and objective. Note both positive and negative aspects. If information is insufficient to evaluate a criterion, score it 0 and note the limitation.`

export async function evaluateBill(bill: Bill): Promise<void> {
  const db = await getDb()

  // Get all criteria
  const criteriaList = await db.select().from(criteria).orderBy(criteria.id)

  if (criteriaList.length === 0) {
    throw new Error('No evaluation criteria found. Run db:seed first.')
  }

  // Build bill context
  const billContext = `
BILL INFORMATION:
- Bill Number: ${bill.billNumber}
- Parliament: ${bill.parliament}, Session: ${bill.session}
- Title (EN): ${bill.titleEn || 'Not available'}
- Title (FR): ${bill.titleFr || 'Not available'}
- Type: ${bill.billType || 'Unknown'}
- Sponsor: ${bill.sponsor || 'Unknown'}
- Status: ${bill.status || 'Unknown'}
- Introduced: ${bill.introducedDate || 'Unknown'}
- Summary: ${bill.summary || 'Not available'}

Please evaluate this bill against all criteria.
`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: EVALUATION_PROMPT + '\n\n' + billContext,
        },
      ],
    })

    // Extract text content
    const textContent = response.content.find((c) => c.type === 'text')
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude')
    }

    // Parse JSON from response
    const jsonMatch = textContent.text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No JSON found in response')
    }

    const result: EvaluationResponse = JSON.parse(jsonMatch[0])

    // Delete existing evaluations for this bill
    await db.delete(evaluations).where(eq(evaluations.billId, bill.id))

    // Insert new evaluations
    for (const evaluation of result.evaluations) {
      // Find matching criterion
      const criterion = criteriaList.find(
        (c) => c.id === evaluation.criterionId || c.name === evaluation.criterionName
      )

      if (!criterion) {
        console.warn(`Criterion not found: ${evaluation.criterionName}`)
        continue
      }

      // Clamp score to valid range
      const score = Math.max(-2, Math.min(2, Math.round(evaluation.score)))

      await db.insert(evaluations).values({
        billId: bill.id,
        criterionId: criterion.id,
        score,
        rationale: evaluation.rationale,
        isAiGenerated: 1,
      })
    }

    // Calculate overall score
    const allEvaluations = await db
      .select({
        score: evaluations.score,
        weight: criteria.weight,
      })
      .from(evaluations)
      .innerJoin(criteria, eq(evaluations.criterionId, criteria.id))
      .where(eq(evaluations.billId, bill.id))

    if (allEvaluations.length > 0) {
      let totalWeightedScore = 0
      let totalWeight = 0

      for (const e of allEvaluations) {
        const weight = e.weight ?? 1
        totalWeightedScore += e.score * weight
        totalWeight += weight
      }

      const avgScore = totalWeightedScore / totalWeight

      // Determine concern level
      let concernLevel: string
      if (avgScore >= 0) {
        concernLevel = 'Low'
      } else if (avgScore >= -0.5) {
        concernLevel = 'Medium'
      } else if (avgScore >= -1) {
        concernLevel = 'High'
      } else {
        concernLevel = 'Critical'
      }

      // Upsert overall score
      await db
        .insert(overallScores)
        .values({
          billId: bill.id,
          totalScore: avgScore,
          concernLevel,
          computedAt: new Date().toISOString(),
        })
        .onConflictDoUpdate({
          target: overallScores.billId,
          set: {
            totalScore: avgScore,
            concernLevel,
            computedAt: new Date().toISOString(),
          },
        })
    }

    // Save database to file
    saveDatabase()
  } catch (err) {
    console.error('Evaluation error:', err)
    throw err
  }
}
