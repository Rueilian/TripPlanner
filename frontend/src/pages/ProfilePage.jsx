import { useState, useEffect } from 'react'
import authService from '../services/authService'

export default function ProfilePage() {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await authService.getCurrentUser()
        console.log('Current user:', data)
        setCurrentUser(data.user || data)
      } catch (err) {
        console.error('Failed to load user:', err)
      } finally {
        setLoading(false)
      }
    }
    loadUser()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="mb-12">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl shadow-2xl p-8 text-white">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-5xl border-2 border-white border-opacity-40">
                👤
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2">{currentUser?.username || 'User'}</h1>
                <p className="text-blue-100">Member since {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Account Information Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">👤</span>
              <h2 className="text-2xl font-bold text-gray-800">Account Information</h2>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">Username</label>
                <div className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl text-gray-800 font-semibold">
                  {currentUser?.username || 'N/A'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">Email</label>
                <div className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl text-gray-800 font-semibold">
                  {currentUser?.email || 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Card */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-lg p-8 border border-indigo-200 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">📊</span>
              <h2 className="text-2xl font-bold text-gray-800">Quick Stats</h2>
            </div>
            <div className="space-y-4">
              <div className="bg-white rounded-xl p-4 flex items-center justify-between border border-indigo-100">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">📍</span>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Itineraries</p>
                    <p className="text-2xl font-bold text-indigo-600">0</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 flex items-center justify-between border border-indigo-100">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🎯</span>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Attractions</p>
                    <p className="text-2xl font-bold text-indigo-600">0</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 flex items-center justify-between border border-indigo-100">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🏨</span>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Accommodations</p>
                    <p className="text-2xl font-bold text-indigo-600">0</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">🔐</span>
              <h2 className="text-2xl font-bold text-gray-800">Change Password</h2>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">Current Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">New Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">Confirm New Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" 
                />
              </div>
              <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition shadow-md hover:shadow-lg">
                🔄 Update Password
              </button>
            </div>
          </div>

          {/* Preferences Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">⚙️</span>
              <h2 className="text-2xl font-bold text-gray-800">Preferences</h2>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">Language</label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white">
                  <option>English</option>
                  <option>中文</option>
                  <option>日本語</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">Theme</label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white">
                  <option>Light (Current)</option>
                  <option>Dark</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
