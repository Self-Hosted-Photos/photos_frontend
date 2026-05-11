export interface MediaItem {
  id: string
  media_type: 'photo' | 'video'
  mime_type: string
  original_path: string
  thumbnail_path: string
  file_size_bytes: number
  captured_at: string | null
  status: 'ready' | 'processing'
  created_at: string
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: { total: number; page: number; per_page: number; pages: number }
}

export interface TimelineGroup {
  year: number
  month: number
  count: number
  items: MediaItem[]
}

export interface Album {
  id: string
  title: string
  description: string | null
  owner_id: string
  media_count: number
  created_at: string
}

export interface AlbumDetail extends Album {
  items: MediaItem[]
}

export interface Share {
  id: string
  share_type: 'public_link' | 'user'
  public_token: string | null
  target_media_id: string | null
  target_album_id: string | null
  created_at: string
  expires_at: string | null
}

export interface PublicShareResponse {
  share_type: 'media' | 'album'
  media: MediaItem | null
  album: AlbumDetail | null
}
