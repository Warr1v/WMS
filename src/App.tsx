import { lazy, Suspense } from 'react'
import { Spin } from 'antd'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'

const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((module) => ({ default: module.ProductsPage })))
const InventoryPage = lazy(() => import('./pages/InventoryPage').then((module) => ({ default: module.InventoryPage })))
const InboundPage = lazy(() => import('./pages/InboundPage').then((module) => ({ default: module.InboundPage })))
const InboundDetailPage = lazy(() => import('./pages/InboundPage').then((module) => ({ default: module.InboundDetailPage })))
const OutboundPage = lazy(() => import('./pages/OutboundPage').then((module) => ({ default: module.OutboundPage })))
const OutboundDetailPage = lazy(() => import('./pages/OutboundPage').then((module) => ({ default: module.OutboundDetailPage })))
const LocationsPage = lazy(() => import('./pages/LocationsPage').then((module) => ({ default: module.LocationsPage })))
const StocktakePage = lazy(() => import('./pages/StocktakePage').then((module) => ({ default: module.StocktakePage })))
const UsersPage = lazy(() => import('./pages/UsersPage').then((module) => ({ default: module.UsersPage })))

function PageLoader() {
  return <div style={{ minHeight: 320, display: 'grid', placeItems: 'center' }}><Spin description="页面加载中" /></div>
}

function RequireAuth() {
  const authenticated = localStorage.getItem('wms-auth') === '1' || sessionStorage.getItem('wms-auth') === '1'
  return authenticated ? <AppShell /> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/inbound" element={<InboundPage />} />
          <Route path="/inbound/:id" element={<InboundDetailPage />} />
          <Route path="/outbound" element={<OutboundPage />} />
          <Route path="/outbound/:id" element={<OutboundDetailPage />} />
          <Route path="/locations" element={<LocationsPage />} />
          <Route path="/stocktake" element={<StocktakePage />} />
          <Route path="/users" element={<UsersPage />} />
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  )
}
