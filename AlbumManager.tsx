import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, BookImage, Trash2, Edit, Image as ImageIcon } from 'lucide-react'
import type { Pets, Albums } from '@/server/lib/appwrite.types'
import {
  listAlbumsFn,
  createAlbumFn,
  deleteAlbumFn,
} from '@/server/functions/albums'
import { AlbumViewer } from './AlbumViewer'
import { motion } from 'motion/react'
import { toast } from 'sonner'

interface AlbumManagerProps {
  selectedPet: Pets | null
  getImageUrl: (fileId: string) => string
}

export function AlbumManager({ selectedPet, getImageUrl }: AlbumManagerProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedAlbum, setSelectedAlbum] = useState<Albums | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const queryClient = useQueryClient()

  const { data: albumsData } = useQuery({
    queryKey: ['albums', selectedPet?.$id],
    queryFn: () => listAlbumsFn({ data: { petId: selectedPet?.$id } }),
    enabled: !!selectedPet,
  })

  const createMutation = useMutation({
    mutationFn: createAlbumFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['albums'] })
      setIsCreateOpen(false)
      setTitle('')
      setDescription('')
      toast.success('Album created successfully!')
    },
    onError: () => {
      toast.error('Failed to create album')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAlbumFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['albums'] })
      toast.success('Album deleted')
    },
    onError: () => {
      toast.error('Failed to delete album')
    },
  })

  const handleCreate = () => {
    if (!selectedPet || !title.trim()) return

    createMutation.mutate({
      data: {
        petId: selectedPet.$id,
        title: title.trim(),
        description: description.trim() || null,
        signalIds: null,
        coverImageFileId: null,
      },
    })
  }

  const handleDelete = (albumId: string) => {
    if (confirm('Are you sure you want to delete this album?')) {
      deleteMutation.mutate({ data: { id: albumId } })
    }
  }

  if (!selectedPet) {
    return (
      <Card className="border-[#3D405B]/10">
        <CardHeader>
          <CardTitle className="font-fraunces text-[#3D405B]">
            Photo Albums
          </CardTitle>
          <CardDescription>
            Select a pet to view and create albums
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 bg-[#3D405B]/5 rounded-xl">
            <p className="text-[#3D405B]/40 font-sans">No pet selected</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const albums = albumsData?.albums || []

  return (
    <Card className="border-[#3D405B]/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-fraunces text-[#3D405B]">
              {selectedPet.name}'s Albums
            </CardTitle>
            <CardDescription>
              Create beautiful collections of your pet's moments
            </CardDescription>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#E07A5F] hover:bg-[#c96a52] text-white">
                <Plus className="w-4 h-4 mr-2" />
                New Album
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-fraunces text-[#3D405B]">
                  Create New Album
                </DialogTitle>
                <DialogDescription>
                  Give your album a name and description
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium text-[#3D405B] mb-2 block">
                    Album Title
                  </label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Summer Adventures"
                    className="border-[#3D405B]/20"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[#3D405B] mb-2 block">
                    Description (optional)
                  </label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What's this album about?"
                    className="border-[#3D405B]/20 resize-none"
                    rows={3}
                  />
                </div>
                <Button
                  onClick={handleCreate}
                  disabled={!title.trim() || createMutation.isPending}
                  className="w-full bg-[#E07A5F] hover:bg-[#c96a52] text-white"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Album'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {albums.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-[#F4D35E]/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookImage className="w-8 h-8 text-[#F4D35E]" />
            </div>
            <h3 className="font-fraunces text-lg font-semibold text-[#3D405B] mb-2">
              No albums yet
            </h3>
            <p className="text-sm text-[#3D405B]/60 mb-4">
              Create your first album to organize {selectedPet.name}'s memories
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, index) => (
              <motion.div
                key={album.$id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-[#3D405B]/10 hover:border-[#E07A5F]/30 transition-colors group">
                  <CardContent className="p-4">
                    <div
                      className="aspect-video bg-gradient-to-br from-[#F4D35E]/20 to-[#E07A5F]/20 rounded-lg mb-3 flex items-center justify-center cursor-pointer"
                      onClick={() => setSelectedAlbum(album)}
                    >
                      {album.coverImageFileId ? (
                        <img
                          src={getImageUrl(album.coverImageFileId)}
                          alt={album.title}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <ImageIcon className="w-12 h-12 text-[#3D405B]/20" />
                      )}
                    </div>
                    <h4
                      className="font-fraunces font-semibold text-[#3D405B] mb-1 cursor-pointer hover:text-[#E07A5F]"
                      onClick={() => setSelectedAlbum(album)}
                    >
                      {album.title}
                    </h4>
                    {album.description && (
                      <p className="text-xs text-[#3D405B]/60 mb-3 line-clamp-2">
                        {album.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#3D405B]/40">
                        {album.signalIds?.length || 0} items
                      </span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0"
                          onClick={() => setSelectedAlbum(album)}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-red-500 hover:text-red-600"
                          onClick={() => handleDelete(album.$id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Album Viewer Dialog */}
      <AlbumViewer
        album={selectedAlbum}
        isOpen={!!selectedAlbum}
        onClose={() => setSelectedAlbum(null)}
        getImageUrl={getImageUrl}
      />
    </Card>
  )
}
