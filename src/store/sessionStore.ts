import { create } from 'zustand'
import type { LayoutType, Frame, Concept } from '../types'

interface SessionState {
  layout: LayoutType | null
  shots: string[]          // base64 dataURLs, max 8
  selectedPhotos: string[] // 선택한 N장, 순서 = 배치 순서
  selectedFrame: Frame | null
  selectedConcept: Concept | null
  aiShot: string | null    // AI 모드 촬영 1장
  finalImageUrl: string | null

  setLayout: (layout: LayoutType) => void
  addShot: (dataUrl: string) => void
  resetShots: () => void
  setSelectedPhotos: (photos: string[]) => void
  setSelectedFrame: (frame: Frame | null) => void
  setSelectedConcept: (concept: Concept | null) => void
  setAiShot: (dataUrl: string | null) => void
  setFinalImageUrl: (url: string) => void
  reset: () => void
}

export const useSessionStore = create<SessionState>((set) => ({
  layout: null,
  shots: [],
  selectedPhotos: [],
  selectedFrame: null,
  selectedConcept: null,
  aiShot: null,
  finalImageUrl: null,

  setLayout: (layout) => set({ layout }),
  addShot: (dataUrl) => set((s) => ({ shots: [...s.shots, dataUrl] })),
  resetShots: () => set({ shots: [] }),
  setSelectedPhotos: (photos) => set({ selectedPhotos: photos }),
  setSelectedFrame: (frame) => set({ selectedFrame: frame }),
  setSelectedConcept: (concept) => set({ selectedConcept: concept }),
  setAiShot: (dataUrl) => set({ aiShot: dataUrl }),
  setFinalImageUrl: (url) => set({ finalImageUrl: url }),
  reset: () => set({
    layout: null, shots: [], selectedPhotos: [],
    selectedFrame: null, selectedConcept: null,
    aiShot: null, finalImageUrl: null,
  }),
}))
