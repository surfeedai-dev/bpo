import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminStore } from '../../store/adminStore'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const login = useAdminStore((s) => s.login)
  const isAuthenticated = useAdminStore((s) => s.isAuthenticated)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [failCount, setFailCount] = useState(0)

  if (isAuthenticated) {
    navigate('/admin/home')
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (failCount >= 5) { setError('잠시 후 다시 시도해주세요'); return }
    setIsLoading(true)
    setError(null)
    const ok = await login(email, password)
    setIsLoading(false)
    if (ok) {
      navigate('/admin/home')
    } else {
      setFailCount((c) => c + 1)
      setError('이메일 또는 비밀번호를 확인해주세요')
    }
  }

  return (
    <div
      className="min-h-screen bg-white flex flex-col items-center justify-center px-4"
      style={{ fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 rounded-[6px] bg-[#3ecf8e] flex items-center justify-center">
          <span className="text-[#171717] text-sm font-bold">P</span>
        </div>
        <span className="text-lg font-semibold text-[#171717] tracking-tight">포토부스 어드민</span>
      </div>

      <div className="w-full max-w-[360px]">
        <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight mb-1">로그인</h1>
        <p className="text-sm text-[#707070] mb-6">관리자 계정으로 로그인하세요</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-[#171717] mb-1.5">이메일</label>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full h-10 px-3 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] outline-none focus:border-[#3ecf8e] focus:ring-1 focus:ring-[#3ecf8e] transition-colors bg-white placeholder:text-[#b2b2b2]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#171717] mb-1.5">비밀번호</label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] outline-none focus:border-[#3ecf8e] focus:ring-1 focus:ring-[#3ecf8e] transition-colors bg-white"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-[6px] px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading || failCount >= 5}
            className="h-10 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors mt-1"
          >
            {isLoading ? '로그인 중…' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  )
}
