import { useParams, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import accommodationService from '../services/accommodationService'
import itineraryService from '../services/itineraryService'

export default function AccommodationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [accommodation, setAccommodation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [itineraries, setItineraries] = useState([])
  const [selectedItineraryId, setSelectedItineraryId] = useState('')
  const [addingToItinerary, setAddingToItinerary] = useState(false)
  const [formData, setFormData] = useState({
    dayIndex: 1,
    checkInDate: ''
  })

  useEffect(() => {
    const loadAccommodation = async () => {
      try {
        setLoading(true)
        const data = await accommodationService.fetchAccommodationById(parseInt(id))
        setAccommodation(data)
      } catch (err) {
        setError(err.message || 'Failed to load accommodation')
      } finally {
        setLoading(false)
      }
    }

    loadAccommodation()
  }, [id])

  useEffect(() => {
    const loadItineraries = async () => {
      try {
        const result = await itineraryService.fetchItineraries()
        setItineraries(result || [])
        if (result && result.length > 0) {
          setSelectedItineraryId(result[0].id)
        }
      } catch (err) {
        console.error('Failed to load itineraries:', err)
      }
    }
    loadItineraries()
  }, [])

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this accommodation?')) return
    
    try {
      await accommodationService.deleteAccommodation(parseInt(id))
      navigate('/accommodations')
    } catch (err) {
      setError(err.message || 'Failed to delete accommodation')
    }
  }

  const handleAddToItinerary = async () => {
    if (!selectedItineraryId) {
      alert('請選擇行程')
      return
    }

    try {
      setAddingToItinerary(true)
      await itineraryService.addAccommodationToItinerary(
        parseInt(selectedItineraryId),
        parseInt(id),
        {
          dayIndex: parseInt(formData.dayIndex),
          orderIndex: 1,
          startTime: undefined,
          accommodationPurpose: 'check-in',
          notes: undefined
        }
      )
      alert('成功新增到行程！')
      setFormData({
        dayIndex: 1,
        checkInDate: ''
      })
    } catch (err) {
      alert('新增失敗: ' + err.message)
    } finally {
      setAddingToItinerary(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-sm text-sm">
          {error}
        </div>
        <Link to="/accommodations" className="text-black hover:underline">
          ← Back to Accommodations
        </Link>
      </div>
    )
  }

  if (!accommodation) {
    return (
      <div className="p-6">
        <Link to="/accommodations" className="text-gray-600 hover:text-black mb-6 inline-block">
          ← Back to Accommodations
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6">
      <Link to="/accommodations" className="text-gray-600 hover:text-black mb-6 inline-block">
        ← Back to Accommodations
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-semibold mb-4">{accommodation.name}</h1>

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
                <p className="text-gray-700">{accommodation.roomType}</p>
              </div>

              <div>
                <label className="form-label">Price per Night</label>
                <p className="text-gray-700">${accommodation.pricePerNight}</p>
              </div>

              <div>
                <label className="form-label">Rating</label>
                <p className="text-gray-700">★ {accommodation.rating}</p>
              </div>
            </div>
          </div>

          {accommodation.description && (
            <div className="card">
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-gray-700">{accommodation.description}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          <div className="card mb-4">
            <h2 className="font-semibold mb-4">⭐ 新增到行程</h2>
            
            <div className="space-y-3">
              <div>
                <label className="form-label">選擇行程</label>
                <select
                  value={selectedItineraryId}
                  onChange={(e) => setSelectedItineraryId(e.target.value)}
                  className="form-input"
                >
                  <option value="">-- 選擇行程 --</option>
                  {itineraries.map((itinerary) => (
                    <option key={itinerary.id} value={itinerary.id}>
                      {itinerary.title} ({itinerary.startDate} 到 {itinerary.endDate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">第幾天入住</label>
                <input
                  type="number"
                  min="1"
                  value={formData.dayIndex}
                  onChange={(e) => setFormData({...formData, dayIndex: parseInt(e.target.value)})}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">入住日期</label>
                <input
                  type="date"
                  value={formData.checkInDate}
                  onChange={(e) => setFormData({...formData, checkInDate: e.target.value})}
                  className="form-input"
                />
              </div>

              <button 
                onClick={handleAddToItinerary}
                disabled={!selectedItineraryId || addingToItinerary}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addingToItinerary ? '新增中...' : '新增到行程'}
              </button>
            </div>
          </div>

          <div className="card mb-4">
            <h2 className="font-semibold mb-4">Actions</h2>
            <div className="space-y-2">
              <Link to={`/accommodations/${id}/edit`} className="btn-secondary w-full text-center inline-block">
                Edit
              </Link>
              <button 
                onClick={handleDelete}
                className="btn-secondary w-full text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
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
