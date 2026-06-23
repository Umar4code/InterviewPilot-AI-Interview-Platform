interface ScoreBarProps {
  label: string
  value: number | null | undefined
}

export default function ScoreBar({ label, value }: ScoreBarProps) {
  const safeValue = value ?? 0
  return (
    <div className="mb-20">
      <div className="flex" style={{ justifyContent: 'space-between' }}>
        <label style={{ marginBottom: 4 }}>{label}</label>
        <span className="text-muted">{safeValue.toFixed(0)}/100</span>
      </div>
      <div className="score-bar-bg">
        <div className="score-bar-fill" style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  )
}
