import { useNavigate, useSearchParams } from 'react-router-dom'
import type { ErrorType } from '../types'

const ERROR_MAP: Record<ErrorType, { title: string; description: string; action: string }> = {
  server: { title: '잠시 문제가 생겼어요', description: '잠시 후 다시 시도해주세요', action: '다시 시도' },
  expired: { title: 'QR이 만료되었어요', description: '이 QR은 24시간만 유효해요', action: '처음으로 돌아가기' },
  notfound: { title: '찾을 수 없는 페이지예요', description: '주소를 확인해주세요', action: '홈으로 가기' },
}

export default function ErrorPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const type = (params.get('type') as ErrorType) || 'notfound'
  const info = ERROR_MAP[type]

  return (
    <main role="main" aria-labelledby="error-title" className="flex flex-col items-center justify-center min-h-screen gap-6 px-6">
      <span className="text-6xl">{type === 'server' ? '⚠️' : type === 'expired' ? '⏰' : '🔍'}</span>
      <h1 id="error-title" className="text-xl font-bold text-gray-900 text-center">{info.title}</h1>
      <p className="text-gray-500 text-center">{info.description}</p>
      <button
        onClick={() => navigate('/')}
        className="px-8 h-12 rounded-2xl bg-[var(--brand-primary)] text-white font-semibold"
      >
        {info.action}
      </button>
    </main>
  )
}
