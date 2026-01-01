import { Link } from 'react-router-dom'
import { mockUser, mockItineraries, mockAttractions, mockAccommodations } from '../mocks/data'

export default function DashboardPage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-2">Welcome back, {mockUser.username}!</h1>
      <p className="text-gray-600 mb-8">Here's your trip planning overview.</p>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <h3 className="text-sm text-gray-600">Itineraries</h3>
          <p className="text-3xl font-semibold">{mockItineraries.length}</p>
        </div>
        <div className="card">
          <h3 className="text-sm text-gray-600">Attractions</h3>
          <p className="text-3xl font-semibold">{mockAttractions.length}</p>
        </div>
        <div className="card">
          <h3 className="text-sm text-gray-600">Accommodations</h3>
          <p className="text-3xl font-semibold">{mockAccommodations.length}</p>
        </div>
        <div className="card">
          <h3 className="text-sm text-gray-600">Upcoming Trips</h3>
          <p className="text-3xl font-semibold">2</p>
        </div>
      </div>

      {/* Recent Itineraries */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Recent Itineraries</h2>
          <Link to="/itineraries" className="text-gray-700 hover:text-black">
            View All →
          </Link>
        </div>

        <div className="space-y-2">
          {mockItineraries.slice(0, 3).map((itinerary) => (
            <Link
              key={itinerary.id}
              to={`/itineraries/${itinerary.id}`}
              className="card hover:shadow-md"
            >
              <div className="flex justify-between">
                <div>
                  <h3 className="font-semibold">{itinerary.title}</h3>
                  <p className="text-sm text-gray-600">
                    {itinerary.startDate} to {itinerary.endDate}
                  </p>
                </div>
                <span className="text-sm text-gray-500">
                  {itinerary.attractions?.length || 0} attractions
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
