import MockAdapter from 'axios-mock-adapter'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { TimelineView } from '../TimelineView'
import { apiClient } from '@/lib/apiClient'
import type { TimelineGroup, MediaItem } from '@/lib/types'

const mock = new MockAdapter(apiClient)

beforeEach(() => {
  mock.reset()
  mock.onGet(/\/media\/.+\/thumbnail/).reply(200, new Blob())
})
afterAll(() => mock.restore())

const makeItem = (id: string): MediaItem => ({
  id,
  media_type: 'photo',
  mime_type: 'image/jpeg',
  original_path: `/uploads/${id}.jpg`,
  thumbnail_path: `/thumbs/${id}.jpg`,
  file_size_bytes: 1024,
  captured_at: '2024-04-15T10:00:00Z',
  status: 'ready',
  created_at: '2024-04-15T10:00:00Z',
})

const makeGroup = (year: number, month: number, ids: string[]): TimelineGroup => ({
  year,
  month,
  count: ids.length,
  items: ids.map(makeItem),
})

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('TimelineView — loading state', () => {
  it('renders skeleton loading state', () => {
    render(
      <TimelineView groups={[]} isLoading={true} error={null} onSelectMedia={vi.fn()} />,
    )
    expect(screen.getByTestId('timeline-loading')).toBeInTheDocument()
  })
})

describe('TimelineView — error state', () => {
  it('renders error message', () => {
    render(
      <TimelineView groups={[]} isLoading={false} error="Failed to load timeline." onSelectMedia={vi.fn()} />,
    )
    expect(screen.getByTestId('timeline-error')).toHaveTextContent('Failed to load timeline.')
  })
})

describe('TimelineView — empty state', () => {
  it('renders empty state when groups is empty', () => {
    render(
      <TimelineView groups={[]} isLoading={false} error={null} onSelectMedia={vi.fn()} />,
    )
    expect(screen.getByTestId('timeline-empty')).toBeInTheDocument()
  })
})

describe('TimelineView — rendered groups', () => {
  it('renders a group header for each group', () => {
    const groups = [
      makeGroup(2024, 4, ['a1', 'a2']),
      makeGroup(2024, 3, ['b1']),
    ]
    render(
      <TimelineView groups={groups} isLoading={false} error={null} onSelectMedia={vi.fn()} />,
    )
    expect(screen.getByTestId('timeline-group-2024-4')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-group-2024-3')).toBeInTheDocument()
  })

  it('shows correct photo count in header', () => {
    const groups = [makeGroup(2024, 4, ['x1', 'x2', 'x3'])]
    render(
      <TimelineView groups={groups} isLoading={false} error={null} onSelectMedia={vi.fn()} />,
    )
    expect(screen.getByTestId('timeline-group-2024-4')).toHaveTextContent('3 photos')
  })

  it('renders MediaCard for each item in the group', async () => {
    const groups = [makeGroup(2024, 5, ['m1', 'm2'])]
    render(
      <TimelineView groups={groups} isLoading={false} error={null} onSelectMedia={vi.fn()} />,
    )
    expect(screen.getByTestId('media-card-m1')).toBeInTheDocument()
    expect(screen.getByTestId('media-card-m2')).toBeInTheDocument()
  })

  it('calls onSelectMedia when a card is clicked', async () => {
    const onSelectMedia = vi.fn()
    const item = makeItem('click1')
    const groups = [makeGroup(2024, 5, ['click1'])]
    render(
      <TimelineView groups={groups} isLoading={false} error={null} onSelectMedia={onSelectMedia} />,
    )
    await userEvent.click(screen.getByTestId('media-card-click1'))
    await waitFor(() => expect(onSelectMedia).toHaveBeenCalledWith(item))
  })
})
