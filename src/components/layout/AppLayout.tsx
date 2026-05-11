import { Outlet } from 'react-router-dom'
import { Header } from './Header'

export function AppLayout() {
  return (
    <>
      <Header />
      <div className="app-layout-content">
        <Outlet />
      </div>
    </>
  )
}
