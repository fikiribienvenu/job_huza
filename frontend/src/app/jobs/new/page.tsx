'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Plus, X, ArrowLeft, Globe } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button, Input, Textarea, Select, Card } from '@/components/ui/index'
import api from '@/lib/api'
import { getErrorMessage } from '@/lib/utils'

const schema = z.object({
  title: z.string().min(3, 'Title required'),
  location: z.string().min(2, 'Location required'),
  type: z.enum(['full-time', 'part-time', 'contract', 'internship', 'remote']),
  category: z.string().min(2, 'Category required'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  educationLevel: z.string(),
  experienceYears: z.coerce.number().min(0),
  salaryMin: z.coerce.number().optional(),
  salaryMax: z.coerce.number().optional(),
  salaryCurrency: z.string(),
  applicationDeadline: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const CATEGORIES = ['Data Science', 'Software Engineering', 'DevOps', 'Design', 'Product', 'Marketing', 'Sales', 'Finance', 'HR', 'Operations', 'Other']
const JOB_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'remote', label: 'Remote' },
]

export default function NewJobPage() {
  const router = useRouter()
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [requirements, setRequirements] = useState<string[]>([''])
  const [niceToHave, setNiceToHave] = useState<string[]>([''])
  const [publishAfter, setPublishAfter] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'full-time', salaryCurrency: 'RWF', experienceYears: 0, educationLevel: 'Any' },
  })

  function addSkill() {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) setSkills(prev => [...prev, s])
    setSkillInput('')
  }

  async function onSubmit(data: FormData) {
    try {
      const payload = {
        ...data,
        skills,
        requirements: requirements.filter(Boolean),
        niceToHave: niceToHave.filter(Boolean),
        status: 'draft',
      }
      const res = await api.post('/jobs', payload)
      const jobId = res.data.data._id

      if (publishAfter) {
        await api.patch(`/jobs/${jobId}/publish`)
        toast.success('Job created and published! It\'s now live on the public board.')
      } else {
        toast.success('Job saved as draft')
      }
      router.push('/jobs')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  function updateListItem(list: string[], setList: (v: string[]) => void, idx: number, val: string) {
    const updated = [...list]; updated[idx] = val; setList(updated)
  }
  function addListItem(list: string[], setList: (v: string[]) => void) { setList([...list, '']) }
  function removeListItem(list: string[], setList: (v: string[]) => void, idx: number) {
    setList(list.filter((_, i) => i !== idx))
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="page-title">Post a New Job</h1>
            <p className="text-slate-500 text-sm mt-0.5">Fill in the details below to create a job posting</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic info */}
          <Card>
            <h2 className="section-title mb-4">Basic Information</h2>
            <div className="space-y-4">
              <Input label="Job title *" placeholder="e.g. Senior React Developer" error={errors.title?.message} {...register('title')} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Location *" placeholder="e.g. Kigali, Rwanda" error={errors.location?.message} {...register('location')} />
                <Select label="Job type *" options={JOB_TYPES} error={errors.type?.message} {...register('type')} />
              </div>
              <Select label="Category *"
                options={CATEGORIES.map(c => ({ value: c, label: c }))}
                placeholder="Select category"
                error={errors.category?.message}
                {...register('category')} />
              <Textarea label="Job description *" rows={6}
                placeholder="Describe the role, responsibilities, and what makes this opportunity exciting…"
                error={errors.description?.message} {...register('description')} />
            </div>
          </Card>

          {/* Requirements */}
          <Card>
            <h2 className="section-title mb-4">Requirements</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Years of experience" type="number" min="0" {...register('experienceYears')} />
                <Input label="Education level" placeholder="e.g. Bachelor's, Any" {...register('educationLevel')} />
              </div>

              {/* Skills */}
              <div>
                <label className="label">Required skills</label>
                <div className="flex gap-2 mb-2">
                  <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                    placeholder="Type a skill and press Enter"
                    className="input flex-1" />
                  <Button type="button" variant="secondary" size="sm" onClick={addSkill} icon={<Plus className="w-4 h-4" />}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map(s => (
                    <span key={s} className="flex items-center gap-1 px-2.5 py-1 bg-brand-50 text-brand-700 border border-brand-200 rounded-full text-xs font-medium">
                      {s}
                      <button type="button" onClick={() => setSkills(skills.filter(x => x !== s))} className="hover:text-red-500 transition-colors"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Requirements list */}
              <div>
                <label className="label">Must-have requirements</label>
                <div className="space-y-2">
                  {requirements.map((r, i) => (
                    <div key={i} className="flex gap-2">
                      <input value={r} onChange={e => updateListItem(requirements, setRequirements, i, e.target.value)}
                        placeholder={`Requirement ${i + 1}`} className="input flex-1" />
                      {requirements.length > 1 && (
                        <button type="button" onClick={() => removeListItem(requirements, setRequirements, i)}
                          className="p-2 text-slate-400 hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addListItem(requirements, setRequirements)}
                    className="flex items-center gap-1 text-xs text-brand-600 hover:underline">
                    <Plus className="w-3 h-3" /> Add requirement
                  </button>
                </div>
              </div>

              {/* Nice to have */}
              <div>
                <label className="label">Nice to have</label>
                <div className="space-y-2">
                  {niceToHave.map((n, i) => (
                    <div key={i} className="flex gap-2">
                      <input value={n} onChange={e => updateListItem(niceToHave, setNiceToHave, i, e.target.value)}
                        placeholder={`Nice-to-have ${i + 1}`} className="input flex-1" />
                      {niceToHave.length > 1 && (
                        <button type="button" onClick={() => removeListItem(niceToHave, setNiceToHave, i)}
                          className="p-2 text-slate-400 hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addListItem(niceToHave, setNiceToHave)}
                    className="flex items-center gap-1 text-xs text-brand-600 hover:underline">
                    <Plus className="w-3 h-3" /> Add item
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Salary + deadline */}
          <Card>
            <h2 className="section-title mb-4">Compensation & Timeline</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="Currency" placeholder="RWF" {...register('salaryCurrency')} />
              <Input label="Salary min" type="number" placeholder="e.g. 500000" {...register('salaryMin')} />
              <Input label="Salary max" type="number" placeholder="e.g. 1000000" {...register('salaryMax')} />
            </div>
            <div className="mt-4">
              <Input label="Application deadline (optional)" type="date" {...register('applicationDeadline')} />
            </div>
          </Card>

          {/* Submit */}
          <div className="flex items-center gap-3 flex-wrap">
            <Button type="submit" loading={isSubmitting && !publishAfter} onClick={() => setPublishAfter(false)} variant="secondary" size="lg">
              Save as Draft
            </Button>
            <Button type="submit" loading={isSubmitting && publishAfter} onClick={() => setPublishAfter(true)}
              icon={<Globe className="w-4 h-4" />} size="lg">
              Save & Publish
            </Button>
            <button type="button" onClick={() => router.back()} className="text-sm text-slate-500 hover:text-slate-700 px-2">Cancel</button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
