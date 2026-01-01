import { Link } from 'react-router-dom'

export default function RegisterPage() {
  const handleRegister = (e) => {
    e.preventDefault()
    alert('Registration successful!')
    window.location.href = '/login'
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-semibold text-center mb-8">Register</h1>
        
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="form-label">Email</label>
            <input type="email" className="form-input" placeholder="user@example.com" />
          </div>
          
          <div>
            <label className="form-label">Username</label>
            <input type="text" className="form-input" placeholder="username" />
          </div>
          
          <div>
            <label className="form-label">Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          
          <div>
            <label className="form-label">Confirm Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          
          <button type="submit" className="btn-primary w-full">
            Register
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-black font-semibold hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  )
}
