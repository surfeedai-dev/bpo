import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminStore } from '../../store/adminStore'

export default function BrandCreatePage() {
  const navigate = useNavigate()
  const createBrand = useAdminStore((s) => s.createBrand)

  const [form, setForm] = useState({
    code: '',
    name: '',
    serviceName: '',
    brandColor: '#6366f1',
    expiresAt: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSave = async () => {
    if (!form.code || !form.name || !form.serviceName) { setError('코드, 브랜드명, 서비스명은 필수입니다'); return }
    if (!/^[a-z0-9-]+$/.test(form.code)) { setError('코드는 영소문자, 숫자, 하이픈만 사용 가능해요'); return }
    setIsLoading(true)
    setError(null)
    try {
      await createBrand({ code: form.code, name: form.name, serviceName: form.serviceName, brandColor: form.brandColor, logoUrl: null, isActive: true, expiresAt: form.expiresAt || null })
      navigate('/admin/home')
    } catch (e) {
      setError(e instanceof Error ? e.message : '브랜드 생성 중 오류가 발생했어요')
      setIsLoading(false)
    }
  }

  return (
    <div className="px-8 py-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate('/admin/home')} className="text-[#707070] hover:text-[#171717] transition-colors">
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M10 3L5 8l5 5" /></svg>
        </button>
        <div>
          <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">새 브랜드</h1>
          <p className="text-sm text-[#707070] mt-0.5">새 브랜드 포토부스를 생성합니다</p>
        </div>
      </div>

      <div className="border border-[#dfdfdf] rounded-[12px] bg-white p-6 flex flex-col gap-5">
        <FormField label="브랜드 코드" required hint={`URL에 사용됩니다: ooo.com/${form.code || 'code'}`}>
          <input
            type="text"
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))}
            placeholder="starbucks"
            className="input font-mono"
          />
        </FormField>

        <FormField label="브랜드명" required>
          <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value.slice(0, 30) }))} placeholder="스타벅스" className="input" />
        </FormField>

        <FormField label="서비스 표시 이름" required hint="방문자 화면 상단에 표시됩니다">
          <input type="text" value={form.serviceName} onChange={(e) => setForm((f) => ({ ...f, serviceName: e.target.value.slice(0, 20) }))} placeholder="스타벅스 포토부스" className="input" />
        </FormField>

        <FormField label="포인트 컬러">
          <div className="flex gap-2">
            <input type="color" value={form.brandColor} onChange={(e) => setForm((f) => ({ ...f, brandColor: e.target.value }))} className="w-10 h-10 rounded-[6px] border border-[#dfdfdf] cursor-pointer p-0.5" />
            <input type="text" value={form.brandColor} onChange={(e) => setForm((f) => ({ ...f, brandColor: e.target.value }))} className="input flex-1 font-mono" placeholder="#6366f1" />
          </div>
        </FormField>

        <FormField label="유효기간" hint="비워두면 만료 없이 운영됩니다">
          <input type="datetime-local" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} className="input" />
        </FormField>

        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-[6px] px-3 py-2">{error}</p>}

        <div className="flex justify-end gap-2 pt-2 border-t border-[#dfdfdf]">
          <button onClick={() => navigate('/admin/home')} className="h-9 px-4 rounded-[6px] border border-[#dfdfdf] text-sm text-[#171717] hover:bg-[#fafafa] transition-colors">취소</button>
          <button onClick={handleSave} disabled={isLoading || !form.code || !form.name || !form.serviceName} className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium disabled:opacity-40 hover:bg-[#24b47e] transition-colors">
            {isLoading ? '생성 중…' : '브랜드 생성'}
          </button>
        </div>
      </div>
    </div>
  )
}

function FormField({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#171717]">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-[#707070]">{hint}</p>}
    </div>
  )
}
