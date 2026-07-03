'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Users, Briefcase, Clock, CheckCircle, XCircle, FileText } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { StatCard, Badge, Spinner } from '@/components/ui/index'
import { AdminDashboardStats, User } from '@/types/index'
import { formatDate, getInitials, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data.data))
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  function statusBadge(status: string) {
    if (status === 'active') return <Badge variant="green">Active</Badge>
    if (status === 'pending') return <Badge variant="yellow">Pending</Badge>
    return <Badge variant="red">Suspended</Badge>
  }

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Platform overview and recent activity</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : stats ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard label="Total HRs" value={stats.totalHRs} icon={<Users className="w-5 h-5" />} />
              <StatCard label="Pending Approval" value={stats.pendingHRs} icon={<Clock className="w-5 h-5" />} color="text-amber-500" />
              <StatCard label="Active HRs" value={stats.activeHRs} icon={<CheckCircle className="w-5 h-5" />} color="text-emerald-600" />
              <StatCard label="Suspended" value={stats.suspendedHRs} icon={<XCircle className="w-5 h-5" />} color="text-red-500" />
              <StatCard label="Total Jobs" value={stats.totalJobs} icon={<Briefcase className="w-5 h-5" />} />
              <StatCard label="Applications" value={stats.totalApplications} icon={<FileText className="w-5 h-5" />} color="text-purple-600" />
            </div>

            {stats.pendingHRs > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="text-sm font-semibold text-amber-800">{stats.pendingHRs} HR{stats.pendingHRs > 1 ? 's' : ''} awaiting approval</p>
                    <p className="text-xs text-amber-600">Review and approve their subscription to grant access</p>
                  </div>
                </div>
                <Link href="/admin/hrs?status=pending">
                  <button className="text-xs font-medium text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors">
                    Review now →
                  </button>
                </Link>
              </div>
            )}

            <div className="card overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h2 className="section-title">Recent HR Registrations</h2>
                <Link href="/admin/hrs" className="text-sm text-brand-600 hover:underline">View all</Link>
              </div>
              <div className="divide-y divide-slate-50">
                {stats.recentHRs.length === 0 ? (
                  <p className="text-center text-slate-400 py-8 text-sm">No HRs registered yet</p>
                ) : stats.recentHRs.map((hr: User) => (
                  <Link key={hr._id} href={`/admin/hrs/${hr._id}`}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-xs flex-shrink-0">
                      {getInitials(hr.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{hr.name}</p>
                      <p className="text-xs text-slate-500 truncate">{hr.email} · {hr.company}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {statusBadge(hr.status)}
                      <span className="text-xs text-slate-400 hidden sm:block">{formatDate(hr.createdAt)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </AdminLayout>
  )
}
