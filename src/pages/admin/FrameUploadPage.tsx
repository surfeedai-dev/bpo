import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as db from '../../lib/db'

export default function FrameUploadPage() {
  const navigate = useNavigate()
  const { brandId } = useParams<{ brandId: string }>()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [guideFile, setGuideFile] = useState<File | null>(null)
  const [guidePreview, setGuidePreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.type !== 'image/png') { setError('PNG 파일만 업로드 가능해요 (투명 배경 지원)'); return }
    if (f.size > 5 * 1024 * 1024) { setError('파일 크기는 5MB 이하만 가능해요'); return }
    setError(null)
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleGuideFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setGuideFile(f)
    setGuidePreview(URL.createObjectURL(f))
  }

  const handleSave = async () => {
    if (!file || !name || !brandId) return
    setIsLoading(true)
    try {
      const thumbnailUrl = await db.uploadFrameImage(file)
      let styleGuideUrl: string | null = null
      if (guideFile) {
        styleGuideUrl = await db.uploadFrameStyleGuide(guideFile)
      }
      await db.insertFrame(brandId, name, thumbnailUrl, 0, styleGuideUrl)
      navigate(`/admin/brands/${brandId}/frames`)
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장 중 오류가 발생했어요')
      setIsLoading(false)
    }
  }

  return (
    <div className="px-8 py-8 max-w-xl">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(`/admin/brands/${brandId}/frames`)} className="text-[#707070] hover:text-[#171717] transition-colors">
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M10 3L5 8l5 5" /></svg>
        </button>
        <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">프레임 추가</h1>
      </div>

      <div className="border border-[#dfdfdf] rounded-[12px] bg-white p-6 flex flex-col gap-5">
        {/* Frame image — portrait ratio */}
        <div>
          <p className="text-sm font-medium text-[#171717] mb-1.5">프레임 이미지 <span className="text-red-500">*</span></p>
          <label className={`flex flex-col items-center justify-center rounded-[8px] border-2 border-dashed cursor-pointer transition-colors overflow-hidden ${preview ? 'border-[#3ecf8e] bg-[#f0fdf7]' : 'border-[#dfdfdf] hover:border-[#c7c7c7] bg-[#fafafa]'}`} style={{ aspectRatio: '3/4', maxHeight: '260px' }}>
            {preview ? (
              <img src={preview} className="w-full h-full object-contain p-1" alt="프레임 미리보기" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#707070]">
                <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8" stroke="currentColor" strokeWidth="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <p className="text-sm font-medium">PNG 파일을 선택하세요</p>
                <p className="text-xs text-[#9a9a9a]">세로형 · 투명 배경 지원 · 최대 5MB</p>
              </div>
            )}
            <input type="file" accept="image/png" onChange={handleFile} className="hidden" />
          </label>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-[#171717] mb-1.5">프레임 이름 <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            maxLength={20}
            placeholder="예: 봄 체리블라썸"
            className="input w-full"
          />
          <p className="text-xs text-[#9a9a9a] mt-1 text-right">{name.length}/20</p>
        </div>

        {/* Style guide */}
        <div>
          <p className="text-sm font-medium text-[#171717] mb-1.5">디자인 스타일 가이드 <span className="text-[#9a9a9a] font-normal">(선택)</span></p>
          <label className={`flex flex-col items-center justify-center h-32 rounded-[8px] border-2 border-dashed cursor-pointer transition-colors overflow-hidden ${guidePreview ? 'border-[#3ecf8e] bg-[#f0fdf7]' : 'border-[#dfdfdf] hover:border-[#c7c7c7] bg-[#fafafa]'}`}>
            {guidePreview ? (
              <img src={guidePreview} className="w-full h-full object-contain p-1" alt="스타일 가이드 미리보기" />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-[#9a9a9a]">
                <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth="1.5"><path d="M9 12h6M12 9v6M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" /></svg>
                <p className="text-sm">스타일 가이드 이미지</p>
                <p className="text-xs">방문자에게 참고용으로 보여집니다</p>
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleGuideFile} className="hidden" />
          </label>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-[6px] px-3 py-2">{error}</p>}

        <div className="flex justify-end gap-2 pt-2 border-t border-[#dfdfdf]">
          <button onClick={() => navigate(`/admin/brands/${brandId}/frames`)} className="h-9 px-4 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] hover:bg-[#fafafa] transition-colors">취소</button>
          <button onClick={handleSave} disabled={!file || !name || isLoading} className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors">
            {isLoading ? '업로드 중…' : '저장'}
          </button>
        </div>
      </div>
    </div>
  )
}
