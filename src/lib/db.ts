import { supabase } from './supabase'
import type { Frame, AIStyle, Brand, Ad } from '../types'

// ── Brands ───────────────────────────────────────────────────

function rowToBrand(r: Record<string, unknown>): Brand {
  return {
    id: r.id as string,
    code: r.code as string,
    name: r.name as string,
    brandColor: r.brand_color as string,
    logoUrl: r.logo_url as string | null,
    serviceName: r.service_name as string,
    isActive: r.is_active as boolean,
    expiresAt: r.expires_at as string | null,
    createdAt: r.created_at as string,
  }
}

export async function fetchBrands(): Promise<Brand[]> {
  const { data } = await supabase.from('brands').select('*').order('created_at', { ascending: false })
  if (!data) return []
  return data.map(rowToBrand)
}

export async function uploadLogoImage(file: File): Promise<string> {
  const path = `${Date.now()}_${file.name}`
  const { error } = await supabase.storage.from('logos').upload(path, file)
  if (error) throw new Error(`로고 업로드 실패: ${error.message}`)
  const { data } = supabase.storage.from('logos').getPublicUrl(path)
  return data.publicUrl
}

export async function fetchBrandByCode(code: string): Promise<Brand | null> {
  const { data } = await supabase.from('brands').select('*').eq('code', code).single()
  if (!data) return null
  return rowToBrand(data)
}

export async function createBrand(input: Omit<Brand, 'id' | 'createdAt'>): Promise<Brand> {
  const { data, error } = await supabase
    .from('brands')
    .insert({
      code: input.code,
      name: input.name,
      brand_color: input.brandColor,
      logo_url: input.logoUrl,
      service_name: input.serviceName,
      is_active: input.isActive,
      expires_at: input.expiresAt,
    })
    .select()
    .single()
  if (error) throw new Error(`브랜드 생성 실패: ${error.message}`)
  return rowToBrand(data)
}

export async function updateBrand(id: string, updates: Partial<Brand>): Promise<void> {
  const dbUpdates: Record<string, unknown> = {}
  if (updates.code !== undefined) dbUpdates.code = updates.code
  if (updates.name !== undefined) dbUpdates.name = updates.name
  if (updates.brandColor !== undefined) dbUpdates.brand_color = updates.brandColor
  if (updates.logoUrl !== undefined) dbUpdates.logo_url = updates.logoUrl
  if (updates.serviceName !== undefined) dbUpdates.service_name = updates.serviceName
  if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive
  if (updates.expiresAt !== undefined) dbUpdates.expires_at = updates.expiresAt
  const { error } = await supabase.from('brands').update(dbUpdates).eq('id', id)
  if (error) throw new Error(`브랜드 수정 실패: ${error.message}`)
}

export async function deleteBrand(id: string): Promise<void> {
  const { error } = await supabase.from('brands').delete().eq('id', id)
  if (error) throw new Error(`브랜드 삭제 실패: ${error.message}`)
}

// ── Frames ───────────────────────────────────────────────────

export async function fetchFrames(brandId: string): Promise<Frame[]> {
  const { data } = await supabase
    .from('frames')
    .select('*')
    .eq('brand_id', brandId)
    .order('sort_order')
  if (!data) return []
  return data.map((r) => ({ id: r.id, name: r.name, thumbnailUrl: r.thumbnail_url, styleGuideUrl: r.style_guide_url as string | null }))
}

export async function uploadFrameImage(file: File): Promise<string> {
  const path = `${Date.now()}_${file.name}`
  const { error } = await supabase.storage.from('frames').upload(path, file)
  if (error) throw new Error(`프레임 업로드 실패: ${error.message}`)
  const { data } = supabase.storage.from('frames').getPublicUrl(path)
  return data.publicUrl
}

