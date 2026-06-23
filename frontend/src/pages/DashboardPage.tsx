import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listInterviews, listResumes } from '../services/api'
import type { Interview, Resume } from '../types'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { user } = useAuth()
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [i, r] = await Promise.all([listInterviews(), listResumes()])
        setInterviews(i)
        setResumes(r)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const completed = interviews.filter((i) => i.status === 'completed')
  const avgScore =
    completed.length > 0
      ? Math.round(completed.reduce((sum, i) => sum + (i.overall_score || 0), 0) / completed.length)
      : null

  return (
    <div className="container">
      <h1>Welcome, {user?.name} 👋</h1>
      <p className="text-muted">Here's an overview of your interview practice.</p>

      <div className="grid mb-20">
        <div className="card">
          <span className="badge">Resumes</span>
          <h2>{resumes.length}</h2>
          <Link to="/resume"><button className="btn-secondary btn">Manage Resumes</button></Link>
        </div>
        <div className="card">
          <span className="badge">Interviews</span>
          <h2>{interviews.length}</h2>
          <Link to="/interview/new"><button className="btn">Start New Interview</button></Link>
        </div>
        <div className="card">
          <span className="badge">Average Score</span>
          <h2>{avgScore !== null ? `${avgScore}/100` : '—'}</h2>
          <Link to="/history"><button className="btn-secondary btn">View History</button></Link>
        </div>
      </div>

      <h2>Recent Interviews</h2>
      {loading && <p className="text-muted">Loading...</p>}
      {!loading && interviews.length === 0 && (
        <div className="card center">
          <p className="text-muted">No interviews yet. Start your first mock interview!</p>
          <Link to="/interview/new"><button className="btn">Start Interview</button></Link>
        </div>
      )}
      <div className="grid">
        {interviews.slice(0, 6).map((interview) => (
          <Link key={interview.id} to={`/interview/${interview.id}/report`}>
            <div className="card">
              <span className="badge">{interview.interview_type}</span>
              <h3>{interview.role}</h3>
              <p className="text-muted">{interview.experience_level} • {interview.status}</p>
              {interview.overall_score != null && <p>Score: {interview.overall_score.toFixed(0)}/100</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
