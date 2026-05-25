import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAdminStore } from './store/adminStore'

// Brand pages
import BrandLayout from './pages/brand/BrandLayout'
import HomePage from './pages/HomePage'
import LayoutSelectPage from './pages/frame/LayoutSelectPage'
import CameraShootPage from './pages/frame/CameraShootPage'
import PhotoSelectPage from './pages/frame/PhotoSelectPage'
import FrameSelectPage from './pages/frame/FrameSelectPage'
import FramePreviewPage from './pages/frame/FramePreviewPage'
import AIConceptSelectPage from './pages/ai/AIConceptSelectPage'
import AICameraPage from './pages/ai/AICameraPage'
import AIGeneratingPage from './pages/ai/AIGeneratingPage'
import AIResultPage from './pages/ai/AIResultPage'
import CompletePage from './pages/CompletePage'
import QRLandingPage from './pages/QRLandingPage'

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminBrandLayout from './pages/admin/AdminBrandLayout'
import BrandListPage from './pages/admin/BrandListPage'
import BrandCreatePage from './pages/admin/BrandCreatePage'
import BrandSettingsPage from './pages/admin/BrandSettingsPage'
import FrameManagePage from './pages/admin/FrameManagePage'
import FrameUploadPage from './pages/admin/FrameUploadPage'
import AIStyleManagePage from './pages/admin/AIStyleManagePage'
import AIStyleEditPage from './pages/admin/AIStyleEditPage'
import StatsDashboardPage from './pages/admin/StatsDashboardPage'
import AdsManagePage from './pages/admin/AdsManagePage'
import AdminShell from './components/admin/AdminShell'

import ErrorPage from './pages/ErrorPage'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  const initialize = useAdminStore((s) => s.initialize)

  useEffect(() => {
    initialize()
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        {/* Admin - Login */}
        <Route path="/admin" element={<AdminLoginPage />} />

        {/* Admin - Protected Shell (sidebar layout) */}
        <Route element={<ProtectedRoute><AdminShell /></ProtectedRoute>}>
          <Route path="/admin/home" element={<BrandListPage />} />
          <Route path="/admin/brands/new" element={<BrandCreatePage />} />
          <Route path="/admin/brands/:brandId" element={<AdminBrandLayout />}>
            <Route path="frames" element={<FrameManagePage />} />
            <Route path="frames/upload" element={<FrameUploadPage />} />
            <Route path="ai-styles" element={<AIStyleManagePage />} />
            <Route path="ai-styles/edit" element={<AIStyleEditPage />} />
            <Route path="settings" element={<BrandSettingsPage />} />
            <Route path="stats" element={<StatsDashboardPage />} />
          </Route>
          <Route path="/admin/ads" element={<AdsManagePage />} />
        </Route>

        {/* Error */}
        <Route path="/error" element={<ErrorPage />} />

        {/* QR */}
        <Route path="/qr/download" element={<QRLandingPage />} />

        {/* Brand visitor routes */}
        <Route path="/:brandCode" element={<BrandLayout />}>
          <Route index element={<HomePage />} />
          <Route path="frame/layout" element={<LayoutSelectPage />} />
          <Route path="frame/camera" element={<CameraShootPage />} />
          <Route path="frame/select-photos" element={<PhotoSelectPage />} />
          <Route path="frame/select-frame" element={<FrameSelectPage />} />
          <Route path="frame/preview" element={<FramePreviewPage />} />
          <Route path="ai/concept" element={<AIConceptSelectPage />} />
          <Route path="ai/camera" element={<AICameraPage />} />
          <Route path="ai/generating" element={<AIGeneratingPage />} />
          <Route path="ai/result" element={<AIResultPage />} />
          <Route path="complete" element={<CompletePage />} />
        </Route>

        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/error" replace />} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </BrowserRouter>
  )
}
