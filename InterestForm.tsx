import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Bell, Check } from 'lucide-react'
import { submitInterestFn } from '@/server/functions/feedback'
import { toast } from 'sonner'

export function InterestForm() {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredContact, setPreferredContact] = useState<'email' | 'phone'>(
    'email',
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (preferredContact === 'email' && !email) {
      toast.error('Please enter your email')
      return
    }

    if (preferredContact === 'phone' && !phone) {
      toast.error('Please enter your phone number')
      return
    }

    setIsSubmitting(true)
    try {
      await submitInterestFn({
        data: {
          email: email || undefined,
          phone: phone || undefined,
          preferredContact,
        },
      })

      toast.success("Thanks! We'll keep you updated!")
      setIsSubmitted(true)
    } catch (error) {
      console.error('Failed to submit interest:', error)
      toast.error('Failed to submit. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <Card className="border-[#81B29A]/30 bg-[#81B29A]/5">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-12 h-12 bg-[#81B29A] rounded-full flex items-center justify-center">
              <Check className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-fraunces text-lg font-semibold text-[#3D405B]">
                You're on the list!
              </h3>
              <p className="text-sm text-[#3D405B]/60 mt-1">
                We'll reach out with updates about Paw Signal
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-[#3D405B]/10">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#81B29A]/20 rounded-lg flex items-center justify-center">
            <Bell className="w-4 h-4 text-[#81B29A]" />
          </div>
          <div>
            <CardTitle className="text-lg">Stay Updated</CardTitle>
            <CardDescription>
              Get notified about new features and updates
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <Label>How should we contact you?</Label>
            <RadioGroup
              value={preferredContact}
              onValueChange={(value: 'email' | 'phone') =>
                setPreferredContact(value)
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="email" id="email-option" />
                <Label
                  htmlFor="email-option"
                  className="font-normal cursor-pointer"
                >
                  Email
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="phone" id="phone-option" />
                <Label
                  htmlFor="phone-option"
                  className="font-normal cursor-pointer"
                >
                  Phone
                </Label>
              </div>
            </RadioGroup>
          </div>

          {preferredContact === 'email' && (
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          {preferredContact === 'phone' && (
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="(555) 123-4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#81B29A] hover:bg-[#6a9a82]"
          >
            {isSubmitting ? 'Submitting...' : 'Keep Me Updated'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
