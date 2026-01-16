import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Create a new assessment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { companyName, industry } = body

    if (!companyName || typeof companyName !== 'string') {
      return NextResponse.json({ error: 'Company name is required' }, { status: 400 })
    }

    const assessment = await prisma.assessment.create({
      data: {
        companyName: companyName.trim(),
        industry: industry || null,
      },
    })

    return NextResponse.json(assessment)
  } catch (error) {
    console.error('Error creating assessment:', error)
    return NextResponse.json({ error: 'Failed to create assessment' }, { status: 500 })
  }
}

// Get all assessments (for potential future use)
export async function GET() {
  try {
    const assessments = await prisma.assessment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    return NextResponse.json(assessments)
  } catch (error) {
    console.error('Error fetching assessments:', error)
    return NextResponse.json({ error: 'Failed to fetch assessments' }, { status: 500 })
  }
}
