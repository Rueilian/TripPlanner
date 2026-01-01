import { Navigate } from 'react-router-dom'
import { mockUser } from '../mocks/data'

// 簡單的認證檢查（使用假資料）
const isAuthenticated = () => {
  // 在 Phase 3 時會連接真實 API
  return !!localStorage.getItem('isAuthenticated')
}

export default function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  return children
}
