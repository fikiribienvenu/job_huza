'use client'
import { useState, useCallback, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Upload, FileText, CheckCircle, X, ArrowLeft } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button, Select, Spinner } from '@/components/ui/index'
import { Job } from '@/types/index'
import { getErrorMessage } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'

export default function UploadPage() {
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [selectedJob, setSelectedJob] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<{ saved: number; total: number } | null>(null)

  useEffect(() => {
    api.get('/jobs?limit=50&status=published').then(r => setJobs(r.data.data)).catch(() => {})
    api.get('/jobs?limit=50&status=draft').then(r => setJobs(prev => [...prev, ...r.data.data])).catch(() => {})
  }, [])

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/json': ['.json'], 'application/pdf': ['.pdf'] },
    maxFiles: 1,
  })

  async function handleUpload() {
    if (!file || !selectedJob) { toast.error('Please select a job and a file'); return }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('jobId', selectedJob)
      fd.append('file', file)
      const isPdf = file.name.endsWith('.pdf')
      const endpoint = isPdf ? '/candidates/upload-resume' : '/candidates/upload'
      if (isPdf) {
        fd.append('name', file.name.replace('.pdf', ''))
        fd.append('email', 'unknown@candidate.com')
      }
      const res = await api.post(endpoint, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setResult(res.data.data)
      toast.success('Candidates imported successfully!')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const jobOptions = jobs.map(j => ({ value: j._id, label: `${j.title} (${j.status})` }))

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="page-title">Upload Candidates</h1>
            <p className="text-slate-500 text-sm mt-0.5">Import CVs via CSV, JSON or PDF</p>
          </div>
        </div>

        {result ? (
          <div className="card p-10 text-center">
            <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Import Complete!</h2>
            <p className="text-slate-500 text-sm mb-1">{result.saved} of {result.total} candidates imported successfully.</p>
            <p className="text-xs text-slate-400 mb-6">Duplicates (same email + job) were skipped automatically.</p>
            <div className="flex gap-3 justify-center">
              <Button variant="secondary" onClick={() => setResult(null)}>Upload More</Button>
              <Button onClick={() => router.push('/jobs')}>Go to Jobs</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="card p-6 space-y-4">
              <Select label="Select job *" options={jobOptions} placeholder="Choose a job posting…"
                value={selectedJob} onChange={e => setSelectedJob(e.target.value)} />

              {/* Dropzone */}
              <div>
                <label className="label">Upload file *</label>
                <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                  isDragActive ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'
                }`}>
                  <input {...getInputProps()} />
                  {file ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="w-8 h-8 text-brand-600" />
                      <div className="text-left">
                        <p className="text-sm font-medium text-slate-900">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button type="button" onClick={e => { e.stopPropagation(); setFile(null) }}
                        className="ml-2 p-1 text-slate-400 hover:text-red-500 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className={`w-10 h-10 mx-auto mb-3 ${isDragActive ? 'text-brand-500' : 'text-slate-300'}`} />
                      <p className="text-sm font-medium text-slate-700">
                        {isDragActive ? 'Drop file here' : 'Drag & drop your file here'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">or click to browse</p>
                      <p className="text-xs text-slate-300 mt-3">Supports: CSV, JSON, PDF · Max 10MB</p>
                    </>
                  )}
                </div>
              </div>

              <Button className="w-full" size="lg" loading={uploading} disabled={!file || !selectedJob}
                icon={<Upload className="w-4 h-4" />} onClick={handleUpload}>
                Import Candidates
              </Button>
            </div>

            {/* Format guide */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-700 mb-3">CSV / JSON format guide</h3>
              <div className="bg-slate-950 rounded-lg p-3 text-xs font-mono text-slate-300 overflow-x-auto">
                <p className="text-slate-500 mb-1">// CSV headers:</p>
                <p>name,email,phone,skills,experienceYears,education,currentRole,location</p>
                <p className="text-slate-500 mt-3 mb-1">// JSON array:</p>
                <p>{'[{"name":"Jane","email":"jane@x.com","skills":"Python,SQL","experienceYears":3}]'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
