import { useInfiniteQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { nextCursor, type FilePage } from './list-directory'

export const listSharedWithMe = (cursor: string | null) =>
  apiClient.get<FilePage>('/api/v1/files/shared-with-me', { params: cursor ? { cursor } : {} })

export function useSharedWithMe() {
  return useInfiniteQuery({
    queryKey: ['shared-with-me'],
    queryFn: ({ pageParam }) => listSharedWithMe(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: nextCursor,
  })
}
