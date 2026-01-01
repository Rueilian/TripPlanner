import { Link } from 'react-router-dom'

export default function LoginPage() {
  const handleLogin = (e) => {
    e.preventDefault()
    localStorage.setItem('isAuthenticated', 'true')
    window.location.href = '/dashboard'
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-semibold text-center mb-8">Login</h1>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="form-label">Email or Username</label>
            <input type="text" className="form-input" placeholder="user@example.com" />
          </div>
          
          <div>
            <label className="form-label">Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          
          <button type="submit" className="btn-primary w-full">
            Login
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-black font-semibold hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}
