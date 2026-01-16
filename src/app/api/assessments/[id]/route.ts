import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { computeDomainScores, computeOverallScore } from '@/lib/scoring'

// Get a specific assessment with answers
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const assessment = await prisma.assessment.findUnique({
      where: { id },
      include: {
        answers: true,
      },
    })

    if (!assessment) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 })
    }

    return NextResponse.json(assessment)
  } catch (error) {
    console.error('Error fetching assessment:', error)
    return NextResponse.json({ error: 'Failed to fetch assessment' }, { status: 500 })
  }
}

// Complete an assessment (compute and store scores)
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { complete } = body

    const assessment = await prisma.assessment.findUnique({
      where: { id },
      include: {
        answers: true,
      },
    })

    if (!assessment) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 })
    }

    // If completing, compute and store scores
    if (complete) {
      const answerData = assessment.answers.map((a) => ({
        questionId: a.questionId,
        value: a.value,
      }))

      const domainScores = computeDomainScores(answerData)
      const overallScore = computeOverallScore(domainScores)

      const updatedAssessment = await prisma.assessment.update({
        where: { id },
        data: {
          completedAt: new Date(),
          domainScores: JSON.stringify(domainScores),
          overallScore,
        },
        include: {
          answers: true,
        },
      })

      return NextResponse.json(updatedAssessment)
    }

    return NextResponse.json(assessment)
  } catch (error) {
    console.error('Error updating assessment:', error)
    return NextResponse.json({ error: 'Failed to update assessment' }, { status: 500 })
  }
}
