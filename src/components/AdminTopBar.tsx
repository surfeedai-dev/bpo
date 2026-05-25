import { useNavigate } from 'react-router-dom'
import { useAdminStore } from '../store/adminStore'

interface Props {
  title: string
  backHref?: string
  showLogout?: boolean
}

export default function AdminTopBar({ title, backHref, showLogout }: Props) {
  const navigate = useNavigate()
  const logout = useAdminStore((s) => s.logout)

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white sticky top-0 z-10">
      <div className="flex items-center gap-3">
        {backHref && (
          <button onClick={() => navigate(backHref)} className="text-gray-500 hover:text-gray-800 text-lg">
            ←
          </button>
        )}
        <h1 className="font-semibold text-gray-900">{title}</h1>
      </div>
      {showLogout && (
        <button
          onClick={() => { logout(); navigate('/admin') }}
          className="text-sm text-gray-500 hover:text-red-500"
        >
          로그아웃
        </button>
      )}
    </header>
  )
}
