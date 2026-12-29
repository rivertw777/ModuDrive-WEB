import { useInfiniteQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { nextCursor, type FilePage } from './list-directory'

export const listFavorites = (cursor: string | null) =>
  apiClient.get<FilePage>('/api/v1/files/favorites', { params: cursor ? { cursor } : {} })

export function useFavorites() {
  return useInfiniteQuery({
    queryKey: ['favorites'],
    queryFn: ({ pageParam }) => listFavorites(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: nextCursor,
  })
}
