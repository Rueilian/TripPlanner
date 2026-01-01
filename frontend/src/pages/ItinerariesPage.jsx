import { Link } from 'react-router-dom'
import { mockItineraries } from '../mocks/data'
import { useState } from 'react'

export default function ItinerariesPage() {
  const [itineraries] = useState(mockItineraries)

  const getDaysCount = (start, end) => {
    const startDate = new Date(start)
    const endDate = new Date(end)
    return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">My Itineraries</h1>
        <button className="btn-primary">+ New Itinerary</button>
      </div>

      {itineraries.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No itineraries yet. Create your first one!</p>
          <button className="btn-primary">+ Create Itinerary</button>
        </div>
      ) : (
        <div className="space-y-3">
          {itineraries.map(itinerary => (
            <Link
              key={itinerary.id}
              to={`/itineraries/${itinerary.id}`}
              className="card hover:shadow-md transition p-4 border border-gray-200"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{itinerary.title}</h3>
                  {itinerary.description && (
                    <p className="text-sm text-gray-600 mb-2">{itinerary.description}</p>
                  )}
                  <p className="text-sm text-gray-500">
                    {itinerary.startDate} to {itinerary.endDate} • {getDaysCount(itinerary.startDate, itinerary.endDate)} days
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    <p>{itinerary.attractions?.length || 0} attractions</p>
                    <p>{itinerary.accommodations?.length || 0} accommodations</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

