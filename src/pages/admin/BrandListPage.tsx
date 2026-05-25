import { useNavigate } from 'react-router-dom'
import { useAdminStore } from '../../store/adminStore'
import type { Brand } from '../../types'

function StatusBadge({ brand }: { brand: Brand }) {
  const expired = brand.expiresAt && new Date(brand.expiresAt) < new Date()
  if (expired) return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-50 text-red-600 border border-red-100">만료</span>
  if (!brand.isActive) return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#fafafa] text-[#707070] border border-[#dfdfdf]">비활성</span>
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#f0fdf7] text-[#16a34a] border border-[#bbf7d0]">활성</span>
}

export default function BrandListPage() {
  const navigate = useNavigate()
  const { brands, deleteBrand } = useAdminStore()

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" 브랜드를 삭제하면 모든 데이터가 삭제됩니다. 계속하시겠어요?`)) return
    await deleteBrand(id)
  }

  return (
    <div className="px-8 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">브랜드</h1>
          <p className="text-sm text-[#707070] mt-0.5">총 {brands.length}개 브랜드</p>
        </div>
        <button
          onClick={() => navigate('/admin/brands/new')}
          className="h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium hover:bg-[#24b47e] transition-colors"
        >
          새 브랜드
        </button>
      </div>

      {/* Table */}
      {brands.length === 0 ? (
        <div className="border border-[#dfdfdf] rounded-[12px] bg-white flex flex-col items-center justify-center py-16 gap-2">
          <p className="text-[#171717] font-medium">브랜드가 없어요</p>
          <p className="text-sm text-[#707070]">새 브랜드를 추가해서 포토부스를 시작하세요</p>
          <button
            onClick={() => navigate('/admin/brands/new')}
            className="mt-4 h-9 px-4 rounded-[6px] bg-[#3ecf8e] text-[#171717] text-sm font-medium hover:bg-[#24b47e] transition-colors"
          >
            새 브랜드 만들기
          </button>
        </div>
      ) : (
        <div className="border border-[#dfdfdf] rounded-[12px] bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#dfdfdf] bg-[#fafafa]">
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider">브랜드</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider">URL 코드</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider">상태</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-[#707070] uppercase tracking-wider">유효기간</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dfdfdf]">
              {brands.map((brand) => (
                <tr key={brand.id} className="hover:bg-[#fafafa] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-[6px] flex-shrink-0" style={{ backgroundColor: brand.brandColor }} />
                      <div>
                        <p className="font-medium text-[#171717]">{brand.name}</p>
                        <p className="text-[#707070] text-xs mt-0.5">{brand.serviceName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <code className="text-[#171717] bg-[#fafafa] border border-[#dfdfdf] rounded px-1.5 py-0.5 text-xs font-mono">/{brand.code}</code>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge brand={brand} />
                  </td>
                  <td className="px-4 py-3 text-[#707070] text-xs">
                    {brand.expiresAt ? new Date(brand.expiresAt).toLocaleDateString('ko-KR') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => navigate(`/admin/brands/${brand.id}/settings`)}
                        className="h-7 px-2.5 rounded text-xs text-[#707070] hover:bg-[#ededed] hover:text-[#171717] transition-colors"
                      >
                        관리
                      </button>
                      <button
                        onClick={() => handleDelete(brand.id, brand.name)}
                        className="h-7 px-2.5 rounded text-xs text-red-500 hover:bg-red-50 transition-colors"
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
