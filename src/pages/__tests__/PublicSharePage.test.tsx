import MockAdapter from 'axios-mock-adapter'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { PublicSharePage } from '../PublicSharePage'
import { publicClient } from '@/lib/publicClient'
import type { PublicShareResponse, MediaItem, AlbumDetail } from '@/lib/types'

const mock = new MockAdapter(publicClient)

const makeItem = (): MediaItem => ({
  id: 'm1',
  media_type: 'photo',
  mime_type: 'image/jpeg',
  original_path: '/uploads/holiday.jpg',
  thumbnail_path: '/thumbs/holiday.jpg',
  file_size_bytes: 1_500_000,
  captured_at: '2024-07-04T15:00:00Z',
  status: 'ready',
  created_at: '2024-07-04T15:00:00Z',
})

const makeAlbumDetail = (): AlbumDetail => ({
  id: 'alb1',
  title: 'Summer Vacation',
  description: null,
  owner_id: 'u1',
  media_count: 5,
  created_at: '2024-07-01T00:00:00Z',
  items: [],
})

function renderPage(token = 'abc123') {
  return render(
    <MemoryRouter initialEntries={[`/share/${token}`]}>
      <Routes>
        <Route path="/share/:token" element={<PublicSharePage />} />
        <Route path="/login" element={<div>Login</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => mock.reset())
afterAll(() => mock.restore())

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('PublicSharePage — loading', () => {
  it('shows loading spinner initially', () => {
    mock.onGet(/\/share\//).reply(() => new Promise(() => {}))
    renderPage()
    expect(screen.getByTestId('share-loading')).toBeInTheDocument()
  })
})

describe('PublicSharePage — media share', () => {
  it('renders media metadata for a media share', async () => {
    const response: PublicShareResponse = {
      share_type: 'media',
      media: makeItem(),
      album: null,
    }
    mock.onGet('/share/abc123').replyOnce(200, response)
    renderPage()
    await waitFor(() => expect(screen.getByTestId('share-media-view')).toBeInTheDocument())
    expect(screen.getByTestId('share-filename')).toHaveTextContent('holiday.jpg')
    expect(screen.getByTestId('share-size')).toHaveTextContent('1.4 MB')
    expect(screen.getByTestId('share-type')).toHaveTextContent('photo')
  })

  it('does not render an img element (no auth token available)', async () => {
    const response: PublicShareResponse = {
      share_type: 'media',
      media: makeItem(),
      album: null,
    }
    mock.onGet('/share/abc123').replyOnce(200, response)
    renderPage()
    await waitFor(() => expect(screen.getByTestId('share-media-view')).toBeInTheDocument())
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})

describe('PublicSharePage — album share', () => {
  it('renders album title and count for an album share', async () => {
    const response: PublicShareResponse = {
      share_type: 'album',
      media: null,
      album: makeAlbumDetail(),
    }
    mock.onGet('/share/tok99').replyOnce(200, response)
    renderPage('tok99')
    await waitFor(() => expect(screen.getByTestId('share-album-view')).toBeInTheDocument())
    expect(screen.getByTestId('share-album-title')).toHaveTextContent('Summer Vacation')
    expect(screen.getByTestId('share-album-count')).toHaveTextContent('5 photos')
  })
})

describe('PublicSharePage — expired/not found', () => {
  it('shows error message for 404 response', async () => {
    mock.onGet('/share/expired').replyOnce(404)
    renderPage('expired')
    await waitFor(() => expect(screen.getByTestId('share-not-found')).toBeInTheDocument())
    expect(screen.getByText(/expired or no longer exists/i)).toBeInTheDocument()
  })

  it('shows "Back to Pixel Vault" link in error state', async () => {
    mock.onGet('/share/gone').replyOnce(404)
    renderPage('gone')
    await waitFor(() => expect(screen.getByTestId('back-to-login')).toBeInTheDocument())
    expect(screen.getByTestId('back-to-login')).toHaveTextContent('Back to Pixel Vault')
  })

  it('is accessible without authentication (no redirect to /login)', async () => {
    const response: PublicShareResponse = {
      share_type: 'media',
      media: makeItem(),
      album: null,
    }
    mock.onGet('/share/noauth').replyOnce(200, response)
    renderPage('noauth')
    await waitFor(() => expect(screen.getByTestId('share-media-view')).toBeInTheDocument())
    expect(screen.queryByText('Login')).not.toBeInTheDocument()
  })
})

describe('PublicSharePage — date formatting', () => {
  it('renders the captured date for a media share', async () => {
    const response: PublicShareResponse = {
      share_type: 'media',
      media: makeItem(),
      album: null,
    }
    mock.onGet('/share/datetest').replyOnce(200, response)
    renderPage('datetest')
    await waitFor(() => expect(screen.getByTestId('share-date')).toBeInTheDocument())
    expect(screen.getByTestId('share-date')).toHaveTextContent('Jul 4, 2024')
  })
})
