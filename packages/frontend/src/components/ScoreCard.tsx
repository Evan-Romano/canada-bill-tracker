import type { Evaluation } from '../api/types'

interface ScoreCardProps {
  evaluation: Evaluation
}

function getScoreColor(score: number): string {
  if (score <= -2) return 'text-red-600 bg-red-50'
  if (score === -1) return 'text-orange-600 bg-orange-50'
  if (score === 0) return 'text-gray-600 bg-gray-50'
  if (score === 1) return 'text-green-500 bg-green-50'
  return 'text-green-600 bg-green-50'
}

function getScoreLabel(score: number): string {
  if (score === -2) return 'Significant Negative'
  if (score === -1) return 'Minor Negative'
  if (score === 0) return 'Neutral'
  if (score === 1) return 'Minor Positive'
  return 'Significant Positive'
}

export default function ScoreCard({ evaluation }: ScoreCardProps) {
  const scoreColor = getScoreColor(evaluation.score)

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900">{evaluation.criterion_name}</h3>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full font-bold ${scoreColor}`}>
            {evaluation.score > 0 ? '+' : ''}
            {evaluation.score}
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-2">{getScoreLabel(evaluation.score)}</p>
      {evaluation.rationale && (
        <p className="text-sm text-gray-700 mt-3 border-t border-gray-100 pt-3">
          {evaluation.rationale}
        </p>
      )}
      {evaluation.is_ai_generated === 0 && (
        <p className="text-xs text-blue-600 mt-2">✏️ Manually adjusted</p>
      )}
    </div>
  )
}
