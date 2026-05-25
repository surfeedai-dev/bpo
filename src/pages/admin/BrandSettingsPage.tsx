import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAdminStore } from '../../store/adminStore'
import * as db from '../../lib/db'
import type { Brand } from '../../types'

export default function BrandSettingsPage() {
  const { brandId } = useParams<{ brandId: string }>()
  const navigate = useNavigate()
  const updateBrand = useAdminStore((s) => s.updateBrand)

  const [brand, setBrand] = useState<Brand | null>(null)
  const [form, setForm] = useState({ name: '', serviceName: '', brandColor: '#6366f1', logoUrl: '', expiresAt: '', isActive: true })
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)

  useEffect(() => {
    if (!brandId) return
    db.fetchBrands().then((brands) => {
      const found = brands.find((b) => b.id === brandId)
      if (found) {
        setBrand(found)
        setForm({ name: found.name, serviceName: found.serviceName, brandColor: found.brandColor, logoUrl: found.logoUrl ?? '', expiresAt: found.expiresAt ? found.expiresAt.slice(0, 16) : '', isActive: found.isActive })
      }
    })
  }, [brandId])

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setLogoFile(f)
    setLogoPreview(URL.createObjectURL(f))
  }

  const handleSave = async () => {
    if (!brandId) return
    setStatus('saving')
    try {
      let logoUrl = form.logoUrl || null
      if (logoFile) {
        logoUrl = await db.uploadLogoImage(logoFile)
      }
      await updateBrand(brandId, { name: form.name, serviceName: form.serviceName, brandColor: form.brandColor, logoUrl, expiresAt: form.expiresAt || null, isActive: form.isActive })
      setForm((f) => ({ ...f, logoUrl: logoUrl ?? '' }))
      setLogoFile(null)
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 2000)
    } catch {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 2000)
    }
  }

  const isLowContrast = (hex: string) => {
    if (hex.length < 7) return false
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16)
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.7
  }

  if (!brand) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-[#3ecf8e] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="px-8 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">브랜드 설정</h1>
        <p className="text-sm text-[#707070] mt-0.5">{brand.name}</p>
      </div>

      <div className="flex flex-col gap-5">
        {/* Basic Info */}
        <Section title="기본 정보">
          <Field label="브랜드명">
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value.slice(0, 30) }))} className="input" />
          </Field>
          <Field label="서비스 표시 이름" hint="방문자 화면에 표시됩니다">
            <input value={form.serviceName} onChange={(e) => setForm((f) => ({ ...f, serviceName: e.target.value.slice(0, 20) }))} className="input" />
          </Field>
          <Field label="포인트 컬러">
            <div className="flex gap-2">
              <input type="color" value={form.brandColor} onChange={(e) => setForm((f) => ({ ...f, brandColor: e.target.value }))} className="w-10 h-10 rounded-[6px] border border-[#dfdfdf] cursor-pointer p-0.5" />
              <input type="text" value={form.brandColor} onChange={(e) => setForm((f) => ({ ...f, brandColor: e.target.value }))} className="input flex-1 font-mono" />
            </div>
            {isLowContrast(form.brandColor) && <p className="text-xs text-amber-600 mt-1">접근성 기준 미달 색상입니다 (대비율 낮음)</p>}
          </Field>
          <Field label="브랜드 로고" hint="포토부스 메인 화면 상단 중앙에 표시됩니다">
            <div className="flex items-center gap-4">
              <label className={`flex items-center justify-center w-28 h-16 rounded-[8px] border-2 border-dashed cursor-pointer transition-colors overflow-hidden flex-shrink-0 ${(logoPreview || form.logoUrl) ? 'border-[#3ecf8e] bg-[#f0fdf7]' : 'border-[#dfdfdf] hover:border-[#c7c7c7] bg-[#fafafa]'}`}>
                {(logoPreview || form.logoUrl) ? (
                  <img src={logoPreview ?? form.logoUrl} className="w-full h-full object-contain p-1" alt="로고 미리보기" />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-[#9a9a9a]">
                    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" strokeLinecap="round" /></svg>
                    <p className="text-[10px]">로고 업로드</p>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleLogoFile} className="hidden" />
              </label>
              <div className="flex flex-col gap-1.5 flex-1">
                {(logoPreview || form.logoUrl) && (
                  <button
                    type="button"
                    onClick={() => { setLogoFile(null); setLogoPreview(null); setForm((f) => ({ ...f, logoUrl: '' })) }}
                    className="text-xs text-red-500 hover:text-red-700 text-left transition-colors"
                  >
                    로고 제거
                  </button>
                )}
                <p className="text-xs text-[#9a9a9a]">PNG, JPG · 투명 배경 PNG 권장</p>
              </div>
            </div>
          </Field>
        </Section>

        {/* Status & Expiry */}
        <Section title="운영 상태">
          <div className="flex items-center justify-between py-1">
            <div>
              <p className="text-sm font-medium text-[#171717]">브랜드 활성화</p>
              <p className="text-xs text-[#707070] mt-0.5">비활성화 시 방문자가 접근할 수 없습니다</p>
            </div>
            <button
              onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
              className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${form.isActive ? 'bg-[#3ecf8e]' : 'bg-[#dfdfdf]'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isActive ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <Field label="유효기간" hint="비워두면 만료 없이 운영됩니다">
            <input type="datetime-local" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} className="input" />
          </Field>
        </Section>

        {/* Preview */}
        <Section title="미리보기">
          <div className="flex flex-col items-center gap-2 p-4 rounded-[8px] bg-[#fafafa] border border-[#dfdfdf]">
            <p className="text-xs text-[#9a9a9a] self-start">방문자 화면 헤더</p>
            <div className="w-full max-w-[240px] mx-auto border border-[#dfdfdf] rounded-[8px] bg-white px-4 py-3 flex items-center justify-center">
              {(logoPreview || form.logoUrl) ? (
                <img src={logoPreview ?? form.logoUrl} className="h-8 object-contain" alt="로고" />
              ) : (
                <div className="h-8 px-4 rounded-full flex items-center" style={{ backgroundColor: form.brandColor }}>
                  <span className="text-white text-sm font-semibold">{form.serviceName || '서비스명'}</span>
                </div>
              )}
            </div>
          </div>
        </Section>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <div>
            {status === 'saved' && <p className="text-sm text-[#16a34a]">저장됐습니다</p>}
            {status === 'error' && <p className="text-sm text-red-600">저장 중 오류가 발생했습니다</p>}
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/admin/home')} className="h-9 px-4 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] hover:bg-[#fafafa] transition-colors">취소</button>
            <button onClick={handleSave} disabled={status === 'saving'} className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors">
              {status === 'saving' ? '저장 중…' : '저장'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-[#dfdfdf] rounded-[12px] bg-white overflow-hidden">
      <div className="px-5 py-3 border-b border-[#dfdfdf] bg-[#fafafa]">
        <h2 className="text-sm font-medium text-[#171717]">{title}</h2>
      </div>
      <div className="px-5 py-4 flex flex-col gap-4">{children}</div>
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#171717]">{label}</label>
      {children}
      {hint && <p className="text-xs text-[#707070]">{hint}</p>}
    </div>
  )
}
