import { create } from 'zustand'
import * as db from '../lib/db'
import type { Brand, Frame, AIStyle, Ad } from '../types'

interface BrandState {
  brand: Brand | null
  frames: Frame[]
  aiStyles: AIStyle[]
  ads: Ad[]
  status: 'idle' | 'loading' | 'ready' | 'expired' | 'notfound'
  loadBrand: (code: string) => Promise<void>
}

export const useBrandStore = create<BrandState>((set) => ({
  brand: null,
  frames: [],
  aiStyles: [],
  ads: [],
  status: 'idle',

  loadBrand: async (code: string) => {
    set({ status: 'loading' })

    const brand = await db.fetchBrandByCode(code)

    if (!brand || !brand.isActive) {
      set({ status: 'notfound', brand: null, frames: [], aiStyles: [], ads: [] })
      return
    }

    if (brand.expiresAt && new Date(brand.expiresAt) < new Date()) {
      set({ status: 'expired', brand, frames: [], aiStyles: [], ads: [] })
      return
    }

    const [frames, aiStyles, ads] = await Promise.all([
      db.fetchFrames(brand.id),
      db.fetchAIStyles(brand.id),
      db.fetchAds(brand.id),
    ])

    document.documentElement.style.setProperty('--brand-primary', brand.brandColor)

    set({ brand, frames, aiStyles, ads, status: 'ready' })
  },
}))
