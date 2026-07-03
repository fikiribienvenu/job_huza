// ─── User / Auth ──────────────────────────────────────────────────────────────
export type UserRole = 'superadmin' | 'hr'
export type UserStatus = 'pending' | 'active' | 'suspended'

export interface User {
  _id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  company?: string
  phone?: string
  avatar?: string
  subscriptionId?: Subscription | string
  createdAt: string
  updatedAt: string
}

// ─── Subscription ──────────────────────────────────────────────────────────────
export type SubscriptionPlan = 'basic' | 'professional' | 'enterprise'
export type SubscriptionStatus = 'pending_payment' | 'active' | 'expired' | 'cancelled'

export interface Subscription {
  _id: string
  hrId: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  startDate?: string
  expiryDate?: string
  paymentNote?: string
  paymentReference?: string
  approvedBy?: string
  approvedAt?: string
  jobPostLimit: number
  screeningLimit: number
  createdAt: string
  updatedAt: string
}

// ─── Job ───────────────────────────────────────────────────────────────────────
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote'
export type JobStatus = 'draft' | 'published' | 'closed'

export interface Job {
  _id: string
  hrId: string
  title: string
  company: string
  location: string
  type: JobType
  category: string
  description: string
  requirements: string[]
  niceToHave: string[]
  skills: string[]
  experienceYears: number
  educationLevel: string
  salaryMin?: number
  salaryMax?: number
  salaryCurrency: string
  status: JobStatus
  applicationDeadline?: string
  applicantCount: number
  createdAt: string
  updatedAt: string
}

// ─── Candidate ─────────────────────────────────────────────────────────────────
export interface Candidate {
  _id: string
  jobId: string
  hrId: string
  name: string
  email: string
  phone?: string
  resumeText?: string
  cvUrl?: string
  cvSource: 'upload' | 'csv' | 'json' | 'public_apply'
  skills: string[]
  experienceYears?: number
  education?: string
  currentRole?: string
  location?: string
  createdAt: string
  updatedAt: string
}

// ─── Application ───────────────────────────────────────────────────────────────
export type ApplicationStatus = 'submitted' | 'under_review' | 'shortlisted' | 'rejected' | 'hired'

export interface Application {
  _id: string
  jobId: Job | string
  hrId: string
  candidateName: string
  candidateEmail: string
  candidatePhone?: string
  coverLetter?: string
  cvUrl: string
  cvFileName: string
  status: ApplicationStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

// ─── Screening ─────────────────────────────────────────────────────────────────
export type Recommendation = 'strong_yes' | 'yes' | 'maybe' | 'no'

export interface CandidateScore {
  candidateId: string
  name: string
  email: string
  overallScore: number
  skillsScore: number
  experienceScore: number
  educationScore: number
  explanation: string
  strengths: string[]
  gaps: string[]
  recommendation: Recommendation
  rank: number
}

export interface ScreeningResult {
  _id: string
  jobId: string
  hrId: string
  totalCandidates: number
  scores: CandidateScore[]
  status: 'processing' | 'completed' | 'failed'
  error?: string
  processingTime?: number
  createdAt: string
  updatedAt: string
}

// ─── API ───────────────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export interface PaginatedResponse<T> {
  success: boolean
  message: string
  data: T[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────
export interface AdminDashboardStats {
  totalHRs: number
  pendingHRs: number
  activeHRs: number
  suspendedHRs: number
  totalJobs: number
  totalApplications: number
  recentHRs: User[]
}
