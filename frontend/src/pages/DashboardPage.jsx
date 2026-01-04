import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import authService from '../services/authService'
import itineraryService from '../services/itineraryService'
import attractionService from '../services/attractionService'
import accommodationService from '../services/accommodationService'

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState(null)
  const [itineraries, setItineraries] = useState([])
  const [attractions, setAttractions] = useState([])
  const [accommodations, setAccommodations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const user = await authService.getCurrentUser()
        const userItineraries = await itineraryService.fetchItineraries()
        const allAttractions = await attractionService.fetchAttractions(1, { limit: '100' })
        const allAccommodations = await accommodationService.fetchAccommodations(1, { limit: '100' })
        
        setCurrentUser(user)
        setItineraries(userItineraries || [])
        setAttractions(allAttractions.data || [])
        setAccommodations(allAccommodations.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          錯誤：{error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-2">Welcome back, {currentUser?.username || 'User'}!</h1>
      <p className="text-gray-600 mb-8">Here's your trip planning overview.</p>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <h3 className="text-sm text-gray-600">Itineraries</h3>
          <p className="text-3xl font-semibold">{itineraries.length}</p>
        </div>
        <div className="card">
          <h3 className="text-sm text-gray-600">Attractions</h3>
          <p className="text-3xl font-semibold">{attractions.length}</p>
        </div>
        <div className="card">
          <h3 className="text-sm text-gray-600">Accommodations</h3>
          <p className="text-3xl font-semibold">{accommodations.length}</p>
        </div>
        <div className="card">
          <h3 className="text-sm text-gray-600">Upcoming Trips</h3>
          <p className="text-3xl font-semibold">
            {itineraries.filter(i => new Date(i.endDate) >= new Date()).length}
          </p>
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

        {itineraries.length > 0 ? (
          <div className="space-y-2">
            {itineraries.slice(0, 3).map((itinerary) => (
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
        ) : (
          <div className="card text-center py-8">
            <p className="text-gray-500 mb-4">No itineraries yet</p>
            <Link to="/itineraries/new" className="text-blue-600 hover:text-blue-800">
              Create your first itinerary →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
