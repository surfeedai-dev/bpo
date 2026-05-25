import BrandHeader from '../../components/BrandHeader'
import { useSessionStore } from '../../store/sessionStore'
import { useBrandStore } from '../../store/brandStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'
import type { Concept } from '../../types'

export default function AIConceptSelectPage() {
  const brandNavigate = useBrandNavigate()
  const { selectedConcept, setSelectedConcept } = useSessionStore()
  const aiStyles = useBrandStore((s) => s.aiStyles)
  const status = useBrandStore((s) => s.status)

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const concepts: Concept[] = aiStyles.map((s) => ({
    id: s.id,
    label: s.keyword,
    description: `${s.keyword} 스타일로 완성된 사진`,
    previewImageUrl: s.moodImageUrl,
  }))

  return (
    <div className="flex flex-col min-h-screen">
      <BrandHeader showBack onBack={() => brandNavigate('')} />
      <main className="flex flex-col gap-6 px-4 py-6">
        <h2 className="text-xl font-bold text-gray-900">어떤 느낌으로 만들까요?</h2>
        <div className="flex flex-col gap-3">
          {concepts.map((c) => (
            <button
              key={c.id}
              role="radio"
              aria-checked={selectedConcept?.id === c.id}
              aria-label={`${c.label} 스타일 선택`}
              onClick={() => setSelectedConcept(c)}
              className={`flex gap-4 items-center p-4 rounded-2xl border-2 h-24 text-left transition-all ${
                selectedConcept?.id === c.id
                  ? 'border-[var(--brand-primary)] bg-purple-50'
                  : 'border-gray-200'
              }`}
            >
              <img src={c.previewImageUrl} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" alt={c.label} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{c.label}</p>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{c.description}</p>
              </div>
              {selectedConcept?.id === c.id && (
                <span className="text-[var(--brand-primary)] flex-shrink-0">✓</span>
              )}
            </button>
          ))}
        </div>
        <button
          onClick={() => brandNavigate('/ai/camera')}
          disabled={!selectedConcept}
          className="w-full h-14 rounded-2xl bg-[var(--brand-primary)] text-white font-semibold disabled:opacity-40 mt-4"
        >
          이 스타일로 찍기
        </button>
      </main>
    </div>
  )
}
