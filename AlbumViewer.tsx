import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { X, Plus, Edit, Save, Image as ImageIcon, Video } from 'lucide-react'
import type { Albums } from '@/server/lib/appwrite.types'
import {
  getAlbumFn,
  updateAlbumFn,
  addSignalsToAlbumFn,
  removeSignalsFromAlbumFn,
} from '@/server/functions/albums'
import { listSignalsFn } from '@/server/functions/signals'
import { motion } from 'motion/react'
import { toast } from 'sonner'

interface AlbumViewerProps {
  album: Albums | null
  isOpen: boolean
  onClose: () => void
  getImageUrl: (fileId: string) => string
}

export function AlbumViewer({
  album,
  isOpen,
  onClose,
  getImageUrl,
}: AlbumViewerProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isAddingSignals, setIsAddingSignals] = useState(false)
  const queryClient = useQueryClient()

  const { data: albumData } = useQuery({
    queryKey: ['album', album?.$id],
    queryFn: () => getAlbumFn({ data: { id: album!.$id } }),
    enabled: !!album && isOpen,
  })

  const { data: signalsData } = useQuery({
    queryKey: ['signals'],
    queryFn: () => listSignalsFn(),
    enabled: isAddingSignals,
  })

  const updateMutation = useMutation({
    mutationFn: updateAlbumFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['albums'] })
      void queryClient.invalidateQueries({ queryKey: ['album', album?.$id] })
      setIsEditing(false)
      toast.success('Album updated!')
    },
    onError: () => {
      toast.error('Failed to update album')
    },
  })

  const addSignalsMutation = useMutation({
    mutationFn: addSignalsToAlbumFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['albums'] })
      void queryClient.invalidateQueries({ queryKey: ['album', album?.$id] })
      toast.success('Signals added to album!')
    },
    onError: () => {
      toast.error('Failed to add signals')
    },
  })

  const removeSignalMutation = useMutation({
    mutationFn: removeSignalsFromAlbumFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['albums'] })
      void queryClient.invalidateQueries({ queryKey: ['album', album?.$id] })
      toast.success('Signal removed from album')
    },
    onError: () => {
      toast.error('Failed to remove signal')
    },
  })

  const currentAlbum = albumData?.album || album

  const handleStartEdit = () => {
    if (currentAlbum) {
      setTitle(currentAlbum.title)
      setDescription(currentAlbum.description || '')
      setIsEditing(true)
    }
  }

  const handleSaveEdit = () => {
    if (!currentAlbum || !title.trim()) return

    updateMutation.mutate({
      data: {
        id: currentAlbum.$id,
        title: title.trim(),
        description: description.trim() || null,
      },
    })
  }

  const handleAddSignal = (signalId: string) => {
    if (!currentAlbum) return

    addSignalsMutation.mutate({
      data: {
        albumId: currentAlbum.$id,
        signalIds: [signalId],
      },
    })
  }

  const handleRemoveSignal = (signalId: string) => {
    if (!currentAlbum) return

    if (confirm('Remove this signal from the album?')) {
      removeSignalMutation.mutate({
        data: {
          albumId: currentAlbum.$id,
          signalIds: [signalId],
        },
      })
    }
  }

  if (!currentAlbum) return null

  const albumSignalIds = currentAlbum.signalIds || []
  const availableSignals =
    signalsData?.signals.filter(
      (s) => s.petId === currentAlbum.petId && !albumSignalIds.includes(s.$id),
    ) || []

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-3">
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Album title"
                    className="text-xl font-fraunces font-semibold"
                  />
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Album description"
                    className="resize-none"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleSaveEdit}
                      disabled={!title.trim() || updateMutation.isPending}
                      className="bg-[#E07A5F] hover:bg-[#c96a52] text-white"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <DialogTitle className="font-fraunces text-2xl text-[#3D405B]">
                    {currentAlbum.title}
                  </DialogTitle>
                  {currentAlbum.description && (
                    <p className="text-sm text-[#3D405B]/60 mt-2">
                      {currentAlbum.description}
                    </p>
                  )}
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleStartEdit}
                      className="border-[#3D405B]/20"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Details
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setIsAddingSignals(!isAddingSignals)}
                      className="bg-[#E07A5F] hover:bg-[#c96a52] text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Signals
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          {/* Add Signals Section */}
          {isAddingSignals && (
            <div className="border border-[#3D405B]/10 rounded-xl p-4 bg-[#FDF8F3]">
              <h3 className="font-fraunces font-semibold text-[#3D405B] mb-3">
                Available Signals
              </h3>
              {availableSignals.length === 0 ? (
                <p className="text-sm text-[#3D405B]/60 text-center py-4">
                  No more signals available for this pet
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {availableSignals.map((signal) => (
                    <motion.div
                      key={signal.$id}
                      whileHover={{ scale: 1.05 }}
                      className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group"
                      onClick={() => handleAddSignal(signal.$id)}
                    >
                      {signal.mediaType === 'video' ? (
                        <video
                          src={getImageUrl(signal.imageFileId)}
                          className="w-full h-full object-cover"
                          muted
                        />
                      ) : (
                        <img
                          src={getImageUrl(signal.imageFileId)}
                          alt="Signal"
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Plus className="w-8 h-8 text-white" />
                      </div>
                      {signal.mediaType === 'video' && (
                        <Badge className="absolute top-1 right-1 bg-black/70 text-white text-xs">
                          <Video className="w-3 h-3" />
                        </Badge>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Album Contents */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-fraunces font-semibold text-[#3D405B]">
                Album Contents ({albumSignalIds.length})
              </h3>
            </div>

            {albumSignalIds.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-[#3D405B]/20 rounded-xl">
                <ImageIcon className="w-12 h-12 text-[#3D405B]/20 mx-auto mb-3" />
                <p className="text-sm text-[#3D405B]/60">
                  No signals in this album yet
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsAddingSignals(true)}
                  className="mt-3"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Signals
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                {albumSignalIds.map((signalId) => {
                  // In a real app, you'd fetch the signal details
                  // For now, we'll just show the image
                  return (
                    <motion.div
                      key={signalId}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative aspect-square rounded-lg overflow-hidden group"
                    >
                      <div className="w-full h-full bg-gradient-to-br from-[#F4D35E]/20 to-[#E07A5F]/20 flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-[#3D405B]/20" />
                      </div>
                      <button
                        onClick={() => handleRemoveSignal(signalId)}
                        className="absolute top-1 right-1 w-6 h-6 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3 text-red-500" />
                      </button>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
