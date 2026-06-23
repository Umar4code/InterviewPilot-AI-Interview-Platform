import { useEffect, useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { createInterview, listResumes } from '../services/api'
import type { Resume } from '../types'

export default function NewInterviewPage() {
  const [role, setRole] = useState('')
  const [experienceLevel, setExperienceLevel] = useState('Fresher')
  const [techStack, setTechStack] = useState('')
  const [interviewType, setInterviewType] = useState('Technical')
  const [resumeId, setResumeId] = useState<string>('')
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    listResumes().then(setResumes).catch(() => {})
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const interview = await createInterview({
        role,
        experience_level: experienceLevel,
        tech_stack: techStack.split(',').map((t) => t.trim()).filter(Boolean),
        interview_type: interviewType,
        resume_id: resumeId ? Number(resumeId) : undefined,
        num_questions: 6,
      })
      navigate(`/interview/${interview.id}/session`)
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not start interview. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ maxWidth: 600 }}>
      <h1>Configure Your Interview</h1>
      <p className="text-muted">Tell us what you're preparing for and we'll generate personalized questions.</p>

      {error && <p className="error-text">{error}</p>}
      <form className="card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Job Role</label>
          <input
            type="text"
            placeholder="e.g. Frontend Developer"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Experience Level</label>
          <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
            <option>Fresher</option>
            <option>Junior (1-3 yrs)</option>
            <option>Mid-level (3-6 yrs)</option>
            <option>Senior (6+ yrs)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Tech Stack (comma-separated)</label>
          <input
            type="text"
            placeholder="e.g. React, TypeScript, Node.js"
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Interview Type</label>
          <select value={interviewType} onChange={(e) => setInterviewType(e.target.value)}>
            <option>Technical</option>
            <option>Behavioral</option>
            <option>HR Screening</option>
            <option>Full-Stack</option>
          </select>
        </div>

        {resumes.length > 0 && (
          <div className="form-group">
            <label>Use Resume (optional, for personalization)</label>
            <select value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
              <option value="">No resume</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  Resume #{r.id} ({new Date(r.uploaded_at).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
        )}

        <button className="btn" type="submit" disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Generating questions...' : 'Start Interview'}
        </button>
      </form>
    </div>
  )
}
