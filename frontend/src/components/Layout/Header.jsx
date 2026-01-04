import { Link } from 'react-router-dom'
import { mockUser } from '../../mocks/data'

export default function Header() {
  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated')
    window.location.href = '/login'
  }

  const isAuthenticated = !!localStorage.getItem('isAuthenticated')

  return (
    <header className="bg-gradient-to-r from-blue-600 to-indigo-600 border-b border-blue-700 sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-white hover:text-blue-100 transition">
          ✈️ Trip Planner
        </Link>
        {isAuthenticated && (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-white bg-opacity-20 px-4 py-2 rounded-full text-white font-semibold">
              <span>👤</span>
              <span>{mockUser.username}</span>
            </div>
            <Link to="/profile" className="text-white hover:bg-white hover:bg-opacity-20 px-4 py-2 rounded-lg font-medium transition">
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="text-white hover:bg-red-500 bg-red-600 font-medium py-2 px-4 rounded-lg transition shadow-md hover:shadow-lg"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
