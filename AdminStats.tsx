import { useQuery } from '@tanstack/react-query'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Users,
  Activity,
  UserPlus,
  TrendingUp,
  Repeat,
  Calendar,
  BarChart,
} from 'lucide-react'
import {
  getAllUserActivityFn,
  getActivitySummaryFn,
} from '@/server/functions/user-activity'
import { format } from 'date-fns'

export function AdminStats() {
  const { data: summary } = useQuery({
    queryKey: ['activity-summary'],
    queryFn: () => getActivitySummaryFn(),
  })

  const { data: activities } = useQuery({
    queryKey: ['user-activities'],
    queryFn: () => getAllUserActivityFn(),
  })

  const stats = [
    {
      title: 'Total Users',
      value: summary?.totalUsers ?? 0,
      icon: Users,
      description: 'All registered users',
    },
    {
      title: 'Active Today',
      value: summary?.activeToday ?? 0,
      icon: Activity,
      description: 'Logged in last 24h',
    },
    {
      title: 'Active This Week',
      value: summary?.activeThisWeek ?? 0,
      icon: TrendingUp,
      description: 'Logged in last 7 days',
    },
    {
      title: 'New This Week',
      value: summary?.newUsersThisWeek ?? 0,
      icon: UserPlus,
      description: 'Signed up last 7 days',
    },
  ]

  const retentionStats = [
    {
      title: 'Returning Users',
      value: `${summary?.returningUserRate ?? 0}%`,
      icon: Repeat,
      description: 'Users with 2+ logins',
    },
    {
      title: 'Day 1 Retention',
      value: `${summary?.day1RetentionRate ?? 0}%`,
      icon: Calendar,
      description: 'Came back after 24h',
    },
    {
      title: 'Week 1 Retention',
      value: `${summary?.week1RetentionRate ?? 0}%`,
      icon: Calendar,
      description: 'Came back after 7 days',
    },
    {
      title: 'Avg Logins/User',
      value: summary?.avgLoginsPerUser ?? 0,
      icon: BarChart,
      description: 'Average engagement',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div>
        <h2 className="text-lg font-semibold font-fraunces mb-4 text-[#3D405B]">
          User Activity
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Retention Metrics */}
      <div>
        <h2 className="text-lg font-semibold font-fraunces mb-4 text-[#3D405B]">
          Retention Metrics
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {retentionStats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* User Activity Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Activity</CardTitle>
          <CardDescription>Recent login activity for all users</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium">Email</th>
                  <th className="text-left p-2 font-medium">Login Count</th>
                  <th className="text-left p-2 font-medium">Last Login</th>
                  <th className="text-left p-2 font-medium">Signed Up</th>
                </tr>
              </thead>
              <tbody>
                {activities?.activities.map((activity) => (
                  <tr key={activity.userId} className="border-b">
                    <td className="p-2 text-sm">{activity.email}</td>
                    <td className="p-2 text-sm">{activity.loginCount}</td>
                    <td className="p-2 text-sm">
                      {format(
                        new Date(activity.lastLoginAt),
                        'MMM d, yyyy h:mm a',
                      )}
                    </td>
                    <td className="p-2 text-sm">
                      {format(new Date(activity.signupAt), 'MMM d, yyyy')}
                    </td>
                  </tr>
                ))}
                {(!activities || activities.activities.length === 0) && (
                  <tr>
                    <td
                      colSpan={4}
                      className="p-8 text-center text-muted-foreground"
                    >
                      No user activity yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
