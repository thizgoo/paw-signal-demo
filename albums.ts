import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '../lib/db'
import { authMiddleware } from './auth'
import { Query } from 'node-appwrite'

/**
 * Create a new album
 */
const createAlbumSchema = z.object({
  petId: z.string().min(1),
  title: z.string().min(1).max(255),
  description: z.string().max(1000).nullable().optional(),
  signalIds: z.array(z.string()).nullable().optional(),
  coverImageFileId: z.string().nullable().optional(),
})

export const createAlbumFn = createServerFn({ method: 'POST' })
  .inputValidator(createAlbumSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const album = await db.albums.create({
      createdBy: currentUser.$id,
      petId: data.petId,
      title: data.title.trim(),
      description: data.description?.trim() || null,
      signalIds: data.signalIds || null,
      coverImageFileId: data.coverImageFileId || null,
      timestamp: Date.now(),
    })

    return { album }
  })

/**
 * List albums for a specific pet
 */
const listAlbumsSchema = z.object({
  petId: z.string().optional(),
})

export const listAlbumsFn = createServerFn({ method: 'GET' })
  .inputValidator(listAlbumsSchema.optional())
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const queries = [
      Query.equal('createdBy', [currentUser.$id]),
      Query.orderDesc('timestamp'),
    ]

    if (data?.petId) {
      queries.push(Query.equal('petId', [data.petId]))
    }

    const result = await db.albums.list(queries)

    return {
      albums: result.rows,
      total: result.total,
    }
  })

/**
 * Get a single album
 */
const getAlbumSchema = z.object({
  id: z.string(),
})

export const getAlbumFn = createServerFn({ method: 'GET' })
  .inputValidator(getAlbumSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const album = await db.albums.get(data.id)

    if (album.createdBy !== currentUser.$id) {
      throw new Error('Unauthorized')
    }

    return { album }
  })

/**
 * Update an album
 */
const updateAlbumSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).nullable().optional(),
  signalIds: z.array(z.string()).nullable().optional(),
  coverImageFileId: z.string().nullable().optional(),
})

export const updateAlbumFn = createServerFn({ method: 'POST' })
  .inputValidator(updateAlbumSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const { id, ...updateData } = data

    // Verify ownership
    const existing = await db.albums.get(id)
    if (existing.createdBy !== currentUser.$id) {
      throw new Error('Unauthorized')
    }

    const updates: Record<string, unknown> = {}
    if (updateData.title !== undefined) {
      updates.title = updateData.title.trim()
    }
    if (updateData.description !== undefined) {
      updates.description = updateData.description?.trim() || null
    }
    if (updateData.signalIds !== undefined) {
      updates.signalIds = updateData.signalIds
    }
    if (updateData.coverImageFileId !== undefined) {
      updates.coverImageFileId = updateData.coverImageFileId
    }

    const album = await db.albums.update(id, updates)

    return { album }
  })

/**
 * Delete an album
 */
const deleteAlbumSchema = z.object({
  id: z.string(),
})

export const deleteAlbumFn = createServerFn({ method: 'POST' })
  .inputValidator(deleteAlbumSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify ownership
    const existing = await db.albums.get(data.id)
    if (existing.createdBy !== currentUser.$id) {
      throw new Error('Unauthorized')
    }

    await db.albums.delete(data.id)

    return { success: true }
  })

/**
 * Add signals to an album
 */
const addSignalsToAlbumSchema = z.object({
  albumId: z.string(),
  signalIds: z.array(z.string()),
})

export const addSignalsToAlbumFn = createServerFn({ method: 'POST' })
  .inputValidator(addSignalsToAlbumSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const album = await db.albums.get(data.albumId)
    if (album.createdBy !== currentUser.$id) {
      throw new Error('Unauthorized')
    }

    const currentSignalIds = album.signalIds || []
    const newSignalIds = [...new Set([...currentSignalIds, ...data.signalIds])]

    const updatedAlbum = await db.albums.update(data.albumId, {
      signalIds: newSignalIds,
    })

    return { album: updatedAlbum }
  })

/**
 * Remove signals from an album
 */
const removeSignalsFromAlbumSchema = z.object({
  albumId: z.string(),
  signalIds: z.array(z.string()),
})

export const removeSignalsFromAlbumFn = createServerFn({ method: 'POST' })
  .inputValidator(removeSignalsFromAlbumSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const album = await db.albums.get(data.albumId)
    if (album.createdBy !== currentUser.$id) {
      throw new Error('Unauthorized')
    }

    const currentSignalIds = album.signalIds || []
    const newSignalIds = currentSignalIds.filter(
      (id) => !data.signalIds.includes(id),
    )

    const updatedAlbum = await db.albums.update(data.albumId, {
      signalIds: newSignalIds,
    })

    return { album: updatedAlbum }
  })
