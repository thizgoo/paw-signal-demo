import { createFileRoute } from '@tanstack/react-router'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { AdminStats } from '@/components/dashboard/AdminStats'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useQuery } from '@tanstack/react-query'
import {
  getAllSuggestionsFn,
  getAllInterestedUsersFn,
} from '@/server/functions/feedback'
import { format } from 'date-fns'
import { Lightbulb, Bell } from 'lucide-react'

export const Route = createFileRoute('/_protected/admin')({
  component: AdminPage,
})

function AdminPage() {
  const { currentUser } = Route.useRouteContext()

  const { data: suggestionsData } = useQuery({
    queryKey: ['suggestions'],
    queryFn: () => getAllSuggestionsFn(),
  })

  const { data: interestedUsersData } = useQuery({
    queryKey: ['interested-users'],
    queryFn: () => getAllInterestedUsersFn(),
  })

  return (
    <DashboardLayout userName={currentUser?.name}>
      <div className="space-y-8">
        <div>
          <h1 className="font-fraunces text-3xl font-semibold text-[#3D405B]">
            Admin Dashboard
          </h1>
          <p className="text-[#3D405B]/60 font-sans mt-1">
            Monitor user activity and feedback
          </p>
        </div>

        <AdminStats />

        {/* Suggestions Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[#F4D35E]" />
              <div>
                <CardTitle>User Suggestions</CardTitle>
                <CardDescription>
                  Feedback and feature requests from users
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {suggestionsData?.suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="border border-[#3D405B]/10 rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-sm text-[#3D405B]">
                        {suggestion.suggestion}
                      </p>
                    </div>
                    {suggestion.category && (
                      <Badge variant="outline" className="shrink-0">
                        {suggestion.category}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#3D405B]/60">
                    <span>{suggestion.userEmail}</span>
                    <span>•</span>
                    <span>
                      {format(
                        new Date(suggestion.timestamp),
                        'MMM d, yyyy h:mm a',
                      )}
                    </span>
                  </div>
                </div>
              ))}
              {(!suggestionsData ||
                suggestionsData.suggestions.length === 0) && (
                <p className="text-center text-muted-foreground py-8">
                  No suggestions yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Interested Users Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#81B29A]" />
              <div>
                <CardTitle>Interested Users</CardTitle>
                <CardDescription>
                  Users who want updates about Paw Signal
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 font-medium">Contact</th>
                    <th className="text-left p-2 font-medium">Method</th>
                    <th className="text-left p-2 font-medium">Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {interestedUsersData?.interestedUsers.map((user) => (
                    <tr key={user.id} className="border-b">
                      <td className="p-2 text-sm">
                        {user.email || user.phone || 'N/A'}
                      </td>
                      <td className="p-2 text-sm">
                        <Badge variant="secondary">
                          {user.preferredContact}
                        </Badge>
                      </td>
                      <td className="p-2 text-sm">
                        {format(new Date(user.timestamp), 'MMM d, yyyy h:mm a')}
                      </td>
                    </tr>
                  ))}
                  {(!interestedUsersData ||
                    interestedUsersData.interestedUsers.length === 0) && (
                    <tr>
                      <td
                        colSpan={3}
                        className="p-8 text-center text-muted-foreground"
                      >
                        No interested users yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
