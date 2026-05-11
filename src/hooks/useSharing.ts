import { useCallback } from 'react'
import { apiClient } from '@/lib/apiClient'
import type { Share } from '@/lib/types'

interface UseSharingReturn {
  createPublicShare: (mediaId: string) => Promise<Share>
  createUserShare: (mediaId: string, recipientId: string) => Promise<Share>
  revokeShare: (shareId: string) => Promise<void>
}

export function useSharing(): UseSharingReturn {
  const createPublicShare = useCallback(async (mediaId: string): Promise<Share> => {
    const { data } = await apiClient.post<Share>('/shares', {
      share_type: 'public_link',
      target_media_id: mediaId,
    })
    return data
  }, [])

  const createUserShare = useCallback(async (mediaId: string, recipientId: string): Promise<Share> => {
    const { data } = await apiClient.post<Share>('/shares', {
      share_type: 'user',
      target_media_id: mediaId,
      shared_with_user_id: recipientId,
    })
    return data
  }, [])

  const revokeShare = useCallback(async (shareId: string): Promise<void> => {
    await apiClient.delete(`/shares/${shareId}`)
  }, [])

  return { createPublicShare, createUserShare, revokeShare }
}
