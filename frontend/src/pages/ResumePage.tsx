import { useEffect, useState, ChangeEvent } from 'react'
import { listResumes, uploadResume } from '../services/api'
import type { Resume } from '../types'

export default function ResumePage() {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function loadResumes() {
    setLoading(true)
    try {
      const data = await listResumes()
      setResumes(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadResumes()
  }, [])

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)
    try {
      await uploadResume(file)
      await loadResumes()
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Upload failed. Please try a valid PDF.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="container">
      <h1>Resume Management</h1>
      <p className="text-muted">Upload your resume (PDF) so the AI can personalize your interview questions.</p>

      <div className="card">
        <label>Upload Resume (PDF)</label>
        <input type="file" accept="application/pdf" onChange={handleFileChange} disabled={uploading} />
        {uploading && <p className="text-muted">Analyzing resume with AI, please wait...</p>}
        {error && <p className="error-text">{error}</p>}
      </div>

      <h2 className="mt-20">Your Resumes</h2>
      {loading && <p className="text-muted">Loading...</p>}
      {!loading && resumes.length === 0 && <p className="text-muted">No resumes uploaded yet.</p>}
      <div className="grid">
        {resumes.map((resume) => (
          <div key={resume.id} className="card">
            <h3>Resume #{resume.id}</h3>
            <p className="text-muted">{resume.resume_summary || 'No summary generated.'}</p>
            {resume.skills && resume.skills.length > 0 && (
              <div className="mb-20">
                {resume.skills.map((skill, idx) => (
                  <span key={idx} className="badge" style={{ marginRight: 6, marginBottom: 6, display: 'inline-block' }}>
                    {skill}
                  </span>
                ))}
              </div>
            )}
            <p className="text-muted">Uploaded: {new Date(resume.uploaded_at).toLocaleDateString()}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