export async function uploadFrameStyleGuide(file: File): Promise<string> {
  const path = `style-guides/${Date.now()}_${file.name}`
  const { error } = await supabase.storage.from('frames').upload(path, file)
  if (error) throw new Error(`스타일 가이드 업로드 실패: ${error.message}`)
  const { data } = supabase.storage.from('frames').getPublicUrl(path)
  return data.publicUrl
}

export async function insertFrame(brandId: string, name: string, thumbnailUrl: string, sortOrder: number, styleGuideUrl?: string | null): Promise<Frame> {
  const { data, error } = await supabase
    .from('frames')
    .insert({ brand_id: brandId, name, thumbnail_url: thumbnailUrl, sort_order: sortOrder, style_guide_url: styleGuideUrl ?? null })
    .select()
    .single()
  if (error) throw new Error(`프레임 저장 실패: ${error.message}`)
  return { id: data.id, name: data.name, thumbnailUrl: data.thumbnail_url, styleGuideUrl: data.style_guide_url as string | null }
}

export async function deleteFrame(id: string): Promise<void> {
  const { error } = await supabase.from('frames').delete().eq('id', id)
  if (error) throw new Error(`프레임 삭제 실패: ${error.message}`)
}

// ── AI Styles ────────────────────────────────────────────────

export async function fetchAIStyles(brandId: string): Promise<AIStyle[]> {
  const { data } = await supabase
    .from('ai_styles')
    .select('*')
    .eq('brand_id', brandId)
    .order('created_at')
  if (!data) return []
  return data.map((r) => ({ id: r.id, keyword: r.keyword, moodImageUrl: r.mood_image_url, referenceImageUrl: r.reference_image_url as string | null, prompt: r.prompt as string | null }))
}

export async function uploadStyleImage(file: File): Promise<string> {
  const path = `${Date.now()}_${file.name}`
  const { error } = await supabase.storage.from('ai-styles').upload(path, file)
  if (error) throw new Error(`이미지 업로드 실패: ${error.message}`)
  const { data } = supabase.storage.from('ai-styles').getPublicUrl(path)
  return data.publicUrl
}

export async function uploadReferenceImage(file: File): Promise<string> {
  const path = `references/${Date.now()}_${file.name}`
  const { error } = await supabase.storage.from('ai-styles').upload(path, file)
  if (error) throw new Error(`레퍼런스 이미지 업로드 실패: ${error.message}`)
  const { data } = supabase.storage.from('ai-styles').getPublicUrl(path)
  return data.publicUrl
}

export async function insertAIStyle(brandId: string, keyword: string, moodImageUrl: string, referenceImageUrl?: string | null, prompt?: string | null): Promise<AIStyle> {
  const { data, error } = await supabase
    .from('ai_styles')
    .insert({ brand_id: brandId, keyword, mood_image_url: moodImageUrl, reference_image_url: referenceImageUrl ?? null, prompt: prompt ?? null })
    .select()
    .single()
  if (error) throw new Error(`스타일 저장 실패: ${error.message}`)
  return { id: data.id, keyword: data.keyword, moodImageUrl: data.mood_image_url, referenceImageUrl: data.reference_image_url as string | null, prompt: data.prompt as string | null }
}

export async function updateAIStyle(id: string, keyword: string, moodImageUrl: string, referenceImageUrl?: string | null, prompt?: string | null): Promise<void> {
  const { error } = await supabase
    .from('ai_styles')
    .update({ keyword, mood_image_url: moodImageUrl, reference_image_url: referenceImageUrl ?? null, prompt: prompt ?? null })
    .eq('id', id)
  if (error) throw new Error(`스타일 수정 실패: ${error.message}`)
}

export async function deleteAIStyle(id: string): Promise<void> {
  const { error } = await supabase.from('ai_styles').delete().eq('id', id)
  if (error) throw new Error(`스타일 삭제 실패: ${error.message}`)
}

// ── Sessions (통계) ──────────────────────────────────────────

