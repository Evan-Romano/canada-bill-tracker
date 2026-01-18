import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Bill } from '../api/types'
import ConcernBadge from '../components/ConcernBadge'

const BILL_TYPES = ['All', 'Government', 'Private Member', 'Senate']
const CONCERN_LEVELS = ['All', 'Low', 'Medium', 'High', 'Critical', 'Not Evaluated']

export default function BillList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [bills, setBills] = useState<Bill[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const page = parseInt(searchParams.get('page') ?? '1')
  const search = searchParams.get('search') ?? ''
  const billType = searchParams.get('type') ?? 'All'
  const concernLevel = searchParams.get('concern') ?? 'All'
  const limit = 20

  useEffect(() => {
    loadBills()
  }, [page, search, billType, concernLevel])

  async function loadBills() {
    setLoading(true)
    try {
      const data = await api.getBills({
        page,
        limit,
        search: search || undefined,
        billType: billType !== 'All' ? billType : undefined,
        concernLevel: concernLevel !== 'All' ? concernLevel : undefined,
      })
      setBills(data.bills)
      setTotal(data.total)
    } catch (err) {
      console.error('Failed to load bills:', err)
    } finally {
      setLoading(false)
    }
  }

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams)
    if (value && value !== 'All') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    if (key !== 'page') {
      params.delete('page')
    }
    setSearchParams(params)
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Bills</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder="Search bills..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bill Type
            </label>
            <select
              value={billType}
              onChange={(e) => updateParam('type', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              {BILL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Concern Level
            </label>
            <select
              value={concernLevel}
              onChange={(e) => updateParam('concern', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              {CONCERN_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setSearchParams({})}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">Loading bills...</div>
          </div>
        ) : bills.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p>No bills found.</p>
            <p className="text-sm mt-1">
              Try adjusting your filters or sync bills from the dashboard.
            </p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bill
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Concern
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bills.map((bill) => (
                <tr key={bill.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/bills/${bill.id}`}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      {bill.bill_number}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      to={`/bills/${bill.id}`}
                      className="text-gray-900 hover:text-gray-600"
                    >
                      {bill.title_en?.slice(0, 80)}
                      {(bill.title_en?.length ?? 0) > 80 ? '...' : ''}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {bill.bill_type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {bill.status}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <ConcernBadge level={bill.concern_level} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of{' '}
            {total} bills
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => updateParam('page', String(page - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-600">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => updateParam('page', String(page + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
