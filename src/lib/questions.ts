// Source of truth for all assessment questions
// 36 questions across 6 domains (6 questions per domain)

export const DOMAINS = [
  'Governance & Risk',
  'IT & Cyber',
  'BCM & Crisis',
  'Supply Chain',
  'People & Ops',
  'Financial & Regulatory',
] as const

export type Domain = (typeof DOMAINS)[number]

export const DOMAIN_WEIGHTS: Record<Domain, number> = {
  'Governance & Risk': 1.2,
  'IT & Cyber': 1.3,
  'BCM & Crisis': 1.1,
  'Supply Chain': 1.0,
  'People & Ops': 0.9,
  'Financial & Regulatory': 1.0,
}

export const MATURITY_LABELS = [
  { value: 0, label: 'Not Started', description: 'No capability or awareness' },
  { value: 1, label: 'Initial', description: 'Ad-hoc, reactive approach' },
  { value: 2, label: 'Developing', description: 'Basic processes in place' },
  { value: 3, label: 'Defined', description: 'Documented and standardized' },
  { value: 4, label: 'Managed', description: 'Measured, tested, and continuously improved' },
] as const

export interface Question {
  id: string
  domain: Domain
  text: string
  weight: number // 1-3: relative importance within domain
  impact: number // 1-5: potential business impact if inadequate
  evidenceHint: string
  order: number // global order for display
}

