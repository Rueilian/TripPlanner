import { Link } from 'react-router-dom'
import { mockAccommodations } from '../mocks/data'
import { useState } from 'react'

export default function AccommodationsPage() {
  const [accommodations] = useState(mockAccommodations)
  const [filteredAccommodations, setFilteredAccommodations] = useState(accommodations)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRoomType, setSelectedRoomType] = useState('all')

  const roomTypes = ['all', 'hotel', 'hostel', 'airbnb', 'resort', 'other']

  const handleSearch = (term) => {
    setSearchTerm(term)
    filterAccommodations(term, selectedRoomType)
  }

  const handleRoomTypeFilter = (type) => {
    setSelectedRoomType(type)
    filterAccommodations(searchTerm, type)
  }

  const filterAccommodations = (search, type) => {
    let filtered = accommodations
    
    if (search) {
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(search.toLowerCase()) ||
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
      <h1 className="text-3xl font-semibold mb-6">Accommodations</h1>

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

      {/* Accommodations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAccommodations.map(accommodation => (
          <Link
            key={accommodation.id}
            to={`/accommodations/${accommodation.id}`}
            className="card hover:shadow-md transition"
          >
            <h3 className="font-semibold text-lg mb-1">{accommodation.title}</h3>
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

      {filteredAccommodations.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No accommodations found.</p>
        </div>
      )}
    </div>
  )
}

