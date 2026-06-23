import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { completeInterview, getInterview, submitTextAnswer, submitVoiceAnswer } from '../services/api'
import type { Interview } from '../types'

// ---------- Browser TTS helper ----------
function speakText(text: string, onEnd?: () => void) {
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.92
  utterance.pitch = 1.05
  if (onEnd) utterance.onend = onEnd
  window.speechSynthesis.speak(utterance)
}

type Mode = 'choose' | 'voice' | 'text'

export default function InterviewSessionPage() {
  const { interviewId } = useParams()
  const navigate = useNavigate()
  const [interview, setInterview] = useState<Interview | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [mode, setMode] = useState<Mode>('choose')          // choose → voice or text
  const [textAnswer, setTextAnswer] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [answeredCount, setAnsweredCount] = useState(0)
  const [voiceMode, setVoiceMode] = useState(false)         // true = full voice conversation mode

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  useEffect(() => {
    if (interviewId) {
      getInterview(Number(interviewId))
        .then(setInterview)
        .catch(() => setError('Could not load interview.'))
    }
  }, [interviewId])

  const questions = interview?.questions || []
  const isLastQuestion = currentIndex === questions.length - 1

  // Speak current question whenever index changes in voice mode
  useEffect(() => {
    if (voiceMode && questions.length > 0 && mode === 'voice') {
      setIsSpeaking(true)
      speakText(questions[currentIndex], () => setIsSpeaking(false))
    }
  }, [currentIndex, voiceMode, mode])

  // ---------- Mode selection ----------
  function selectMode(chosen: 'voice' | 'text') {
    setMode(chosen)
    if (chosen === 'voice') {
      setVoiceMode(true)
      setIsSpeaking(true)
      speakText(questions[currentIndex], () => setIsSpeaking(false))
    }
  }

  // ---------- Text answer ----------
  async function handleTextSubmit() {
    if (!interview || !textAnswer.trim()) return
    setSubmitting(true)
    setError('')
    try {
      await submitTextAnswer(interview.id, currentIndex, textAnswer.trim())
      setTextAnswer('')
      advanceOrFinish()
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not submit answer.')
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- Voice answer ----------
  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      audioChunksRef.current = []
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data)
      recorder.onstop = handleRecordingStop
      recorder.start()
      mediaRecorderRef.current = recorder
      setIsRecording(true)
    } catch {
      setError('Microphone access denied. Please allow microphone access in browser settings.')
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop()
    mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop())
    setIsRecording(false)
  }

  async function handleRecordingStop() {
    if (!interview) return
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
    setSubmitting(true)
    setError('')
    try {
      await submitVoiceAnswer(interview.id, currentIndex, audioBlob)
      advanceOrFinish()
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not process voice answer. Try typing instead.')
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- Replay question (TTS) ----------
  function replayQuestion() {
    setIsSpeaking(true)
    speakText(questions[currentIndex], () => setIsSpeaking(false))
  }

  // ---------- Advance ----------
  function advanceOrFinish() {
    setAnsweredCount((c) => c + 1)
    if (isLastQuestion) {
      handleFinishInterview()
    } else {
      setCurrentIndex((idx) => idx + 1)
    }
  }

  async function handleFinishInterview() {
    if (!interview) return
    window.speechSynthesis.cancel()
    setSubmitting(true)
    try {
      await completeInterview(interview.id)
      navigate(`/interview/${interview.id}/report`)
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not complete evaluation.')
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- Render ----------
  if (!interview) {
    return <div className="container"><p className="text-muted">{error || 'Loading interview...'}</p></div>
  }

  // Step 0: Choose mode
  if (mode === 'choose') {
    return (
      <div className="container" style={{ maxWidth: 600 }}>
        <span className="badge">{interview.interview_type} • {interview.role}</span>
        <div className="card mt-20 center">
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>🤖</div>
          <h2>How would you like to answer?</h2>
          <p className="text-muted">Choose your preferred interview mode. You can switch to text at any time.</p>

          <div className="grid mt-20" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="card" style={{ cursor: 'pointer', border: '2px solid var(--accent)' }}
              onClick={() => selectMode('voice')}>
              <div style={{ fontSize: '2.5rem' }}>🎙️</div>
              <h3>Voice Mode</h3>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                AI will speak each question aloud. You answer by recording your voice.
                Feels like a real interview!
              </p>
              <button className="btn" style={{ width: '100%', marginTop: 8 }}>
                Use Voice Mode
              </button>
            </div>

            <div className="card" style={{ cursor: 'pointer' }}
              onClick={() => selectMode('text')}>
              <div style={{ fontSize: '2.5rem' }}>⌨️</div>
              <h3>Text Mode</h3>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                Read questions on screen and type your answers. Great if mic isn't available.
              </p>
              <button className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }}>
                Use Text Mode
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container" style={{ maxWidth: 700 }}>
      {/* Header */}
      <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge">{interview.interview_type} • {interview.role}</span>
        <div className="flex gap-10" style={{ alignItems: 'center' }}>
          {voiceMode && (
            <span className="badge" style={{ background: 'rgba(52,211,153,0.15)', color: 'var(--success)' }}>
              🎙️ Voice Mode
            </span>
          )}
          <span className="text-muted">Q {currentIndex + 1} / {questions.length}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="score-bar-bg mt-20" style={{ height: 6 }}>
        <div className="score-bar-fill" style={{ width: `${((currentIndex) / questions.length) * 100}%` }} />
      </div>

      {/* AI + User avatars */}
      <div className="card mt-20">
        <div className="flex gap-10 mb-20">
          <div className="card" style={{ flex: 1, textAlign: 'center', padding: 12 }}>
            <div style={{ fontSize: '2rem' }}>{isSpeaking ? '🔊' : '🤖'}</div>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>
              {isSpeaking ? 'Speaking...' : 'AI Interviewer'}
            </p>
          </div>
          <div className="card" style={{ flex: 1, textAlign: 'center', padding: 12 }}>
            <div style={{ fontSize: '2rem' }}>{isRecording ? '🔴' : '🧑'}</div>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>
              {isRecording ? 'Recording...' : 'You'}
            </p>
          </div>
        </div>

        {/* Question */}
        <div style={{ background: 'rgba(124,92,255,0.08)', borderRadius: 10, padding: '16px 20px', marginBottom: 20 }}>
          <p className="text-muted" style={{ margin: '0 0 6px', fontSize: '0.82rem' }}>
            🤖 AI Interviewer asks:
          </p>
          <h2 style={{ margin: 0, fontSize: '1.15rem', lineHeight: 1.5 }}>
            {questions[currentIndex]}
          </h2>
          {voiceMode && (
            <button
              className="btn btn-secondary"
              onClick={replayQuestion}
              disabled={isSpeaking}
              style={{ marginTop: 12, padding: '6px 14px', fontSize: '0.85rem' }}>
              🔁 Replay Question
            </button>
          )}
        </div>

        {error && <p className="error-text">{error}</p>}

        {/* ---------- VOICE ANSWER ---------- */}
        {voiceMode && (
          <div>
            <label>🎙️ Your Voice Answer</label>
            <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: 14 }}>
              {isSpeaking
                ? 'Wait for the question to finish, then start recording...'
                : isRecording
                ? 'Recording your answer... speak clearly and press Stop when done.'
                : 'Press Start Recording and speak your answer.'}
            </p>
            <div className="flex gap-10 mb-20">
              {!isRecording ? (
                <button
                  className="btn"
                  onClick={startRecording}
                  disabled={submitting || isSpeaking}
                  style={{ minWidth: 160 }}>
                  🎤 Start Recording
                </button>
              ) : (
                <button
                  className="btn btn-danger"
                  onClick={stopRecording}
                  style={{ minWidth: 160 }}>
                  ⏹ Stop & Submit
                </button>
              )}
              {submitting && <span className="text-muted" style={{ alignSelf: 'center' }}>Processing your answer...</span>}
            </div>

            {/* Switch to text option */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 8 }}>
              <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: 8 }}>
                Prefer to type this answer instead?
              </p>
              <textarea
                rows={3}
                placeholder="Type your answer here as an alternative..."
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                disabled={submitting || isRecording}
                style={{ marginBottom: 8 }}
              />
              <button
                className="btn btn-secondary"
                onClick={handleTextSubmit}
                disabled={submitting || isRecording || !textAnswer.trim()}
                style={{ fontSize: '0.88rem' }}>
                Submit Text Answer Instead
              </button>
            </div>
          </div>
        )}

        {/* ---------- TEXT ANSWER ---------- */}
        {!voiceMode && (
          <div>
            <label>✍️ Your Answer</label>
            <div className="flex gap-10 mb-20">
              {!isRecording ? (
                <button className="btn btn-secondary" onClick={startRecording} disabled={submitting}
                  style={{ fontSize: '0.88rem' }}>
                  🎤 Record Voice Instead
                </button>
              ) : (
                <button className="btn btn-danger" onClick={stopRecording}>
                  ⏹ Stop & Submit Voice
                </button>
              )}
            </div>
            <textarea
              rows={5}
              placeholder="Type your answer here..."
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              disabled={submitting || isRecording}
            />
            <button
              className="btn"
              onClick={handleTextSubmit}
              disabled={submitting || isRecording || !textAnswer.trim()}
              style={{ width: '100%' }}>
              {submitting ? 'Submitting...' : isLastQuestion ? '✅ Submit & Finish Interview' : '➡️ Submit & Next Question'}
            </button>
          </div>
        )}
      </div>

      <p className="text-muted center" style={{ marginTop: 12 }}>
        {answeredCount} of {questions.length} questions answered
      </p>
    </div>
  )
}