export const questions: Question[] = [
  // ========================================
  // GOVERNANCE & RISK (Domain 1)
  // ========================================
  {
    id: 'gov-1',
    domain: 'Governance & Risk',
    text: 'Does your organization have a formal enterprise risk management (ERM) framework?',
    weight: 3,
    impact: 5,
    evidenceHint: 'ERM policy document, risk register, board risk committee charter',
    order: 1,
  },
  {
    id: 'gov-2',
    domain: 'Governance & Risk',
    text: 'Is there executive-level accountability for resilience and risk management?',
    weight: 3,
    impact: 4,
    evidenceHint: 'Organizational chart, role descriptions, board meeting minutes',
    order: 2,
  },
  {
    id: 'gov-3',
    domain: 'Governance & Risk',
    text: 'Are risk assessments conducted regularly and documented?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Risk assessment reports, assessment schedule, methodology documents',
    order: 3,
  },
  {
    id: 'gov-4',
    domain: 'Governance & Risk',
    text: 'Is there a formal process for tracking and reporting on risk mitigation actions?',
    weight: 2,
    impact: 3,
    evidenceHint: 'Risk treatment plans, status reports, KRI dashboards',
    order: 4,
  },
  {
    id: 'gov-5',
    domain: 'Governance & Risk',
    text: 'Does the organization maintain a current business impact analysis (BIA)?',
    weight: 2,
    impact: 4,
    evidenceHint: 'BIA documentation, critical function inventory, RTO/RPO definitions',
    order: 5,
  },
  {
    id: 'gov-6',
    domain: 'Governance & Risk',
    text: 'Are resilience objectives integrated into strategic planning?',
    weight: 1,
    impact: 3,
    evidenceHint: 'Strategic plan references, budget allocations, KPIs',
    order: 6,
  },

  // ========================================
  // IT & CYBER (Domain 2)
  // ========================================
  {
    id: 'it-1',
    domain: 'IT & Cyber',
    text: 'Is there a documented cybersecurity policy aligned with a recognized framework (e.g., NIST, ISO 27001)?',
    weight: 3,
    impact: 5,
    evidenceHint: 'Cybersecurity policy, framework mapping document, certification',
    order: 7,
  },
  {
    id: 'it-2',
    domain: 'IT & Cyber',
    text: 'Are critical systems backed up regularly with tested recovery procedures?',
    weight: 3,
    impact: 5,
    evidenceHint: 'Backup schedules, recovery test results, backup monitoring reports',
    order: 8,
  },
  {
    id: 'it-3',
    domain: 'IT & Cyber',
    text: 'Is there an incident response plan specifically for cyber events?',
    weight: 3,
    impact: 5,
    evidenceHint: 'Cyber incident response plan, playbooks, tabletop exercise reports',
    order: 9,
  },
  {
    id: 'it-4',
    domain: 'IT & Cyber',
    text: 'Are vulnerability assessments and penetration tests conducted regularly?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Vulnerability scan reports, pentest results, remediation tracking',
    order: 10,
  },
  {
    id: 'it-5',
    domain: 'IT & Cyber',
    text: 'Is multi-factor authentication enforced for critical systems and remote access?',
    weight: 2,
    impact: 4,
    evidenceHint: 'MFA configuration evidence, access policy, system audit logs',
    order: 11,
  },
  {
    id: 'it-6',
    domain: 'IT & Cyber',
    text: 'Is there a disaster recovery plan for IT systems with defined RTOs/RPOs?',
    weight: 2,
    impact: 4,
    evidenceHint: 'DR plan document, RTO/RPO matrix, DR test results',
    order: 12,
  },

  // ========================================
  // BCM & CRISIS (Domain 3)
  // ========================================
  {
    id: 'bcm-1',
    domain: 'BCM & Crisis',
    text: 'Does the organization have documented business continuity plans for critical functions?',
    weight: 3,
    impact: 5,
    evidenceHint: 'BC plans, critical function list, plan ownership assignments',
    order: 13,
  },
  {
    id: 'bcm-2',
    domain: 'BCM & Crisis',
    text: 'Are BC plans tested at least annually through exercises or simulations?',
    weight: 3,
    impact: 4,
    evidenceHint: 'Exercise schedules, after-action reports, improvement tracking',
    order: 14,
  },
  {
    id: 'bcm-3',
    domain: 'BCM & Crisis',
    text: 'Is there a crisis management team with defined roles and escalation procedures?',
    weight: 3,
    impact: 5,
    evidenceHint: 'Crisis team roster, escalation matrix, contact lists',
    order: 15,
  },
  {
    id: 'bcm-4',
    domain: 'BCM & Crisis',
    text: 'Are crisis communication protocols established for internal and external stakeholders?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Communication plan, stakeholder matrix, message templates',
    order: 16,
  },
  {
    id: 'bcm-5',
    domain: 'BCM & Crisis',
    text: 'Is there a process for post-incident review and lessons learned?',
    weight: 2,
    impact: 3,
    evidenceHint: 'Post-incident review reports, improvement action logs',
    order: 17,
  },
  {
    id: 'bcm-6',
    domain: 'BCM & Crisis',
    text: 'Are alternate work arrangements (remote work, alternate sites) documented and tested?',
    weight: 1,
    impact: 3,
    evidenceHint: 'Remote work policy, alternate site agreements, test records',
    order: 18,
  },

  // ========================================
  // SUPPLY CHAIN (Domain 4)
  // ========================================
  {
    id: 'sc-1',
    domain: 'Supply Chain',
    text: 'Is there a formal process for identifying and assessing critical suppliers/vendors?',
    weight: 3,
    impact: 4,
    evidenceHint: 'Supplier criticality assessment, vendor register, tiering methodology',
    order: 19,
  },
  {
    id: 'sc-2',
    domain: 'Supply Chain',
    text: 'Are resilience requirements included in contracts with critical suppliers?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Contract clauses, SLA requirements, right-to-audit provisions',
    order: 20,
  },
  {
    id: 'sc-3',
    domain: 'Supply Chain',
    text: 'Is supplier business continuity capability regularly assessed or audited?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Supplier BC questionnaires, audit reports, risk assessments',
    order: 21,
  },
  {
    id: 'sc-4',
    domain: 'Supply Chain',
    text: 'Are contingency plans in place for critical supplier failures?',
    weight: 3,
    impact: 5,
    evidenceHint: 'Alternate supplier list, switching procedures, inventory buffers',
    order: 22,
  },
  {
    id: 'sc-5',
    domain: 'Supply Chain',
    text: 'Is there visibility into tier-2 and tier-3 supplier dependencies?',
    weight: 1,
    impact: 3,
    evidenceHint: 'Supply chain mapping, dependency analysis, concentration reports',
    order: 23,
  },
  {
    id: 'sc-6',
    domain: 'Supply Chain',
    text: 'Are supplier incidents tracked and analyzed for patterns?',
    weight: 1,
    impact: 2,
    evidenceHint: 'Incident logs, trend analysis reports, supplier scorecards',
    order: 24,
  },

  // ========================================
  // PEOPLE & OPS (Domain 5)
  // ========================================
  {
    id: 'po-1',
    domain: 'People & Ops',
    text: 'Are key person dependencies identified with succession or backup arrangements?',
    weight: 3,
    impact: 4,
    evidenceHint: 'Key person analysis, succession plans, cross-training records',
    order: 25,
  },
  {
    id: 'po-2',
    domain: 'People & Ops',
    text: 'Is there a formal employee health and safety program?',
    weight: 2,
    impact: 4,
    evidenceHint: 'H&S policy, incident reports, training records, compliance audits',
    order: 26,
  },
  {
    id: 'po-3',
    domain: 'People & Ops',
    text: 'Are employees trained on emergency procedures and business continuity?',
    weight: 2,
    impact: 3,
    evidenceHint: 'Training curriculum, attendance records, awareness campaigns',
    order: 27,
  },
  {
    id: 'po-4',
    domain: 'People & Ops',
    text: 'Is there a documented process for managing workforce disruptions (strikes, mass absences)?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Workforce continuity plan, contingent staffing agreements',
    order: 28,
  },
  {
    id: 'po-5',
    domain: 'People & Ops',
    text: 'Are operational procedures documented for critical processes?',
    weight: 2,
    impact: 3,
    evidenceHint: 'Standard operating procedures, process maps, work instructions',
    order: 29,
  },
  {
    id: 'po-6',
    domain: 'People & Ops',
    text: 'Is there a process for capturing and transferring institutional knowledge?',
    weight: 1,
    impact: 2,
    evidenceHint: 'Knowledge base, documentation standards, handover procedures',
    order: 30,
  },

  // ========================================
  // FINANCIAL & REGULATORY (Domain 6)
  // ========================================
  {
    id: 'fr-1',
    domain: 'Financial & Regulatory',
    text: 'Does the organization maintain adequate insurance coverage for business interruption?',
    weight: 3,
    impact: 5,
    evidenceHint: 'Insurance policies, coverage analysis, claims history',
    order: 31,
  },
  {
    id: 'fr-2',
    domain: 'Financial & Regulatory',
    text: 'Is there a financial contingency fund or credit facility for emergencies?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Financial reserves documentation, credit facility agreements',
    order: 32,
  },
  {
    id: 'fr-3',
    domain: 'Financial & Regulatory',
    text: 'Are regulatory compliance requirements for resilience identified and tracked?',
    weight: 3,
    impact: 5,
    evidenceHint: 'Regulatory inventory, compliance tracking, audit findings',
    order: 33,
  },
  {
    id: 'fr-4',
    domain: 'Financial & Regulatory',
    text: 'Is there a process for monitoring changes in regulatory requirements?',
    weight: 2,
    impact: 3,
    evidenceHint: 'Regulatory monitoring process, change assessment records',
    order: 34,
  },
  {
    id: 'fr-5',
    domain: 'Financial & Regulatory',
    text: 'Are financial controls in place to prevent fraud and ensure integrity during disruptions?',
    weight: 2,
    impact: 4,
    evidenceHint: 'Control documentation, segregation of duties matrix, audit reports',
    order: 35,
  },
  {
    id: 'fr-6',
    domain: 'Financial & Regulatory',
    text: 'Is there regular reporting to the board/leadership on resilience posture and compliance?',
    weight: 1,
    impact: 3,
    evidenceHint: 'Board reports, dashboard samples, meeting minutes',
    order: 36,
  },
]

