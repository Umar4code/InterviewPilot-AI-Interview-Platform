import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LandingPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="container center" style={{ paddingTop: 60 }}>
      <h1 style={{ fontSize: '2.5rem' }}>✈️ Interview Pilot: AI Interview Platform</h1>
      <p className="text-muted" style={{ fontSize: '1.1rem', maxWidth: 600, margin: '0 auto' }}>
        Practice realistic mock interviews powered by AI. Upload your resume, get personalized
        questions, answer by voice, and receive detailed performance feedback instantly.
      </p>
      <div className="flex gap-10 center mt-20" style={{ justifyContent: 'center' }}>
        {isAuthenticated ? (
          <Link to="/dashboard"><button className="btn">Go to Dashboard</button></Link>
        ) : (
          <>
            <Link to="/register"><button className="btn">Get Started</button></Link>
            <Link to="/login"><button className="btn-secondary btn">Login</button></Link>
          </>
        )}
      </div>

      <div className="grid mt-20" style={{ textAlign: 'left' }}>
        <div className="card">
          <h3>📄 Resume Analysis</h3>
          <p className="text-muted">Upload your resume and let AI extract your skills and projects.</p>
        </div>
        <div className="card">
          <h3>🎙️ Voice Interviews</h3>
          <p className="text-muted">Answer naturally with your voice — speech is transcribed automatically.</p>
        </div>
        <div className="card">
          <h3>📊 Detailed Feedback</h3>
          <p className="text-muted">Get scored on communication, technical skill, confidence and more.</p>
        </div>
      </div>
    </div>
  )
}
