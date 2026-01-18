import { getDb, saveDatabase } from '../db/index.js'
import { bills } from '../db/schema.js'
import { eq, and } from 'drizzle-orm'

// LEGISinfo API endpoints
const CURRENT_PARLIAMENT = 45
const SESSIONS = [1] // Current session

// Actual LEGISinfo API response format
interface LegisInfoApiBill {
  BillId: number
  BillNumberFormatted: string
  LongTitleEn: string
  LongTitleFr: string
  ShortTitleEn?: string
  ShortTitleFr?: string
  SponsorEn?: string
  SponsorFr?: string
  CurrentStatusEn?: string
  CurrentStatusFr?: string
  BillTypeEn?: string
  BillTypeFr?: string
  LatestActivityDateTime?: string
  PassedHouseFirstReadingDateTime?: string
  PassedSenateFirstReadingDateTime?: string
  ParliamentNumber: number
  SessionNumber: number
}

interface SyncResult {
  added: number
  updated: number
  errors: number
}

export async function syncBillsFromLegisinfo(): Promise<SyncResult> {
  const db = await getDb()
  const result: SyncResult = { added: 0, updated: 0, errors: 0 }

  for (const session of SESSIONS) {
    try {
      // Fetch bills list from LEGISinfo
      const billsList = await fetchBillsList(CURRENT_PARLIAMENT, session)
      console.log(`Fetched ${billsList.length} bills from API`)

      for (const bill of billsList) {
        try {
          const billData = normalizeBillData(bill, CURRENT_PARLIAMENT, session)

          // Check if bill exists
          const existing = await db
            .select({ id: bills.id })
            .from(bills)
            .where(
              and(
                eq(bills.billNumber, billData.billNumber),
                eq(bills.parliament, billData.parliament),
                eq(bills.session, billData.session)
              )
            )
            .limit(1)

          if (existing.length > 0) {
            // Update existing bill
            await db
              .update(bills)
              .set({
                ...billData,
                updatedAt: new Date().toISOString(),
              })
              .where(eq(bills.id, existing[0].id))
            result.updated++
          } else {
            // Insert new bill
            await db.insert(bills).values(billData)
            result.added++
          }
        } catch (err) {
          console.error(`Error processing bill ${bill.BillNumberFormatted}:`, err)
          result.errors++
        }
      }
    } catch (err) {
      console.error(`Error fetching bills for parliament ${CURRENT_PARLIAMENT}, session ${session}:`, err)
      result.errors++
    }
  }

  // Save database to file
  saveDatabase()

  return result
}

async function fetchBillsList(parliament: number, session: number): Promise<LegisInfoApiBill[]> {
  const url = `https://www.parl.ca/LegisInfo/en/bills/json?parlsession=${parliament}-${session}`

  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Canada-Bill-Tracker/1.0',
      },
    })

    if (!response.ok) {
      console.warn(`LEGISinfo API returned ${response.status}`)
      return []
    }

    const data = await response.json()

    // The API returns an array directly
    if (Array.isArray(data)) {
      return data
    }

    return []
  } catch (err) {
    console.warn('LEGISinfo API error:', err)
    return []
  }
}

function normalizeBillData(bill: LegisInfoApiBill, parliament: number, session: number) {
  // Determine bill type from the API field
  let billType = 'Government'
  const typeEn = bill.BillTypeEn?.toLowerCase() || ''
  if (typeEn.includes('senate')) {
    billType = 'Senate'
  } else if (typeEn.includes('private member')) {
    billType = 'Private Member'
  } else if (bill.BillNumberFormatted.startsWith('S-')) {
    billType = 'Senate'
  }

  // Get the earliest introduced date
  const introducedDate = bill.PassedHouseFirstReadingDateTime ||
                         bill.PassedSenateFirstReadingDateTime ||
                         bill.LatestActivityDateTime ||
                         null

  return {
    billNumber: bill.BillNumberFormatted,
    parliament,
    session,
    titleEn: bill.LongTitleEn || bill.ShortTitleEn || null,
    titleFr: bill.LongTitleFr || bill.ShortTitleFr || null,
    sponsor: bill.SponsorEn || null,
    billType,
    status: bill.CurrentStatusEn || null,
    introducedDate: introducedDate ? introducedDate.split('T')[0] : null,
    summary: null, // Not available in list endpoint
    fullTextUrl: `https://www.parl.ca/legisinfo/en/bill/${parliament}-${session}/${bill.BillNumberFormatted.toLowerCase()}`,
    rawJson: JSON.stringify(bill),
  }
}