// Helper function to get questions by domain
export function getQuestionsByDomain(domain: Domain): Question[] {
  return questions.filter((q) => q.domain === domain).sort((a, b) => a.order - b.order)
}

// Helper function to get all domains with their questions
export function getQuestionsGroupedByDomain(): Record<Domain, Question[]> {
  return DOMAINS.reduce(
    (acc, domain) => {
      acc[domain] = getQuestionsByDomain(domain)
      return acc
    },
    {} as Record<Domain, Question[]>
  )
}

// Sanity checks - these serve as basic unit tests
// Run with: npx ts-node --esm src/lib/questions.ts
if (typeof require !== 'undefined' && require.main === module) {
  console.log('Running sanity checks...')

  // Check total question count
  console.assert(questions.length === 36, `Expected 36 questions, got ${questions.length}`)

  // Check each domain has exactly 6 questions
  DOMAINS.forEach((domain) => {
    const domainQuestions = getQuestionsByDomain(domain)
    console.assert(
      domainQuestions.length === 6,
      `Expected 6 questions for ${domain}, got ${domainQuestions.length}`
    )
  })

  // Check all questions have valid weights (1-3) and impacts (1-5)
  questions.forEach((q) => {
    console.assert(q.weight >= 1 && q.weight <= 3, `Invalid weight for ${q.id}: ${q.weight}`)
    console.assert(q.impact >= 1 && q.impact <= 5, `Invalid impact for ${q.id}: ${q.impact}`)
  })

  // Check all IDs are unique
  const ids = questions.map((q) => q.id)
  const uniqueIds = new Set(ids)
  console.assert(ids.length === uniqueIds.size, 'Duplicate question IDs found')

  // Check order is unique and sequential
  const orders = questions.map((q) => q.order).sort((a, b) => a - b)
  for (let i = 0; i < orders.length; i++) {
    console.assert(orders[i] === i + 1, `Order gap or duplicate at position ${i + 1}`)
  }

  console.log('All sanity checks passed!')
}
