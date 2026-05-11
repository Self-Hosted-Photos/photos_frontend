import { useState } from 'react'
import { useSharing } from '@/hooks/useSharing'
import type { Share } from '@/lib/types'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

interface ShareDialogProps {
  mediaId: string
  onClose: () => void
}

type Tab = 'public' | 'user'

export function ShareDialog({ mediaId, onClose }: ShareDialogProps) {
  const [activeTab, setActiveTab] = useState<Tab>('public')
  const [publicShares, setPublicShares] = useState<Share[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const [recipientId, setRecipientId] = useState('')
  const [isSendingUser, setIsSendingUser] = useState(false)
  const [userShareResult, setUserShareResult] = useState<'success' | 'error' | null>(null)

  const { createPublicShare, createUserShare, revokeShare } = useSharing()

  const handleGenerateLink = async () => {
    setIsGenerating(true)
    setGenerateError(null)
    try {
      const share = await createPublicShare(mediaId)
      setPublicShares((prev) => [...prev, share])
    } catch {
      setGenerateError('Failed to generate link')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = async (share: Share) => {
    if (!share.public_token) return
    const url = `${window.location.origin}/share/${share.public_token}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(share.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      // clipboard not available in some environments
    }
  }

  const handleRevoke = async (shareId: string) => {
    try {
      await revokeShare(shareId)
      setPublicShares((prev) => prev.filter((s) => s.id !== shareId))
    } catch {
      // swallow — share list stays unchanged
    }
  }

  const handleUserShare = async () => {
    if (!recipientId.trim()) return
    setIsSendingUser(true)
    setUserShareResult(null)
    try {
      await createUserShare(mediaId, recipientId.trim())
      setUserShareResult('success')
      setRecipientId('')
    } catch {
      setUserShareResult('error')
    } finally {
      setIsSendingUser(false)
    }
  }

  return (
    <Modal isOpen={true} onClose={onClose} title="Share Photo" maxWidth="520px">
      <div className="tab-bar" role="tablist">
        <button
          role="tab"
          className={`tab-btn${activeTab === 'public' ? ' active' : ''}`}
          aria-selected={activeTab === 'public'}
          onClick={() => setActiveTab('public')}
          data-testid="tab-public"
        >
          Public Link
        </button>
        <button
          role="tab"
          className={`tab-btn${activeTab === 'user' ? ' active' : ''}`}
          aria-selected={activeTab === 'user'}
          onClick={() => setActiveTab('user')}
          data-testid="tab-user"
        >
          Share with User
        </button>
      </div>

      <div className="modal-body">
        {activeTab === 'public' && (
          <div data-testid="tab-public-content">
            <Button
              variant="primary"
              size="sm"
              onClick={handleGenerateLink}
              isLoading={isGenerating}
              data-testid="generate-link-btn"
            >
              Generate Link
            </Button>

            {generateError && (
              <div className="alert alert-error" style={{ marginTop: 'var(--space-3)' }} data-testid="generate-error">
                {generateError}
              </div>
            )}

            {publicShares.length > 0 && (
              <div style={{ marginTop: 'var(--space-4)' }} data-testid="public-shares-list">
                {publicShares.map((share) => {
                  const url = `${window.location.origin}/share/${share.public_token ?? ''}`
                  return (
                    <div key={share.id} className="share-link-field" data-testid={`share-link-${share.id}`}>
                      <input
                        className="share-link-input"
                        type="text"
                        readOnly
                        value={url}
                        data-testid={`share-url-${share.id}`}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCopy(share)}
                        data-testid={`copy-link-btn-${share.id}`}
                      >
                        {copiedId === share.id ? 'Copied!' : 'Copy'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRevoke(share.id)}
                        data-testid={`revoke-link-btn-${share.id}`}
                      >
                        Revoke
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'user' && (
          <div data-testid="tab-user-content">
            <div className="form-field">
              <label className="form-label" htmlFor="recipient-id">
                Recipient User ID
              </label>
              <input
                id="recipient-id"
                className="form-input"
                type="text"
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                placeholder="Enter user UUID…"
                data-testid="recipient-id-input"
              />
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={handleUserShare}
              isLoading={isSendingUser}
              disabled={!recipientId.trim()}
              style={{ marginTop: 'var(--space-3)' }}
              data-testid="send-user-share-btn"
            >
              Share
            </Button>
            {userShareResult === 'success' && (
              <div
                className="alert alert-success"
                style={{ marginTop: 'var(--space-3)' }}
                data-testid="user-share-success"
              >
                Photo shared successfully.
              </div>
            )}
            {userShareResult === 'error' && (
              <div
                className="alert alert-error"
                style={{ marginTop: 'var(--space-3)' }}
                data-testid="user-share-error"
              >
                Failed to share. Check the user ID and try again.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="modal-footer">
        <Button variant="ghost" size="sm" onClick={onClose} data-testid="close-share-dialog">
          Done
        </Button>
      </div>
    </Modal>
  )
}
