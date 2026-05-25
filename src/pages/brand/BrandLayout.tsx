import { useEffect } from 'react'
import { useParams, Outlet } from 'react-router-dom'
import { useBrandStore } from '../../store/brandStore'

export default function BrandLayout() {
  const { brandCode } = useParams<{ brandCode: string }>()
  const { status, loadBrand } = useBrandStore()

  useEffect(() => {
    if (brandCode) loadBrand(brandCode)
  }, [brandCode])

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (status === 'expired') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
        <span className="text-5xl">⏰</span>
        <h1 className="text-xl font-bold text-gray-900">서비스 기간이 종료됐어요</h1>
        <p className="text-gray-500 text-sm">이 브랜드 포토부스의 유효기간이 만료되었습니다.</p>
      </div>
    )
  }

  if (status === 'notfound') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
        <span className="text-5xl">🔍</span>
        <h1 className="text-xl font-bold text-gray-900">브랜드를 찾을 수 없어요</h1>
        <p className="text-gray-500 text-sm">올바른 URL인지 확인해주세요.</p>
      </div>
    )
  }

  return <Outlet />
}
