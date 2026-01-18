import type {
  BillsResponse,
  BillDetailResponse,
  Criterion,
  Stats,
  SyncResponse,
} from './types'

const BASE_URL = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }))
    throw new Error(error.message || `HTTP ${response.status}`)
  }

  return response.json()
}

export const api = {
  // Bills
  getBills(params?: {
    page?: number
    limit?: number
    search?: string
    billType?: string
    concernLevel?: string
  }): Promise<BillsResponse> {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', String(params.page))
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.search) searchParams.set('search', params.search)
    if (params?.billType) searchParams.set('type', params.billType)
    if (params?.concernLevel) searchParams.set('concern', params.concernLevel)

    const query = searchParams.toString()
    return request<BillsResponse>(`/bills${query ? `?${query}` : ''}`)
  },

  getBill(id: string): Promise<BillDetailResponse> {
    return request<BillDetailResponse>(`/bills/${id}`)
  },

  syncBills(): Promise<SyncResponse> {
    return request<SyncResponse>('/bills/sync', { method: 'POST' })
  },

  evaluateBill(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/bills/${id}/evaluate`, { method: 'POST' })
  },

  // Criteria
  getCriteria(): Promise<Criterion[]> {
    return request<Criterion[]>('/criteria')
  },

  // Stats
  getStats(): Promise<Stats> {
    return request<Stats>('/stats')
  },
}
