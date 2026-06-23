export interface User {
  id: number
  name: string
  email: string
  profile_image?: string | null
  created_at: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface Resume {
  id: number
  file_path: string
  resume_summary?: string | null
  skills?: string[]
  projects?: string[]
  uploaded_at: string
}

export interface Interview {
  id: number
  role: string
  experience_level: string
  tech_stack?: string | null
  interview_type: string
  questions?: string[]
  status: 'in_progress' | 'completed'
  created_at: string
  overall_score?: number | null
  communication_score?: number | null
  technical_score?: number | null
  problem_solving_score?: number | null
  cultural_fit_score?: number | null
  confidence_score?: number | null
  feedback_json?: string | null
}

export interface Feedback {
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
}

export interface InterviewConfig {
  role: string
  experience_level: string
  tech_stack: string[]
  interview_type: string
  resume_id?: number
  num_questions: number
}
