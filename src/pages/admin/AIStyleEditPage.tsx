import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, useParams } from 'react-router-dom'
import * as db from '../../lib/db'
import type { AIStyle } from '../../types'

export default function AIStyleEditPage() {
  const navigate = useNavigate()
  const { brandId } = useParams<{ brandId: string }>()
  const [params] = useSearchParams()
  const editId = params.get('id')

  const [existing, setExisting] = useState<AIStyle | null>(null)
  const [keyword, setKeyword] = useState('')
  const [prompt, setPrompt] = useState('')
  const [moodPreview, setMoodPreview] = useState<string | null>(null)
  const [moodFile, setMoodFile] = useState<File | null>(null)
  const [refPreview, setRefPreview] = useState<string | null>(null)
  const [refFile, setRefFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!editId || !brandId) return
    db.fetchAIStyles(brandId).then((styles) => {
      const found = styles.find((s) => s.id === editId)
      if (found) {
        setExisting(found)
        setKeyword(found.keyword)
        setPrompt(found.prompt ?? '')
        setMoodPreview(found.moodImageUrl)
        setRefPreview(found.referenceImageUrl)
      }
    })
  }, [editId, brandId])

  const handleMoodFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setMoodFile(f)
    setMoodPreview(URL.createObjectURL(f))
  }

  const handleRefFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setRefFile(f)
    setRefPreview(URL.createObjectURL(f))
  }

  const handleSave = async () => {
    if (!keyword || !brandId) return
    if (!editId && !moodFile) return
    setIsLoading(true)
    setError(null)
    try {
      const moodImageUrl = moodFile ? await db.uploadStyleImage(moodFile) : (existing?.moodImageUrl ?? '')
      const referenceImageUrl = refFile
        ? await db.uploadReferenceImage(refFile)
        : (existing?.referenceImageUrl ?? null)

      if (editId) {
        await db.updateAIStyle(editId, keyword, moodImageUrl, referenceImageUrl, prompt || null)
      } else {
        await db.insertAIStyle(brandId, keyword, moodImageUrl, referenceImageUrl, prompt || null)
      }
      navigate(`/admin/brands/${brandId}/ai-styles`)
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장 중 오류가 발생했어요')
      setIsLoading(false)
    }
  }

  return (
    <div className="px-8 py-8 max-w-xl">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(`/admin/brands/${brandId}/ai-styles`)} className="text-[#707070] hover:text-[#171717] transition-colors">
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M10 3L5 8l5 5" /></svg>
        </button>
        <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">{editId ? '스타일 수정' : '스타일 추가'}</h1>
      </div>

      <div className="border border-[#dfdfdf] rounded-[12px] bg-white p-6 flex flex-col gap-5">
        {/* Keyword */}
        <div>
          <label className="block text-sm font-medium text-[#171717] mb-1.5">스타일 키워드 <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value.slice(0, 15))}
            maxLength={15}
            placeholder="예: 봄날의 피크닉"
            className={`input w-full ${keyword.length >= 15 ? 'border-red-300' : ''}`}
          />
          <p className={`text-xs mt-1 text-right ${keyword.length >= 15 ? 'text-red-400' : 'text-[#9a9a9a]'}`}>{keyword.length}/15</p>
        </div>

        {/* Mood image */}
        <div>
          <p className="text-sm font-medium text-[#171717] mb-1.5">무드 이미지 {!editId && <span className="text-red-500">*</span>}</p>
          <label className={`flex flex-col items-center justify-center h-44 rounded-[8px] border-2 border-dashed cursor-pointer transition-colors ${moodPreview ? 'border-[#3ecf8e] bg-[#f0fdf7]' : 'border-[#dfdfdf] hover:border-[#c7c7c7] bg-[#fafafa]'}`}>
            {moodPreview ? (
              <img src={moodPreview} className="h-full w-full object-contain rounded-[6px] p-1" alt="무드 이미지 미리보기" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#707070]">
                <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8" stroke="currentColor" strokeWidth="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <p className="text-sm font-medium">이미지를 선택하세요</p>
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleMoodFile} className="hidden" />
          </label>
          {editId && <p className="text-xs text-[#9a9a9a] mt-1">새 이미지를 선택하지 않으면 기존 이미지가 유지됩니다</p>}
        </div>

        {/* Reference image */}
        <div>
          <p className="text-sm font-medium text-[#171717] mb-1.5">레퍼런스 이미지 <span className="text-[#9a9a9a] font-normal">(선택)</span></p>
          <label className={`flex flex-col items-center justify-center h-36 rounded-[8px] border-2 border-dashed cursor-pointer transition-colors ${refPreview ? 'border-[#3ecf8e] bg-[#f0fdf7]' : 'border-[#dfdfdf] hover:border-[#c7c7c7] bg-[#fafafa]'}`}>
            {refPreview ? (
              <img src={refPreview} className="h-full w-full object-contain rounded-[6px] p-1" alt="레퍼런스 이미지 미리보기" />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-[#9a9a9a]">
                <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" strokeLinecap="round" /></svg>
                <p className="text-sm">AI 생성에 참고할 레퍼런스</p>
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleRefFile} className="hidden" />
          </label>
          {refPreview && (
            <button
              type="button"
              onClick={() => { setRefFile(null); setRefPreview(existing?.referenceImageUrl ?? null) }}
              className="text-xs text-red-500 hover:text-red-700 mt-1 transition-colors"
            >
              레퍼런스 이미지 제거
            </button>
          )}
        </div>

        {/* Prompt */}
        <div>
          <label className="block text-sm font-medium text-[#171717] mb-1.5">AI 프롬프트 <span className="text-[#9a9a9a] font-normal">(선택)</span></label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
            maxLength={500}
            rows={4}
            placeholder="예: warm spring picnic aesthetic, soft pastel colors, cherry blossoms, golden hour lighting"
            className="input w-full h-auto resize-none py-2.5"
            style={{ lineHeight: '1.5' }}
          />
          <p className="text-xs text-[#9a9a9a] mt-1 text-right">{prompt.length}/500</p>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-[6px] px-3 py-2">{error}</p>}

        <div className="flex justify-end gap-2 pt-2 border-t border-[#dfdfdf]">
          <button onClick={() => navigate(`/admin/brands/${brandId}/ai-styles`)} className="h-9 px-4 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] hover:bg-[#fafafa] transition-colors">취소</button>
          <button onClick={handleSave} disabled={!keyword || (!editId && !moodFile) || isLoading} className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors">
            {isLoading ? '업로드 중…' : '저장'}
          </button>
        </div>
      </div>
    </div>
  )
}
