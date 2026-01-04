import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './layouts/MainLayout'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import MapExplorePage from './pages/MapExplorePage'
import AttractionsPage from './pages/AttractionsPage'
import AccommodationsPage from './pages/AccommodationsPage'
import AttractionDetailPage from './pages/AttractionDetailPage'
import AccommodationDetailPage from './pages/AccommodationDetailPage'
import ItinerariesPage from './pages/ItinerariesPage'
import ItineraryDetailPage from './pages/ItineraryDetailPage'
import ProfilePage from './pages/ProfilePage'
import NewAttractionPage from './pages/NewAttractionPage'
import EditAttractionPage from './pages/EditAttractionPage'
import NewAccommodationPage from './pages/NewAccommodationPage'
import EditAccommodationPage from './pages/EditAccommodationPage'
import NewItineraryPage from './pages/NewItineraryPage'
import EditItineraryPage from './pages/EditItineraryPage'

function App() {
  return (
    <Routes>
      {/* 公開路由 */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* 受保護路由 */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        
        {/* 探索區域 */}
        <Route path="/explore/map" element={<MapExplorePage />} />
        <Route path="/explore/attractions" element={<AttractionsPage />} />
        <Route path="/explore/accommodations" element={<AccommodationsPage />} />

        {/* 新增和編輯資源 */}
        <Route path="/explore/attractions/new" element={<NewAttractionPage />} />
        <Route path="/attractions/:id" element={<AttractionDetailPage />} />
        <Route path="/attractions/:id/edit" element={<EditAttractionPage />} />
        <Route path="/explore/accommodations/new" element={<NewAccommodationPage />} />
        <Route path="/accommodations/:id" element={<AccommodationDetailPage />} />
        <Route path="/accommodations/:id/edit" element={<EditAccommodationPage />} />

        {/* 行程管理 */}
        <Route path="/itineraries" element={<ItinerariesPage />} />
        <Route path="/itineraries/new" element={<NewItineraryPage />} />
        <Route path="/itineraries/:id" element={<ItineraryDetailPage />} />
        <Route path="/itineraries/:id/edit" element={<EditItineraryPage />} />

        {/* 個人資料 */}
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* 重導向未知路由 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
