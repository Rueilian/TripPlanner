import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import itineraryService from '../services/itineraryService'

export default function ItinerariesPage() {
  const [itineraries, setItineraries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadItineraries = async () => {
      try {
        setLoading(true)
        const data = await itineraryService.fetchItineraries()
        setItineraries(data || [])
      } catch (err) {
        setError(err.message || 'Failed to load itineraries')
      } finally {
        setLoading(false)
      }
    }
    loadItineraries()
  }, [])

  const getDaysCount = (start, end) => {
    const startDate = new Date(start)
    const endDate = new Date(end)
    return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
  }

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
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold text-gray-800">My Itineraries</h1>
        <Link to="/itineraries/new" className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-medium">
          + New Itinerary
        </Link>
      </div>

      {itineraries.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500 mb-4 text-lg">No itineraries yet. Create your first one!</p>
          <Link to="/itineraries/new" className="text-blue-600 hover:text-blue-800 font-medium">
            + Create Your First Itinerary
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {itineraries.map(itinerary => (
            <div
              key={itinerary.id}
              className="bg-white rounded-xl shadow-md hover:shadow-lg transition border border-gray-200 flex flex-col"
            >
              <Link
                to={`/itineraries/${itinerary.id}`}
                className="p-6 block hover:bg-gray-50 transition flex-1"
              >
                <h3 className="font-semibold text-lg mb-2 text-gray-800 line-clamp-2">{itinerary.title}</h3>
                {itinerary.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{itinerary.description}</p>
                )}
                <p className="text-sm text-gray-500">
                  {itinerary.startDate} to {itinerary.endDate}
                </p>
              </Link>
              <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>{itinerary.attractions?.length || 0} attractions</span>
                    <span>{itinerary.accommodations?.length || 0} accommodations</span>
                  </div>
                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                    {getDaysCount(itinerary.startDate, itinerary.endDate)} days
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/itineraries/${itinerary.id}`}
                    className="flex-1 text-center px-3 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
                  >
                    View
                  </Link>
                  <button
                    onClick={async (e) => {
                      e.preventDefault()
                      if (window.confirm('Are you sure you want to delete this itinerary?')) {
                        try {
                          await itineraryService.deleteItinerary(itinerary.id)
                          setItineraries(itineraries.filter(i => i.id !== itinerary.id))
                        } catch (err) {
                          alert('Failed to delete itinerary')
                        }
                      }
                    }}
                    className="flex-1 text-center px-3 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition border border-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

