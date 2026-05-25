import { useSessionStore } from '../../store/sessionStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'

export default function AIResultPage() {
  const brandNavigate = useBrandNavigate()
  const { selectedConcept, finalImageUrl } = useSessionStore()

  return (
    <div className="flex flex-col items-center gap-6 px-6 py-8 min-h-screen">
      <h1 className="text-xl font-bold text-gray-900 self-start">완성됐어요!</h1>
      <img
        src={finalImageUrl || ''}
        alt={`${selectedConcept?.label || 'AI'} 스타일로 완성된 AI 사진`}
        className="w-full max-w-sm aspect-square rounded-2xl object-cover bg-gray-100"
      />
      {selectedConcept && (
        <span className="text-sm text-gray-500 bg-purple-50 px-3 py-1 rounded-full">
          {selectedConcept.label}
        </span>
      )}
      <div className="flex gap-3 w-full max-w-sm">
        <button
          onClick={() => brandNavigate('/ai/camera')}
          className="flex-1 h-12 rounded-2xl border-2 border-gray-200 text-gray-600 font-medium text-sm"
        >
          다시 찍기
        </button>
        <button
          onClick={() => brandNavigate('/complete')}
          className="flex-1 h-12 rounded-2xl bg-[var(--brand-primary)] text-white font-medium text-sm"
        >
          QR로 저장하기
        </button>
      </div>
      <button
        onClick={() => brandNavigate('/ai/concept')}
        className="text-sm text-gray-400 underline"
      >
        컨셉 다시 고르기
      </button>
    </div>
  )
}
