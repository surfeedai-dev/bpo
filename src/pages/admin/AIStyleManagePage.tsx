import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as db from '../../lib/db'
import type { AIStyle } from '../../types'

export default function AIStyleManagePage() {
  const navigate = useNavigate()
  const { brandId } = useParams<{ brandId: string }>()
  const [aiStyles, setAiStyles] = useState<AIStyle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    if (!brandId) return
    db.fetchAIStyles(brandId).then((s) => { setAiStyles(s); setIsLoading(false) })
  }, [brandId])

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await db.deleteAIStyle(id)
      setAiStyles((prev) => prev.filter((a) => a.id !== id))
    } finally {
      setDeletingId(null)
      setConfirmId(null)
    }
  }

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">AI 스타일</h1>
          <p className="text-sm text-[#707070] mt-0.5">{aiStyles.length} / 12개 등록됨</p>
        </div>
        <button
          onClick={() => navigate(`/admin/brands/${brandId}/ai-styles/edit`)}
          disabled={aiStyles.length >= 12}
          className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors"
        >
          스타일 추가
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-[#3ecf8e] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : aiStyles.length === 0 ? (
        <div className="border border-dashed border-[#dfdfdf] rounded-[12px] flex flex-col items-center justify-center py-16 gap-2">
          <p className="text-[#171717] font-medium">등록된 AI 스타일이 없어요</p>
          <p className="text-sm text-[#707070]">방문자가 선택할 AI 스타일을 추가하세요</p>
          <button onClick={() => navigate(`/admin/brands/${brandId}/ai-styles/edit`)} className="mt-3 h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium hover:bg-[#24b47e] transition-colors">
            스타일 추가
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {aiStyles.map((style) => (
            <div key={style.id} className="border border-[#dfdfdf] rounded-[8px] bg-white overflow-hidden">
              <div className="aspect-video bg-[#fafafa] overflow-hidden relative">
                <img src={style.moodImageUrl} className="w-full h-full object-cover" alt={style.keyword} />
              </div>
              <div className="px-3 py-2 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-medium text-[#171717] truncate flex-1">{style.keyword}</p>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => navigate(`/admin/brands/${brandId}/ai-styles/edit?id=${style.id}`)} className="text-[#707070] hover:text-[#171717] transition-colors" aria-label="편집">
                      <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M9.5 1.5l3 3-8 8H1.5v-3l8-8z" /></svg>
                    </button>
                    <button onClick={() => setConfirmId(style.id)} disabled={deletingId === style.id} className="text-[#707070] hover:text-red-500 transition-colors disabled:opacity-40" aria-label="삭제">
                      <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 3.5h10M5 3.5V2h4v1.5M5.5 6v4M8.5 6v4M3 3.5l.5 8h7l.5-8" /></svg>
                    </button>
                  </div>
                </div>
                {style.prompt && (
                  <p className="text-[10px] text-[#9a9a9a] line-clamp-2 leading-relaxed">{style.prompt}</p>
                )}
                {style.referenceImageUrl && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-[#3ecf8e] font-medium">
                    <svg viewBox="0 0 12 12" fill="none" className="w-2.5 h-2.5" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="1" width="10" height="10" rx="1" /><path d="M1 8l3-3 2 2 2-2 3 3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    레퍼런스 있음
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[12px] p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-base font-semibold text-[#171717] mb-2">스타일 삭제</h3>
            <p className="text-sm text-[#707070] mb-5">이 AI 스타일을 삭제할까요?</p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setConfirmId(null)} className="h-9 px-4 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] hover:bg-[#fafafa] transition-colors">취소</button>
              <button onClick={() => handleDelete(confirmId)} className="h-9 px-4 rounded-[6px] bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors">삭제</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
