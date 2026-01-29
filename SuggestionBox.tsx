import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Lightbulb, Send } from 'lucide-react'
import { submitSuggestionFn } from '@/server/functions/feedback'
import { toast } from 'sonner'

export function SuggestionBox() {
  const [suggestion, setSuggestion] = useState('')
  const [category, setCategory] = useState<
    'feature' | 'improvement' | 'bug' | 'other'
  >('feature')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!suggestion.trim()) {
      toast.error('Please enter a suggestion')
      return
    }

    setIsSubmitting(true)
    try {
      await submitSuggestionFn({
        data: {
          suggestion: suggestion.trim(),
          category,
        },
      })

      toast.success('Thank you for your feedback!')
      setSuggestion('')
      setCategory('feature')
    } catch (error) {
      console.error('Failed to submit suggestion:', error)
      toast.error('Failed to submit suggestion')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="border-[#3D405B]/10">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#F4D35E]/20 rounded-lg flex items-center justify-center">
            <Lightbulb className="w-4 h-4 text-[#F4D35E]" />
          </div>
          <div>
            <CardTitle className="text-lg">Share Your Thoughts</CardTitle>
            <CardDescription>
              Help us improve Paw Signal with your feedback
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={category}
              onValueChange={(value) => setCategory(value as typeof category)}
            >
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="feature">Feature Request</SelectItem>
                <SelectItem value="improvement">Improvement</SelectItem>
                <SelectItem value="bug">Bug Report</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="suggestion">Your Suggestion</Label>
            <Textarea
              id="suggestion"
              placeholder="Tell us what you think..."
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              rows={4}
              maxLength={1000}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">
              {suggestion.length}/1000
            </p>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || !suggestion.trim()}
            className="w-full bg-[#E07A5F] hover:bg-[#c96a52]"
          >
            {isSubmitting ? (
              'Submitting...'
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Submit Feedback
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
