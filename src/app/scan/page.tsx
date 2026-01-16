'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import { DOMAINS, getQuestionsByDomain, MATURITY_LABELS, type Question } from '@/lib/questions'
import { ArrowLeft, ArrowRight, Check, Loader2, HelpCircle } from 'lucide-react'

interface Answer {
  questionId: string
  value: number
}

function ScanWizardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const assessmentId = searchParams.get('id')

  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<Map<string, number>>(new Map())
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const [error, setError] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [pendingSaves, setPendingSaves] = useState<Map<string, number>>(new Map())

  const currentDomain = DOMAINS[currentStep]
  const domainQuestions = getQuestionsByDomain(currentDomain)
  const totalQuestions = 36
  const answeredCount = answers.size
  const progressPercent = (answeredCount / totalQuestions) * 100

  // Load existing assessment and answers
  useEffect(() => {
    if (!assessmentId) {
      router.push('/start')
      return
    }

    // Store in session storage for resume
    sessionStorage.setItem('currentAssessmentId', assessmentId)

    async function loadAssessment() {
      try {
        const res = await fetch(`/api/assessments/${assessmentId}`)
        if (!res.ok) {
          if (res.status === 404) {
            router.push('/start')
            return
          }
          throw new Error('Failed to load assessment')
        }

        const data = await res.json()
        setCompanyName(data.companyName)

        // Load existing answers into state
        const existingAnswers = new Map<string, number>()
        data.answers.forEach((a: { questionId: string; value: number }) => {
          existingAnswers.set(a.questionId, a.value)
        })
        setAnswers(existingAnswers)

        setIsLoading(false)
      } catch {
        setError('Failed to load assessment')
        setIsLoading(false)
      }
    }

    loadAssessment()
  }, [assessmentId, router])

  // Debounced save function
  const saveAnswer = useCallback(
    async (questionId: string, value: number) => {
      if (!assessmentId) return

      setIsSaving(true)
      try {
        const res = await fetch('/api/answers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assessmentId, questionId, value }),
        })

        if (!res.ok) {
          throw new Error('Failed to save answer')
        }

        // Remove from pending saves on success
        setPendingSaves((prev) => {
          const next = new Map(prev)
          next.delete(questionId)
          return next
        })
      } catch (err) {
        console.error('Error saving answer:', err)
        // Keep in pending saves for retry
      } finally {
        setIsSaving(false)
      }
    },
    [assessmentId]
  )

  // Process pending saves with debounce
  useEffect(() => {
    if (pendingSaves.size === 0) return

    const timeoutId = setTimeout(() => {
      pendingSaves.forEach((value, questionId) => {
        saveAnswer(questionId, value)
      })
    }, 400)

    return () => clearTimeout(timeoutId)
  }, [pendingSaves, saveAnswer])

  function handleAnswerChange(questionId: string, value: number) {
    // Update local state immediately
    setAnswers((prev) => {
      const next = new Map(prev)
      next.set(questionId, value)
      return next
    })

    // Queue for debounced save
    setPendingSaves((prev) => {
      const next = new Map(prev)
      next.set(questionId, value)
      return next
    })
  }

  function handleNext() {
    if (currentStep < DOMAINS.length - 1) {
      setCurrentStep(currentStep + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function handleBack() {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  async function handleFinish() {
    if (!assessmentId) return

    setIsFinishing(true)
    setError('')

    try {
      // Complete the assessment
      const res = await fetch(`/api/assessments/${assessmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ complete: true }),
      })

      if (!res.ok) {
        throw new Error('Failed to complete assessment')
      }

      // Navigate to results
      router.push(`/results/${assessmentId}`)
    } catch {
      setError('Failed to complete assessment. Please try again.')
      setIsFinishing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error && !companyName) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={() => router.push('/start')}>Start New Assessment</Button>
      </div>
    )
  }

  const domainAnsweredCount = domainQuestions.filter((q) => answers.has(q.id)).length
  const isLastStep = currentStep === DOMAINS.length - 1

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Resilience Assessment</h1>
            <p className="text-muted-foreground">{companyName}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
              <Badge variant="secondary">
                {answeredCount}/{totalQuestions} answered
              </Badge>
            </div>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="space-y-1">
          <Progress value={progressPercent} className="h-2" />
          <p className="text-xs text-muted-foreground text-right">
            {Math.round(progressPercent)}% complete
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex gap-1">
        {DOMAINS.map((domain, index) => (
          <button
            key={domain}
            onClick={() => setCurrentStep(index)}
            className={`flex-1 h-2 rounded-full transition-colors ${
              index === currentStep
                ? 'bg-primary'
                : index < currentStep
                  ? 'bg-primary/60'
                  : 'bg-muted'
            }`}
            title={domain}
          />
        ))}
      </div>

      {/* Domain Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="outline" className="mb-2">
                Step {currentStep + 1} of {DOMAINS.length}
              </Badge>
              <CardTitle className="text-xl">{currentDomain}</CardTitle>
              <CardDescription>
                {domainAnsweredCount}/{domainQuestions.length} questions answered
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          {domainQuestions.map((question, qIndex) => (
            <QuestionCard
              key={question.id}
              question={question}
              questionNumber={qIndex + 1}
              value={answers.get(question.id)}
              onChange={(value) => handleAnswerChange(question.id, value)}
            />
          ))}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={handleBack} disabled={currentStep === 0}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="text-sm text-muted-foreground">
          {currentDomain}
        </div>

        {isLastStep ? (
          <Button onClick={handleFinish} disabled={isFinishing}>
            {isFinishing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Finishing...
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Finish
              </>
            )}
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md text-center">
          {error}
        </p>
      )}
    </div>
  )
}

interface QuestionCardProps {
  question: Question
  questionNumber: number
  value: number | undefined
  onChange: (value: number) => void
}

function QuestionCard({ question, questionNumber, value, onChange }: QuestionCardProps) {
  const [showHint, setShowHint] = useState(false)

  return (
    <div className="space-y-4 pb-6 border-b last:border-b-0 last:pb-0">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-4">
          <p className="font-medium">
            <span className="text-muted-foreground mr-2">{questionNumber}.</span>
            {question.text}
          </p>
          <button
            onClick={() => setShowHint(!showHint)}
            className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
            title="Show evidence hint"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>

        {showHint && (
          <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
            <strong>Evidence examples:</strong> {question.evidenceHint}
          </p>
        )}
      </div>

      <RadioGroup
        value={value?.toString()}
        onValueChange={(v) => onChange(parseInt(v, 10))}
        className="grid gap-2"
      >
        {MATURITY_LABELS.map((level) => (
          <label
            key={level.value}
            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
              value === level.value
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-muted/50'
            }`}
          >
            <RadioGroupItem value={level.value.toString()} id={`${question.id}-${level.value}`} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{level.label}</span>
                <Badge variant="secondary" className="text-xs">
                  {level.value}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{level.description}</p>
            </div>
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}

export default function ScanPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <ScanWizardContent />
    </Suspense>
  )
}
