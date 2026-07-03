'use client'
import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useDropzone } from 'react-dropzone'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { MapPin, Clock, Briefcase, CheckCircle, Upload, FileText, X, ArrowLeft, Users } from 'lucide-react'
import { Job } from '@/types/index'
import { formatDate, formatSalary, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'

const schema = z.object({
  candidateName: z.string().min(2, 'Full name is required'),
  candidateEmail: z.string().email('Valid email required'),
  candidatePhone: z.string().optional(),
  coverLetter: z.string().optional(),
})
type FormData = z.infer<typeof schema>

function typeColor(t: string) {
  const map: Record<string, string> = {
    'full-time': 'bg-emerald-50 text-emerald-700',
    'part-time': 'bg-blue-50 text-blue-700',
    'contract': 'bg-purple-50 text-purple-700',
    'internship': 'bg-amber-50 text-amber-700',
    'remote': 'bg-rose-50 text-rose-700',
  }
  return map[t] || 'bg-slate-100 text-slate-600'
}

export default function ApplyPage() {
  const { id } = useParams()
  const [job, setJob] = useState<Job | null>(null)
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    api.get(`/public/jobs/${id}`)
      .then(r => setJob(r.data.data))
      .catch(() => toast.error('Job not found'))
  }, [id])

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setCvFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
  })

  async function onSubmit(data: FormData) {
    if (!cvFile) { toast.error('Please upload your CV'); return }
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => v && fd.append(k, v))
    fd.append('cv', cvFile)
    try {
      await api.post(`/public/jobs/${id}/apply`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setSubmitted(true)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (submitted) return (
    <div className="min-h-screen bg-surface-secondary flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center card p-10">
        <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Application Sent! 🎉</h2>
        <p className="text-slate-500 text-sm mb-2">Your CV has been submitted for <strong>{job?.title}</strong> at <strong>{job?.company}</strong>.</p>
        <p className="text-slate-400 text-xs mb-8">The hiring team will review your application and reach out if you're a good fit.</p>
        <Link href="/jobs">
          <button className="w-full bg-brand-600 text-white py-3 rounded-xl font-medium hover:bg-brand-700 transition-colors">
            Browse More Jobs
          </button>
        </Link>
      </div>
    </div>
  )

  if (!job) return (
    <div className="min-h-screen bg-surface-secondary flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-surface-secondary">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link href="/jobs" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" /> All jobs
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm text-slate-700 truncate">{job.title}</span>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Job info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-brand-700 font-bold flex-shrink-0">
                  {job.company.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-900 leading-tight">{job.title}</h1>
                  <p className="text-slate-500 text-sm mt-0.5">{job.company}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600 mb-4">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" />{job.location}</div>
                <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-slate-400" />{formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}</div>
                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-slate-400" />Posted {formatDate(job.createdAt)}</div>
                <div className="flex items-center gap-2"><Users className="w-4 h-4 text-slate-400" />{job.applicantCount} applicants</div>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${typeColor(job.type)}`}>{job.type}</span>
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-700 mb-3">About the role</h3>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-6">{job.description}</p>
            </div>

            {job.skills.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Required skills</h3>
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.map(s => (
                    <span key={s} className="px-2.5 py-1 bg-brand-50 text-brand-700 border border-brand-100 rounded-full text-xs font-medium">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Apply form */}
          <div className="lg:col-span-3">
            <div className="card p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-1">Apply for this position</h2>
              <p className="text-sm text-slate-500 mb-6">Fill in your details and upload your CV. Takes less than 2 minutes.</p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="label">Full name *</label>
                  <input placeholder="Jane Doe" className={`input ${errors.candidateName ? 'border-red-400' : ''}`} {...register('candidateName')} />
                  {errors.candidateName && <p className="mt-1 text-xs text-red-600">{errors.candidateName.message}</p>}
                </div>
                <div>
                  <label className="label">Email address *</label>
                  <input type="email" placeholder="jane@example.com" className={`input ${errors.candidateEmail ? 'border-red-400' : ''}`} {...register('candidateEmail')} />
                  {errors.candidateEmail && <p className="mt-1 text-xs text-red-600">{errors.candidateEmail.message}</p>}
                </div>
                <div>
                  <label className="label">Phone number (optional)</label>
                  <input type="tel" placeholder="+250 700 000 000" className="input" {...register('candidatePhone')} />
                </div>

                {/* CV Upload */}
                <div>
                  <label className="label">CV / Resume *</label>
                  <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                    isDragActive ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'
                  }`}>
                    <input {...getInputProps()} />
                    {cvFile ? (
                      <div className="flex items-center justify-center gap-3">
                        <FileText className="w-6 h-6 text-brand-600" />
                        <div className="text-left">
                          <p className="text-sm font-medium text-slate-900">{cvFile.name}</p>
                          <p className="text-xs text-slate-500">{(cvFile.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <button type="button" onClick={e => { e.stopPropagation(); setCvFile(null) }}
                          className="ml-2 p-1 text-slate-400 hover:text-red-500 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className={`w-8 h-8 mx-auto mb-2 ${isDragActive ? 'text-brand-500' : 'text-slate-300'}`} />
                        <p className="text-sm text-slate-600 font-medium">Drop your CV here or click to browse</p>
                        <p className="text-xs text-slate-400 mt-1">PDF, DOC, DOCX · Max 5MB</p>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">Cover letter (optional)</label>
                  <textarea
                    rows={4}
                    placeholder="Tell us why you're a great fit for this role…"
                    className="input resize-none"
                    {...register('coverLetter')}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-brand-600 text-white py-3.5 rounded-xl font-semibold hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {isSubmitting ? (
                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Submitting…</>
                  ) : (
                    <>Submit Application</>
                  )}
                </button>

                <p className="text-xs text-slate-400 text-center">
                  By applying, you agree that your information will be reviewed by the hiring team.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
