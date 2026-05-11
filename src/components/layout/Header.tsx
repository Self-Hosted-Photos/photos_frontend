import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'

interface HeaderProps {
  onUploadClick?: () => void
}

export function Header({ onUploadClick }: HeaderProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="header" data-testid="app-header">
      <NavLink to="/library" className="header-logo">
        Pixel Vault
      </NavLink>

      <nav className="header-nav" aria-label="Main navigation">
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `header-nav-link${isActive ? ' active' : ''}`
          }
          data-testid="nav-library"
        >
          Library
        </NavLink>
        <NavLink
          to="/albums"
          className={({ isActive }) =>
            `header-nav-link${isActive ? ' active' : ''}`
          }
          data-testid="nav-albums"
        >
          Albums
        </NavLink>
      </nav>

      <div className="header-actions">
        {onUploadClick && (
          <Button
            variant="primary"
            size="sm"
            onClick={onUploadClick}
            data-testid="header-upload-btn"
          >
            Upload
          </Button>
        )}
        {user && (
          <span className="header-user" data-testid="header-user-email">
            {user.email}
          </span>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          data-testid="header-logout-btn"
        >
          Sign out
        </Button>
      </div>
    </header>
  )
}
