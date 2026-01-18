export interface Bill {
  id: number
  bill_number: string
  parliament: number
  session: number
  title_en: string | null
  title_fr: string | null
  sponsor: string | null
  bill_type: string | null
  status: string | null
  introduced_date: string | null
  summary: string | null
  full_text_url: string | null
  created_at: string
  updated_at: string
  // From overall_scores join
  total_score: number | null
  concern_level: 'Low' | 'Medium' | 'High' | 'Critical' | null
}

export interface Evaluation {
  id: number
  bill_id: number
  criterion_id: number
  criterion_name: string
  score: number
  rationale: string | null
  is_ai_generated: number
  created_at: string
}

export interface Criterion {
  id: number
  name: string
  description: string | null
  weight: number
  sub_categories: string[] | null
}

export interface Stats {
  totalBills: number
  evaluatedBills: number
  highConcernBills: number
  pendingBills: number
}

export interface BillsResponse {
  bills: Bill[]
  total: number
  page: number
  limit: number
}

export interface BillDetailResponse {
  bill: Bill
  evaluations: Evaluation[]
}

export interface SyncResponse {
  added: number
  updated: number
  errors: number
}
