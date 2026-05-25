import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as db from '../../lib/db'
import type { Frame } from '../../types'

export default function FrameManagePage() {
  const navigate = useNavigate()
  const { brandId } = useParams<{ brandId: string }>()
  const [frames, setFrames] = useState<Frame[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [guideFrame, setGuideFrame] = useState<Frame | null>(null)

  useEffect(() => {
    if (!brandId) return
    db.fetchFrames(brandId).then((f) => { setFrames(f); setIsLoading(false) })
  }, [brandId])

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await db.deleteFrame(id)
      setFrames((prev) => prev.filter((f) => f.id !== id))
    } finally {
      setDeletingId(null)
      setConfirmId(null)
    }
  }

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">프레임</h1>
          <p className="text-sm text-[#707070] mt-0.5">{frames.length} / 10개 등록됨</p>
        </div>
        <button
          onClick={() => navigate(`/admin/brands/${brandId}/frames/upload`)}
          disabled={frames.length >= 10}
          className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors"
        >
          프레임 추가
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-[#3ecf8e] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : frames.length === 0 ? (
        <div className="border border-dashed border-[#dfdfdf] rounded-[12px] flex flex-col items-center justify-center py-16 gap-2">
          <p className="text-[#171717] font-medium">등록된 프레임이 없어요</p>
          <p className="text-sm text-[#707070]">PNG 파일을 업로드해서 프레임을 추가하세요</p>
          <button onClick={() => navigate(`/admin/brands/${brandId}/frames/upload`)} className="mt-3 h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium hover:bg-[#24b47e] transition-colors">
            프레임 추가
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {frames.map((frame) => (
            <div key={frame.id} className="border border-[#dfdfdf] rounded-[8px] bg-white overflow-hidden group">
              {/* Portrait ratio thumbnail */}
              <div className="bg-[#fafafa] overflow-hidden" style={{ aspectRatio: '3/4' }}>
                <img src={frame.thumbnailUrl} className="w-full h-full object-cover" alt={frame.name} />
              </div>
              <div className="px-2 py-2 flex flex-col gap-1">
                <p className="text-xs font-medium text-[#171717] truncate">{frame.name}</p>
                <div className="flex items-center justify-between">
                  {frame.styleGuideUrl ? (
                    <button
                      onClick={() => setGuideFrame(frame)}
                      className="text-[10px] text-[#3ecf8e] hover:text-[#24b47e] transition-colors font-medium"
                    >
                      스타일 가이드
                    </button>
                  ) : (
                    <span className="text-[10px] text-[#c7c7c7]">가이드 없음</span>
                  )}
                  <button
                    onClick={() => setConfirmId(frame.id)}
                    disabled={deletingId === frame.id}
                    className="text-[#9a9a9a] hover:text-red-500 transition-colors disabled:opacity-40"
                    aria-label="삭제"
                  >
                    <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M2 3.5h10M5 3.5V2h4v1.5M5.5 6v4M8.5 6v4M3 3.5l.5 8h7l.5-8" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Style guide modal */}
      {guideFrame && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setGuideFrame(null)}>
          <div className="bg-white rounded-[12px] p-5 max-w-lg w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#171717]">{guideFrame.name} — 스타일 가이드</h3>
              <button onClick={() => setGuideFrame(null)} className="text-[#707070] hover:text-[#171717] transition-colors">
                <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg>
              </button>
            </div>
            <img src={guideFrame.styleGuideUrl!} className="w-full rounded-[8px] object-contain max-h-[60vh]" alt="스타일 가이드" />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {confirmId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[12px] p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-base font-semibold text-[#171717] mb-2">프레임 삭제</h3>
            <p className="text-sm text-[#707070] mb-5">이 프레임을 삭제하면 복구할 수 없어요.</p>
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
