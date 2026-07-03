'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { CheckCircle, XCircle, RefreshCw, Trash2, Mail, Building2, Phone, Briefcase, ArrowLeft } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Badge, Button, Modal, Select, Input, Spinner, Card } from '@/components/ui/index'
import { User, Subscription, Job } from '@/types/index'
import { formatDate, getInitials, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function HRDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [data, setData] = useState<{ hr: User; subscription?: Subscription; jobCount: number; candidateCount: number; recentJobs: Job[] } | null>(null)
  const [loading, setLoading] = useState(true)
  const [approveModal, setApproveModal] = useState(false)
  const [suspendModal, setSuspendModal] = useState(false)
  const [approveForm, setApproveForm] = useState({ plan: 'basic', durationDays: '30', paymentNote: '', paymentReference: '' })
  const [actionLoading, setActionLoading] = useState(false)

  async function fetchHR() {
    try {
      const res = await api.get(`/admin/hrs/${id}`)
      setData(res.data.data)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchHR() }, [id])

  async function handleApprove() {
    setActionLoading(true)
    try {
      await api.patch(`/admin/hrs/${id}/approve`, approveForm)
      toast.success('HR approved and subscription activated!')
      setApproveModal(false)
      fetchHR()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleSuspend() {
    setActionLoading(true)
    try {
      await api.patch(`/admin/hrs/${id}/suspend`)
      toast.success('HR account suspended')
      setSuspendModal(false)
      fetchHR()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleReactivate() {
    setActionLoading(true)
    try {
      await api.patch(`/admin/hrs/${id}/reactivate`)
      toast.success('HR account reactivated')
      fetchHR()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this HR and all their data? This cannot be undone.')) return
    try {
      await api.delete(`/admin/hrs/${id}`)
      toast.success('HR deleted')
      router.push('/admin/hrs')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const planOptions = [
    { value: 'basic', label: 'Basic (5 jobs, 50 screenings)' },
    { value: 'professional', label: 'Professional (20 jobs, 200 screenings)' },
    { value: 'enterprise', label: 'Enterprise (Unlimited)' },
  ]

  if (loading) return <AdminLayout><div className="flex justify-center py-20"><Spinner size="lg" /></div></AdminLayout>
  if (!data) return <AdminLayout><p className="text-slate-500">HR not found</p></AdminLayout>

  const { hr, subscription } = data

  function subStatusBadge() {
    if (!subscription) return <Badge variant="gray">No subscription</Badge>
    const map: Record<string, any> = { active: 'green', pending_payment: 'yellow', expired: 'red', cancelled: 'red' }
    return <Badge variant={map[subscription.status] || 'gray'}>{subscription.status.replace('_', ' ')}</Badge>
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="page-title">{hr.name}</h1>
            <p className="text-slate-500 text-sm mt-0.5">{hr.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: HR info */}
          <div className="space-y-4">
            <Card>
              <div className="flex flex-col items-center text-center mb-4">
                <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xl mb-3">
                  {getInitials(hr.name)}
                </div>
                <p className="font-semibold text-slate-900">{hr.name}</p>
                <div className="mt-2">
                  {hr.status === 'active' ? <Badge variant="green">Active</Badge>
                    : hr.status === 'pending' ? <Badge variant="yellow">Pending</Badge>
                    : <Badge variant="red">Suspended</Badge>}
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-slate-600"><Mail className="w-4 h-4 text-slate-400" />{hr.email}</div>
                {hr.company && <div className="flex items-center gap-2 text-slate-600"><Building2 className="w-4 h-4 text-slate-400" />{hr.company}</div>}
                {hr.phone && <div className="flex items-center gap-2 text-slate-600"><Phone className="w-4 h-4 text-slate-400" />{hr.phone}</div>}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-center">
                <div><p className="text-2xl font-bold text-slate-900">{data.jobCount}</p><p className="text-xs text-slate-500">Jobs</p></div>
                <div><p className="text-2xl font-bold text-slate-900">{data.candidateCount}</p><p className="text-xs text-slate-500">Candidates</p></div>
              </div>
            </Card>

            {/* Actions */}
            <Card className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Actions</p>
              {hr.status === 'pending' && (
                <Button className="w-full" icon={<CheckCircle className="w-4 h-4" />} onClick={() => setApproveModal(true)}>
                  Approve & Activate
                </Button>
              )}
              {hr.status === 'active' && (
                <>
                  <Button variant="secondary" className="w-full" icon={<CheckCircle className="w-4 h-4" />} onClick={() => setApproveModal(true)}>
                    Renew Subscription
                  </Button>
                  <Button variant="danger" className="w-full" icon={<XCircle className="w-4 h-4" />} onClick={() => setSuspendModal(true)}>
                    Suspend Account
                  </Button>
                </>
              )}
              {hr.status === 'suspended' && (
                <Button variant="secondary" className="w-full" icon={<RefreshCw className="w-4 h-4" />} loading={actionLoading} onClick={handleReactivate}>
                  Reactivate
                </Button>
              )}
              <Button variant="ghost" className="w-full text-red-500 hover:text-red-700 hover:bg-red-50" icon={<Trash2 className="w-4 h-4" />} onClick={handleDelete}>
                Delete HR
              </Button>
            </Card>
          </div>

          {/* Right: Subscription + Jobs */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <h2 className="section-title mb-4">Subscription</h2>
              {subscription ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div><p className="text-xs text-slate-500">Status</p><div className="mt-1">{subStatusBadge()}</div></div>
                  <div><p className="text-xs text-slate-500">Plan</p><p className="text-sm font-semibold text-slate-900 capitalize mt-1">{subscription.plan}</p></div>
                  <div><p className="text-xs text-slate-500">Job limit</p><p className="text-sm font-semibold text-slate-900 mt-1">{subscription.jobPostLimit}</p></div>
                  <div><p className="text-xs text-slate-500">Start date</p><p className="text-sm text-slate-700 mt-1">{subscription.startDate ? formatDate(subscription.startDate) : '—'}</p></div>
                  <div><p className="text-xs text-slate-500">Expiry date</p><p className="text-sm text-slate-700 mt-1">{subscription.expiryDate ? formatDate(subscription.expiryDate) : '—'}</p></div>
                  <div><p className="text-xs text-slate-500">Reference</p><p className="text-sm text-slate-700 mt-1">{subscription.paymentReference || '—'}</p></div>
                  {subscription.paymentNote && (
                    <div className="col-span-full"><p className="text-xs text-slate-500">Payment note</p><p className="text-sm text-slate-700 mt-1">{subscription.paymentNote}</p></div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No subscription record found</p>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title">Recent Jobs</h2>
                <Briefcase className="w-4 h-4 text-slate-400" />
              </div>
              {data.recentJobs.length === 0 ? (
                <p className="text-sm text-slate-400">No jobs posted yet</p>
              ) : (
                <div className="space-y-2">
                  {data.recentJobs.map((job: Job) => (
                    <div key={job._id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{job.title}</p>
                        <p className="text-xs text-slate-500">{job.location} · {formatDate(job.createdAt)}</p>
                      </div>
                      <Badge variant={job.status === 'published' ? 'green' : job.status === 'draft' ? 'gray' : 'red'}>
                        {job.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Approve Modal */}
      <Modal open={approveModal} onClose={() => setApproveModal(false)} title="Approve Subscription">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Confirm payment received and activate <strong>{hr.name}</strong>'s account.</p>
          <Select label="Subscription plan" options={planOptions} value={approveForm.plan}
            onChange={e => setApproveForm(f => ({ ...f, plan: e.target.value }))} />
          <Input label="Duration (days)" type="number" value={approveForm.durationDays}
            onChange={e => setApproveForm(f => ({ ...f, durationDays: e.target.value }))} />
          <Input label="Payment reference" placeholder="e.g. TXN-20240101-001"
            value={approveForm.paymentReference}
            onChange={e => setApproveForm(f => ({ ...f, paymentReference: e.target.value }))} />
          <Input label="Payment note (optional)" placeholder="e.g. Paid via MoMo"
            value={approveForm.paymentNote}
            onChange={e => setApproveForm(f => ({ ...f, paymentNote: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setApproveModal(false)}>Cancel</Button>
            <Button className="flex-1" loading={actionLoading} onClick={handleApprove} icon={<CheckCircle className="w-4 h-4" />}>
              Confirm & Activate
            </Button>
          </div>
        </div>
      </Modal>

      {/* Suspend Modal */}
      <Modal open={suspendModal} onClose={() => setSuspendModal(false)} title="Suspend Account">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Are you sure you want to suspend <strong>{hr.name}</strong>? They will lose access immediately.</p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setSuspendModal(false)}>Cancel</Button>
            <Button variant="danger" className="flex-1" loading={actionLoading} onClick={handleSuspend}>Suspend</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  )
}
