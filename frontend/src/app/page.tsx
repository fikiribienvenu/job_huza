'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getStoredUser } from '@/lib/auth'

export default function RootPage() {
  const router = useRouter()

  useEffect(() => {
    const user = getStoredUser()
    if (!user) {
      router.replace('/jobs')
      return
    }
    if (user.role === 'superadmin') router.replace('/admin/dashboard')
    else if (user.role === 'hr') router.replace('/dashboard')
    else router.replace('/jobs')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-secondary">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Redirecting…</p>
      </div>
    </div>
  )
}
