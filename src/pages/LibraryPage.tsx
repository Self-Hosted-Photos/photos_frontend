import { useState } from 'react'
import { useMedia } from '@/hooks/useMedia'
import { useUpload } from '@/hooks/useUpload'
import { useTimeline } from '@/hooks/useTimeline'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { MediaGrid } from '@/components/media/MediaGrid'
import { TimelineView } from '@/components/media/TimelineView'
import { MediaDetailModal } from '@/components/media/MediaDetailModal'
import { UploadDropzone } from '@/components/upload/UploadDropzone'
import { UploadProgressPanel } from '@/components/upload/UploadProgressPanel'
import { ShareDialog } from '@/components/sharing/ShareDialog'
import type { MediaItem } from '@/lib/types'

type ViewMode = 'grid' | 'timeline'

export function LibraryPage() {
  const [viewMode, setViewMode] = useLocalStorage<ViewMode>('pv-view-mode', 'grid')
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null)
  const [sharingMedia, setSharingMedia] = useState<MediaItem | null>(null)

  const { media, isLoading, isFetchingMore, sentinelRef, deleteMedia, prependMedia } = useMedia()
  const { files, quotaError, addFiles, clearDone } = useUpload(prependMedia)
  const { groups, isLoading: timelineLoading, error: timelineError } = useTimeline()

  const isEmpty = !isLoading && media.length === 0

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Library</h1>
        <div className="view-toggle">
          <button
            className={`view-toggle-btn${viewMode === 'grid' ? ' active' : ''}`}
            onClick={() => setViewMode('grid')}
            data-testid="view-toggle-grid"
          >
            Grid
          </button>
          <button
            className={`view-toggle-btn${viewMode === 'timeline' ? ' active' : ''}`}
            onClick={() => setViewMode('timeline')}
            data-testid="view-toggle-timeline"
          >
            Timeline
          </button>
        </div>
      </div>

      <UploadDropzone onFiles={addFiles} quotaError={quotaError} />

      {isLoading ? (
        <MediaGrid
          media={[]}
          isLoading={true}
          isFetchingMore={false}
          sentinelRef={sentinelRef}
          onSelectMedia={setSelectedMedia}
        />
      ) : isEmpty ? (
        <div className="empty-state" data-testid="library-empty">
          <p className="empty-state-title">No photos yet — drag photos here to upload</p>
        </div>
      ) : viewMode === 'grid' ? (
        <MediaGrid
          media={media}
          isLoading={false}
          isFetchingMore={isFetchingMore}
          sentinelRef={sentinelRef}
          onSelectMedia={setSelectedMedia}
        />
      ) : (
        <TimelineView
          groups={groups}
          isLoading={timelineLoading}
          error={timelineError}
          onSelectMedia={setSelectedMedia}
        />
      )}

      <UploadProgressPanel files={files} onClearDone={clearDone} />

      <MediaDetailModal
        item={selectedMedia}
        onClose={() => setSelectedMedia(null)}
        onDelete={deleteMedia}
        onShare={(item) => {
          setSharingMedia(item)
          setSelectedMedia(null)
        }}
      />

      {sharingMedia && (
        <ShareDialog
          mediaId={sharingMedia.id}
          onClose={() => setSharingMedia(null)}
        />
      )}
    </div>
  )
}
