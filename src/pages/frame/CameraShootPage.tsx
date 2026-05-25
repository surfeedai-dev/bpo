import { useEffect, useRef, useState, useCallback } from 'react'
import { useSessionStore } from '../../store/sessionStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'

type Mode = 'auto' | 'manual'

export default function CameraShootPage() {
  const brandNavigate = useBrandNavigate()
  const { layout, shots, addShot, resetShots } = useSessionStore()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const [mode, setMode] = useState<Mode>('auto')
  const [secondsLeft, setSecondsLeft] = useState(8)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user')
  const [flash, setFlash] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const shotCount = shots.length
  const total = 8

  const startCamera = useCallback(async (fm: 'user' | 'environment') => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: fm }, audio: false })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setError(null)
    } catch {
      setError('카메라 접근을 허용해야 촬영할 수 있어요')
    }
  }, [])

  useEffect(() => {
    resetShots()
    startCamera(facingMode)
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
      if (timerRef.current) clearInterval(timerRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const capture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    canvas.getContext('2d')?.drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
    addShot(dataUrl)
    setFlash(true)
    setTimeout(() => setFlash(false), 100)
  }, [addShot])

  useEffect(() => {
    if (shotCount >= total) {
      brandNavigate('/frame/select-photos')
      return
    }
    if (timerRef.current) clearInterval(timerRef.current)
    const duration = mode === 'auto' ? 8 : 60
    setSecondsLeft(duration)
    let s = duration
    timerRef.current = setInterval(() => {
      s -= 1
      setSecondsLeft(s)
      if (s <= 0) {
        clearInterval(timerRef.current!)
        capture()
      }
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [shotCount, mode])

  const handleModeToggle = () => {
    setMode(m => m === 'auto' ? 'manual' : 'auto')
  }

  const handleFlip = async () => {
    const next = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(next)
    await startCamera(next)
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6">
        <p className="text-red-500 text-center">{error}</p>
        <button onClick={() => startCamera(facingMode)} className="px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white">
          다시 시도
        </button>
      </div>
    )
  }

  const maxSecs = mode === 'auto' ? 8 : 60
  const progress = (secondsLeft / maxSecs) * 100

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />

      {flash && <div className="absolute inset-0 bg-white z-50 pointer-events-none" />}

      {/* Counter */}
      <div className="absolute top-4 left-0 right-0 flex justify-center z-10">
        <div className="bg-black/50 text-white px-4 py-1 rounded-full text-sm font-medium">
          {shotCount + 1} / {total}
        </div>
      </div>

      {/* Timer bar */}
      <div className="absolute bottom-32 left-4 right-4 z-10">
        <div className="text-center mb-1">
          <span
            role="timer"
            aria-live="assertive"
            aria-label={`촬영까지 ${secondsLeft}초`}
            className={`text-2xl font-bold ${secondsLeft <= 3 ? 'text-red-400' : 'text-white'}`}
          >
            {secondsLeft}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/30 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${progress}%`,
              backgroundColor: secondsLeft <= 3 ? '#ef4444' : mode === 'manual' && secondsLeft <= 30 ? '#eab308' : 'var(--brand-primary)',
            }}
          />
        </div>
        <p className="text-center text-xs text-white/70 mt-1">
          {mode === 'auto' ? '자동 촬영 모드' : '수동 촬영 모드 (1분 내 탭)'}
        </p>
      </div>

      {/* Controls */}
      <div className="absolute bottom-6 left-0 right-0 flex items-center justify-center gap-6 z-10 px-8">
        {/* Thumbnail strip */}
        <div className="flex gap-1 flex-1 overflow-hidden">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className="w-8 h-8 rounded flex-shrink-0 overflow-hidden bg-white/20"
            >
              {shots[i] && <img src={shots[i]} className="w-full h-full object-cover" alt={`촬영 ${i+1}`} />}
            </div>
          ))}
        </div>

        {/* Shoot button */}
        <button
          onClick={mode === 'manual' ? capture : undefined}
          aria-label={`${shotCount + 1}번째 사진 찍기`}
          className={`w-20 h-20 rounded-full bg-white border-4 flex-shrink-0 flex items-center justify-center transition-transform active:scale-90 ${
            mode === 'manual' ? 'border-[var(--brand-primary)]' : 'border-gray-300 opacity-50 cursor-not-allowed'
          }`}
        >
          <div className="w-14 h-14 rounded-full bg-gray-200" />
        </button>

        {/* Mode toggle */}
        <div className="flex flex-col gap-2 flex-1 items-end">
          <button
            onClick={handleModeToggle}
            aria-pressed={mode === 'manual'}
            className="bg-black/50 text-white text-xs px-3 py-1 rounded-full"
          >
            {mode === 'auto' ? '수동으로' : '자동으로'}
          </button>
          <button onClick={handleFlip} className="bg-black/50 text-white text-xs px-3 py-1 rounded-full">
            카메라 전환
          </button>
        </div>
      </div>
    </div>
  )
}
