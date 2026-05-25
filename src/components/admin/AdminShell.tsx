import { useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useParams } from 'react-router-dom'
import { useAdminStore } from '../../store/adminStore'

export default function AdminShell() {
  useEffect(() => {
    document.body.classList.add('admin-mode')
    return () => document.body.classList.remove('admin-mode')
  }, [])
  const navigate = useNavigate()
  const { brandId } = useParams<{ brandId?: string }>()
  const logout = useAdminStore((s) => s.logout)
  const brands = useAdminStore((s) => s.brands)
  const currentBrand = brandId ? brands.find((b) => b.id === brandId) : null

  const handleLogout = async () => {
    await logout()
    navigate('/admin')
  }

  return (
    <div className="flex h-screen bg-[#fafafa]" style={{ fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif" }}>
      {/* Sidebar */}
      <aside className="w-[240px] bg-white border-r border-[#dfdfdf] flex flex-col flex-shrink-0 overflow-y-auto">
        {/* Logo */}
        <div className="px-4 h-14 flex items-center border-b border-[#dfdfdf] flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#3ecf8e] flex items-center justify-center">
              <span className="text-[#171717] text-xs font-bold">P</span>
            </div>
            <span className="text-sm font-semibold text-[#171717] tracking-tight">포토부스 어드민</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 flex flex-col gap-0.5">
          <p className="px-2 pb-1 pt-2 text-[11px] font-medium text-[#9a9a9a] uppercase tracking-wider">메뉴</p>
          <SideNavItem to="/admin/home" label="브랜드 목록" icon={<GridIcon />} />
          <SideNavItem to="/admin/ads" label="광고 관리" icon={<AdsIcon />} />

          {currentBrand && (
            <>
              <div className="mt-4 mb-1 px-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: currentBrand.brandColor }} />
                <p className="text-[11px] font-medium text-[#9a9a9a] uppercase tracking-wider truncate">{currentBrand.name}</p>
              </div>
              <SideNavItem to={`/admin/brands/${brandId}/settings`} label="브랜드 설정" icon={<SettingsIcon />} end />
              <SideNavItem to={`/admin/brands/${brandId}/frames`} label="프레임" icon={<FrameIcon />} end />
              <SideNavItem to={`/admin/brands/${brandId}/ai-styles`} label="AI 스타일" icon={<StarIcon />} end />
              <SideNavItem to={`/admin/brands/${brandId}/stats`} label="통계" icon={<ChartIcon />} end />
            </>
          )}
        </nav>

        {/* Logout */}
        <div className="px-3 py-3 border-t border-[#dfdfdf] flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-2 py-2 rounded text-[#707070] text-sm hover:bg-[#fafafa] hover:text-[#171717] transition-colors"
          >
            <LogoutIcon />
            <span>로그아웃</span>
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

function SideNavItem({ to, label, icon, end }: { to: string; label: string; icon: React.ReactNode; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-2 py-2 rounded text-sm transition-colors ${
          isActive
            ? 'bg-[#f0fdf7] text-[#171717] font-medium'
            : 'text-[#707070] hover:bg-[#fafafa] hover:text-[#171717]'
        }`
      }
    >
      <span className="w-4 h-4 flex-shrink-0 flex items-center justify-center">{icon}</span>
      <span>{label}</span>
    </NavLink>
  )
}

function GridIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="1" width="6" height="6" rx="1" /><rect x="9" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="9" width="6" height="6" rx="1" /><rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  )
}
function AdsIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="3" width="14" height="10" rx="1.5" />
      <path d="M5 8h6M8 5v6" strokeLinecap="round" />
    </svg>
  )
}
function SettingsIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="2.5" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.93 2.93l1.41 1.41M11.66 11.66l1.41 1.41M2.93 13.07l1.41-1.41M11.66 4.34l1.41-1.41" strokeLinecap="round" />
    </svg>
  )
}
function FrameIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="1" width="14" height="14" rx="1.5" />
      <rect x="4" y="4" width="8" height="8" rx="0.5" />
    </svg>
  )
}
function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 1l1.8 3.6L14 5.6l-3 2.9.7 4.1L8 10.5l-3.7 2.1.7-4.1-3-2.9 4.2-.6z" />
    </svg>
  )
}
function ChartIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 13h12M4 13V9M8 13V5M12 13V7" strokeLinecap="round" />
    </svg>
  )
}
function LogoutIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
