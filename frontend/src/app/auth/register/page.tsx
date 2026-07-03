'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { CheckCircle, Mail, Lock, User, Building2, Phone } from 'lucide-react'
import { Button, Input } from '@/components/ui/index'
import api from '@/lib/api'
import { getErrorMessage } from '@/lib/utils'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  company: z.string().min(2, 'Company name is required'),
  phone: z.string().optional(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})
type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const router = useRouter()
  const [done, setDone] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    try {
      const { confirmPassword: _, ...payload } = data
      await api.post('/auth/register', payload)
      setDone(true)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (done) return (
    <div className="min-h-screen bg-surface-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="card p-10">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Registration Submitted!</h2>
          <p className="text-slate-500 text-sm mb-6">
            Your account is pending admin approval. Once the admin confirms your subscription payment,
            you'll be able to log in and start posting jobs.
          </p>
          <Link href="/auth/login">
            <Button variant="primary" className="w-full">Back to login</Button>
          </Link>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-surface-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-600 mb-4">
            <span className="text-white font-bold text-xl">JH</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create HR Account</h1>
          <p className="text-slate-500 mt-1 text-sm">Register to post jobs and screen candidates</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full name" placeholder="Jane Doe" leftIcon={<User className="w-4 h-4" />}
              error={errors.name?.message} {...register('name')} />
            <Input label="Work email" type="email" placeholder="you@company.com" leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email?.message} {...register('email')} />
            <Input label="Company name" placeholder="Acme Ltd" leftIcon={<Building2 className="w-4 h-4" />}
              error={errors.company?.message} {...register('company')} />
            <Input label="Phone (optional)" type="tel" placeholder="+250 700 000 000" leftIcon={<Phone className="w-4 h-4" />}
              {...register('phone')} />
            <Input label="Password" type="password" placeholder="Min 8 characters" leftIcon={<Lock className="w-4 h-4" />}
              error={errors.password?.message} {...register('password')} />
            <Input label="Confirm password" type="password" placeholder="Repeat password" leftIcon={<Lock className="w-4 h-4" />}
              error={errors.confirmPassword?.message} {...register('confirmPassword')} />

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
              ⚠️ After registering, please contact us to complete your subscription payment. Your account will be activated once confirmed.
            </div>

            <Button type="submit" className="w-full" loading={isSubmitting} size="lg">
              Create account
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-4">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-brand-600 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
