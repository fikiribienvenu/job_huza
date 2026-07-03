'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Search, UserCheck, UserX, Filter } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Badge, Spinner, Input, Button } from '@/components/ui/index'
import { User } from '@/types/index'
import { formatDate, getInitials, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function AdminHRsPage() {
  const [hrs, setHrs] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchHRs = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' })
      if (search) params.set('search', search)
      if (status) params.set('status', status)
      const res = await api.get(`/admin/hrs?${params}`)
      setHrs(res.data.data)
      setTotalPages(res.data.pagination.totalPages)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => { fetchHRs() }, [fetchHRs])

  function statusBadge(s: string) {
    if (s === 'active') return <Badge variant="green">Active</Badge>
    if (s === 'pending') return <Badge variant="yellow">Pending</Badge>
    return <Badge variant="red">Suspended</Badge>
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="page-title">HR Accounts</h1>
            <p className="text-slate-500 text-sm mt-1">Manage HR registrations and subscriptions</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <Input placeholder="Search name, email, company…"
              leftIcon={<Search className="w-4 h-4" />}
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            {['', 'pending', 'active', 'suspended'].map(s => (
              <button
                key={s}
                onClick={() => { setStatus(s); setPage(1) }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  status === s
                    ? 'bg-brand-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><Spinner size="lg" /></div>
          ) : hrs.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <UserCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No HR accounts found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">HR</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Company</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Registered</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {hrs.map(hr => (
                    <tr key={hr._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-xs flex-shrink-0">
                            {getInitials(hr.name)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{hr.name}</p>
                            <p className="text-xs text-slate-500">{hr.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600">{hr.company || '—'}</td>
                      <td className="px-4 py-4">{statusBadge(hr.status)}</td>
                      <td className="px-4 py-4 text-slate-500">{formatDate(hr.createdAt)}</td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/admin/hrs/${hr._id}`}>
                          <Button variant="secondary" size="sm">View →</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
              <Button variant="secondary" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Prev</Button>
              <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
              <Button variant="secondary" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Next →</Button>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
