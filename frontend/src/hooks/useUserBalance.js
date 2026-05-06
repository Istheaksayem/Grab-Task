import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// Fetch user data from backend
async function fetchUserData(email) {
  const response = await fetch(`${API_URL}/api/auth/user/${email}`)
  if (!response.ok) {
    throw new Error('Failed to fetch user data')
  }
  const result = await response.json()
  return result.data
}

// Fetch recharge history
async function fetchRechargeHistory(userId) {
  const response = await fetch(`${API_URL}/api/recharge/history/${userId}`)
  if (!response.ok) {
    throw new Error('Failed to fetch recharge history')
  }
  const result = await response.json()
  return result.data
}

// Fetch withdrawal history
async function fetchWithdrawalHistory(userId) {
  const response = await fetch(`${API_URL}/api/withdrawal/history/${userId}`)
  if (!response.ok) {
    throw new Error('Failed to fetch withdrawal history')
  }
  const result = await response.json()
  return result.data
}

// Update NextAuth session
async function updateSession() {
  const response = await fetch('/api/auth/update-session', {
    method: 'POST',
  })
  if (!response.ok) {
    throw new Error('Failed to update session')
  }
  return response.json()
}

// Hook to get user balance with auto-refresh
export function useUserBalance() {
  const { data: session, update } = useSession()
  const queryClient = useQueryClient()

  // Query user data from backend
  const { data: userData, isLoading, error, refetch } = useQuery({
    queryKey: ['userData', session?.user?.email],
    queryFn: () => fetchUserData(session?.user?.email),
    enabled: !!session?.user?.email,
    refetchInterval: 5000, // Auto-refetch every 5 seconds
    refetchOnWindowFocus: true,
    onSuccess: async (data) => {
      // Update NextAuth session when data changes
      if (data && data.balance !== session?.user?.balance) {
        await update({
          ...session,
          user: {
            ...session?.user,
            balance: data.balance,
            vipTier: data.vipTier,
            name: data.name,
          }
        })
      }
    }
  })

  // Mutation to manually refresh balance
  const refreshMutation = useMutation({
    mutationFn: updateSession,
    onSuccess: async (result) => {
      if (result.success) {
        // Update NextAuth session
        await update({
          ...session,
          user: {
            ...session?.user,
            ...result.user
          }
        })
        // Invalidate and refetch user data
        queryClient.invalidateQueries(['userData'])
      }
    }
  })

  return {
    balance: userData?.balance || session?.user?.balance || 0,
    userData,
    isLoading,
    error,
    refresh: () => refreshMutation.mutate(),
    isRefreshing: refreshMutation.isPending,
  }
}

// Hook to check pending recharges
export function usePendingRecharges() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()

  const { data: recharges, isLoading } = useQuery({
    queryKey: ['recharges', session?.user?.id],
    queryFn: () => fetchRechargeHistory(session?.user?.id),
    enabled: !!session?.user?.id,
    refetchInterval: 3000, // Check every 3 seconds
    refetchOnWindowFocus: true,
    onSuccess: (data) => {
      // If no pending recharges, invalidate user data to refresh balance
      const hasPending = data?.some(r => r.status === 'pending')
      if (!hasPending) {
        queryClient.invalidateQueries(['userData'])
      }
    }
  })

  const pendingCount = recharges?.filter(r => r.status === 'pending').length || 0
  const hasPending = pendingCount > 0

  return {
    recharges,
    pendingCount,
    hasPending,
    isLoading,
  }
}

// Hook to check pending withdrawals
export function usePendingWithdrawals() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()

  const { data: withdrawals, isLoading } = useQuery({
    queryKey: ['withdrawals', session?.user?.id],
    queryFn: () => fetchWithdrawalHistory(session?.user?.id),
    enabled: !!session?.user?.id,
    refetchInterval: 3000, // Check every 3 seconds
    refetchOnWindowFocus: true,
    onSuccess: (data) => {
      // If no pending withdrawals, invalidate user data to refresh balance
      const hasPending = data?.some(w => w.status === 'pending')
      if (!hasPending) {
        queryClient.invalidateQueries(['userData'])
      }
    }
  })

  const pendingCount = withdrawals?.filter(w => w.status === 'pending').length || 0
  const hasPending = pendingCount > 0

  return {
    withdrawals,
    pendingCount,
    hasPending,
    isLoading,
  }
}
