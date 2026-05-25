import { useEffect, useRef, useState } from 'react'
import { useSessionStore } from '../../store/sessionStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'

export default function AICameraPage() {
  const brandNavigate = useBrandNavigate()
  const { selectedConcept, setAiShot } = useSessionStore()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [flash, setFlash] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then(stream => {
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
      })
      .catch(() => setError('카메라 접근을 허용해야 촬영할 수 있어요'))
    return () => streamRef.current?.getTracks().forEach(t => t.stop())
  }, [])

  const shoot = () => {
    if (!videoRef.current || !canvasRef.current) return
    const v = videoRef.current, c = canvasRef.current
    c.width = v.videoWidth; c.height = v.videoHeight
    c.getContext('2d')?.drawImage(v, 0, 0)
    setPreview(c.toDataURL('image/jpeg', 0.9))
    setFlash(true)
    setTimeout(() => setFlash(false), 100)
  }

  const handleConfirm = () => {
    if (!preview) return
    setAiShot(preview)
    brandNavigate('/ai/generating')
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6">
        <p className="text-red-500 text-center">{error}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white">
          설정 열기
        </button>
      </div>
    )
  }

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />
      {flash && <div className="absolute inset-0 bg-white z-50 pointer-events-none" />}

      {/* Concept badge */}
      <div className="absolute top-4 left-0 right-0 flex justify-center z-10">
        <div className="bg-black/50 text-white px-4 py-1 rounded-full text-sm">
          {selectedConcept?.label}으로 찍는 중
        </div>
      </div>

      {/* Face guide */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div className="w-48 h-48 rounded-full border-2 border-white/50" />
      </div>

      {/* Controls */}
      {!preview && (
        <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-8 z-10">
          <button onClick={() => brandNavigate('/ai/concept')} className="text-white/70 text-sm">
            ← 컨셉 다시 고르기
          </button>
          <button
            onClick={shoot}
            aria-label="사진 찍기"
            className="w-20 h-20 rounded-full bg-white border-4 border-[var(--brand-primary)] flex items-center justify-center"
          >
            <div className="w-14 h-14 rounded-full bg-gray-200" />
          </button>
        </div>
      )}

      {/* Preview modal */}
      {preview && (
        <div
          role="dialog"
          aria-label="촬영 결과 확인"
          className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 p-6 flex flex-col gap-4"
          style={{ animation: 'slideUp 300ms ease-out' }}
        >
          <img src={preview} className="w-full aspect-video object-cover rounded-2xl" alt="촬영된 사진 미리보기" />
          <div className="flex gap-3">
            <button
              onClick={() => setPreview(null)}
              className="flex-1 h-12 rounded-2xl border-2 border-gray-200 text-gray-600 font-medium"
            >
              다시 찍기
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 h-12 rounded-2xl bg-[var(--brand-primary)] text-white font-medium"
            >
              이 사진으로 할게요
            </button>
          </div>
        </div>
      )}
      <style>{`@keyframes slideUp { from { transform: translateY(100%) } to { transform: translateY(0) } }`}</style>
    </div>
  )
}
