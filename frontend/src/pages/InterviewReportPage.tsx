import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getInterview } from '../services/api'
import type { Interview, Feedback } from '../types'
import ScoreBar from '../components/ScoreBar'

export default function InterviewReportPage() {
  const { interviewId } = useParams()
  const [interview, setInterview] = useState<Interview | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (interviewId) {
      getInterview(Number(interviewId))
        .then((data) => {
          setInterview(data)
          if (data.feedback_json) {
            setFeedback(JSON.parse(data.feedback_json))
          }
        })
        .finally(() => setLoading(false))
    }
  }, [interviewId])

  if (loading) return <div className="container"><p className="text-muted">Loading report...</p></div>
  if (!interview) return <div className="container"><p className="error-text">Interview not found.</p></div>

  if (interview.status !== 'completed') {
    return (
      <div className="container">
        <div className="card center">
          <p>This interview is still in progress.</p>
          <Link to={`/interview/${interview.id}/session`}><button className="btn">Resume Interview</button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container" style={{ maxWidth: 750 }}>
      <h1>Interview Report</h1>
      <p className="text-muted">{interview.role} • {interview.experience_level} • {interview.interview_type}</p>

      <div className="card center mb-20">
        <p className="text-muted">Overall Score</p>
        <h1 style={{ fontSize: '3rem', color: 'var(--accent)' }}>
          {interview.overall_score?.toFixed(0) ?? '—'}/100
        </h1>
      </div>

      <div className="card">
        <h2>Score Breakdown</h2>
        <ScoreBar label="Communication" value={interview.communication_score} />
        <ScoreBar label="Technical Knowledge" value={interview.technical_score} />
        <ScoreBar label="Problem Solving" value={interview.problem_solving_score} />
        <ScoreBar label="Cultural / Role Fit" value={interview.cultural_fit_score} />
        <ScoreBar label="Confidence" value={interview.confidence_score} />
      </div>

      {feedback && (
        <>
          <div className="card">
            <h2>✅ Strengths</h2>
            <ul>
              {feedback.strengths.map((s, idx) => <li key={idx}>{s}</li>)}
            </ul>
          </div>
          <div className="card">
            <h2>⚠️ Areas to Improve</h2>
            <ul>
              {feedback.weaknesses.map((w, idx) => <li key={idx}>{w}</li>)}
            </ul>
          </div>
          <div className="card">
            <h2>💡 Recommendations</h2>
            <ul>
              {feedback.recommendations.map((r, idx) => <li key={idx}>{r}</li>)}
            </ul>
          </div>
        </>
      )}

      <div className="flex gap-10 mt-20">
        <Link to="/interview/new"><button className="btn">Practice Again</button></Link>
        <Link to="/history"><button className="btn-secondary btn">View All Interviews</button></Link>
      </div>
    </div>
  )
}
