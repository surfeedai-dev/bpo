import { useState } from 'react'
import { useSessionStore } from '../../store/sessionStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'

export default function PhotoSelectPage() {
  const brandNavigate = useBrandNavigate()
  const { layout, shots, setSelectedPhotos } = useSessionStore()
  const required = layout === '3-cut' ? 3 : 4
  const [selected, setSelected] = useState<string[]>([])

  const toggle = (url: string) => {
    setSelected(prev => {
      if (prev.includes(url)) return prev.filter(u => u !== url)
      if (prev.length < required) return [...prev, url]
      return [...prev.slice(1), url]
    })
  }

  const handleConfirm = () => {
    setSelectedPhotos(selected)
    brandNavigate('/frame/select-frame')
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center px-4 py-3 border-b">
        <h1 className="font-semibold text-gray-900">마음에 드는 사진을 골라요</h1>
      </header>
      <div className="px-4 py-3">
        <p
          aria-live="polite"
          className="text-sm text-[var(--brand-primary)] font-medium"
        >
          {selected.length} / {required}장 선택됨
        </p>
      </div>
      <main className="flex-1 px-4">
        <div className="grid grid-cols-4 gap-2">
          {shots.map((url, i) => {
            const order = selected.indexOf(url)
            const isSelected = order !== -1
            return (
              <button
                key={i}
                role="checkbox"
                aria-checked={isSelected}
                aria-label={`${i + 1}번 사진, ${isSelected ? '선택됨' : '미선택'}`}
                onClick={() => toggle(url)}
                className={`aspect-square rounded-lg overflow-hidden relative transition-transform active:scale-95 ${isSelected ? 'ring-2 ring-[var(--brand-primary)]' : ''}`}
              >
                <img src={url} className="w-full h-full object-cover" alt={`촬영 ${i+1}`} />
                {isSelected && (
                  <div className="absolute top-1 left-1 w-5 h-5 rounded-full bg-[var(--brand-primary)] text-white text-xs flex items-center justify-center font-bold">
                    {order + 1}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </main>
      <div className="p-4 flex gap-3">
        <button
          onClick={() => brandNavigate('/frame/camera')}
          className="flex-1 h-14 rounded-2xl border-2 border-gray-200 text-gray-600 font-semibold"
        >
          다시 찍기
        </button>
        <button
          onClick={handleConfirm}
          disabled={selected.length !== required}
          className="flex-1 h-14 rounded-2xl bg-[var(--brand-primary)] text-white font-semibold disabled:opacity-40"
        >
          선택 완료
        </button>
      </div>
    </div>
  )
}
