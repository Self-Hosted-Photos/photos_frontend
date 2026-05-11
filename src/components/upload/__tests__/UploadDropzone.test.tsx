import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { UploadDropzone } from '../UploadDropzone'
import { UploadProgressPanel } from '../UploadProgressPanel'
import type { UploadFile } from '@/hooks/useUpload'

// ── UploadDropzone tests ──────────────────────────────────────────────────────

describe('UploadDropzone — idle state', () => {
  it('renders the dropzone with prompt text', () => {
    render(<UploadDropzone onFiles={vi.fn()} quotaError={null} />)
    expect(screen.getByTestId('upload-dropzone')).toBeInTheDocument()
    expect(screen.getByText(/drag photos here/i)).toBeInTheDocument()
  })
})

describe('UploadDropzone — drag interaction', () => {
  it('sets data-drag-active=true on dragenter', () => {
    render(<UploadDropzone onFiles={vi.fn()} quotaError={null} />)
    const dropzone = screen.getByTestId('upload-dropzone')
    fireEvent.dragEnter(dropzone)
    expect(dropzone).toHaveAttribute('data-drag-active', 'true')
  })

  it('resets data-drag-active on dragleave', () => {
    render(<UploadDropzone onFiles={vi.fn()} quotaError={null} />)
    const dropzone = screen.getByTestId('upload-dropzone')
    fireEvent.dragEnter(dropzone)
    fireEvent.dragLeave(dropzone)
    expect(dropzone).toHaveAttribute('data-drag-active', 'false')
  })

  it('calls onFiles with dropped files', () => {
    const onFiles = vi.fn()
    render(<UploadDropzone onFiles={onFiles} quotaError={null} />)
    const file = new File(['img'], 'photo.jpg', { type: 'image/jpeg' })
    fireEvent.drop(screen.getByTestId('upload-dropzone'), {
      dataTransfer: { files: [file] },
    })
    expect(onFiles).toHaveBeenCalledWith([file])
  })
})

describe('UploadDropzone — file input', () => {
  it('calls onFiles when file input changes', async () => {
    const onFiles = vi.fn()
    render(<UploadDropzone onFiles={onFiles} quotaError={null} />)
    const input = screen.getByTestId('upload-file-input')
    const file = new File(['img'], 'snap.png', { type: 'image/png' })
    await userEvent.upload(input, file)
    expect(onFiles).toHaveBeenCalledWith([file])
  })
})

describe('UploadDropzone — quota error', () => {
  it('shows quota error banner when quotaError is set', () => {
    render(<UploadDropzone onFiles={vi.fn()} quotaError="Storage quota exceeded." />)
    expect(screen.getByTestId('quota-error')).toBeInTheDocument()
    expect(screen.getByText('Storage quota exceeded.')).toBeInTheDocument()
  })

  it('hides quota error banner when quotaError is null', () => {
    render(<UploadDropzone onFiles={vi.fn()} quotaError={null} />)
    expect(screen.queryByTestId('quota-error')).not.toBeInTheDocument()
  })
})

// ── UploadProgressPanel tests ─────────────────────────────────────────────────

const makeFile = (overrides: Partial<UploadFile> = {}): UploadFile => ({
  id: 'f1',
  name: 'photo.jpg',
  size: 1024,
  progress: 0,
  status: 'uploading',
  ...overrides,
})

describe('UploadProgressPanel — visibility', () => {
  it('returns null when files list is empty', () => {
    const { container } = render(<UploadProgressPanel files={[]} onClearDone={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders panel when there are files', () => {
    render(<UploadProgressPanel files={[makeFile()]} onClearDone={vi.fn()} />)
    expect(screen.getByTestId('upload-panel')).toBeInTheDocument()
  })
})

describe('UploadProgressPanel — file states', () => {
  it('renders progress bar for an uploading file', () => {
    const f = makeFile({ id: 'u1', status: 'uploading', progress: 42 })
    render(<UploadProgressPanel files={[f]} onClearDone={vi.fn()} />)
    const bar = screen.getByTestId('progress-bar-u1')
    expect(bar).toHaveStyle({ width: '42%' })
  })

  it('renders ✓ icon for done files', () => {
    render(
      <UploadProgressPanel
        files={[makeFile({ id: 'd1', status: 'done', progress: 100 })]}
        onClearDone={vi.fn()}
      />,
    )
    expect(screen.getByTestId('upload-file-d1')).toHaveTextContent('✓')
  })

  it('renders ✕ icon for error files', () => {
    render(
      <UploadProgressPanel
        files={[makeFile({ id: 'e1', status: 'error', error: 'File too large' })]}
        onClearDone={vi.fn()}
      />,
    )
    expect(screen.getByTestId('upload-file-e1')).toHaveTextContent('✕')
    expect(screen.getByTestId('upload-file-e1')).toHaveTextContent('File too large')
  })
})
