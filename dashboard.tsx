import { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { PetSelector } from '@/components/dashboard/PetSelector'
import { SignalUploader } from '@/components/dashboard/SignalUploader'
import { SignalAnalysis } from '@/components/dashboard/SignalAnalysis'
import { SignalLibrary } from '@/components/dashboard/SignalLibrary'
import { SuggestionBox } from '@/components/dashboard/SuggestionBox'
import { InterestForm } from '@/components/dashboard/InterestForm'
import { AlbumManager } from '@/components/dashboard/AlbumManager'
import { listPetsFn, createPetFn, deletePetFn } from '@/server/functions/pets'
import {
  listSignalsFn,
  createSignalFn,
  updateSignalFn,
  deleteSignalFn,
  getBehaviorTypesFn,
} from '@/server/functions/signals'
import { uploadFileFn, getFileUrlFn } from '@/server/functions/storage'
import type { Pets, Signals } from '@/server/lib/appwrite.types'
import { toast } from 'sonner'
import { useTrackActivity } from '@/hooks/use-track-activity'

export const Route = createFileRoute('/_protected/dashboard')({
  loader: async () => {
    const [petsResult, signalsResult, behaviorTypesResult] = await Promise.all([
      listPetsFn(),
      listSignalsFn(),
      getBehaviorTypesFn(),
    ])

    return {
      pets: petsResult.pets,
      signals: signalsResult.signals,
      behaviorTypes: behaviorTypesResult.behaviorTypes,
    }
  },
  component: Dashboard,
})

function Dashboard() {
  // Track user activity when dashboard loads
  useTrackActivity()

  const { currentUser } = Route.useRouteContext()
  const loaderData = Route.useLoaderData()

  const [pets, setPets] = useState<Pets[]>(loaderData.pets)
  const [signals, setSignals] = useState<Signals[]>(loaderData.signals)
  const [behaviorTypes, setBehaviorTypes] = useState<string[]>(
    loaderData.behaviorTypes,
  )
  const [selectedPet, setSelectedPet] = useState<Pets | null>(null)
  const [selectedSignal, setSelectedSignal] = useState<Signals | null>(null)
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({})

  const [isUploading, setIsUploading] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isLoadingImages, setIsLoadingImages] = useState(false)

  // Load image URLs for signals
  useEffect(() => {
    const loadImageUrls = async () => {
      const fileIds = signals
        .map((s) => s.imageFileId)
        .filter((id) => !imageUrls[id])
      if (fileIds.length === 0) return

      setIsLoadingImages(true)
      try {
        const urls: Record<string, string> = { ...imageUrls }
        for (const fileId of fileIds) {
          try {
            const result = await getFileUrlFn({ data: { fileId } })
            urls[fileId] = result.url
          } catch (error) {
            console.error(`Failed to load image ${fileId}:`, error)
          }
        }
        setImageUrls(urls)
      } finally {
        setIsLoadingImages(false)
      }
    }

    void loadImageUrls()
  }, [signals, imageUrls])

  const handleCreatePet = async (data: {
    name: string
    type: 'dog' | 'cat' | 'other'
    breed?: string
    age?: number
  }) => {
    try {
      const result = await createPetFn({ data })
      setPets([result.pet, ...pets])
      setSelectedPet(result.pet)
      toast.success(`${data.name} has been added!`)
    } catch (error) {
      toast.error('Failed to add pet')
      throw error
    }
  }

  const handleDeletePet = async (id: string) => {
    try {
      await deletePetFn({ data: { id } })
      setPets(pets.filter((p) => p.$id !== id))
      if (selectedPet?.$id === id) {
        setSelectedPet(null)
      }
      // Also remove signals for this pet from local state
      setSignals(signals.filter((s) => s.petId !== id))
      toast.success('Pet removed')
    } catch (error) {
      toast.error('Failed to remove pet')
      throw error
    }
  }

  const handleUpload = async (file: File) => {
    if (!selectedPet) return

    setIsUploading(true)
    try {
      // Convert file to base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      // Upload file
      const uploadResult = await uploadFileFn({
        data: {
          base64Data: base64,
          fileName: file.name,
          mimeType: file.type,
        },
      })

      // Generate mock analysis (in production, this would call an AI service)
      const mockAnalysis = generateMockAnalysis(selectedPet.type)

      // Create signal
      const signalResult = await createSignalFn({
        data: {
          petId: selectedPet.$id,
          imageFileId: uploadResult.fileId,
          originalAnalysis: mockAnalysis.analysis,
          behaviorType: mockAnalysis.behaviorType,
          tags: mockAnalysis.tags,
        },
      })

      // Get image URL
      const urlResult = await getFileUrlFn({
        data: { fileId: uploadResult.fileId },
      })
      setImageUrls({ ...imageUrls, [uploadResult.fileId]: urlResult.url })

      // Update state
      setSignals([signalResult.signal, ...signals])
      setSelectedSignal(signalResult.signal)

      // Update behavior types if new
      if (
        mockAnalysis.behaviorType &&
        !behaviorTypes.includes(mockAnalysis.behaviorType)
      ) {
        setBehaviorTypes([...behaviorTypes, mockAnalysis.behaviorType])
      }

      toast.success('Signal analyzed!')
    } catch (error) {
      console.error('Upload failed:', error)
      toast.error('Failed to analyze signal')
    } finally {
      setIsUploading(false)
    }
  }

  const handleUpdateSignal = async (data: {
    userInterpretation?: string | null
    behaviorType?: string | null
    tags?: string[] | null
    isVerified?: boolean
  }) => {
    if (!selectedSignal) return

    setIsUpdating(true)
    try {
      const result = await updateSignalFn({
        data: {
          id: selectedSignal.$id,
          ...data,
        },
      })

      // Update local state
      setSignals(
        signals.map((s) => (s.$id === selectedSignal.$id ? result.signal : s)),
      )
      setSelectedSignal(result.signal)

      // Update behavior types if new
      if (data.behaviorType && !behaviorTypes.includes(data.behaviorType)) {
        setBehaviorTypes([...behaviorTypes, data.behaviorType])
      }

      toast.success('Signal updated!')
    } catch (error) {
      toast.error('Failed to update signal')
      throw error
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteSignal = async (id: string) => {
    try {
      await deleteSignalFn({ data: { id } })
      setSignals(signals.filter((s) => s.$id !== id))
      if (selectedSignal?.$id === id) {
        setSelectedSignal(null)
      }
      toast.success('Signal deleted')
    } catch (error) {
      toast.error('Failed to delete signal')
      throw error
    }
  }

  const getImageUrl = (fileId: string) => {
    return imageUrls[fileId] || ''
  }

  // Filter signals by selected pet
  const filteredSignals = selectedPet
    ? signals.filter((s) => s.petId === selectedPet.$id)
    : signals

  return (
    <DashboardLayout userName={currentUser?.name}>
      <div className="space-y-8">
        {/* Pet selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-fraunces text-3xl font-semibold text-[#3D405B]">
              Dashboard
            </h1>
            <p className="text-[#3D405B]/60 font-sans mt-1">
              Analyze and track your pet's signals
            </p>
          </div>
          <PetSelector
            pets={pets}
            selectedPet={selectedPet}
            onSelectPet={setSelectedPet}
            onCreatePet={handleCreatePet}
            onDeletePet={handleDeletePet}
          />
        </div>

        {/* Main content grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left column: Uploader or Analysis */}
          <div>
            {selectedSignal ? (
              <SignalAnalysis
                signal={selectedSignal}
                pet={pets.find((p) => p.$id === selectedSignal.petId)!}
                imageUrl={getImageUrl(selectedSignal.imageFileId)}
                onUpdate={handleUpdateSignal}
                onClose={() => setSelectedSignal(null)}
                isUpdating={isUpdating}
              />
            ) : (
              <SignalUploader
                selectedPet={selectedPet}
                onUpload={handleUpload}
                isUploading={isUploading}
              />
            )}
          </div>

          {/* Right column: Quick stats */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-[#3D405B]/10 p-6">
                <p className="text-sm text-[#3D405B]/60 font-sans">
                  Total Signals
                </p>
                <p className="font-fraunces text-4xl font-semibold text-[#3D405B] mt-1">
                  {signals.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#3D405B]/10 p-6">
                <p className="text-sm text-[#3D405B]/60 font-sans">Verified</p>
                <p className="font-fraunces text-4xl font-semibold text-[#81B29A] mt-1">
                  {signals.filter((s) => s.isVerified).length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#3D405B]/10 p-6">
                <p className="text-sm text-[#3D405B]/60 font-sans">Pets</p>
                <p className="font-fraunces text-4xl font-semibold text-[#E07A5F] mt-1">
                  {pets.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#3D405B]/10 p-6">
                <p className="text-sm text-[#3D405B]/60 font-sans">
                  Behavior Types
                </p>
                <p className="font-fraunces text-4xl font-semibold text-[#F4D35E] mt-1">
                  {behaviorTypes.length}
                </p>
              </div>
            </div>

            {/* Feedback Forms */}
            <SuggestionBox />
            <InterestForm />
          </div>
        </div>

        {/* Signal Library */}
        <SignalLibrary
          signals={filteredSignals}
          pets={pets}
          behaviorTypes={behaviorTypes}
          onSelectSignal={setSelectedSignal}
          onDeleteSignal={handleDeleteSignal}
          getImageUrl={getImageUrl}
          isLoading={isLoadingImages}
        />

        {/* Album Manager */}
        <AlbumManager selectedPet={selectedPet} getImageUrl={getImageUrl} />
      </div>
    </DashboardLayout>
  )
}

// Mock analysis generator (replace with actual AI service in production)
function generateMockAnalysis(petType: string) {
  const dogBehaviors = [
    {
      behaviorType: 'Happy',
      analysis:
        "Your dog is showing classic signs of happiness! The relaxed body posture, soft eyes, and possibly wagging tail indicate they're feeling content and comfortable. This is a great time for bonding activities.",
      tags: ['happy', 'relaxed', 'content'],
    },
    {
      behaviorType: 'Playful',
      analysis:
        'Play bow detected! Your dog is inviting you to play. The front legs stretched forward with the rear end up is a universal dog signal for "let\'s have fun!" Consider engaging with their favorite toy.',
      tags: ['playful', 'energetic', 'social'],
    },
    {
      behaviorType: 'Anxious',
      analysis:
        'Your dog may be feeling a bit anxious. Look for signs like tucked tail, flattened ears, or avoiding eye contact. Consider what might be causing stress and provide a calm, safe space.',
      tags: ['anxious', 'stressed', 'nervous'],
    },
    {
      behaviorType: 'Alert',
      analysis:
        "Your dog is in alert mode, focused on something in their environment. Ears perked forward and intense gaze suggest they've detected something interesting. This is normal vigilance behavior.",
      tags: ['alert', 'focused', 'watchful'],
    },
    {
      behaviorType: 'Tired',
      analysis:
        'Your pup is showing signs of being tired or sleepy. Heavy eyelids, yawning, or lying down with a relaxed posture indicates they need rest. Make sure they have a comfortable spot to nap.',
      tags: ['tired', 'sleepy', 'resting'],
    },
  ]

  const catBehaviors = [
    {
      behaviorType: 'Content',
      analysis:
        'Your cat is displaying contentment! Slow blinking, relaxed posture, and possibly purring indicate they feel safe and happy. Slow blink back at them to communicate affection.',
      tags: ['content', 'relaxed', 'happy'],
    },
    {
      behaviorType: 'Curious',
      analysis:
        'Curiosity mode activated! Dilated pupils, forward-facing ears, and an alert posture show your cat is investigating something interesting. This is healthy mental stimulation.',
      tags: ['curious', 'alert', 'interested'],
    },
    {
      behaviorType: 'Annoyed',
      analysis:
        'Your cat may be feeling irritated. A twitching tail, flattened ears, or direct stare can indicate annoyance. It might be best to give them some space and let them come to you.',
      tags: ['annoyed', 'irritated', 'needs-space'],
    },
    {
      behaviorType: 'Affectionate',
      analysis:
        "Your cat is showing affection! Head bunting, kneading, or rubbing against you are ways cats mark their favorite humans. They're claiming you as part of their family.",
      tags: ['affectionate', 'loving', 'bonding'],
    },
    {
      behaviorType: 'Hunting Mode',
      analysis:
        'Your cat has entered hunting mode! Crouched posture, dilated pupils, and wiggling hindquarters before pouncing are classic predatory behaviors. Consider interactive play to satisfy this instinct.',
      tags: ['hunting', 'playful', 'predatory'],
    },
  ]

  const behaviors = petType === 'cat' ? catBehaviors : dogBehaviors
  return behaviors[Math.floor(Math.random() * behaviors.length)]
}
