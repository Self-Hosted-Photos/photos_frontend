import type { UploadFile } from '@/hooks/useUpload'
import { Button } from '@/components/ui/Button'

interface UploadProgressPanelProps {
  files: UploadFile[]
  onClearDone: () => void
}

function StatusIcon({ status }: { status: UploadFile['status'] }) {
  if (status === 'done') return <span style={{ color: 'var(--color-success)' }}>✓</span>
  if (status === 'error') return <span style={{ color: 'var(--color-error)' }}>✕</span>
  if (status === 'uploading') return <span className="spinner spinner-sm" aria-hidden="true" />
  return null
}

export function UploadProgressPanel({ files, onClearDone }: UploadProgressPanelProps) {
  if (files.length === 0) return null

  const doneCount = files.filter((f) => f.status === 'done' || f.status === 'error').length
  const title =
    doneCount === files.length
      ? `${doneCount} upload${doneCount !== 1 ? 's' : ''} complete`
      : `Uploading ${files.filter((f) => f.status === 'uploading').length} file${files.length !== 1 ? 's' : ''}…`

  return (
    <div className="upload-panel" data-testid="upload-panel" role="status" aria-live="polite">
      <div className="upload-panel-header">
        <span>{title}</span>
        <Button variant="ghost" size="sm" onClick={onClearDone} data-testid="clear-uploads-btn">
          Clear
        </Button>
      </div>

      <div className="upload-panel-files">
        {files.map((f) => (
          <div key={f.id} className="upload-panel-file" data-testid={`upload-file-${f.id}`}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="upload-file-name" title={f.name}>
                {f.name}
              </div>
              <div className="progress-bar-track" style={{ marginTop: 4 }}>
                <div
                  className={`progress-bar-fill${f.status === 'error' ? ' progress-bar-fill-error' : f.status === 'done' ? ' progress-bar-fill-done' : ''}`}
                  style={{ width: `${f.progress}%` }}
                  data-testid={`progress-bar-${f.id}`}
                />
              </div>
              {f.error && (
                <div
                  style={{ fontSize: 'var(--text-xs)', color: 'var(--color-error)', marginTop: 2 }}
                >
                  {f.error}
                </div>
              )}
            </div>
            <div className="upload-file-status">
              <StatusIcon status={f.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
