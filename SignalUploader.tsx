import { useState, useRef } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Camera, Video } from 'lucide-react'
import type { Pets } from '@/server/lib/appwrite.types'
import { motion } from 'motion/react'

interface SignalUploaderProps {
  selectedPet: Pets | null
  onUpload: (file: File) => Promise<void>
  isUploading: boolean
}

export function SignalUploader({
  selectedPet,
  onUpload,
  isUploading,
}: SignalUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      void handleFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      void handleFile(e.target.files[0])
    }
  }

  const handleFile = async (file: File) => {
    if (!selectedPet) return

    // Validate file type
    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/quicktime',
      'video/webm',
    ]
    if (!validTypes.includes(file.type)) {
      alert(
        'Please upload an image (JPEG, PNG, GIF, WebP) or video (MP4, MOV, WebM)',
      )
      return
    }

    // Validate file size (50MB max)
    if (file.size > 50 * 1024 * 1024) {
      alert('File size must be less than 50MB')
      return
    }

    await onUpload(file)
  }

  const handleButtonClick = () => {
    fileInputRef.current?.click()
  }

  if (!selectedPet) {
    return (
      <Card className="border-[#3D405B]/10">
        <CardHeader>
          <CardTitle className="font-fraunces text-[#3D405B]">
            Upload Signal
          </CardTitle>
          <CardDescription>
            Select a pet first to start analyzing their signals
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 bg-[#3D405B]/5 rounded-xl">
            <p className="text-[#3D405B]/40 font-sans">No pet selected</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-[#3D405B]/10">
      <CardHeader>
        <CardTitle className="font-fraunces text-[#3D405B]">
          Upload Signal
        </CardTitle>
        <CardDescription>
          Upload a photo or video of {selectedPet.name} to analyze their
          behavior
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className={`relative border-2 border-dashed rounded-xl transition-all ${
            dragActive
              ? 'border-[#E07A5F] bg-[#E07A5F]/5'
              : 'border-[#3D405B]/20 bg-[#3D405B]/5'
          } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,video/*"
            onChange={handleChange}
            disabled={isUploading}
          />

          <div className="flex flex-col items-center justify-center py-12 px-6">
            <motion.div
              animate={
                isUploading
                  ? { rotate: 360 }
                  : dragActive
                    ? { scale: 1.1 }
                    : { scale: 1 }
              }
              transition={
                isUploading
                  ? { duration: 2, repeat: Infinity, ease: 'linear' }
                  : { duration: 0.2 }
              }
              className="mb-4"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-[#E07A5F] to-[#c96a52] rounded-2xl flex items-center justify-center">
                <Camera className="w-8 h-8 text-white" />
              </div>
            </motion.div>

            <h3 className="font-fraunces text-lg font-semibold text-[#3D405B] mb-2">
              {isUploading ? 'Analyzing...' : 'Drop your media here'}
            </h3>
            <p className="text-sm text-[#3D405B]/60 mb-4 text-center">
              or click to browse
            </p>

            <div className="flex gap-2">
              <Button
                onClick={handleButtonClick}
                disabled={isUploading}
                className="bg-[#E07A5F] hover:bg-[#c96a52] text-white"
              >
                <Camera className="w-4 h-4 mr-2" />
                Choose Photo
              </Button>
              <Button
                onClick={handleButtonClick}
                disabled={isUploading}
                variant="outline"
                className="border-[#3D405B]/20 text-[#3D405B]"
              >
                <Video className="w-4 h-4 mr-2" />
                Choose Video
              </Button>
            </div>

            <p className="text-xs text-[#3D405B]/40 mt-4">
              Supports: JPEG, PNG, GIF, WebP, MP4, MOV, WebM (max 50MB)
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
