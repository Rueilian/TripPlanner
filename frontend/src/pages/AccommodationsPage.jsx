import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import accommodationService from '../services/accommodationService'

export default function AccommodationsPage() {
  const [accommodations, setAccommodations] = useState([])
  const [filteredAccommodations, setFilteredAccommodations] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRoomType, setSelectedRoomType] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const roomTypes = ['all', 'hotel', 'hostel', 'airbnb', 'resort', 'other']

  useEffect(() => {
    const loadAccommodations = async () => {
      try {
        setLoading(true)
        const response = await accommodationService.fetchAccommodations(1, { roomType: selectedRoomType !== 'all' ? selectedRoomType : '' })
        setAccommodations(response.data || [])
        setFilteredAccommodations(response.data || [])
      } catch (err) {
        setError(err.message || 'Failed to load accommodations')
        console.error('Error loading accommodations:', err)
      } finally {
        setLoading(false)
      }
    }

    loadAccommodations()
  }, [selectedRoomType])

  const handleSearch = async (term) => {
    setSearchTerm(term)
    if (term.trim()) {
      try {
        const results = await accommodationService.searchAccommodations(term)
        setFilteredAccommodations(results)
      } catch (err) {
        console.error('Search error:', err)
        filterAccommodations(term, selectedRoomType)
      }
    } else {
      filterAccommodations(term, selectedRoomType)
    }
  }

  const handleRoomTypeFilter = (type) => {
    setSelectedRoomType(type)
    filterAccommodations(searchTerm, type)
  }

  const filterAccommodations = (search, type) => {
    let filtered = accommodations
    
    if (search) {
      filtered = filtered.filter(a => 
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.address.toLowerCase().includes(search.toLowerCase())
      )
    }
    
    if (type !== 'all') {
      filtered = filtered.filter(a => a.roomType === type)
    }
    
    setFilteredAccommodations(filtered)
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">Accommodations</h1>
        <Link to="/explore/accommodations/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          + New
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-sm text-sm">
          {error}
        </div>
      )}

      {/* Search and Filter */}
      <div className="mb-6 space-y-4">
        <div>
          <input
            type="text"
            placeholder="Search accommodations..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="form-input w-full"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {roomTypes.map(type => (
            <button
              key={type}
              onClick={() => handleRoomTypeFilter(type)}
              className={`px-3 py-1 rounded-sm text-sm transition ${
                selectedRoomType === type
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading accommodations...</p>
        </div>
      )}

      {/* Accommodations Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccommodations.map(accommodation => (
            <Link
              key={accommodation.id}
              to={`/accommodations/${accommodation.id}`}
              className="card hover:shadow-md transition"
            >
              <h3 className="font-semibold text-lg mb-1">{accommodation.name}</h3>
              <p className="text-sm text-gray-600 mb-2">{accommodation.address}</p>
              
              <div className="flex justify-between items-center text-sm">
                <span className="bg-gray-100 px-2 py-1 rounded-xs text-gray-700">
                  {accommodation.roomType}
                </span>
                {accommodation.rating && (
                  <span className="text-yellow-600 font-medium">★ {accommodation.rating}</span>
                )}
              </div>
              
              {accommodation.pricePerNight && (
                <p className="text-sm font-semibold mt-2">${accommodation.pricePerNight}/night</p>
              )}
              
              {accommodation.description && (
                <p className="text-xs text-gray-500 mt-2">{accommodation.description}</p>
              )}
            </Link>
          ))}
        </div>
      )}

      {!loading && filteredAccommodations.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No accommodations found.</p>
          <Link to="/explore/accommodations/new" className="text-blue-600 hover:text-blue-800">
            Create your first accommodation →
          </Link>
        </div>
      )}
    </div>
  )
}

