import { useState, useEffect } from 'react'
import { useAdminStore } from '../../store/adminStore'
import * as db from '../../lib/db'
import type { Ad } from '../../types'

export default function AdsManagePage() {
  const brands = useAdminStore((s) => s.brands)
  const [ads, setAds] = useState<Ad[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterBrandId, setFilterBrandId] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', linkUrl: '', brandId: '' as string | null, file: null as File | null, preview: null as string | null })
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => { db.fetchAds().then((d) => { setAds(d); setIsLoading(false) }) }, [])

  const filtered = filterBrandId === 'all' ? ads : filterBrandId === 'global' ? ads.filter((a) => a.brandId === null) : ads.filter((a) => a.brandId === filterBrandId)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setForm((p) => ({ ...p, file: f, preview: URL.createObjectURL(f) }))
  }

  const handleSave = async () => {
    if (!form.file) { setFormError('이미지를 선택해주세요'); return }
    setIsSaving(true)
    setFormError(null)
    try {
      const imageUrl = await db.uploadAdImage(form.file)
      const ad = await db.insertAd({ brandId: form.brandId || null, title: form.title || null, imageUrl, linkUrl: form.linkUrl || null, isActive: true })
      setAds((p) => [ad, ...p])
      setShowForm(false)
      setForm({ title: '', linkUrl: '', brandId: null, file: null, preview: null })
    } catch (e) {
      setFormError(e instanceof Error ? e.message : '저장 중 오류가 발생했어요')
    } finally { setIsSaving(false) }
  }

  const handleToggle = async (ad: Ad) => {
    await db.updateAd(ad.id, { isActive: !ad.isActive })
    setAds((p) => p.map((a) => a.id === ad.id ? { ...a, isActive: !a.isActive } : a))
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 광고를 삭제할까요?')) return
    await db.deleteAd(id)
    setAds((p) => p.filter((a) => a.id !== id))
  }

  const getBrandName = (brandId: string | null) => {
    if (!brandId) return '전체'
    return brands.find((b) => b.id === brandId)?.name ?? '—'
  }

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">광고 관리</h1>
          <p className="text-sm text-[#707070] mt-0.5">브랜드별 또는 전체 광고를 관리합니다</p>
        </div>
        <button onClick={() => setShowForm(true)} className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium hover:bg-[#24b47e] transition-colors">
          광고 추가
        </button>
      </div>

      {/* Filter */}
      <div className="mb-4">
        <select value={filterBrandId} onChange={(e) => setFilterBrandId(e.target.value)} className="h-9 px-3 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] outline-none bg-white">
          <option value="all">전체 광고</option>
          <option value="global">공통 광고만</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-[#3ecf8e] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-[#dfdfdf] rounded-[12px] flex flex-col items-center justify-center py-16 gap-2">
          <p className="text-[#171717] font-medium">광고가 없어요</p>
          <p className="text-sm text-[#707070]">광고를 추가해서 방문자 화면에 표시하세요</p>
        </div>
      ) : (
        <div className="border border-[#dfdfdf] rounded-[12px] bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#dfdfdf] bg-[#fafafa]">
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider w-16">이미지</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider">제목</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider">대상 브랜드</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider">상태</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dfdfdf]">
              {filtered.map((ad) => (
                <tr key={ad.id} className={`hover:bg-[#fafafa] transition-colors ${!ad.isActive ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <img src={ad.imageUrl} className="w-12 h-12 rounded-[6px] object-cover bg-[#fafafa]" alt={ad.title ?? '광고'} />
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#171717]">{ad.title || <span className="text-[#9a9a9a]">제목 없음</span>}</p>
                    {ad.linkUrl && <p className="text-xs text-[#707070] mt-0.5 truncate max-w-[200px]">{ad.linkUrl}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#fafafa] text-[#707070] border border-[#dfdfdf]">
                      {getBrandName(ad.brandId)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggle(ad)} className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${ad.isActive ? 'bg-[#f0fdf7] text-[#16a34a] border-[#bbf7d0] hover:bg-[#dcfce7]' : 'bg-[#fafafa] text-[#707070] border-[#dfdfdf] hover:bg-[#ededed]'}`}>
                      {ad.isActive ? '활성' : '비활성'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(ad.id)} className="h-7 px-2.5 rounded text-xs text-red-500 hover:bg-red-50 transition-colors">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[12px] p-6 w-full max-w-md shadow-xl flex flex-col gap-4">
            <h2 className="text-base font-semibold text-[#171717]">광고 추가</h2>

            <label className={`flex flex-col items-center justify-center h-36 rounded-[8px] border-2 border-dashed cursor-pointer transition-colors ${form.preview ? 'border-[#3ecf8e] bg-[#f0fdf7]' : 'border-[#dfdfdf] hover:border-[#c7c7c7] bg-[#fafafa]'}`}>
              {form.preview ? <img src={form.preview} className="h-full w-full object-contain p-1" alt="광고 이미지 미리보기" /> : (
                <div className="flex flex-col items-center gap-1.5 text-[#707070]">
                  <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" strokeLinecap="round" /></svg>
                  <p className="text-sm">이미지 선택</p>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>

            <input type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="광고 제목 (선택)" className="input" />
            <input type="url" value={form.linkUrl} onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))} placeholder="링크 URL (선택)" className="input" />

            <select value={form.brandId ?? ''} onChange={(e) => setForm((f) => ({ ...f, brandId: e.target.value || null }))} className="input">
              <option value="">전체 브랜드 (공통 광고)</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>

            {formError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-[6px] px-3 py-2">{formError}</p>}

            <div className="flex gap-2 justify-end pt-2 border-t border-[#dfdfdf]">
              <button onClick={() => { setShowForm(false); setFormError(null) }} className="h-9 px-4 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] hover:bg-[#fafafa] transition-colors">취소</button>
              <button onClick={handleSave} disabled={isSaving || !form.file} className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors">
                {isSaving ? '저장 중…' : '저장'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
