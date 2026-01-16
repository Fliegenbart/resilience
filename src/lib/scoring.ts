// Scoring logic for resilience readiness assessment

import { questions, DOMAINS, DOMAIN_WEIGHTS, type Domain, type Question } from './questions'

export interface Answer {
  questionId: string
  value: number // 0-4 maturity level
}

export interface DomainScore {
  domain: Domain
  score: number // 0-100
  answeredCount: number
  totalCount: number
  coverage: number // 0-100 percentage
}

export interface TopRisk {
  questionId: string
  domain: Domain
  questionText: string
  impact: number
  maturity: number
  riskScore: number // impact * (4 - maturity)
  evidenceHint: string
}

export interface ActionItem {
  questionId: string
  domain: Domain
  action: string
  horizon: 30 | 90 | 180
  suggestedOwner: string
  evidenceToCollect: string
  priority: 'Critical' | 'High' | 'Medium'
}

// Compute score for each domain (0-100)
// Score = (sum of weighted answers) / (max possible weighted score) * 100
export function computeDomainScores(answers: Answer[]): DomainScore[] {
  const answerMap = new Map(answers.map((a) => [a.questionId, a.value]))

  return DOMAINS.map((domain) => {
    const domainQuestions = questions.filter((q) => q.domain === domain)
    const answeredQuestions = domainQuestions.filter((q) => answerMap.has(q.id))

    if (answeredQuestions.length === 0) {
      return {
        domain,
        score: 0,
        answeredCount: 0,
        totalCount: domainQuestions.length,
        coverage: 0,
      }
    }

    // Calculate weighted score
    let weightedScore = 0
    let maxWeightedScore = 0

    answeredQuestions.forEach((q) => {
      const answer = answerMap.get(q.id)!
      weightedScore += answer * q.weight
      maxWeightedScore += 4 * q.weight // max answer is 4
    })

    const score = maxWeightedScore > 0 ? (weightedScore / maxWeightedScore) * 100 : 0

    return {
      domain,
      score: Math.round(score * 10) / 10,
      answeredCount: answeredQuestions.length,
      totalCount: domainQuestions.length,
      coverage: Math.round((answeredQuestions.length / domainQuestions.length) * 100),
    }
  })
}

// Compute overall score (0-100) using domain weights
export function computeOverallScore(domainScores: DomainScore[]): number {
  let weightedSum = 0
  let totalWeight = 0
  let totalCoverage = 0

  domainScores.forEach((ds) => {
    const weight = DOMAIN_WEIGHTS[ds.domain]
    // Only include domains with some coverage in the weighted calculation
    if (ds.coverage > 0) {
      weightedSum += ds.score * weight
      totalWeight += weight
    }
    totalCoverage += ds.coverage
  })

  if (totalWeight === 0) return 0

  const score = weightedSum / totalWeight
  return Math.round(score * 10) / 10
}

// Compute total coverage percentage across all questions
export function computeTotalCoverage(answers: Answer[]): number {
  const answeredIds = new Set(answers.map((a) => a.questionId))
  return Math.round((answeredIds.size / questions.length) * 100)
}

// Identify top risks: questions with highest risk score = impact * (4 - maturity)
// Lower maturity + higher impact = higher risk
export function computeTopRisks(answers: Answer[], limit: number = 5): TopRisk[] {
  const answerMap = new Map(answers.map((a) => [a.questionId, a.value]))

  const risks: TopRisk[] = questions
    .filter((q) => answerMap.has(q.id))
    .map((q) => {
      const maturity = answerMap.get(q.id)!
      const riskScore = q.impact * (4 - maturity)
      return {
        questionId: q.id,
        domain: q.domain,
        questionText: q.text,
        impact: q.impact,
        maturity,
        riskScore,
        evidenceHint: q.evidenceHint,
      }
    })
    .sort((a, b) => b.riskScore - a.riskScore)

  return risks.slice(0, limit)
}

