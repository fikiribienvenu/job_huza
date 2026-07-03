'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Briefcase, Users, BarChart2, Plus, ArrowRight, Clock, CheckCircle } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { StatCard, Badge, Spinner, Button } from '@/components/ui/index'
import { Job, Subscription } from '@/types/index'
import { formatDate, formatDateRelative, getErrorMessage } from '@/lib/utils'
import { getStoredUser } from '@/lib/auth'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function HRDashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, closed: 0 })
  const [loading, setLoading] = useState(true)
  const user = getStoredUser()

  useEffect(() => {
    async function load() {
      try {
        const [jobsRes, meRes] = await Promise.all([
          api.get('/jobs?limit=5'),
          api.get('/auth/me'),
        ])
        const jobList: Job[] = jobsRes.data.data
        setJobs(jobList)
        setStats({
          total: jobsRes.data.pagination.total,
          published: jobList.filter(j => j.status === 'published').length,
          draft: jobList.filter(j => j.status === 'draft').length,
          closed: jobList.filter(j => j.status === 'closed').length,
        })
        if (meRes.data.data.subscriptionId) {
          setSubscription(meRes.data.data.subscriptionId)
        }
      } catch (err) {
        toast.error(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="text-slate-500 text-sm mt-1">Here's what's happening with your recruitment</p>
          </div>
          <Link href="/jobs/new">
            <Button icon={<Plus className="w-4 h-4" />}>Post a Job</Button>
          </Link>
        </div>

        {/* Subscription status */}
        {subscription && (
          <div className={`rounded-xl border p-4 flex items-center justify-between flex-wrap gap-3 ${
            subscription.status === 'active'
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-amber-50 border-amber-200'
          }`}>
            <div className="flex items-center gap-3">
              {subscription.status === 'active'
                ? <CheckCircle className="w-5 h-5 text-emerald-600" />
                : <Clock className="w-5 h-5 text-amber-600" />}
              <div>
                <p className={`text-sm font-semibold ${subscription.status === 'active' ? 'text-emerald-800' : 'text-amber-800'}`}>
                  {subscription.status === 'active'
                    ? `${subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} Plan — Active`
                    : 'Subscription pending activation'}
                </p>
                <p className={`text-xs mt-0.5 ${subscription.status === 'active' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {subscription.status === 'active' && subscription.expiryDate
                    ? `Expires ${formatDate(subscription.expiryDate)} · ${subscription.jobPostLimit} job posts · ${subscription.screeningLimit} screenings`
                    : 'Contact admin to confirm payment and activate your account'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Jobs" value={stats.total} icon={<Briefcase className="w-5 h-5" />} />
              <StatCard label="Published" value={stats.published} icon={<CheckCircle className="w-5 h-5" />} color="text-emerald-600" />
              <StatCard label="Draft" value={stats.draft} icon={<Clock className="w-5 h-5" />} color="text-amber-500" />
              <StatCard label="Closed" value={stats.closed} icon={<BarChart2 className="w-5 h-5" />} color="text-slate-500" />
            </div>

            {/* Recent jobs */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h2 className="section-title">Recent Jobs</h2>
                <Link href="/jobs" className="flex items-center gap-1 text-sm text-brand-600 hover:underline">
                  View all <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              {jobs.length === 0 ? (
                <div className="flex flex-col items-center py-16 gap-4">
                  <Briefcase className="w-12 h-12 text-slate-200" />
                  <div className="text-center">
                    <p className="text-sm font-medium text-slate-600">No jobs yet</p>
                    <p className="text-xs text-slate-400 mt-1">Post your first job to start receiving applications</p>
                  </div>
                  <Link href="/jobs/new">
                    <Button icon={<Plus className="w-4 h-4" />} size="sm">Post first job</Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {jobs.map(job => (
                    <Link key={job._id} href={`/jobs/${job._id}`}
                      className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900">{job.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{job.location} · {job.type} · {formatDateRelative(job.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Users className="w-3.5 h-3.5" />{job.applicantCount}
                        </div>
                        <Badge variant={job.status === 'published' ? 'green' : job.status === 'draft' ? 'yellow' : 'gray'}>
                          {job.status}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { href: '/jobs/new', icon: Plus, label: 'Post new job', desc: 'Create and publish a new position', color: 'bg-brand-50 text-brand-600' },
                { href: '/candidates/upload', icon: Users, label: 'Upload CVs', desc: 'Import candidates via CSV or PDF', color: 'bg-purple-50 text-purple-600' },
                { href: '/results', icon: BarChart2, label: 'View results', desc: 'See AI screening rankings', color: 'bg-emerald-50 text-emerald-600' },
              ].map(({ href, icon: Icon, label, desc, color }) => (
                <Link key={href} href={href}
                  className="card p-5 hover:shadow-card-hover transition-shadow flex items-start gap-4 group">
                  <div className={`p-2.5 rounded-xl ${color} group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
