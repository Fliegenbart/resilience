'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  computeDomainScores,
  computeOverallScore,
  computeTotalCoverage,
  computeTopRisks,
  deriveActionPlan,
  getScoreLabel,
  getScoreColor,
  getScoreBgColor,
  type DomainScore,
  type TopRisk,
  type ActionItem,
} from '@/lib/scoring'
import { questions, DOMAINS, MATURITY_LABELS } from '@/lib/questions'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import {
  Loader2,
  Download,
  Printer,
  AlertTriangle,
  Target,
  ClipboardList,
  TrendingUp,
} from 'lucide-react'

interface Assessment {
  id: string
  companyName: string
  industry: string | null
  createdAt: string
  updatedAt: string
  completedAt: string | null
  domainScores: string | null
  overallScore: number | null
  answers: Array<{ questionId: string; value: number }>
}

export default function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Computed values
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

        // Compute scores from answers
        const answerData = data.answers.map((a) => ({
          questionId: a.questionId,
          value: a.value,
        }))

        const scores = computeDomainScores(answerData)
        setDomainScores(scores)

        const overall = computeOverallScore(scores)
        setOverallScore(overall)

        const coveragePercent = computeTotalCoverage(answerData)
        setCoverage(coveragePercent)

        const risks = computeTopRisks(answerData, 5)
        setTopRisks(risks)

        const actions = deriveActionPlan(risks)
        setActionPlan(actions)

        setIsLoading(false)
      } catch {
        setError('Failed to load results')
        setIsLoading(false)
      }
    }

    loadResults()
  }, [id])

  function handleExportJSON() {
    if (!assessment) return

    const exportData = {
      assessment: {
        id: assessment.id,
        companyName: assessment.companyName,
        industry: assessment.industry,
        createdAt: assessment.createdAt,
        completedAt: assessment.completedAt,
      },
      scores: {
        overall: overallScore,
        label: getScoreLabel(overallScore),
        coverage: coverage,
        domains: domainScores,
      },
      answers: assessment.answers.map((a) => {
        const question = questions.find((q) => q.id === a.questionId)
        return {
          questionId: a.questionId,
          domain: question?.domain,
          question: question?.text,
          maturityLevel: a.value,
          maturityLabel: MATURITY_LABELS.find((m) => m.value === a.value)?.label,
        }
      }),
      topRisks,
      actionPlan,
      exportedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resilience-assessment-${assessment.companyName.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !assessment) {
    return (
      <div className="text-center py-12 space-y-4">
        <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground" />
        <h1 className="text-2xl font-bold">Assessment Not Found</h1>
        <p className="text-muted-foreground">
          {error || "The assessment you're looking for doesn't exist."}
        </p>
        <Button onClick={() => router.push('/start')}>Start New Assessment</Button>
      </div>
    )
  }

  const scoreLabel = getScoreLabel(overallScore)
  const scoreColor = getScoreColor(overallScore)
  const scoreBgColor = getScoreBgColor(overallScore)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Assessment Results</h1>
          <p className="text-muted-foreground">{assessment.companyName}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportJSON}>
            <Download className="mr-2 h-4 w-4" />
            Export JSON
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/results/${id}/print`}>
              <Printer className="mr-2 h-4 w-4" />
              Print View
            </Link>
          </Button>
        </div>
      </div>

      {/* Coverage Warning */}
      {coverage < 100 && (
        <Card className="border-yellow-500/50 bg-yellow-50/50">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800">Incomplete Assessment</p>
                <p className="text-sm text-yellow-700">
                  Only {coverage}% of questions were answered. Results are based on available
                  responses.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Overall Score */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div
              className={`flex items-center justify-center w-32 h-32 rounded-full ${scoreBgColor} shrink-0 mx-auto md:mx-0`}
            >
              <div className="text-center">
                <div className={`text-4xl font-bold ${scoreColor}`}>{Math.round(overallScore)}</div>
                <div className={`text-sm font-medium ${scoreColor}`}>{scoreLabel}</div>
              </div>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="text-xl font-semibold">Overall Resilience Score</h2>
                <p className="text-muted-foreground">
                  {scoreLabel === 'Low' &&
                    'Significant gaps exist in your resilience posture. Immediate action is recommended.'}
                  {scoreLabel === 'Medium' &&
                    'Your organization has a foundation but needs strengthening in key areas.'}
                  {scoreLabel === 'Strong' &&
                    'Good resilience posture. Continue monitoring and improving.'}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span>Low (0-39)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <span>Medium (40-69)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span>Strong (70-100)</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Coverage: {coverage}%</Badge>
                {assessment.industry && (
                  <Badge variant="outline">{assessment.industry}</Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for different views */}
      <Tabs defaultValue="domains" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="domains" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Domain Scores</span>
            <span className="sm:hidden">Domains</span>
          </TabsTrigger>
          <TabsTrigger value="risks" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            <span className="hidden sm:inline">Top Risks</span>
            <span className="sm:hidden">Risks</span>
          </TabsTrigger>
          <TabsTrigger value="actions" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            <span className="hidden sm:inline">Action Plan</span>
            <span className="sm:hidden">Actions</span>
          </TabsTrigger>
        </TabsList>

        {/* Domain Scores Tab */}
        <TabsContent value="domains" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Domain Scores</CardTitle>
              <CardDescription>Performance across each assessment domain</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={domainScores.map((d) => ({
                      name: d.domain.split(' ')[0],
                      fullName: d.domain,
                      score: d.score,
                      coverage: d.coverage,
                    }))}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="text-xs" />
                    <YAxis domain={[0, 100]} className="text-xs" />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-background border rounded-lg p-3 shadow-lg">
                              <p className="font-medium">{data.fullName}</p>
                              <p className="text-sm">Score: {data.score}%</p>
                              <p className="text-sm text-muted-foreground">
                                Coverage: {data.coverage}%
                              </p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                      {domainScores.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.score < 40
                              ? 'hsl(0, 84%, 60%)'
                              : entry.score < 70
                                ? 'hsl(45, 93%, 47%)'
                                : 'hsl(142, 71%, 45%)'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Domain Details */}
          <div className="grid md:grid-cols-2 gap-4">
            {domainScores.map((ds) => (
              <Card key={ds.domain}>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{ds.domain}</h3>
                      <Badge
                        variant={
                          ds.score < 40 ? 'destructive' : ds.score < 70 ? 'secondary' : 'default'
                        }
                      >
                        {Math.round(ds.score)}%
                      </Badge>
                    </div>
                    <Progress value={ds.score} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {ds.answeredCount}/{ds.totalCount} questions answered ({ds.coverage}%
                      coverage)
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Top Risks Tab */}
        <TabsContent value="risks">
          <Card>
            <CardHeader>
              <CardTitle>Top Risks</CardTitle>
              <CardDescription>
                Highest priority areas based on impact and maturity gap
              </CardDescription>
            </CardHeader>
            <CardContent>
              {topRisks.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No risks identified. Complete more of the assessment to see risk analysis.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-2 font-medium">Domain</th>
                        <th className="text-left py-3 px-2 font-medium">Question</th>
                        <th className="text-center py-3 px-2 font-medium">Impact</th>
                        <th className="text-center py-3 px-2 font-medium">Maturity</th>
                        <th className="text-center py-3 px-2 font-medium">Risk Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topRisks.map((risk, index) => (
                        <tr key={risk.questionId} className="border-b last:border-b-0">
                          <td className="py-3 px-2">
                            <Badge variant="outline" className="text-xs">
                              {risk.domain.split(' ')[0]}
                            </Badge>
                          </td>
                          <td className="py-3 px-2">
                            <p className="text-sm">{risk.questionText}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Evidence: {risk.evidenceHint}
                            </p>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <Badge
                              variant={risk.impact >= 4 ? 'destructive' : 'secondary'}
                              className="tabular-nums"
                            >
                              {risk.impact}
                            </Badge>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <span className="text-sm tabular-nums">
                              {MATURITY_LABELS.find((m) => m.value === risk.maturity)?.label}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <Badge
                              variant={
                                risk.riskScore >= 16
                                  ? 'destructive'
                                  : risk.riskScore >= 10
                                    ? 'secondary'
                                    : 'outline'
                              }
                              className="tabular-nums"
                            >
                              {risk.riskScore}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Action Plan Tab */}
        <TabsContent value="actions">
          <Card>
            <CardHeader>
              <CardTitle>Action Plan</CardTitle>
              <CardDescription>Prioritized recommendations by time horizon</CardDescription>
            </CardHeader>
            <CardContent>
              {actionPlan.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No actions generated. Complete more of the assessment to see recommendations.
                </p>
              ) : (
                <div className="space-y-8">
                  {[30, 90, 180].map((horizon) => {
                    const horizonActions = actionPlan.filter((a) => a.horizon === horizon)
                    if (horizonActions.length === 0) return null

                    return (
                      <div key={horizon} className="space-y-4">
                        <h3 className="font-semibold flex items-center gap-2">
                          <Badge variant={horizon === 30 ? 'destructive' : horizon === 90 ? 'secondary' : 'outline'}>
                            {horizon} Days
                          </Badge>
                          {horizon === 30 && 'Immediate Actions'}
                          {horizon === 90 && 'Near-term Actions'}
                          {horizon === 180 && 'Medium-term Actions'}
                        </h3>
                        <div className="space-y-3">
                          {horizonActions.map((action, index) => (
                            <div
                              key={`${action.questionId}-${index}`}
                              className="p-4 border rounded-lg space-y-2"
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="font-medium">{action.action}</p>
                                  <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline" className="text-xs">
                                      {action.domain}
                                    </Badge>
                                    <Badge
                                      variant={
                                        action.priority === 'Critical'
                                          ? 'destructive'
                                          : action.priority === 'High'
                                            ? 'secondary'
                                            : 'outline'
                                      }
                                      className="text-xs"
                                    >
                                      {action.priority}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              <div className="text-sm text-muted-foreground space-y-1">
                                <p>
                                  <strong>Suggested Owner:</strong> {action.suggestedOwner}
                                </p>
                                <p>
                                  <strong>Evidence to Collect:</strong> {action.evidenceToCollect}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
