import { useParams, Link } from 'react-router-dom'
import { mockAttractions } from '../mocks/data'
import { useState } from 'react'

export default function AttractionDetailPage() {
  const { id } = useParams()
  const attraction = mockAttractions.find(a => a.id === parseInt(id))
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    startTime: '09:00',
    expectedDuration: '02:00',
    isReserved: false,
    reservationNotes: '',
  })

  if (!attraction) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-semibold mb-4">Attraction Not Found</h1>
        <Link to="/explore/attractions" className="text-black hover:underline">
          ← Back to Attractions
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6">
      <Link to="/explore/attractions" className="text-gray-600 hover:text-black mb-6 inline-block">
        ← Back to Attractions
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-semibold mb-4">{attraction.title}</h1>

          <div className="card mb-4">
            <h2 className="font-semibold mb-4">Details</h2>
            <div className="space-y-3">
              <div>
                <label className="form-label">Address</label>
                <p className="text-gray-700">{attraction.address}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Latitude</label>
                  <p className="text-gray-700">{attraction.latitude}</p>
                </div>
                <div>
                  <label className="form-label">Longitude</label>
                  <p className="text-gray-700">{attraction.longitude}</p>
                </div>
              </div>

              <div>
                <label className="form-label">Category</label>
                <p className="text-gray-700 capitalize">{attraction.category.replace('_', ' ')}</p>
              </div>

              {attraction.rating && (
                <div>
                  <label className="form-label">Rating</label>
                  <p className="text-yellow-600 font-semibold">★ {attraction.rating}/5</p>
                </div>
              )}
            </div>
          </div>

          {attraction.description && (
            <div className="card mb-4">
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-gray-700">{attraction.description}</p>
            </div>
          )}

          {attraction.notes && (
            <div className="card">
              <h2 className="font-semibold mb-2">Notes</h2>
              <p className="text-gray-700">{attraction.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          {/* Add to Itinerary Form */}
          <div className="card mb-4">
            <h2 className="font-semibold mb-4">⭐ 新增到行程</h2>
            
            <div className="space-y-3">
              <div>
                <label className="form-label">開始時間 (HH:MM)</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">預期停留時間 (HH:MM)</label>
                <input
                  type="time"
                  value={formData.expectedDuration}
                  onChange={(e) => setFormData({...formData, expectedDuration: e.target.value})}
                  className="form-input"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isReserved}
                    onChange={(e) => setFormData({...formData, isReserved: e.target.checked})}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">已預訂？</span>
                </label>
              </div>

              {formData.isReserved && (
                <div>
                  <label className="form-label">預訂備註</label>
                  <input
                    type="text"
                    value={formData.reservationNotes}
                    onChange={(e) => setFormData({...formData, reservationNotes: e.target.value})}
                    placeholder="例如: 已購票、訂位確認號"
                    className="form-input text-sm"
                  />
                </div>
              )}

              <button className="btn-primary w-full">Add to Itinerary</button>
            </div>
          </div>

          {/* Other Actions */}
          <div className="card mb-4">
            <h2 className="font-semibold mb-4">Actions</h2>
            <div className="space-y-2">
              <button className="btn-secondary w-full text-sm">Edit</button>
              <button className="btn-secondary w-full text-red-600 hover:bg-red-50 text-sm">Delete</button>
            </div>
          </div>

          {/* Map Preview */}
          <div className="card">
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

