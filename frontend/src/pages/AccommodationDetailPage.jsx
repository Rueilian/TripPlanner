import { useParams, Link } from 'react-router-dom'
import { mockAccommodations } from '../mocks/data'

export default function AccommodationDetailPage() {
  const { id } = useParams()
  const accommodation = mockAccommodations.find(a => a.id === parseInt(id))

  if (!accommodation) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-semibold mb-4">Accommodation Not Found</h1>
        <Link to="/explore/accommodations" className="text-black hover:underline">
          ← Back to Accommodations
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6">
      <Link to="/explore/accommodations" className="text-gray-600 hover:text-black mb-6 inline-block">
        ← Back to Accommodations
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-semibold mb-4">{accommodation.title}</h1>

          <div className="card mb-4">
            <h2 className="font-semibold mb-4">Details</h2>
            <div className="space-y-3">
              <div>
                <label className="form-label">Address</label>
                <p className="text-gray-700">{accommodation.address}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Latitude</label>
                  <p className="text-gray-700">{accommodation.latitude}</p>
                </div>
                <div>
                  <label className="form-label">Longitude</label>
                  <p className="text-gray-700">{accommodation.longitude}</p>
                </div>
              </div>

              <div>
                <label className="form-label">Room Type</label>
                <p className="text-gray-700 capitalize">{accommodation.roomType}</p>
              </div>

              {accommodation.pricePerNight && (
                <div>
                  <label className="form-label">Price per Night</label>
                  <p className="text-gray-700 font-semibold">${accommodation.pricePerNight}</p>
                </div>
              )}

              {accommodation.rating && (
                <div>
                  <label className="form-label">Rating</label>
                  <p className="text-yellow-600 font-semibold">★ {accommodation.rating}/5</p>
                </div>
              )}
            </div>
          </div>

          {accommodation.description && (
            <div className="card mb-4">
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-gray-700">{accommodation.description}</p>
            </div>
          )}

          {accommodation.notes && (
            <div className="card">
              <h2 className="font-semibold mb-2">Notes</h2>
              <p className="text-gray-700">{accommodation.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          <div className="card">
            <h2 className="font-semibold mb-4">Actions</h2>
            <div className="space-y-2">
              <button className="btn-primary w-full">Add to Itinerary</button>
              <button className="btn-secondary w-full">Edit</button>
              <button className="btn-secondary w-full text-red-600 hover:bg-red-50">Delete</button>
            </div>
          </div>

          <div className="card mt-4">
            <h2 className="font-semibold mb-2">Map</h2>
            <p className="text-sm text-gray-600 py-8 text-center">
              Map preview will be shown here
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

