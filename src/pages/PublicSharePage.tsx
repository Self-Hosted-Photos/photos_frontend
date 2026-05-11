import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { publicClient } from '@/lib/publicClient'
import type { PublicShareResponse } from '@/lib/types'
import { formatBytes, formatDate } from '@/lib/format'

export function PublicSharePage() {
  const { token } = useParams<{ token: string }>()
  const [data, setData] = useState<PublicShareResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!token) {
      setNotFound(true)
      setIsLoading(false)
      return
    }
    publicClient
      .get<PublicShareResponse>(`/share/${token}`)
      .then(({ data: res }) => setData(res))
      .catch(() => setNotFound(true))
      .finally(() => setIsLoading(false))
  }, [token])

  if (isLoading) {
    return (
      <div className="flex-center" style={{ minHeight: '100dvh' }} data-testid="share-loading">
        <div className="spinner" aria-label="Loading…" />
      </div>
    )
  }

  if (notFound || !data) {
    return (
      <div className="flex-center" style={{ minHeight: '100dvh', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div className="alert alert-error" data-testid="share-not-found">
          This link has expired or no longer exists.
        </div>
        <Link to="/login" data-testid="back-to-login">
          Back to Pixel Vault
        </Link>
      </div>
    )
  }

  if (data.share_type === 'media' && data.media) {
    const item = data.media
    const filename = item.original_path.split('/').pop() ?? item.original_path
    return (
      <div
        className="flex-center"
        style={{ minHeight: '100dvh', flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-6)' }}
        data-testid="share-media-view"
      >
        <h1 style={{ fontSize: 'var(--text-xl)' }}>Photo shared with you</h1>
        <div
          className="media-detail-meta"
          style={{ maxWidth: '400px', width: '100%' }}
          data-testid="share-media-meta"
        >
          <span className="media-detail-label">Filename</span>
          <span className="media-detail-value" data-testid="share-filename">{filename}</span>

          <span className="media-detail-label">Date</span>
          <span className="media-detail-value" data-testid="share-date">
            {formatDate(item.captured_at ?? item.created_at)}
          </span>

          <span className="media-detail-label">Size</span>
          <span className="media-detail-value" data-testid="share-size">
            {formatBytes(item.file_size_bytes)}
          </span>

          <span className="media-detail-label">Type</span>
          <span className="media-detail-value" data-testid="share-type">{item.media_type}</span>
        </div>
        <Link to="/login" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          Sign in to Pixel Vault
        </Link>
      </div>
    )
  }

  if (data.share_type === 'album' && data.album) {
    const album = data.album
    return (
      <div
        className="flex-center"
        style={{ minHeight: '100dvh', flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-6)' }}
        data-testid="share-album-view"
      >
        <h1 style={{ fontSize: 'var(--text-xl)' }}>Album shared with you</h1>
        <p data-testid="share-album-title">{album.title}</p>
        <p className="text-secondary" data-testid="share-album-count">
          {album.media_count} photo{album.media_count !== 1 ? 's' : ''}
        </p>
        <Link to="/login" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          Sign in to Pixel Vault
        </Link>
      </div>
    )
  }

  return null
}
