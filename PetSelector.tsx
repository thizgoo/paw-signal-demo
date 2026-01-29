import { useState } from 'react'
import {
  Plus,
  ChevronDown,
  Dog,
  Cat,
  HelpCircle,
  Check,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Pets } from '@/server/lib/appwrite.types'

interface PetSelectorProps {
  pets: Pets[]
  selectedPet: Pets | null
  onSelectPet: (pet: Pets | null) => void
  onCreatePet: (data: {
    name: string
    type: 'dog' | 'cat' | 'other'
    breed?: string
    age?: number
  }) => Promise<void>
  onDeletePet: (id: string) => Promise<void>
  isLoading?: boolean
}

const petTypeIcons = {
  dog: Dog,
  cat: Cat,
  other: HelpCircle,
}

export function PetSelector({
  pets,
  selectedPet,
  onSelectPet,
  onCreatePet,
  onDeletePet,
  isLoading,
}: PetSelectorProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [newPet, setNewPet] = useState({
    name: '',
    type: 'dog' as 'dog' | 'cat' | 'other',
    breed: '',
    age: '',
  })

  const handleCreatePet = async () => {
    if (!newPet.name.trim()) return

    setIsCreating(true)
    try {
      await onCreatePet({
        name: newPet.name.trim(),
        type: newPet.type,
        breed: newPet.breed.trim() || undefined,
        age: newPet.age ? parseInt(newPet.age) : undefined,
      })
      setNewPet({ name: '', type: 'dog', breed: '', age: '' })
      setIsDialogOpen(false)
    } finally {
      setIsCreating(false)
    }
  }

  const SelectedIcon = selectedPet
    ? petTypeIcons[selectedPet.type as keyof typeof petTypeIcons]
    : null

  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="min-w-[200px] justify-between bg-white border-[#3D405B]/10 hover:bg-[#3D405B]/5 text-[#3D405B]"
            disabled={isLoading}
          >
            <span className="flex items-center gap-2">
              {selectedPet ? (
                <>
                  {SelectedIcon && (
                    <SelectedIcon className="w-4 h-4 text-[#E07A5F]" />
                  )}
                  <span className="font-medium">{selectedPet.name}</span>
                </>
              ) : (
                <span className="text-[#3D405B]/60">Select a pet</span>
              )}
            </span>
            <ChevronDown className="w-4 h-4 ml-2 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[220px]">
          <DropdownMenuItem
            onClick={() => onSelectPet(null)}
            className="flex items-center justify-between"
          >
            <span className="text-[#3D405B]/60">All pets</span>
            {!selectedPet && <Check className="w-4 h-4 text-[#81B29A]" />}
          </DropdownMenuItem>
          {pets.map((pet) => {
            const Icon = petTypeIcons[pet.type as keyof typeof petTypeIcons]
            return (
              <DropdownMenuItem
                key={pet.$id}
                onClick={() => onSelectPet(pet)}
                className="flex items-center justify-between group"
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-[#E07A5F]" />
                  {pet.name}
                </span>
                <div className="flex items-center gap-1">
                  {selectedPet?.$id === pet.$id && (
                    <Check className="w-4 h-4 text-[#81B29A]" />
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (
                        confirm(
                          `Delete ${pet.name}? This will also delete all their signals.`,
                        )
                      ) {
                        void onDeletePet(pet.$id)
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded transition-opacity"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </button>
                </div>
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            size="icon"
            className="bg-[#81B29A] hover:bg-[#6a9a82] text-white rounded-full shadow-md"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-fraunces text-2xl text-[#3D405B]">
              Add a new pet
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="pet-name" className="text-[#3D405B]">
                Name *
              </Label>
              <Input
                id="pet-name"
                placeholder="What's your pet's name?"
                value={newPet.name}
                onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
                className="border-[#3D405B]/20 focus:border-[#E07A5F] focus:ring-[#E07A5F]/20"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#3D405B]">Type *</Label>
              <Select
                value={newPet.type}
                onValueChange={(value: 'dog' | 'cat' | 'other') =>
                  setNewPet({ ...newPet, type: value })
                }
              >
                <SelectTrigger className="border-[#3D405B]/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dog">
                    <span className="flex items-center gap-2">
                      <Dog className="w-4 h-4" /> Dog
                    </span>
                  </SelectItem>
                  <SelectItem value="cat">
                    <span className="flex items-center gap-2">
                      <Cat className="w-4 h-4" /> Cat
                    </span>
                  </SelectItem>
                  <SelectItem value="other">
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4" /> Other
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pet-breed" className="text-[#3D405B]">
                  Breed
                </Label>
                <Input
                  id="pet-breed"
                  placeholder="e.g., Golden Retriever"
                  value={newPet.breed}
                  onChange={(e) =>
                    setNewPet({ ...newPet, breed: e.target.value })
                  }
                  className="border-[#3D405B]/20"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pet-age" className="text-[#3D405B]">
                  Age (years)
                </Label>
                <Input
                  id="pet-age"
                  type="number"
                  min="0"
                  max="50"
                  placeholder="e.g., 3"
                  value={newPet.age}
                  onChange={(e) =>
                    setNewPet({ ...newPet, age: e.target.value })
                  }
                  className="border-[#3D405B]/20"
                />
              </div>
            </div>

            <Button
              onClick={handleCreatePet}
              disabled={!newPet.name.trim() || isCreating}
              className="w-full bg-[#E07A5F] hover:bg-[#c96a52] text-white mt-4"
            >
              {isCreating ? 'Adding...' : 'Add Pet'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
