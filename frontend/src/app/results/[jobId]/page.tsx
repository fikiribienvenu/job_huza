'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, ChevronDown, ChevronUp, Trophy, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Badge, Spinner, Card } from '@/components/ui/index'
import { ScreeningResult, CandidateScore, Job } from '@/types/index'
import { scoreBg, recommendationLabel, getErrorMessage } from '@/lib/utils'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function ResultsPage() {
  const { jobId } = useParams()
  const router = useRouter()
  const [job, setJob] = useState<Job | null>(null)
  const [result, setResult] = useState<ScreeningResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    api.get(`/screen/${jobId}/results`)
      .then(r => { setJob(r.data.data.job); setResult(r.data.data.result) })
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [jobId])

  function recBadge(rec: string) {
    const map: Record<string, any> = { strong_yes: 'green', yes: 'blue', maybe: 'yellow', no: 'red' }
    return <Badge variant={map[rec] || 'gray'}>{recommendationLabel(rec)}</Badge>
  }

  function ScoreBar({ label, value }: { label: string; value: number }) {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">{label}</span>
          <span className={`font-semibold ${value >= 70 ? 'text-emerald-600' : value >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{value}</span>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${value >= 70 ? 'bg-emerald-500' : value >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
            style={{ width: `${value}%` }}
          />
        </div>
      </div>
    )
  }

  if (loading) return <DashboardLayout><div className="flex justify-center py-20"><Spinner size="lg" /></div></DashboardLayout>

  if (!result || result.status !== 'completed') {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto text-center py-20">
          <Trophy className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-700 mb-2">
            {result?.status === 'processing' ? 'Screening in progress…' : 'No results yet'}
          </h2>
          <p className="text-sm text-slate-400">
            {result?.status === 'processing'
              ? 'Gemini AI is analyzing your candidates. This usually takes 30–60 seconds.'
              : 'Run AI screening from the job detail page to see ranked candidates here.'}
          </p>
        </div>
      </DashboardLayout>
    )
  }

  const scores = result.scores

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4 flex-wrap">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1">
            <h1 className="page-title">Screening Results</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {job?.title} · {scores.length} candidates ranked by Gemini AI
            </p>
          </div>
          <Badge variant="green">{scores.length} candidates</Badge>
        </div>

        {/* Top 3 */}
        {scores.length >= 3 && (
          <div className="grid grid-cols-3 gap-3">
            {[1, 0, 2].map((rankIdx, col) => {
              const s = scores[rankIdx]
              if (!s) return null
              const medals = ['🥇', '🥈', '🥉']
              const medalIdx = col === 0 ? 1 : col === 1 ? 0 : 2
              return (
                <div key={s.candidateId} className={`card p-4 text-center ${rankIdx === 0 ? 'ring-2 ring-amber-400 shadow-md' : ''}`}>
                  <div className="text-2xl mb-1">{medals[medalIdx]}</div>
                  <p className="text-xs text-slate-500 mb-1">#{s.rank}</p>
                  <p className="text-sm font-semibold text-slate-900 truncate">{s.name}</p>
                  <div className={`inline-flex items-center gap-1 mt-2 px-2.5 py-1 rounded-full text-xs font-bold border ${scoreBg(s.overallScore)}`}>
                    {s.overallScore}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Full ranked list */}
        <div className="space-y-2">
          {scores.map((s: CandidateScore) => (
            <div key={s.candidateId} className="card overflow-hidden">
              <button
                className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(expanded === s.candidateId ? null : s.candidateId)}
              >
                <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                  {s.rank}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.email}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {recBadge(s.recommendation)}
                  <div className={`px-2.5 py-1 rounded-full text-sm font-bold border ${scoreBg(s.overallScore)}`}>
                    {s.overallScore}
                  </div>
                  {expanded === s.candidateId ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </button>

              {expanded === s.candidateId && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-4 animate-fade-in">
                  <div className="grid grid-cols-3 gap-3">
                    <ScoreBar label="Skills match" value={s.skillsScore} />
                    <ScoreBar label="Experience" value={s.experienceScore} />
                    <ScoreBar label="Education" value={s.educationScore} />
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.explanation}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {s.strengths.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 mb-2">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                          <p className="text-xs font-semibold text-emerald-700">Strengths</p>
                        </div>
                        <ul className="space-y-1">
                          {s.strengths.map((st, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                              <span className="text-emerald-500 mt-0.5">✓</span>{st}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {s.gaps.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 mb-2">
                          <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                          <p className="text-xs font-semibold text-red-600">Gaps</p>
                        </div>
                        <ul className="space-y-1">
                          {s.gaps.map((g, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                              <span className="text-red-400 mt-0.5">✗</span>{g}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {s.gaps.length === 0 && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Minus className="w-3.5 h-3.5" /> No significant gaps identified
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