// Derive action plan from top risks
export function deriveActionPlan(topRisks: TopRisk[]): ActionItem[] {
  return topRisks.map((risk, index) => {
    // Determine horizon based on risk score and position
    let horizon: 30 | 90 | 180
    if (risk.riskScore >= 16 || index < 2) {
      horizon = 30
    } else if (risk.riskScore >= 10 || index < 4) {
      horizon = 90
    } else {
      horizon = 180
    }

    // Determine priority
    let priority: 'Critical' | 'High' | 'Medium'
    if (risk.riskScore >= 16) {
      priority = 'Critical'
    } else if (risk.riskScore >= 10) {
      priority = 'High'
    } else {
      priority = 'Medium'
    }

    // Suggest owner based on domain
    const suggestedOwner = getSuggestedOwner(risk.domain)

    // Generate action text
    const action = generateAction(risk)

    return {
      questionId: risk.questionId,
      domain: risk.domain,
      action,
      horizon,
      suggestedOwner,
      evidenceToCollect: risk.evidenceHint,
      priority,
    }
  })
}

function getSuggestedOwner(domain: Domain): string {
  const ownerMap: Record<Domain, string> = {
    'Governance & Risk': 'Chief Risk Officer / Risk Committee',
    'IT & Cyber': 'CISO / IT Director',
    'BCM & Crisis': 'BCM Manager / COO',
    'Supply Chain': 'Procurement Director / Supply Chain Manager',
    'People & Ops': 'HR Director / Operations Manager',
    'Financial & Regulatory': 'CFO / Compliance Officer',
  }
  return ownerMap[domain]
}

function generateAction(risk: TopRisk): string {
  if (risk.maturity === 0) {
    return `Establish initial capability: ${risk.questionText.replace(/^(Does|Is|Are) (your organization |there )?(have |a )?/i, 'Develop ')}`
  } else if (risk.maturity === 1) {
    return `Formalize and document: ${risk.questionText.replace(/^(Does|Is|Are) (your organization |there )?(have |a )?/i, '')}`
  } else if (risk.maturity === 2) {
    return `Standardize and implement controls: ${risk.questionText.replace(/^(Does|Is|Are) (your organization |there )?(have |a )?/i, '')}`
  } else {
    return `Optimize and continuously improve: ${risk.questionText.replace(/^(Does|Is|Are) (your organization |there )?(have |a )?/i, '')}`
  }
}

// Get score label based on overall score
export function getScoreLabel(score: number): 'Low' | 'Medium' | 'Strong' {
  if (score < 40) return 'Low'
  if (score < 70) return 'Medium'
  return 'Strong'
}

// Get score color class for styling
export function getScoreColor(score: number): string {
  if (score < 40) return 'text-red-600'
  if (score < 70) return 'text-yellow-600'
  return 'text-green-600'
}

export function getScoreBgColor(score: number): string {
  if (score < 40) return 'bg-red-100'
  if (score < 70) return 'bg-yellow-100'
  return 'bg-green-100'
}

// Sanity checks
if (typeof require !== 'undefined' && require.main === module) {
  console.log('Running scoring sanity checks...')

  // Test with sample answers
  const sampleAnswers: Answer[] = [
    { questionId: 'gov-1', value: 3 },
    { questionId: 'gov-2', value: 2 },
    { questionId: 'gov-3', value: 4 },
    { questionId: 'it-1', value: 1 },
    { questionId: 'it-2', value: 0 },
    { questionId: 'bcm-1', value: 2 },
  ]

  const domainScores = computeDomainScores(sampleAnswers)
  console.log('Domain scores:', domainScores)

  const overallScore = computeOverallScore(domainScores)
  console.log('Overall score:', overallScore)
  console.assert(overallScore >= 0 && overallScore <= 100, 'Overall score out of range')

  const coverage = computeTotalCoverage(sampleAnswers)
  console.log('Coverage:', coverage, '%')
  console.assert(coverage >= 0 && coverage <= 100, 'Coverage out of range')

  const topRisks = computeTopRisks(sampleAnswers)
  console.log('Top risks:', topRisks)
  console.assert(topRisks.length <= 5, 'Too many top risks')

  const actionPlan = deriveActionPlan(topRisks)
  console.log('Action plan:', actionPlan)
  console.assert(actionPlan.length === topRisks.length, 'Action plan length mismatch')

  // Test edge cases
  const emptyScores = computeDomainScores([])
  console.assert(
    emptyScores.every((s) => s.score === 0),
    'Empty answers should give 0 scores'
  )

  const perfectAnswers: Answer[] = questions.map((q) => ({ questionId: q.id, value: 4 }))
  const perfectScores = computeDomainScores(perfectAnswers)
  const perfectOverall = computeOverallScore(perfectScores)
  console.assert(perfectOverall === 100, `Perfect answers should give 100, got ${perfectOverall}`)

  console.log('All scoring sanity checks passed!')
}
