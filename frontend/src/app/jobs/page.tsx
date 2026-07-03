'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Search, MapPin, Briefcase, Clock, Users, ArrowRight, ChevronRight, Zap } from 'lucide-react'
import { Job } from '@/types/index'
import { formatDate, formatSalary, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'Data Science', 'Software Engineering', 'DevOps', 'Design', 'Product', 'Marketing', 'Finance']
const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote']

export default function PublicJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [type, setType] = useState('')
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '9' })
      if (search) params.set('search', search)
      if (category) params.set('category', category)
      if (type) params.set('type', type)
      const res = await api.get(`/public/jobs?${params}`)
      setJobs(res.data.data)
      setTotal(res.data.pagination.total)
      setTotalPages(res.data.pagination.totalPages)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [search, category, type, page])

  useEffect(() => { fetchJobs() }, [fetchJobs])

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

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/jobs" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">JH</span>
            </div>
            <span className="font-bold text-slate-900 text-lg">jobHuza</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm text-slate-600 hover:text-slate-900 transition-colors px-3 py-1.5">
              For Employers
            </Link>
            <Link href="/auth/register"
              className="text-sm font-medium bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors">
              Post a Job
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>AI-Powered Recruitment Platform</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Find Your Next<br />
            <span className="text-amber-300">Dream Job</span> in Rwanda
          </h1>
          <p className="text-brand-200 text-lg mb-10 max-w-xl mx-auto">
            Browse {total}+ open positions across top companies. Apply in seconds with your CV.
          </p>

          {/* Search bar */}
          <div className="bg-white rounded-2xl p-2 flex items-center gap-2 shadow-2xl max-w-2xl mx-auto">
            <div className="flex-1 flex items-center gap-2 px-3">
              <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Job title, skills, or company…"
                className="flex-1 text-slate-900 text-sm outline-none placeholder-slate-400 py-2"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
            <button
              className="bg-brand-600 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-brand-700 transition-colors flex-shrink-0"
            >
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="bg-slate-900 text-white py-4 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-center gap-8 flex-wrap text-sm">
          {[
            { icon: Briefcase, label: `${total} open roles` },
            { icon: Users, label: 'Top employers' },
            { icon: Clock, label: 'Apply instantly' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-slate-300">
              <Icon className="w-4 h-4 text-brand-400" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Filters row */}
        <div className="flex items-center gap-4 flex-wrap mb-8">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <span className="text-sm font-medium text-slate-500">Category:</span>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => { setCategory(c === 'All' ? '' : c); setPage(1) }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  (c === 'All' && !category) || category === c
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}>
                {c}
              </button>
            ))}
          </div>
          <select value={type} onChange={e => { setType(e.target.value); setPage(1) }}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500">
            <option value="">All types</option>
            {JOB_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-500">
            {loading ? 'Loading…' : `${total} job${total !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {/* Jobs grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="h-4 bg-slate-200 rounded mb-3 w-3/4" />
                <div className="h-3 bg-slate-100 rounded mb-2 w-1/2" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No jobs match your search</p>
            <p className="text-sm text-slate-400 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map(job => (
              <Link key={job._id} href={`/jobs/${job._id}/apply`}
                className="card p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all group cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-700 font-bold text-sm flex-shrink-0">
                    {job.company.slice(0, 2).toUpperCase()}
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${typeColor(job.type)}`}>
                    {job.type}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 group-hover:text-brand-700 transition-colors mb-1 line-clamp-2">
                  {job.title}
                </h3>
                <p className="text-sm text-slate-500 mb-3">{job.company}</p>
                <div className="flex items-center gap-3 text-xs text-slate-400 mb-3">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(job.createdAt)}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-4">
                  {job.skills.slice(0, 3).map(s => (
                    <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">{s}</span>
                  ))}
                  {job.skills.length > 3 && <span className="text-xs text-slate-400">+{job.skills.length - 3}</span>}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700">
                    {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                  </span>
                  <span className="text-xs font-medium text-brand-600 flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
                    Apply <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              ← Previous
            </button>
            <span className="text-sm text-slate-500 px-4">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 px-4 mt-16">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">JH</span>
            </div>
            <span className="font-semibold text-white">jobHuza</span>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} jobHuza. AI-powered recruitment for Rwanda.</p>
          <Link href="/auth/register" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
            Are you an employer? →
          </Link>
        </div>
      </footer>
    </div>
  )
}
