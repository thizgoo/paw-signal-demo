import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { Query } from 'node-appwrite'
import { db } from '@/server/lib/db'
import { authMiddleware } from './auth'

// Schema definitions
const createPetSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(['dog', 'cat', 'other']),
  breed: z.string().max(100).nullable().optional(),
  age: z.number().min(0).max(50).nullable().optional(),
})

const updatePetSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100).optional(),
  type: z.enum(['dog', 'cat', 'other']).optional(),
  breed: z.string().max(100).nullable().optional(),
  age: z.number().min(0).max(50).nullable().optional(),
  avatarFileId: z.string().nullable().optional(),
})

const deletePetSchema = z.object({
  id: z.string(),
})

const getPetSchema = z.object({
  id: z.string(),
})

// List all pets for current user
export const listPetsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const result = await db.pets.list([
      Query.equal('createdBy', [currentUser.$id]),
      Query.orderDesc('$createdAt'),
    ])

    return { pets: result.rows }
  },
)

// Get a single pet
export const getPetFn = createServerFn({ method: 'GET' })
  .inputValidator(getPetSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const pet = await db.pets.get(data.id)

    // Verify ownership
    if (pet.createdBy !== currentUser.$id) {
      throw new Error('Not found')
    }

    return { pet }
  })

// Create a new pet
export const createPetFn = createServerFn({ method: 'POST' })
  .inputValidator(createPetSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const pet = await db.pets.create({
      name: data.name.trim(),
      type: data.type,
      breed: data.breed?.trim() ?? null,
      age: data.age ?? null,
      avatarFileId: null,
      createdBy: currentUser.$id,
    })

    return { pet }
  })

// Update a pet
export const updatePetFn = createServerFn({ method: 'POST' })
  .inputValidator(updatePetSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify ownership first
    const existingPet = await db.pets.get(data.id)
    if (existingPet.createdBy !== currentUser.$id) {
      throw new Error('Not found')
    }

    const updateData: Record<string, unknown> = {}
    if (data.name !== undefined) updateData.name = data.name.trim()
    if (data.type !== undefined) updateData.type = data.type
    if (data.breed !== undefined) updateData.breed = data.breed?.trim() ?? null
    if (data.age !== undefined) updateData.age = data.age
    if (data.avatarFileId !== undefined)
      updateData.avatarFileId = data.avatarFileId

    const pet = await db.pets.update(data.id, updateData)

    return { pet }
  })

// Delete a pet
export const deletePetFn = createServerFn({ method: 'POST' })
  .inputValidator(deletePetSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify ownership first
    const existingPet = await db.pets.get(data.id)
    if (existingPet.createdBy !== currentUser.$id) {
      throw new Error('Not found')
    }

    await db.pets.delete(data.id)

    return { success: true }
  })
