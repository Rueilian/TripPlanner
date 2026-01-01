import { Link } from 'react-router-dom'
import { mockUser } from '../../mocks/data'

export default function Header() {
  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated')
    window.location.href = '/login'
  }

  const isAuthenticated = !!localStorage.getItem('isAuthenticated')

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-semibold text-black">
          Trip Planner
        </Link>
        {isAuthenticated && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{mockUser.username}</span>
            <Link to="/profile" className="text-sm text-gray-700 hover:text-black">
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm px-3 py-1 bg-gray-100 border border-gray-300 rounded-sm hover:bg-gray-200 transition"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
