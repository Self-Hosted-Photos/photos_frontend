import { useCallback, useRef, useState } from 'react'
import { useAuthStore } from '@/lib/authStore'
import type { MediaItem } from '@/lib/types'

export interface UploadFile {
  id: string
  name: string
  size: number
  progress: number
  status: 'queued' | 'uploading' | 'done' | 'error'
  error?: string
  mediaItem?: MediaItem
}

interface UseUploadReturn {
  files: UploadFile[]
  isUploading: boolean
  quotaError: string | null
  addFiles: (newFiles: File[]) => void
  clearDone: () => void
}

const MAX_CONCURRENT = 10
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/heic', 'image/gif'])

function uploadOne(
  file: File,
  id: string,
  token: string | null,
  onProgress: (id: string, progress: number) => void,
  onDone: (id: string, item: MediaItem) => void,
  onError: (id: string, error: string, isQuota?: boolean) => void,
): void {
  const xhr = new XMLHttpRequest()
  const formData = new FormData()
  formData.append('file', file)

  xhr.upload.onprogress = (e) => {
    if (e.lengthComputable) {
      onProgress(id, Math.round((e.loaded / e.total) * 100))
    }
  }

  xhr.onload = () => {
    if (xhr.status === 200 || xhr.status === 201 || xhr.status === 202) {
      try {
        const item = JSON.parse(xhr.responseText) as MediaItem
        onDone(id, item)
      } catch {
        onError(id, 'Upload failed')
      }
    } else if (xhr.status === 413) {
      onError(id, 'File too large')
    } else if (xhr.status === 422) {
      try {
        const body = JSON.parse(xhr.responseText) as { detail?: { code?: string } }
        if (body.detail?.code === 'QUOTA_EXCEEDED') {
          onError(id, 'Quota exceeded', true)
        } else {
          onError(id, 'Upload failed')
        }
      } catch {
        onError(id, 'Upload failed')
      }
    } else {
      onError(id, 'Upload failed')
    }
  }

  xhr.onerror = () => onError(id, 'Network error')

  xhr.open('POST', '/api/v1/media/upload')
  if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  xhr.send(formData)
}

export function useUpload(onSuccess?: (item: MediaItem) => void): UseUploadReturn {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [quotaError, setQuotaError] = useState<string | null>(null)
  const activeCountRef = useRef(0)

  const updateFile = useCallback((id: string, patch: Partial<UploadFile>) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)))
  }, [])

  const startUpload = useCallback(
    (file: File, id: string) => {
      activeCountRef.current += 1
      const token = useAuthStore.getState().accessToken

      uploadOne(
        file,
        id,
        token,
        (fid, progress) => updateFile(fid, { progress }),
        (fid, item) => {
          activeCountRef.current -= 1
          updateFile(fid, { status: 'done', progress: 100, mediaItem: item })
          onSuccess?.(item)
        },
        (fid, error, isQuota) => {
          activeCountRef.current -= 1
          if (isQuota) {
            setQuotaError('Storage quota exceeded. Free up space by deleting photos.')
            updateFile(fid, { status: 'error', error: 'Quota exceeded' })
          } else {
            updateFile(fid, { status: 'error', error })
          }
        },
      )
    },
    [onSuccess, updateFile],
  )

  const addFiles = useCallback(
    (newFiles: File[]) => {
      const accepted = newFiles.filter((f) => ACCEPTED_TYPES.has(f.type)).slice(0, MAX_CONCURRENT)
      if (accepted.length === 0) return

      const entries: UploadFile[] = accepted.map((f) => ({
        id: crypto.randomUUID(),
        name: f.name,
        size: f.size,
        progress: 0,
        status: 'uploading',
      }))

      setFiles((prev) => [...prev, ...entries])
      setQuotaError(null)

      entries.forEach((entry, i) => {
        startUpload(accepted[i], entry.id)
      })
    },
    [startUpload],
  )

  const clearDone = useCallback(() => {
    setFiles((prev) => prev.filter((f) => f.status !== 'done' && f.status !== 'error'))
  }, [])

  const isUploading = files.some((f) => f.status === 'uploading' || f.status === 'queued')

  return { files, isUploading, quotaError, addFiles, clearDone }
}
