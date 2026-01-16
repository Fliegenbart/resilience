import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Upsert an answer (create or update)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { assessmentId, questionId, value } = body

    if (!assessmentId || !questionId || typeof value !== 'number') {
      return NextResponse.json(
        { error: 'assessmentId, questionId, and value are required' },
        { status: 400 }
      )
    }

    if (value < 0 || value > 4) {
      return NextResponse.json({ error: 'Value must be between 0 and 4' }, { status: 400 })
    }

    // Verify assessment exists
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
    })

    if (!assessment) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 })
    }

    // Verify question exists
    const question = await prisma.question.findUnique({
      where: { id: questionId },
    })

    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    }

    // Upsert the answer
    const answer = await prisma.answer.upsert({
      where: {
        assessmentId_questionId: {
          assessmentId,
          questionId,
        },
      },
      update: {
        value,
      },
      create: {
        assessmentId,
        questionId,
        value,
      },
    })

    // Update assessment's updatedAt
    await prisma.assessment.update({
      where: { id: assessmentId },
      data: { updatedAt: new Date() },
    })

    return NextResponse.json(answer)
  } catch (error) {
    console.error('Error saving answer:', error)
    return NextResponse.json({ error: 'Failed to save answer' }, { status: 500 })
  }
}

// Batch upsert answers
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { assessmentId, answers } = body

    if (!assessmentId || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: 'assessmentId and answers array are required' },
        { status: 400 }
      )
    }

    // Verify assessment exists
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
    })

    if (!assessment) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 })
    }

    // Upsert all answers in a transaction
    const results = await prisma.$transaction(
      answers.map((answer: { questionId: string; value: number }) =>
        prisma.answer.upsert({
          where: {
            assessmentId_questionId: {
              assessmentId,
              questionId: answer.questionId,
            },
          },
          update: {
            value: answer.value,
          },
          create: {
            assessmentId,
            questionId: answer.questionId,
            value: answer.value,
          },
        })
      )
    )

    // Update assessment's updatedAt
    await prisma.assessment.update({
      where: { id: assessmentId },
      data: { updatedAt: new Date() },
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error('Error saving answers:', error)
    return NextResponse.json({ error: 'Failed to save answers' }, { status: 500 })
  }
}
