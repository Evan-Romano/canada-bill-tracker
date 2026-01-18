type ConcernLevel = 'Low' | 'Medium' | 'High' | 'Critical' | null | undefined

interface ConcernBadgeProps {
  level: ConcernLevel
  size?: 'sm' | 'md' | 'lg'
}

const levelStyles: Record<string, string> = {
  Low: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  High: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800',
}

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
}

export default function ConcernBadge({ level, size = 'md' }: ConcernBadgeProps) {
  if (!level) {
    return (
      <span
        className={`inline-flex items-center rounded-full font-medium bg-gray-100 text-gray-600 ${sizeStyles[size]}`}
      >
        Not Evaluated
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${levelStyles[level]} ${sizeStyles[size]}`}
    >
      {level}
    </span>
  )
}
