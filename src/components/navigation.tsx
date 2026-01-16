'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Shield } from 'lucide-react'

export function Navigation() {
  const pathname = usePathname()
  const isPrintView = pathname?.includes('/print')
  const [assessmentId, setAssessmentId] = useState<string | null>(null)

  useEffect(() => {
    // Check session storage for existing assessment
    const storedId = sessionStorage.getItem('currentAssessmentId')
    setAssessmentId(storedId)

    // Listen for storage changes
    const handleStorageChange = () => {
      setAssessmentId(sessionStorage.getItem('currentAssessmentId'))
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  // Re-check on pathname change (navigation)
  useEffect(() => {
    const storedId = sessionStorage.getItem('currentAssessmentId')
    setAssessmentId(storedId)
  }, [pathname])

  // Hide navigation on print view
  if (isPrintView) return null

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex h-14 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Shield className="h-5 w-5" />
            <span>Resilience Scanner</span>
          </Link>

          <div className="flex items-center gap-2">
            {assessmentId && !pathname?.includes('/scan') && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/scan?id=${assessmentId}`}>Resume</Link>
              </Button>
            )}
            <Button asChild size="sm">
              <Link href="/start">New Scan</Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
