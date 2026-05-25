import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { fetchSessionStats, type DailyStat } from '../../lib/db'

export default function StatsDashboardPage() {
  const { brandId } = useParams<{ brandId: string }>()
  const [data, setData] = useState<DailyStat[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!brandId) return
    fetchSessionStats(brandId).then((stats) => { setData(stats); setIsLoading(false) })
  }, [brandId])

  const total = data.reduce((a, d) => a + d.sessions, 0)
  const totalSaves = data.reduce((a, d) => a + d.saves, 0)
  const rate = total > 0 ? Math.round((totalSaves / total) * 100) : 0
  const maxSessions = Math.max(...data.map((d) => d.sessions), 1)

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-[#3ecf8e] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-[22px] font-semibold text-[#171717] tracking-tight">통계</h1>
        <p className="text-sm text-[#707070] mt-0.5">최근 7일</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: '총 세션', value: total, sub: '방문자 포토부스 이용 수' },
          { label: 'QR 저장 완료', value: totalSaves, sub: '최종 이미지까지 완료한 수' },
          { label: '완료율', value: `${rate}%`, sub: '세션 대비 QR 저장 비율' },
        ].map((kpi) => (
          <div key={kpi.label} className="border border-[#dfdfdf] rounded-[12px] bg-white p-5">
            <p className="text-xs text-[#707070] mb-1">{kpi.label}</p>
            <p className="text-[28px] font-semibold text-[#171717] tracking-tight">{kpi.value}</p>
            <p className="text-xs text-[#9a9a9a] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="border border-[#dfdfdf] rounded-[12px] bg-white p-5">
        <h2 className="text-sm font-medium text-[#171717] mb-5">일별 세션</h2>
        {data.length === 0 || total === 0 ? (
          <div className="h-32 flex items-center justify-center">
            <p className="text-sm text-[#707070]">아직 데이터가 없어요</p>
          </div>
        ) : (
          <div className="flex items-end gap-2 h-36">
            {data.map((d) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5">
                <p className="text-[10px] text-[#9a9a9a]">{d.sessions || ''}</p>
                <div className="w-full flex flex-col gap-0.5 justify-end" style={{ height: '100px' }}>
                  <div
                    className="w-full rounded-t-[3px] bg-[#3ecf8e]"
                    style={{ height: `${(d.sessions / maxSessions) * 100}%`, opacity: 0.85 }}
                  />
                </div>
                <p className="text-[10px] text-[#9a9a9a]">{d.date.slice(3)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
