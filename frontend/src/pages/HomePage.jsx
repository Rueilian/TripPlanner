import { Link } from 'react-router-dom'

export default function HomePage() {
  const handleGetStarted = () => {
    localStorage.setItem('isAuthenticated', 'true')
    window.location.href = '/dashboard'
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-semibold">Trip Planner</h1>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center py-20">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-5xl font-semibold mb-6">Plan Your Perfect Trip</h2>
          <p className="text-xl text-gray-600 mb-8">
            Discover attractions, book accommodations, and organize your itinerary all in one place.
          </p>

          <div className="flex gap-4 justify-center">
            <button
              onClick={handleGetStarted}
              className="btn-primary px-8 py-3 text-lg"
            >
              Get Started
            </button>
            <Link
              to="/login"
              className="btn-secondary px-8 py-3 text-lg"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card">
              <h3 className="text-lg font-semibold mb-2">Explore</h3>
              <p className="text-gray-600">
                Discover attractions and accommodations with our interactive map.
              </p>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold mb-2">Plan</h3>
              <p className="text-gray-600">
                Create and organize your itineraries with dates and notes.
              </p>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold mb-2">Share</h3>
              <p className="text-gray-600">
                View routes and distances between your planned activities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-gray-500 text-sm">
        &copy; 2025 Trip Planner. All rights reserved.
      </footer>
    </div>
  )
}
