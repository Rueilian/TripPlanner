import { mockUser } from '../mocks/data'

export default function ProfilePage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-8">My Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Profile */}
        <div className="lg:col-span-2 space-y-6">
          {/* Account Info */}
          <div className="card">
            <h2 className="font-semibold mb-4">Account Information</h2>
            <div className="space-y-4">
              <div>
                <label className="form-label">Username</label>
                <input type="text" value={mockUser.username} disabled className="form-input bg-gray-50" />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input type="email" value={mockUser.email} disabled className="form-input bg-gray-50" />
              </div>
              <div className="text-sm text-gray-600">
                <p>Member since {new Date(mockUser.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="card">
            <h2 className="font-semibold mb-4">Change Password</h2>
            <div className="space-y-3">
              <div>
                <label className="form-label">Current Password</label>
                <input type="password" placeholder="••••••••" className="form-input" />
              </div>
              <div>
                <label className="form-label">New Password</label>
                <input type="password" placeholder="••••••••" className="form-input" />
              </div>
              <div>
                <label className="form-label">Confirm New Password</label>
                <input type="password" placeholder="••••••••" className="form-input" />
              </div>
              <button className="btn-primary">Update Password</button>
            </div>
          </div>

          {/* Preferences */}
          <div className="card">
            <h2 className="font-semibold mb-4">Preferences</h2>
            <div className="space-y-4">
              <div>
                <label className="form-label">Language</label>
                <select className="form-input">
                  <option>English</option>
                  <option>中文</option>
                  <option>日本語</option>
                </select>
              </div>
              <div>
                <label className="form-label">Theme</label>
                <select className="form-input">
                  <option>Light (Current)</option>
                  <option>Dark</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <div className="card">
            <h2 className="font-semibold mb-4">Account Actions</h2>
            <div className="space-y-2">
              <button className="btn-secondary w-full text-left">Settings</button>
              <button className="btn-secondary w-full text-left">Privacy</button>
              <button className="btn-secondary w-full text-left">Help & Support</button>
              <button className="btn-secondary w-full text-red-600 hover:bg-red-50 text-left">
                Logout
              </button>
            </div>
          </div>

          <div className="card mt-4">
            <h2 className="font-semibold mb-2">Account Stats</h2>
            <div className="space-y-2 text-sm">
              <p>Itineraries: <span className="font-semibold">3</span></p>
              <p>Attractions: <span className="font-semibold">6</span></p>
              <p>Accommodations: <span className="font-semibold">3</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

