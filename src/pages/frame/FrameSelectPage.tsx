import { useSessionStore } from '../../store/sessionStore'
import { useBrandStore } from '../../store/brandStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'
import type { Frame } from '../../types'

export default function FrameSelectPage() {
  const brandNavigate = useBrandNavigate()
  const { selectedFrame, setSelectedFrame } = useSessionStore()
  const frames = useBrandStore((s) => s.frames)
  const status = useBrandStore((s) => s.status)

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (frames.length === 0) {
    setSelectedFrame(null)
    brandNavigate('/frame/preview')
    return null
  }

  const handleSelect = (frame: Frame) => setSelectedFrame(frame)

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between px-4 py-3 border-b">
        <h1 className="font-semibold text-gray-900">프레임 선택</h1>
        <span className="text-xs text-gray-400">{frames.length}개</span>
      </header>
      <main className="flex-1 px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          {frames.map((frame) => (
            <button
              key={frame.id}
              role="radio"
              aria-checked={selectedFrame?.id === frame.id}
              aria-label={`${frame.name} 프레임`}
              onClick={() => handleSelect(frame)}
              className={`rounded-xl overflow-hidden relative border-2 transition-all ${
                selectedFrame?.id === frame.id ? 'border-[var(--brand-primary)] ring-2 ring-offset-1 ring-[var(--brand-primary)]' : 'border-transparent'
              }`}
              style={{ aspectRatio: '3/4' }}
            >
              <img src={frame.thumbnailUrl} className="w-full h-full object-cover" alt={frame.name} />
              {selectedFrame?.id === frame.id && (
                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--brand-primary)] text-white flex items-center justify-center text-xs">✓</div>
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-black/40 p-1">
                <p className="text-white text-xs text-center truncate">{frame.name}</p>
              </div>
            </button>
          ))}
        </div>
      </main>
      <div className="p-4">
        <button
          onClick={() => brandNavigate('/frame/preview')}
          disabled={!selectedFrame}
          className="w-full h-14 rounded-2xl bg-[var(--brand-primary)] text-white font-semibold disabled:opacity-40"
        >
          이 프레임으로 만들기
        </button>
      </div>
    </div>
  )
}
