import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '../lib/db'
import { authMiddleware } from './auth'
import { Query } from 'node-appwrite'

/**
 * Submit a suggestion
 */
const submitSuggestionSchema = z.object({
  suggestion: z.string().min(1, 'Please enter a suggestion').max(1000),
  category: z.enum(['feature', 'improvement', 'bug', 'other']).optional(),
})

export const submitSuggestionFn = createServerFn({ method: 'POST' })
  .inputValidator(submitSuggestionSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const suggestion = await db.suggestions.create({
      createdBy: currentUser.$id,
      userEmail: currentUser.email,
      suggestion: data.suggestion.trim(),
      category: data.category ?? null,
      timestamp: Date.now(),
    })

    return { suggestion }
  })

/**
 * Get all suggestions (admin only)
 */
export const getAllSuggestionsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const suggestions = await db.suggestions.list([
      Query.orderDesc('timestamp'),
      Query.limit(100),
    ])

    return {
      suggestions: suggestions.rows.map((row) => ({
        id: row.$id,
        userEmail: row.userEmail,
        suggestion: row.suggestion,
        category: row.category,
        timestamp: row.timestamp,
      })),
      total: suggestions.total,
    }
  },
)

/**
 * Submit interest for future updates
 */
const submitInterestSchema = z.object({
  email: z.string().email('Please enter a valid email').optional(),
  phone: z.string().min(10, 'Please enter a valid phone number').optional(),
  preferredContact: z.enum(['email', 'phone']),
})

export const submitInterestFn = createServerFn({ method: 'POST' })
  .inputValidator(submitInterestSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Validate that the preferred contact method has a value
    if (data.preferredContact === 'email' && !data.email) {
      throw new Error(
        'Email is required when email is the preferred contact method',
      )
    }
    if (data.preferredContact === 'phone' && !data.phone) {
      throw new Error(
        'Phone is required when phone is the preferred contact method',
      )
    }

    const interest = await db.interestedUsers.create({
      createdBy: currentUser.$id,
      email: data.email ?? null,
      phone: data.phone ?? null,
      preferredContact: data.preferredContact,
      timestamp: Date.now(),
    })

    return { interest }
  })

/**
 * Get all interested users (admin only)
 */
export const getAllInterestedUsersFn = createServerFn({
  method: 'GET',
}).handler(async () => {
  const { currentUser } = await authMiddleware()
  if (!currentUser) throw new Error('Unauthorized')

  const interestedUsers = await db.interestedUsers.list([
    Query.orderDesc('timestamp'),
    Query.limit(100),
  ])

  return {
    interestedUsers: interestedUsers.rows.map((row) => ({
      id: row.$id,
      email: row.email,
      phone: row.phone,
      preferredContact: row.preferredContact,
      timestamp: row.timestamp,
    })),
    total: interestedUsers.total,
  }
})
