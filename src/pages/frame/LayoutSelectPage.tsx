import { useState } from 'react'
import BrandHeader from '../../components/BrandHeader'
import { useSessionStore } from '../../store/sessionStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'
import type { LayoutType } from '../../types'

export default function LayoutSelectPage() {
  const brandNavigate = useBrandNavigate()
  const setLayout = useSessionStore((s) => s.setLayout)
  const [selected, setSelected] = useState<LayoutType | null>(null)

  const handleStart = () => {
    if (!selected) return
    setLayout(selected)
    brandNavigate('/frame/camera')
  }

  return (
    <div className="flex flex-col min-h-screen">
      <BrandHeader showBack onBack={() => brandNavigate('')} />
      <main className="flex flex-col items-center gap-6 px-6 py-8">
        <h2 className="text-xl font-bold text-gray-900">몇 컷으로 만들까요?</h2>
        <p className="text-sm text-gray-500 -mt-4">8장을 찍고 마음에 드는 사진을 골라요</p>

        <div className="flex gap-4 w-full justify-center">
          {(['3-cut', '4-cut'] as LayoutType[]).map((layout) => (
            <button
              key={layout}
              role="radio"
              aria-checked={selected === layout}
              aria-label={`${layout === '3-cut' ? '3컷' : '4컷'} 레이아웃 선택`}
              onClick={() => setSelected(layout)}
              className={`w-36 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                selected === layout
                  ? 'border-[var(--brand-primary)] bg-purple-50 scale-105'
                  : 'border-gray-200'
              }`}
            >
              <div className="w-full aspect-square rounded-xl bg-gray-100 flex items-center justify-center">
                {layout === '3-cut' ? (
                  <div className="grid grid-rows-3 gap-1 h-16 w-10">
                    {[0,1,2].map(i => <div key={i} className="bg-gray-300 rounded" />)}
                  </div>
                ) : (
                  <div className="grid grid-rows-4 gap-1 h-20 w-10">
                    {[0,1,2,3].map(i => <div key={i} className="bg-gray-300 rounded" />)}
                  </div>
                )}
              </div>
              <span className="font-semibold text-gray-900">{layout === '3-cut' ? '3컷' : '4컷'}</span>
              <span className="text-xs text-gray-400">사진 {layout === '3-cut' ? '3' : '4'}장</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleStart}
          disabled={!selected}
          className="w-full h-14 rounded-2xl bg-[var(--brand-primary)] text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed mt-4"
        >
          촬영 시작하기
        </button>
      </main>
    </div>
  )
}
