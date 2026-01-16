'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import {
  computeDomainScores,
  computeOverallScore,
  computeTotalCoverage,
  computeTopRisks,
  deriveActionPlan,
  getScoreLabel,
  type DomainScore,
  type TopRisk,
  type ActionItem,
} from '@/lib/scoring'
import { questions, MATURITY_LABELS } from '@/lib/questions'

interface Assessment {
  id: string
  companyName: string
  industry: string | null
  createdAt: string
  completedAt: string | null
  answers: Array<{ questionId: string; value: number }>
}

export default function PrintResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [domainScores, setDomainScores] = useState<DomainScore[]>([])
  const [overallScore, setOverallScore] = useState(0)
  const [coverage, setCoverage] = useState(0)
  const [topRisks, setTopRisks] = useState<TopRisk[]>([])
  const [actionPlan, setActionPlan] = useState<ActionItem[]>([])

  useEffect(() => {
    async function loadResults() {
      try {
        const res = await fetch(`/api/assessments/${id}`)
        if (!res.ok) {
          if (res.status === 404) {
            setError('Assessment not found')
            setIsLoading(false)
            return
          }
          throw new Error('Failed to load results')
        }

        const data: Assessment = await res.json()
        setAssessment(data)

        const answerData = data.answers.map((a) => ({
          questionId: a.questionId,
          value: a.value,
        }))

        const scores = computeDomainScores(answerData)
        setDomainScores(scores)
        setOverallScore(computeOverallScore(scores))
        setCoverage(computeTotalCoverage(answerData))
        setTopRisks(computeTopRisks(answerData, 5))
        setActionPlan(deriveActionPlan(computeTopRisks(answerData, 5)))

        setIsLoading(false)

        // Auto-trigger print dialog after load
        setTimeout(() => window.print(), 500)
      } catch {
        setError('Failed to load results')
        setIsLoading(false)
      }
    }

    loadResults()
  }, [id])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading assessment...</p>
      </div>
    )
  }

  if (error || !assessment) {
    return (
      <div className="text-center py-12">
        <h1 className="text-xl font-bold">Assessment Not Found</h1>
        <p className="text-gray-600 mt-2">{error}</p>
        <button
          onClick={() => router.push('/start')}
          className="mt-4 px-4 py-2 bg-black text-white rounded"
        >
          Start New Assessment
        </button>
      </div>
    )
  }

  const scoreLabel = getScoreLabel(overallScore)

  return (
    <div className="max-w-4xl mx-auto p-8 print:p-4 bg-white">
      <style jsx global>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .page-break {
            page-break-before: always;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="border-b pb-6 mb-6">
        <h1 className="text-3xl font-bold">Resilience Readiness Report</h1>
        <p className="text-xl text-gray-600 mt-1">{assessment.companyName}</p>
        <div className="flex gap-4 mt-2 text-sm text-gray-500">
          <span>
            Generated: {new Date().toLocaleDateString()}
          </span>
          {assessment.industry && <span>Industry: {assessment.industry}</span>}
          <span>Coverage: {coverage}%</span>
        </div>
      </div>

      {/* Executive Summary */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Executive Summary</h2>
        <div className="flex items-start gap-8">
          <div className="text-center">
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center ${
                overallScore < 40
                  ? 'bg-red-100 text-red-700'
                  : overallScore < 70
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-green-100 text-green-700'
              }`}
            >
              <div>
                <div className="text-3xl font-bold">{Math.round(overallScore)}</div>
                <div className="text-sm">{scoreLabel}</div>
              </div>
            </div>
          </div>
          <div className="flex-1">
            <p className="text-gray-700">
              {scoreLabel === 'Low' &&
                'Your organization shows significant gaps in operational resilience. Immediate attention is required in multiple domains to reduce exposure to business disruption.'}
              {scoreLabel === 'Medium' &&
                'Your organization has established foundational resilience capabilities but requires strengthening in key areas. Focus on the top risks identified to improve your posture.'}
              {scoreLabel === 'Strong' &&
                'Your organization demonstrates a solid resilience posture. Continue monitoring and enhancing capabilities to maintain this level of preparedness.'}
            </p>
            {coverage < 100 && (
              <p className="text-yellow-700 mt-2 text-sm">
                Note: This assessment is {coverage}% complete. Results reflect only answered
                questions.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Domain Scores */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Domain Scores</h2>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left">Domain</th>
              <th className="border p-2 text-center w-24">Score</th>
              <th className="border p-2 text-center w-24">Coverage</th>
              <th className="border p-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {domainScores.map((ds) => (
              <tr key={ds.domain}>
                <td className="border p-2 font-medium">{ds.domain}</td>
                <td className="border p-2 text-center">
                  <span
                    className={`inline-block px-2 py-1 rounded ${
                      ds.score < 40
                        ? 'bg-red-100 text-red-700'
                        : ds.score < 70
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {Math.round(ds.score)}%
                  </span>
                </td>
                <td className="border p-2 text-center text-gray-600">
                  {ds.answeredCount}/{ds.totalCount}
                </td>
                <td className="border p-2 text-gray-600">
                  {ds.score < 40 ? 'Needs Attention' : ds.score < 70 ? 'Developing' : 'Strong'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Top Risks */}
      <section className="mb-8 page-break">
        <h2 className="text-xl font-semibold mb-4">Top 5 Risk Areas</h2>
        {topRisks.length === 0 ? (
          <p className="text-gray-500">No risks identified from current responses.</p>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-left">#</th>
                <th className="border p-2 text-left">Domain</th>
                <th className="border p-2 text-left">Risk Area</th>
                <th className="border p-2 text-center">Impact</th>
                <th className="border p-2 text-center">Maturity</th>
                <th className="border p-2 text-center">Risk Score</th>
              </tr>
            </thead>
            <tbody>
              {topRisks.map((risk, index) => (
                <tr key={risk.questionId}>
                  <td className="border p-2">{index + 1}</td>
                  <td className="border p-2">{risk.domain}</td>
                  <td className="border p-2">
                    <p>{risk.questionText}</p>
                    <p className="text-gray-500 text-xs mt-1">Evidence: {risk.evidenceHint}</p>
                  </td>
                  <td className="border p-2 text-center">{risk.impact}</td>
                  <td className="border p-2 text-center">
                    {MATURITY_LABELS.find((m) => m.value === risk.maturity)?.label}
                  </td>
                  <td className="border p-2 text-center">
                    <span
                      className={`px-2 py-1 rounded ${
                        risk.riskScore >= 16
                          ? 'bg-red-100 text-red-700'
                          : risk.riskScore >= 10
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100'
                      }`}
                    >
                      {risk.riskScore}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Action Plan */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Recommended Action Plan</h2>
        {actionPlan.length === 0 ? (
          <p className="text-gray-500">No actions generated from current responses.</p>
        ) : (
          <>
            {[30, 90, 180].map((horizon) => {
              const horizonActions = actionPlan.filter((a) => a.horizon === horizon)
              if (horizonActions.length === 0) return null

              return (
                <div key={horizon} className="mb-6">
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        horizon === 30
                          ? 'bg-red-100 text-red-700'
                          : horizon === 90
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100'
                      }`}
                    >
                      {horizon} Days
                    </span>
                    {horizon === 30 && 'Immediate Priority'}
                    {horizon === 90 && 'Near-term Priority'}
                    {horizon === 180 && 'Medium-term Priority'}
                  </h3>
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border p-2 text-left">Action</th>
                        <th className="border p-2 text-left w-32">Owner</th>
                        <th className="border p-2 text-left">Evidence to Collect</th>
                      </tr>
                    </thead>
                    <tbody>
                      {horizonActions.map((action, index) => (
                        <tr key={`${action.questionId}-${index}`}>
                          <td className="border p-2">
                            <span
                              className={`inline-block px-1 text-xs rounded mr-2 ${
                                action.priority === 'Critical'
                                  ? 'bg-red-100 text-red-700'
                                  : action.priority === 'High'
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : 'bg-gray-100'
                              }`}
                            >
                              {action.priority}
                            </span>
                            {action.action}
                          </td>
                          <td className="border p-2 text-gray-600">{action.suggestedOwner}</td>
                          <td className="border p-2 text-gray-600">{action.evidenceToCollect}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            })}
          </>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t pt-4 text-sm text-gray-500 text-center">
        <p>
          Generated by Resilience Readiness Scanner |{' '}
          {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
        </p>
        <p className="mt-1">
          Assessment ID: {assessment.id}
        </p>
      </footer>

      {/* Print Button (hidden in print) */}
      <div className="no-print fixed bottom-4 right-4 flex gap-2">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 border rounded-lg bg-white shadow hover:bg-gray-50"
        >
          Back to Results
        </button>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-black text-white rounded-lg shadow hover:bg-gray-800"
        >
          Print Report
        </button>
      </div>
    </div>
  )
}
