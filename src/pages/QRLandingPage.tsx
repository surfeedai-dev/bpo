import BrandHeader from '../components/BrandHeader'

export default function QRLandingPage() {
  const mockImageUrl = 'https://placehold.co/600x600/e8d5f5/6366f1?text=완성+사진'

  const handleSave = () => {
    const a = document.createElement('a')
    a.href = mockImageUrl
    a.download = 'brand-photo.jpg'
    a.click()
  }

  return (
    <div className="flex flex-col min-h-screen">
      <BrandHeader />
      <main className="flex flex-col items-center gap-6 px-6 py-8">
        <img src={mockImageUrl} alt="완성된 사진" className="w-full max-w-sm aspect-square rounded-2xl object-cover" />
        <button
          onClick={handleSave}
          className="w-full max-w-sm h-14 rounded-2xl bg-[var(--brand-primary)] text-white font-semibold"
        >
          사진 저장하기
        </button>
        <div className="flex gap-3">
          {['📸 Instagram', '💬 KakaoTalk', '🔗 링크복사'].map(p => (
            <button key={p} className="px-3 py-2 rounded-xl bg-gray-100 text-gray-700 text-sm">{p}</button>
          ))}
        </div>
      </main>
    </div>
  )
}
