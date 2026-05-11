import MockAdapter from 'axios-mock-adapter'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { AlbumsPage } from '../AlbumsPage'
import { AlbumDetailPage } from '../AlbumDetailPage'
import { apiClient } from '@/lib/apiClient'
import type { Album, AlbumDetail, MediaItem, PaginatedResponse } from '@/lib/types'

const mock = new MockAdapter(apiClient)

const makeAlbum = (id: string, title = 'My Album'): Album => ({
  id,
  title,
  description: null,
  owner_id: 'user1',
  media_count: 0,
  created_at: '2024-04-01T00:00:00Z',
})

const makeItem = (id: string): MediaItem => ({
  id,
  media_type: 'photo',
  mime_type: 'image/jpeg',
  original_path: `/uploads/${id}.jpg`,
  thumbnail_path: `/thumbs/${id}.jpg`,
  file_size_bytes: 1024,
  captured_at: '2024-04-01T12:00:00Z',
  status: 'ready',
  created_at: '2024-04-01T12:00:00Z',
})

const makeAlbumDetail = (id: string, items: MediaItem[] = []): AlbumDetail => ({
  ...makeAlbum(id),
  media_count: items.length,
  items,
})

function renderAlbumsPage() {
  return render(
    <MemoryRouter initialEntries={['/albums']}>
      <Routes>
        <Route path="/albums" element={<AlbumsPage />} />
        <Route path="/album/:id" element={<AlbumDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

function renderAlbumDetailPage(albumId: string) {
  return render(
    <MemoryRouter initialEntries={[`/album/${albumId}`]}>
      <Routes>
        <Route path="/albums" element={<AlbumsPage />} />
        <Route path="/album/:id" element={<AlbumDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  mock.reset()
  mock.onGet(/\/media\/.+\/thumbnail/).reply(200, new Blob())
  mock.onGet(/\/media\/.+\/stream/).reply(200, new Blob())
})
afterAll(() => mock.restore())

// ── AlbumsPage ────────────────────────────────────────────────────────────────

describe('AlbumsPage — loading and empty states', () => {
  it('shows loading skeletons while fetching', () => {
    mock.onGet('/albums').reply(() => new Promise(() => {}))
    renderAlbumsPage()
    expect(screen.getByTestId('albums-loading')).toBeInTheDocument()
  })

  it('shows empty state when no albums exist', async () => {
    mock.onGet('/albums').replyOnce(200, [])
    renderAlbumsPage()
    await waitFor(() => expect(screen.getByTestId('albums-empty')).toBeInTheDocument())
    expect(screen.getByText(/No albums yet/)).toBeInTheDocument()
  })
})

describe('AlbumsPage — albums grid', () => {
  it('renders album cards after load', async () => {
    mock.onGet('/albums').replyOnce(200, [makeAlbum('a1', 'Vacation'), makeAlbum('a2', 'Family')])
    renderAlbumsPage()
    await waitFor(() => expect(screen.getByTestId('album-card-a1')).toBeInTheDocument())
    expect(screen.getByTestId('album-card-a2')).toBeInTheDocument()
    expect(screen.getByText('Vacation')).toBeInTheDocument()
  })
})

describe('AlbumsPage — create album', () => {
  it('opens create modal on "New Album" button click', async () => {
    mock.onGet('/albums').replyOnce(200, [])
    renderAlbumsPage()
    await waitFor(() => screen.getByTestId('new-album-btn'))
    await userEvent.click(screen.getByTestId('new-album-btn'))
    expect(screen.getByTestId('album-title-input')).toBeInTheDocument()
  })

  it('creates album and it appears in the grid', async () => {
    const newAlbum = makeAlbum('new1', 'New Album')
    mock.onGet('/albums').replyOnce(200, [])
    mock.onPost('/albums').replyOnce(200, newAlbum)
    renderAlbumsPage()
    await waitFor(() => screen.getByTestId('new-album-btn'))
    await userEvent.click(screen.getByTestId('new-album-btn'))
    await userEvent.type(screen.getByTestId('album-title-input'), 'New Album')
    await userEvent.click(screen.getByTestId('create-album-submit'))
    await waitFor(() => expect(screen.getByTestId('album-card-new1')).toBeInTheDocument())
  })
})

describe('AlbumsPage — delete album', () => {
  it('shows confirm then deletes on confirmation', async () => {
    mock.onGet('/albums').replyOnce(200, [makeAlbum('del1', 'To Delete')])
    mock.onDelete('/albums/del1').replyOnce(204)
    renderAlbumsPage()
    await waitFor(() => screen.getByTestId('album-card-del1'))
    await userEvent.click(screen.getByTestId('delete-album-btn-del1'))
    expect(screen.getByTestId('confirm-delete-album-del1')).toBeInTheDocument()
    await userEvent.click(screen.getByTestId('confirm-delete-album-del1'))
    await waitFor(() => expect(screen.queryByTestId('album-card-del1')).not.toBeInTheDocument())
  })
})

describe('AlbumsPage — navigation', () => {
  it('navigates to album detail on card cover click', async () => {
    const album = makeAlbum('nav1', 'Clickable')
    const detail: AlbumDetail = { ...album, items: [] }
    // /albums is called by both AlbumsPage and useAlbums inside AlbumDetailPage
    mock.onGet('/albums').reply(200, [album])
    mock.onGet('/albums/nav1').reply(200, detail)
    renderAlbumsPage()
    await waitFor(() => screen.getByTestId('album-cover-nav1'))
    await userEvent.click(screen.getByTestId('album-cover-nav1'))
    await waitFor(() => expect(screen.getByTestId('album-title')).toHaveTextContent('Clickable'))
  })
})

// ── AlbumDetailPage ───────────────────────────────────────────────────────────

describe('AlbumDetailPage — media display', () => {
  it('renders album media items', async () => {
    const items = [makeItem('i1'), makeItem('i2')]
    mock.onGet('/albums/detail1').replyOnce(200, makeAlbumDetail('detail1', items))
    renderAlbumDetailPage('detail1')
    await waitFor(() => expect(screen.getByTestId('album-media-grid')).toBeInTheDocument())
    expect(screen.getByTestId('media-card-i1')).toBeInTheDocument()
    expect(screen.getByTestId('media-card-i2')).toBeInTheDocument()
  })
})

describe('AlbumDetailPage — add photos', () => {
  it('opens photo picker modal on "Add Photos" click', async () => {
    mock.onGet('/albums/detail2').replyOnce(200, makeAlbumDetail('detail2'))
    const mediaPage: PaginatedResponse<MediaItem> = {
      data: [makeItem('lib1')],
      meta: { total: 1, page: 1, per_page: 100, pages: 1 },
    }
    mock.onGet(/\/media\?per_page=100/).replyOnce(200, mediaPage)
    renderAlbumDetailPage('detail2')
    await waitFor(() => screen.getByTestId('add-photos-btn'))
    await userEvent.click(screen.getByTestId('add-photos-btn'))
    await waitFor(() => expect(screen.getByTestId('photo-picker-grid')).toBeInTheDocument())
  })
})

describe('AlbumDetailPage — remove media', () => {
  it('calls removeMedia API when × button is clicked', async () => {
    const item = makeItem('rem1')
    mock.onGet('/albums/detail3').replyOnce(200, makeAlbumDetail('detail3', [item]))
    mock.onDelete('/albums/detail3/media/rem1').replyOnce(204)
    mock.onGet('/albums/detail3').replyOnce(200, makeAlbumDetail('detail3', []))
    renderAlbumDetailPage('detail3')
    await waitFor(() => screen.getByTestId('remove-media-rem1'))
    await userEvent.click(screen.getByTestId('remove-media-rem1'))
    await waitFor(() => expect(mock.history.delete.length).toBeGreaterThan(0))
    expect(mock.history.delete[0].url).toBe('/albums/detail3/media/rem1')
  })
})
