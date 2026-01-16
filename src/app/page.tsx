import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DOMAINS } from '@/lib/questions'
import {
  Shield,
  Server,
  AlertTriangle,
  Truck,
  Users,
  Building2,
  ArrowRight,
  Clock,
  Target,
  FileText,
} from 'lucide-react'

const domainIcons: Record<string, React.ReactNode> = {
  'Governance & Risk': <Shield className="h-5 w-5" />,
  'IT & Cyber': <Server className="h-5 w-5" />,
  'BCM & Crisis': <AlertTriangle className="h-5 w-5" />,
  'Supply Chain': <Truck className="h-5 w-5" />,
  'People & Ops': <Users className="h-5 w-5" />,
  'Financial & Regulatory': <Building2 className="h-5 w-5" />,
}

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-8">
        <Badge variant="secondary" className="text-sm">
          Free Assessment Tool
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Resilience Readiness Scanner
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Assess your organization&apos;s operational resilience across 6 critical domains.
          Identify risks, benchmark maturity, and get actionable recommendations.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Button asChild size="lg">
            <Link href="/start">
              Start Assessment
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <Clock className="h-8 w-8 mb-2 text-primary" />
            <CardTitle className="text-lg">15-20 Minutes</CardTitle>
            <CardDescription>
              Complete the assessment at your own pace. Your progress is automatically saved.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Target className="h-8 w-8 mb-2 text-primary" />
            <CardTitle className="text-lg">36 Questions</CardTitle>
            <CardDescription>
              Comprehensive coverage across governance, IT, operations, supply chain, and more.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <FileText className="h-8 w-8 mb-2 text-primary" />
            <CardTitle className="text-lg">Instant Report</CardTitle>
            <CardDescription>
              Get detailed scores, risk analysis, and a prioritized action plan immediately.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>

      {/* Domains */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Assessment Domains</h2>
          <p className="text-muted-foreground mt-2">
            We evaluate your resilience posture across these key areas
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DOMAINS.map((domain) => (
            <Card key={domain} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    {domainIcons[domain]}
                  </div>
                  <CardTitle className="text-base">{domain}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {getDomainDescription(domain)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-8 space-y-4">
        <h2 className="text-2xl font-semibold">Ready to assess your resilience?</h2>
        <p className="text-muted-foreground">
          No sign-up required. Your data stays in your browser.
        </p>
        <Button asChild size="lg">
          <Link href="/start">
            Begin Now
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </section>
    </div>
  )
}

function getDomainDescription(domain: string): string {
  const descriptions: Record<string, string> = {
    'Governance & Risk':
      'Enterprise risk management frameworks, accountability structures, and strategic integration.',
    'IT & Cyber':
      'Cybersecurity policies, backup procedures, incident response, and disaster recovery capabilities.',
    'BCM & Crisis':
      'Business continuity plans, crisis management teams, and organizational preparedness.',
    'Supply Chain':
      'Supplier risk assessment, contingency planning, and supply chain visibility.',
    'People & Ops':
      'Key person dependencies, workforce continuity, and operational documentation.',
    'Financial & Regulatory':
      'Insurance coverage, financial reserves, and regulatory compliance tracking.',
  }
  return descriptions[domain] || ''
}
