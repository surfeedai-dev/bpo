import { useEffect, useState } from 'react'
import { useSessionStore } from '../../store/sessionStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'

const MESSAGES = [
  'AI가 사진을 분석하고 있어요',
  '스타일을 입히는 중이에요',
  '거의 완성됐어요!',
]

export default function AIGeneratingPage() {
  const brandNavigate = useBrandNavigate()
  const { selectedConcept, aiShot, setFinalImageUrl } = useSessionStore()
  const [msgIdx, setMsgIdx] = useState(0)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const msgTimer = setInterval(() => setMsgIdx(i => (i + 1) % MESSAGES.length), 5000)
    const secTimer = setInterval(() => setElapsed(s => s + 1), 1000)

    // Mock API: 3초 후 완성
    const done = setTimeout(() => {
      setFinalImageUrl(aiShot || 'https://placehold.co/600x600/e8d5f5/6366f1?text=AI+완성')
      brandNavigate('/ai/result')
    }, 3000)

    return () => {
      clearInterval(msgTimer)
      clearInterval(secTimer)
      clearTimeout(done)
    }
  }, [])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 px-6 bg-white">
      {selectedConcept && (
        <div className="flex flex-col items-center gap-2">
          <img src={selectedConcept.previewImageUrl} className="w-20 h-20 rounded-2xl object-cover" alt={selectedConcept.label} />
          <span className="text-sm text-gray-500">{selectedConcept.label}</span>
        </div>
      )}
      <div className="w-16 h-16 border-4 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
      <p
        role="status"
        aria-live="polite"
        className="text-gray-700 font-medium text-center"
      >
        {MESSAGES[msgIdx]}
      </p>
      {elapsed > 15 && (
        <p className="text-sm text-gray-400 text-center">생성에 시간이 걸리고 있어요. 조금만 기다려주세요</p>
      )}
    </div>
  )
}
