import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import * as db from '../lib/db'
import type { Brand } from '../types'

interface AdminState {
  isAuthenticated: boolean
  isLoading: boolean
  brands: Brand[]

  initialize: () => Promise<void>
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  loadBrands: () => Promise<void>
  createBrand: (input: Omit<Brand, 'id' | 'createdAt'>) => Promise<Brand>
  updateBrand: (id: string, updates: Partial<Brand>) => Promise<void>
  deleteBrand: (id: string) => Promise<void>
}

export const useAdminStore = create<AdminState>((set, get) => ({
  isAuthenticated: false,
  isLoading: true,
  brands: [],

  initialize: async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      set({ isAuthenticated: true })
      await get().loadBrands()
    }
    set({ isLoading: false })

    supabase.auth.onAuthStateChange(async (_event, session) => {
      const authenticated = !!session
      set({ isAuthenticated: authenticated })
      if (authenticated) await get().loadBrands()
      else set({ brands: [] })
    })
  },

  login: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return !error
  },

  logout: async () => {
    await supabase.auth.signOut()
  },

  loadBrands: async () => {
    const brands = await db.fetchBrands()
    set({ brands })
  },

  createBrand: async (input) => {
    const brand = await db.createBrand(input)
    set((s) => ({ brands: [brand, ...s.brands] }))
    return brand
  },

  updateBrand: async (id, updates) => {
    await db.updateBrand(id, updates)
    set((s) => ({
      brands: s.brands.map((b) => b.id === id ? { ...b, ...updates } : b),
    }))
  },

  deleteBrand: async (id) => {
    await db.deleteBrand(id)
    set((s) => ({ brands: s.brands.filter((b) => b.id !== id) }))
  },
}))
