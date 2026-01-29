import { useState } from 'react'
import { motion } from 'motion/react'
import { Check, X, Edit3, Save, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import type { Signals, Pets } from '@/server/lib/appwrite.types'

interface SignalAnalysisProps {
  signal: Signals
  pet: Pets
  imageUrl: string
  onUpdate: (data: {
    userInterpretation?: string | null
    behaviorType?: string | null
    tags?: string[] | null
    isVerified?: boolean
  }) => Promise<void>
  onClose: () => void
  isUpdating: boolean
}

export function SignalAnalysis({
  signal,
  pet,
  imageUrl,
  onUpdate,
  onClose,
  isUpdating,
}: SignalAnalysisProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [interpretation, setInterpretation] = useState(
    signal.userInterpretation || '',
  )
  const [behaviorType, setBehaviorType] = useState(signal.behaviorType || '')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>(signal.tags || [])

  const handleSave = async () => {
    await onUpdate({
      userInterpretation: interpretation.trim() || null,
      behaviorType: behaviorType.trim() || null,
      tags: tags.length > 0 ? tags : null,
    })
    setIsEditing(false)
  }

  const handleVerify = async () => {
    await onUpdate({ isVerified: true })
  }

  const addTag = () => {
    const trimmed = tagInput.trim().toLowerCase()
    if (trimmed && !tags.includes(trimmed) && tags.length < 10) {
      setTags([...tags, trimmed])
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const displayedInterpretation =
    signal.userInterpretation || signal.originalAnalysis

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-[#3D405B]/10 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-[#3D405B]/10 flex items-center justify-between">
        <div>
          <h2 className="font-fraunces text-xl font-semibold text-[#3D405B]">
            Signal Analysis
          </h2>
          <p className="text-sm text-[#3D405B]/60 font-sans mt-1">
            {pet.name}'s behavior decoded
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-[#3D405B]/60 hover:text-[#3D405B]"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 p-6">
        {/* Image */}
        <div className="aspect-video relative rounded-xl overflow-hidden bg-[#3D405B]/5">
          {signal.mediaType === 'video' ? (
            <video
              src={imageUrl}
              className="w-full h-full object-contain"
              controls
              playsInline
            />
          ) : (
            <img
              src={imageUrl}
              alt={`${pet.name}'s signal`}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* Analysis */}
        <div className="space-y-4">
          {/* Behavior type */}
          <div>
            <label className="text-sm font-medium text-[#3D405B]/60 mb-2 block">
              Behavior Type
            </label>
            {isEditing ? (
              <Input
                value={behaviorType}
                onChange={(e) => setBehaviorType(e.target.value)}
                placeholder="e.g., Happy, Anxious, Playful"
                className="border-[#3D405B]/20"
              />
            ) : (
              <div className="flex items-center gap-2">
                {signal.behaviorType ? (
                  <Badge className="bg-[#81B29A]/20 text-[#81B29A] hover:bg-[#81B29A]/30 font-medium">
                    {signal.behaviorType}
                  </Badge>
                ) : (
                  <span className="text-[#3D405B]/40 text-sm italic">
                    Not categorized
                  </span>
                )}
                {signal.isVerified && (
                  <Badge className="bg-[#E07A5F]/20 text-[#E07A5F]">
                    <Check className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* Interpretation */}
          <div>
            <label className="text-sm font-medium text-[#3D405B]/60 mb-2 block">
              {signal.userInterpretation ? 'Your Interpretation' : 'Analysis'}
            </label>
            {isEditing ? (
              <Textarea
                value={interpretation}
                onChange={(e) => setInterpretation(e.target.value)}
                placeholder="What do you think this behavior means?"
                rows={4}
                className="border-[#3D405B]/20 resize-none"
              />
            ) : (
              <div className="bg-[#FDF8F3] rounded-xl p-4">
                <p className="text-[#3D405B] font-sans leading-relaxed">
                  {displayedInterpretation}
                </p>
                {signal.userInterpretation && (
                  <p className="text-xs text-[#3D405B]/40 mt-2 flex items-center gap-1">
                    <Edit3 className="w-3 h-3" />
                    You edited this interpretation
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="text-sm font-medium text-[#3D405B]/60 mb-2 block">
              Tags
            </label>
            {isEditing ? (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && (e.preventDefault(), addTag())
                    }
                    placeholder="Add a tag..."
                    className="border-[#3D405B]/20"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addTag}
                    className="shrink-0"
                  >
                    <Tag className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="bg-[#3D405B]/10 text-[#3D405B] cursor-pointer hover:bg-red-100 hover:text-red-600"
                      onClick={() => removeTag(tag)}
                    >
                      {tag}
                      <X className="w-3 h-3 ml-1" />
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {signal.tags && signal.tags.length > 0 ? (
                  signal.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="bg-[#3D405B]/10 text-[#3D405B]"
                    >
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-[#3D405B]/40 text-sm italic">
                    No tags
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            {isEditing ? (
              <>
                <Button
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="flex-1 bg-[#81B29A] hover:bg-[#6a9a82] text-white"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false)
                    setInterpretation(signal.userInterpretation || '')
                    setBehaviorType(signal.behaviorType || '')
                    setTags(signal.tags || [])
                  }}
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => setIsEditing(true)}
                  variant="outline"
                  className="flex-1 border-[#3D405B]/20 text-[#3D405B]"
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit Interpretation
                </Button>
                {!signal.isVerified && (
                  <Button
                    onClick={handleVerify}
                    disabled={isUpdating}
                    className="bg-[#E07A5F] hover:bg-[#c96a52] text-white"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    {isUpdating ? 'Verifying...' : 'Looks Right!'}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
