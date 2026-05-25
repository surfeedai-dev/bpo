import { useEffect, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useSessionStore } from '../store/sessionStore'
import { useBrandStore } from '../store/brandStore'
import { useBrandNavigate } from '../hooks/useBrandNavigate'
import { recordSession } from '../lib/db'

export default function CompletePage() {
  const brandNavigate = useBrandNavigate()
  const { finalImageUrl, layout, reset } = useSessionStore()
  const brand = useBrandStore((s) => s.brand)
  const recorded = useRef(false)
  const mode = layout ? 'frame' : 'ai'
  const qrValue = `${window.location.origin}/qr/download?token=mock-jwt-token`

  useEffect(() => {
    if (recorded.current || !brand) return
    recorded.current = true
    recordSession(brand.id, mode, finalImageUrl)
  }, [brand])

  const share = (platform: string) => {
    if (platform === 'copy') {
      navigator.clipboard.writeText(qrValue)
      alert('링크가 복사됐어요!')
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 px-6 py-8 min-h-screen">
      <h1 className="text-xl font-bold text-gray-900 self-start">완성!</h1>
      <img
        src={finalImageUrl || ''}
        alt="완성된 브랜드 4컷"
        className="w-full max-w-sm aspect-square rounded-2xl object-cover bg-gray-100"
      />
      <div className="flex flex-col items-center gap-2">
        <QRCodeSVG value={qrValue} size={192} aria-label="완성된 사진을 저장할 수 있는 QR 코드" />
        <p className="text-xs text-gray-400">이 QR은 24시간 후 만료됩니다</p>
      </div>
      <div className="flex gap-3">
        {['instagram', 'kakaotalk', 'copy'].map((p) => (
          <button
            key={p}
            onClick={() => share(p)}
            aria-label={`${p}으로 공유`}
            className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-sm font-medium"
          >
            {p === 'instagram' ? '📸' : p === 'kakaotalk' ? '💬' : '🔗'} {p === 'copy' ? '링크' : p}
          </button>
        ))}
      </div>
      <button
        onClick={() => { reset(); brandNavigate('') }}
        className="text-sm text-gray-400 underline mt-2"
      >
        처음으로 돌아가기
      </button>
    </div>
  )
}
