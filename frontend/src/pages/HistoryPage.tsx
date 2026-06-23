import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listInterviews } from '../services/api'
import type { Interview } from '../types'

export default function HistoryPage() {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listInterviews().then(setInterviews).finally(() => setLoading(false))
  }, [])

  return (
    <div className="container">
      <h1>Interview History</h1>
      <p className="text-muted">Track your progress across all past interview sessions.</p>

      {loading && <p className="text-muted">Loading...</p>}
      {!loading && interviews.length === 0 && (
        <div className="card center">
          <p className="text-muted">No interviews yet.</p>
          <Link to="/interview/new"><button className="btn">Start Your First Interview</button></Link>
        </div>
      )}

      <div className="grid">
        {interviews.map((interview) => (
          <Link key={interview.id} to={interview.status === 'completed' ? `/interview/${interview.id}/report` : `/interview/${interview.id}/session`}>
            <div className="card">
              <span className="badge">{interview.interview_type}</span>
              <h3>{interview.role}</h3>
              <p className="text-muted">{interview.experience_level}</p>
              <p className="text-muted">{new Date(interview.created_at).toLocaleString()}</p>
              {interview.status === 'completed' ? (
                <p>Score: <strong>{interview.overall_score?.toFixed(0)}/100</strong></p>
              ) : (
                <p className="badge" style={{ background: 'rgba(251,191,36,0.15)', color: 'var(--warning)' }}>
                  In Progress
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