export async function recordSession(brandId: string, mode: 'frame' | 'ai', finalImageUrl: string | null): Promise<void> {
  await supabase.from('sessions').insert({ brand_id: brandId, mode, final_image_url: finalImageUrl })
}

export interface DailyStat {
  date: string    // 'MM/DD'
  sessions: number
  saves: number
}

export async function fetchSessionStats(brandId: string): Promise<DailyStat[]> {
  const since = new Date()
  since.setDate(since.getDate() - 6)
  since.setHours(0, 0, 0, 0)

  const { data } = await supabase
    .from('sessions')
    .select('created_at, final_image_url')
    .eq('brand_id', brandId)
    .gte('created_at', since.toISOString())

  if (!data) return []

  const map = new Map<string, { sessions: number; saves: number }>()
  for (let i = 0; i < 7; i++) {
    const d = new Date(since)
    d.setDate(since.getDate() + i)
    const key = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
    map.set(key, { sessions: 0, saves: 0 })
  }

  for (const row of data) {
    const d = new Date(row.created_at)
    const key = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
    const entry = map.get(key)
    if (entry) {
      entry.sessions++
      if (row.final_image_url) entry.saves++
    }
  }

  return Array.from(map.entries()).map(([date, v]) => ({ date, ...v }))
}

// ── Ads ──────────────────────────────────────────────────────

function rowToAd(r: Record<string, unknown>): Ad {
  return {
    id: r.id as string,
    brandId: r.brand_id as string | null,
    title: r.title as string | null,
    imageUrl: r.image_url as string,
    linkUrl: r.link_url as string | null,
    isActive: r.is_active as boolean,
    createdAt: r.created_at as string,
  }
}

export async function fetchAds(brandId?: string): Promise<Ad[]> {
  if (brandId) {
    // 해당 브랜드 광고 + 전체 광고 (brand_id is null)
    const { data } = await supabase
      .from('ads')
      .select('*')
      .or(`brand_id.eq.${brandId},brand_id.is.null`)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    if (!data) return []
    return data.map(rowToAd)
  }
  const { data } = await supabase
    .from('ads')
    .select('*')
    .order('created_at', { ascending: false })
  if (!data) return []
  return data.map(rowToAd)
}

export async function uploadAdImage(file: File): Promise<string> {
  const path = `${Date.now()}_${file.name}`
  const { error } = await supabase.storage.from('ads').upload(path, file)
  if (error) throw new Error(`광고 이미지 업로드 실패: ${error.message}`)
  const { data } = supabase.storage.from('ads').getPublicUrl(path)
  return data.publicUrl
}

export async function insertAd(ad: Omit<Ad, 'id' | 'createdAt'>): Promise<Ad> {
  const { data, error } = await supabase
    .from('ads')
    .insert({
      brand_id: ad.brandId,
      title: ad.title,
      image_url: ad.imageUrl,
      link_url: ad.linkUrl,
      is_active: ad.isActive,
    })
    .select()
    .single()
  if (error) throw new Error(`광고 저장 실패: ${error.message}`)
  return rowToAd(data)
}

export async function updateAd(id: string, updates: Partial<Ad>): Promise<void> {
  const dbUpdates: Record<string, unknown> = {}
  if (updates.brandId !== undefined) dbUpdates.brand_id = updates.brandId
  if (updates.title !== undefined) dbUpdates.title = updates.title
  if (updates.imageUrl !== undefined) dbUpdates.image_url = updates.imageUrl
  if (updates.linkUrl !== undefined) dbUpdates.link_url = updates.linkUrl
  if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive
  const { error } = await supabase.from('ads').update(dbUpdates).eq('id', id)
  if (error) throw new Error(`광고 수정 실패: ${error.message}`)
}

export async function deleteAd(id: string): Promise<void> {
  const { error } = await supabase.from('ads').delete().eq('id', id)
  if (error) throw new Error(`광고 삭제 실패: ${error.message}`)
}
