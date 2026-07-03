'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BarChart2, ArrowRight, Zap } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Badge, Spinner, EmptyState, Button } from '@/components/ui/index'
import { Job } from '@/types/index'
import { formatDate, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function ResultsIndexPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/jobs?limit=50')
      .then(r => setJobs(r.data.data))
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Screening Results</h1>
          <p className="text-slate-500 text-sm mt-1">View AI ranking results for your jobs</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={<BarChart2 className="w-8 h-8" />}
            title="No jobs yet"
            description="Post a job first, then run AI screening to see ranked candidates."
            action={<Link href="/jobs/new"><Button>Post a Job</Button></Link>}
          />
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <div key={job._id} className="card p-5 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                    <Badge variant={job.status === 'published' ? 'green' : 'gray'}>{job.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">{job.company} · {job.location} · Posted {formatDate(job.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/jobs/${job._id}`}>
                    <Button variant="secondary" size="sm" icon={<Zap className="w-3.5 h-3.5" />}>Run Screening</Button>
                  </Link>
                  <Link href={`/results/${job._id}`}>
                    <Button size="sm" icon={<ArrowRight className="w-3.5 h-3.5" />}>View Results</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
