import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Bill, Stats } from '../api/types'
import ConcernBadge from '../components/ConcernBadge'

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentBills, setRecentBills] = useState<Bill[]>([])
  const [highConcernBills, setHighConcernBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [statsData, billsData] = await Promise.all([
        api.getStats(),
        api.getBills({ limit: 20 }),
      ])
      setStats(statsData)
      setRecentBills(billsData.bills.slice(0, 5))
      setHighConcernBills(
        billsData.bills
          .filter((b) => b.concern_level === 'High' || b.concern_level === 'Critical')
          .slice(0, 5)
      )
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSync() {
    setSyncing(true)
    try {
      const result = await api.syncBills()
      alert(`Synced ${result.added} new bills, updated ${result.updated}`)
      loadData()
    } catch (err) {
      console.error('Sync failed:', err)
      alert('Failed to sync bills')
    } finally {
      setSyncing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {syncing ? 'Syncing...' : 'Sync Bills'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Bills" value={stats?.totalBills ?? 0} />
        <StatCard title="Evaluated" value={stats?.evaluatedBills ?? 0} />
        <StatCard
          title="High Concern"
          value={stats?.highConcernBills ?? 0}
          highlight={true}
        />
        <StatCard title="Pending Review" value={stats?.pendingBills ?? 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bills */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Bills</h2>
            <Link to="/bills" className="text-red-600 hover:text-red-800 text-sm">
              View all →
            </Link>
          </div>
          {recentBills.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No bills yet. Click "Sync Bills" to fetch data.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentBills.map((bill) => (
                <li key={bill.id} className="py-3">
                  <Link
                    to={`/bills/${bill.id}`}
                    className="flex items-center justify-between hover:bg-gray-50 -mx-2 px-2 py-1 rounded"
                  >
                    <div>
                      <span className="font-medium text-red-600">
                        {bill.bill_number}
                      </span>
                      <span className="ml-2 text-gray-700 text-sm">
                        {bill.title_en?.slice(0, 60)}
                        {(bill.title_en?.length ?? 0) > 60 ? '...' : ''}
                      </span>
                    </div>
                    <ConcernBadge level={bill.concern_level} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* High Concern Bills */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            ⚠️ High Concern Bills
          </h2>
          {highConcernBills.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No high concern bills identified yet.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {highConcernBills.map((bill) => (
                <li key={bill.id} className="py-3">
                  <Link
                    to={`/bills/${bill.id}`}
                    className="flex items-center justify-between hover:bg-gray-50 -mx-2 px-2 py-1 rounded"
                  >
                    <div>
                      <span className="font-medium text-red-600">
                        {bill.bill_number}
                      </span>
                      <span className="ml-2 text-gray-700 text-sm">
                        {bill.title_en?.slice(0, 50)}...
                      </span>
                    </div>
                    <ConcernBadge level={bill.concern_level} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  highlight = false,
}: {
  title: string
  value: number
  highlight?: boolean
}) {
  return (
    <div
      className={`rounded-lg shadow p-6 ${highlight ? 'bg-red-50 border border-red-200' : 'bg-white'}`}
    >
      <p className="text-sm text-gray-500">{title}</p>
      <p
        className={`text-3xl font-bold mt-1 ${highlight ? 'text-red-600' : 'text-gray-900'}`}
      >
        {value}
      </p>
    </div>
  )
}
