import { useEffect, useRef } from 'react'
import { trackUserLoginFn } from '@/server/functions/user-activity'

/**
 * Hook to track user activity on mount
 * Call this in your main dashboard or protected layout
 */
export function useTrackActivity() {
  const hasTracked = useRef(false)

  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true
      trackUserLoginFn().catch((error) => {
        console.error('Failed to track activity:', error)
      })
    }
  }, [])
}
