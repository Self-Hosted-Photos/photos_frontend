import type { MediaItem } from '@/lib/types'
import { MediaCard } from './MediaCard'

interface MediaGridProps {
  media: MediaItem[]
  isLoading: boolean
  isFetchingMore: boolean
  sentinelRef: (node: HTMLDivElement | null) => void
  onSelectMedia: (item: MediaItem) => void
}

const SKELETON_COUNT = 12

export function MediaGrid({
  media,
  isLoading,
  isFetchingMore,
  sentinelRef,
  onSelectMedia,
}: MediaGridProps) {
  if (isLoading) {
    return (
      <div className="media-grid" data-testid="media-grid-loading">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <div key={i} className="skeleton skeleton-thumb media-card" />
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="media-grid" data-testid="media-grid">
        {media.map((item) => (
          <MediaCard key={item.id} item={item} onSelect={onSelectMedia} />
        ))}
      </div>

      {isFetchingMore && (
        <div className="media-grid" data-testid="media-grid-more-loading">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton skeleton-thumb media-card" />
          ))}
        </div>
      )}

      {/* Sentinel for IntersectionObserver — invisible, triggers loadMore */}
      <div ref={sentinelRef} style={{ height: 1 }} data-testid="scroll-sentinel" />
    </>
  )
}
