'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Users, Globe, EyeOff, Zap, RefreshCw, Upload, FileText } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Badge, Button, Spinner, Card } from '@/components/ui/index'
import { Job, Candidate, ScreeningResult } from '@/types/index'
import { formatDate, formatSalary, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function JobDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [job, setJob] = useState<Job | null>(null)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [screening, setScreening] = useState<ScreeningResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [screening_loading, setScreeningLoading] = useState(false)

  async function fetchAll() {
    try {
      const [jobRes, candRes] = await Promise.all([
        api.get(`/jobs/${id}`),
        api.get(`/candidates?jobId=${id}&limit=50`),
      ])
      setJob(jobRes.data.data)
      setCandidates(candRes.data.data)
      try {
        const scrRes = await api.get(`/screen/${id}/results`)
        setScreening(scrRes.data.data.result)
      } catch { /* no results yet */ }
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [id])

  async function togglePublish() {
    if (!job) return
    try {
      if (job.status === 'published') {
        await api.patch(`/jobs/${id}/close`)
        toast.success('Job closed')
      } else {
        await api.patch(`/jobs/${id}/publish`)
        toast.success('Job is now live on the public board!')
      }
      fetchAll()
    } catch (err) { toast.error(getErrorMessage(err)) }
  }

  async function runScreening() {
    setScreeningLoading(true)
    try {
      await api.post(`/screen/${id}`)
      toast.success('Screening started! Results will appear shortly.')
      // Poll for results
      let attempts = 0
      const poll = setInterval(async () => {
        attempts++
        try {
          const res = await api.get(`/screen/${id}/results`)
          if (res.data.data.result.status === 'completed') {
            setScreening(res.data.data.result)
            clearInterval(poll)
            setScreeningLoading(false)
            toast.success('Screening complete!')
          }
        } catch {}
        if (attempts > 20) { clearInterval(poll); setScreeningLoading(false) }
      }, 3000)
    } catch (err) {
      toast.error(getErrorMessage(err))
      setScreeningLoading(false)
    }
  }

  if (loading) return <DashboardLayout><div className="flex justify-center py-20"><Spinner size="lg" /></div></DashboardLayout>
  if (!job) return <DashboardLayout><p className="text-slate-500">Job not found</p></DashboardLayout>

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4 flex-wrap">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="page-title">{job.title}</h1>
              <Badge variant={job.status === 'published' ? 'green' : job.status === 'draft' ? 'yellow' : 'gray'}>
                {job.status}
              </Badge>
            </div>
            <p className="text-slate-500 text-sm mt-0.5">{job.company} · {job.location} · {job.type}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button variant={job.status === 'published' ? 'secondary' : 'primary'}
              icon={job.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
              onClick={togglePublish}>
              {job.status === 'published' ? 'Unpublish' : 'Publish'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <h2 className="section-title mb-3">Job Description</h2>
              <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">{job.description}</p>
            </Card>

            {job.requirements.length > 0 && (
              <Card>
                <h2 className="section-title mb-3">Requirements</h2>
                <ul className="space-y-1.5">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <span className="text-brand-500 mt-0.5">•</span>{r}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Candidates */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title">Candidates ({candidates.length})</h2>
                <Link href="/candidates/upload">
                  <Button variant="secondary" size="sm" icon={<Upload className="w-3.5 h-3.5" />}>Upload CVs</Button>
                </Link>
              </div>
              {candidates.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">No candidates yet. Upload CVs or wait for applications.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {candidates.slice(0, 10).map(c => (
                    <div key={c._id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.email} · {c.cvSource}</p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {c.skills.slice(0, 3).map(s => (
                          <span key={s} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">{s}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                  {candidates.length > 10 && (
                    <p className="text-xs text-slate-400 text-center pt-2">+{candidates.length - 10} more candidates</p>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            <Card>
              <h2 className="section-title mb-4">Details</h2>
              <div className="space-y-3 text-sm">
                {[
                  ['Salary', formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)],
                  ['Experience', `${job.experienceYears}+ years`],
                  ['Education', job.educationLevel],
                  ['Posted', formatDate(job.createdAt)],
                  ...(job.applicationDeadline ? [['Deadline', formatDate(job.applicationDeadline)]] : []),
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-2">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-slate-900 font-medium text-right">{value}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="section-title mb-3">Skills Required</h2>
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map(s => (
                  <span key={s} className="px-2.5 py-1 bg-brand-50 text-brand-700 border border-brand-100 rounded-full text-xs font-medium">{s}</span>
                ))}
              </div>
            </Card>

            {/* AI Screening */}
            <Card>
              <h2 className="section-title mb-3">AI Screening</h2>
              {screening ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Status</span>
                    <Badge variant={screening.status === 'completed' ? 'green' : screening.status === 'processing' ? 'yellow' : 'red'}>
                      {screening.status}
                    </Badge>
                  </div>
                  {screening.status === 'completed' && (
                    <>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Candidates ranked</span>
                        <span className="font-semibold">{screening.totalCandidates}</span>
                      </div>
                      <Link href={`/results/${id}`}>
                        <Button className="w-full" icon={<FileText className="w-4 h-4" />}>View Results</Button>
                      </Link>
                    </>
                  )}
                  <Button variant="secondary" className="w-full" loading={screening_loading}
                    icon={<RefreshCw className="w-4 h-4" />} onClick={runScreening}>
                    Re-run Screening
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-slate-500">
                    Run AI-powered screening to automatically rank your {candidates.length} candidates.
                  </p>
                  <Button className="w-full" loading={screening_loading} disabled={candidates.length === 0}
                    icon={<Zap className="w-4 h-4" />} onClick={runScreening}>
                    {candidates.length === 0 ? 'Add candidates first' : 'Run AI Screening'}
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
