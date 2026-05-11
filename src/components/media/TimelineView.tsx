import { formatMonthYear } from '@/lib/format'
import type { MediaItem, TimelineGroup } from '@/lib/types'
import { MediaCard } from './MediaCard'

interface TimelineViewProps {
  groups: TimelineGroup[]
  isLoading: boolean
  error: string | null
  onSelectMedia: (item: MediaItem) => void
}

export function TimelineView({ groups, isLoading, error, onSelectMedia }: TimelineViewProps) {
  if (isLoading) {
    return (
      <div style={{ padding: 'var(--space-6)' }} data-testid="timeline-loading">
        <div className="skeleton skeleton-title" style={{ width: '160px', marginBottom: 'var(--space-4)' }} />
        <div className="media-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton skeleton-thumb media-card" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: 'var(--space-6)' }}>
        <div className="alert alert-error" data-testid="timeline-error">{error}</div>
      </div>
    )
  }

  if (groups.length === 0) {
    return (
      <div className="empty-state" data-testid="timeline-empty">
        <p className="empty-state-title">No photos yet</p>
      </div>
    )
  }

  return (
    <div data-testid="timeline-view">
      {groups.map((group) => (
        <div
          key={`${group.year}-${group.month}`}
          className="timeline-group"
          data-testid={`timeline-group-${group.year}-${group.month}`}
        >
          <h2 className="timeline-month-header">
            {formatMonthYear(group.year, group.month)}
            <span
              style={{
                marginLeft: 'var(--space-2)',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-normal)',
                color: 'var(--color-text-tertiary)',
              }}
            >
              {group.count} photo{group.count !== 1 ? 's' : ''}
            </span>
          </h2>
          <div className="media-grid">
            {group.items.map((item) => (
              <MediaCard key={item.id} item={item} onSelect={onSelectMedia} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
