import axios from 'axios'
import type { AuthResponse, Resume, Interview, InterviewConfig, Feedback } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const api = axios.create({ baseURL: API_BASE_URL })

// Attach the saved JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ---------- Auth ----------

export async function registerUser(name: string, email: string, password: string) {
  const res = await api.post<AuthResponse>('/api/auth/register', { name, email, password })
  return res.data
}

export async function loginUser(email: string, password: string) {
  const res = await api.post<AuthResponse>('/api/auth/login', { email, password })
  return res.data
}

// ---------- Resumes ----------

export async function uploadResume(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post<Resume>('/api/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function listResumes() {
  const res = await api.get<Resume[]>('/api/resumes')
  return res.data
}

// ---------- Interviews ----------

export async function createInterview(config: InterviewConfig) {
  const res = await api.post<Interview>('/api/interviews', config)
  return res.data
}

export async function submitTextAnswer(interviewId: number, questionIndex: number, answerText: string) {
  const res = await api.post<Interview>(`/api/interviews/${interviewId}/answer-text`, {
    question_index: questionIndex,
    answer_text: answerText,
  })
  return res.data
}

export async function submitVoiceAnswer(interviewId: number, questionIndex: number, audioBlob: Blob) {
  const formData = new FormData()
  formData.append('question_index', String(questionIndex))
  formData.append('audio', audioBlob, 'answer.webm')
  const res = await api.post<Interview>(`/api/interviews/${interviewId}/answer-voice`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function completeInterview(interviewId: number) {
  const res = await api.post<{
    overall_score: number
    communication_score: number
    technical_score: number
    problem_solving_score: number
    cultural_fit_score: number
    confidence_score: number
  } & Feedback>(`/api/interviews/${interviewId}/complete`)
  return res.data
}

export async function listInterviews() {
  const res = await api.get<Interview[]>('/api/interviews')
  return res.data
}

export async function getInterview(interviewId: number) {
  const res = await api.get<Interview>(`/api/interviews/${interviewId}`)
  return res.data
}
