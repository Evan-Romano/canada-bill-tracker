import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Bill, Evaluation } from '../api/types'
import ConcernBadge from '../components/ConcernBadge'
import ScoreCard from '../components/ScoreCard'

export default function BillDetail() {
  const { id } = useParams<{ id: string }>()
  const [bill, setBill] = useState<Bill | null>(null)
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [loading, setLoading] = useState(true)
  const [evaluating, setEvaluating] = useState(false)

  useEffect(() => {
    if (id) loadBill(id)
  }, [id])

  async function loadBill(billId: string) {
    setLoading(true)
    try {
      const data = await api.getBill(billId)
      setBill(data.bill)
      setEvaluations(data.evaluations)
    } catch (err) {
      console.error('Failed to load bill:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleEvaluate() {
    if (!id) return
    setEvaluating(true)
    try {
      await api.evaluateBill(id)
      loadBill(id)
    } catch (err) {
      console.error('Evaluation failed:', err)
      alert('Failed to evaluate bill. Please try again.')
    } finally {
      setEvaluating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading bill...</div>
      </div>
    )
  }

  if (!bill) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Bill Not Found</h2>
        <Link to="/bills" className="text-red-600 hover:text-red-800 mt-4 inline-block">
          ← Back to Bills
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link to="/bills" className="text-red-600 hover:text-red-800 text-sm">
            ← Back to Bills
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">
            {bill.bill_number}
          </h1>
          <p className="text-xl text-gray-600 mt-1">{bill.title_en}</p>
          {bill.title_fr && bill.title_fr !== bill.title_en && (
            <p className="text-lg text-gray-500 italic mt-1">{bill.title_fr}</p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <ConcernBadge level={bill.concern_level} size="lg" />
          <button
            onClick={handleEvaluate}
            disabled={evaluating}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {evaluating ? 'Evaluating...' : evaluations.length > 0 ? 'Re-evaluate' : 'Evaluate with AI'}
          </button>
        </div>
      </div>

      {/* Bill Info */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Bill Information</h2>
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <dt className="text-sm text-gray-500">Parliament</dt>
            <dd className="font-medium">{bill.parliament}, Session {bill.session}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Type</dt>
            <dd className="font-medium">{bill.bill_type}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Sponsor</dt>
            <dd className="font-medium">{bill.sponsor || 'N/A'}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Status</dt>
            <dd className="font-medium">{bill.status}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Introduced</dt>
            <dd className="font-medium">
              {bill.introduced_date
                ? new Date(bill.introduced_date).toLocaleDateString()
                : 'N/A'}
            </dd>
          </div>
          {bill.full_text_url && (
            <div className="col-span-2">
              <dt className="text-sm text-gray-500">Full Text</dt>
              <dd>
                <a
                  href={bill.full_text_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-600 hover:text-red-800"
                >
                  View on Parliament Website →
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Summary */}
      {bill.summary && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
          <p className="text-gray-700 whitespace-pre-wrap">{bill.summary}</p>
        </div>
      )}

      {/* Evaluations */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">AI Evaluation</h2>
          {bill.total_score !== null && (
            <div className="text-right">
              <span className="text-sm text-gray-500">Overall Score</span>
              <span className="ml-2 text-2xl font-bold text-gray-900">
                {bill.total_score?.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {evaluations.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>This bill has not been evaluated yet.</p>
            <p className="text-sm mt-1">
              Click "Evaluate with AI" to analyze this bill.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {evaluations.map((evaluation) => (
              <ScoreCard key={evaluation.id} evaluation={evaluation} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
