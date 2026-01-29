import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Search,
  Filter,
  Check,
  Trash2,
  BookOpen,
  Clock,
  Tag,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Signals, Pets } from '@/server/lib/appwrite.types'

interface SignalLibraryProps {
  signals: Signals[]
  pets: Pets[]
  behaviorTypes: string[]
  onSelectSignal: (signal: Signals) => void
  onDeleteSignal: (id: string) => Promise<void>
  getImageUrl: (fileId: string) => string
  isLoading?: boolean
}

export function SignalLibrary({
  signals,
  pets,
  behaviorTypes,
  onSelectSignal,
  onDeleteSignal,
  getImageUrl,
}: SignalLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string | null>(null)

  const getPetName = (petId: string) => {
    return pets.find((p) => p.$id === petId)?.name || 'Unknown'
  }

  const filteredSignals = signals.filter((signal) => {
    const matchesSearch =
      searchQuery === '' ||
      signal.originalAnalysis
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      signal.userInterpretation
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      signal.behaviorType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      signal.tags?.some((t) =>
        t.toLowerCase().includes(searchQuery.toLowerCase()),
      )

    const matchesFilter = !filterType || signal.behaviorType === filterType

    return matchesSearch && matchesFilter
  })

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  if (signals.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#3D405B]/10 p-12 text-center">
        <div className="w-20 h-20 bg-[#81B29A]/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <BookOpen className="w-10 h-10 text-[#81B29A]" />
        </div>
        <h3 className="font-fraunces text-2xl font-semibold text-[#3D405B] mb-2">
          Your Signal Library is Empty
        </h3>
        <p className="text-[#3D405B]/60 font-sans max-w-md mx-auto">
          Upload your first pet photo above to start building your personalized
          signal guide. Each analysis will be saved here for future reference.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-[#3D405B]/10 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-[#3D405B]/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-fraunces text-xl font-semibold text-[#3D405B]">
              Signal Library
            </h2>
            <p className="text-sm text-[#3D405B]/60 font-sans mt-1">
              {signals.length} signal{signals.length !== 1 ? 's' : ''} saved
            </p>
          </div>

          <div className="flex gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3D405B]/40" />
              <Input
                placeholder="Search signals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-[#3D405B]/20"
              />
            </div>

            {behaviorTypes.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-[#3D405B]/20">
                    <Filter className="w-4 h-4 mr-2" />
                    {filterType || 'All types'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setFilterType(null)}>
                    All types
                    {!filterType && <Check className="w-4 h-4 ml-auto" />}
                  </DropdownMenuItem>
                  {behaviorTypes.map((type) => (
                    <DropdownMenuItem
                      key={type}
                      onClick={() => setFilterType(type)}
                    >
                      {type}
                      {filterType === type && (
                        <Check className="w-4 h-4 ml-auto" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="p-6">
        {filteredSignals.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#3D405B]/60">No signals match your search</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredSignals.map((signal, index) => (
                <motion.div
                  key={signal.$id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative bg-[#FDF8F3] rounded-xl overflow-hidden border border-[#3D405B]/5 hover:border-[#E07A5F]/30 hover:shadow-lg transition-all cursor-pointer"
                  onClick={() => onSelectSignal(signal)}
                >
                  {/* Image */}
                  <div className="aspect-square relative overflow-hidden">
                    {signal.mediaType === 'video' ? (
                      <video
                        src={getImageUrl(signal.imageFileId)}
                        className="w-full h-full object-cover"
                        controls={false}
                        muted
                        loop
                        playsInline
                        onMouseEnter={(e) => e.currentTarget.play()}
                        onMouseLeave={(e) => {
                          e.currentTarget.pause()
                          e.currentTarget.currentTime = 0
                        }}
                      />
                    ) : (
                      <img
                        src={getImageUrl(signal.imageFileId)}
                        alt="Pet signal"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}

                    {/* Overlay badges */}
                    <div className="absolute top-2 left-2 flex gap-1">
                      {signal.isVerified && (
                        <Badge className="bg-[#81B29A] text-white text-xs">
                          <Check className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirm('Delete this signal?')) {
                          void onDeleteSignal(signal.$id)
                        }
                      }}
                      className="absolute top-2 right-2 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-[#3D405B]/60 font-sans">
                        {getPetName(signal.petId)}
                      </span>
                      <span className="text-xs text-[#3D405B]/40 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(signal.timestamp)}
                      </span>
                    </div>

                    {signal.behaviorType && (
                      <Badge className="bg-[#E07A5F]/10 text-[#E07A5F] mb-2">
                        {signal.behaviorType}
                      </Badge>
                    )}

                    <p className="text-sm text-[#3D405B] line-clamp-2 font-sans">
                      {signal.userInterpretation || signal.originalAnalysis}
                    </p>

                    {signal.tags && signal.tags.length > 0 && (
                      <div className="flex items-center gap-1 mt-2 flex-wrap">
                        <Tag className="w-3 h-3 text-[#3D405B]/40" />
                        {signal.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-xs text-[#3D405B]/60">
                            #{tag}
                          </span>
                        ))}
                        {signal.tags.length > 3 && (
                          <span className="text-xs text-[#3D405B]/40">
                            +{signal.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
