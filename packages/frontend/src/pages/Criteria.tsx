import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Criterion } from '../api/types'

export default function Criteria() {
  const [criteria, setCriteria] = useState<Criterion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCriteria()
  }, [])

  async function loadCriteria() {
    try {
      const data = await api.getCriteria()
      setCriteria(data)
    } catch (err) {
      console.error('Failed to load criteria:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading criteria...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Evaluation Criteria</h1>
        <p className="text-gray-600 mt-2">
          Each bill is evaluated against these seven criteria. Scores range from -2
          (significant negative impact) to +2 (significant positive impact).
        </p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Score
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Meaning
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-3 font-mono text-red-600 font-bold">-2</td>
              <td className="px-6 py-3 text-gray-700">Significant negative impact</td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-mono text-orange-500 font-bold">-1</td>
              <td className="px-6 py-3 text-gray-700">Minor negative impact</td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-mono text-gray-500 font-bold">0</td>
              <td className="px-6 py-3 text-gray-700">Neutral / No significant impact</td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-mono text-green-500 font-bold">+1</td>
              <td className="px-6 py-3 text-gray-700">Minor positive impact</td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-mono text-green-600 font-bold">+2</td>
              <td className="px-6 py-3 text-gray-700">Significant positive impact</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-6">
        {criteria.map((criterion, index) => (
          <div key={criterion.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 text-red-700 rounded-full flex items-center justify-center font-bold">
                {index + 1}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900">
                  {criterion.name}
                </h3>
                <p className="text-gray-600 mt-2">{criterion.description}</p>
                {criterion.sub_categories && criterion.sub_categories.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-500 mb-2">
                      Sub-categories:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {criterion.sub_categories.map((sub) => (
                        <span
                          key={sub}
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-4 text-sm text-gray-500">
                  Weight: {criterion.weight}x
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900">
          About the Evaluation Process
        </h3>
        <p className="text-blue-800 mt-2">
          Evaluations are performed by Claude AI (claude-3-5-sonnet) which analyzes
          the bill text and provides scores with detailed rationale. The overall
          concern level is calculated as a weighted average of all criteria scores.
        </p>
        <ul className="mt-4 space-y-1 text-blue-800 text-sm">
          <li>
            <strong>Low:</strong> Average score ≥ 0
          </li>
          <li>
            <strong>Medium:</strong> Average score between -0.5 and 0
          </li>
          <li>
            <strong>High:</strong> Average score between -1 and -0.5
          </li>
          <li>
            <strong>Critical:</strong> Average score &lt; -1
          </li>
        </ul>
      </div>
    </div>
  )
}
