import { useState } from 'react'
import { mockAttractions, mockAccommodations } from '../mocks/data'

export default function MapExplorePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showResults, setShowResults] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')

  const handleSearch = (term) => {
    setSearchTerm(term)
    
    if (term.trim() === '') {
      setShowResults(false)
      return
    }

    const results = []
    
    const filteredAttractions = mockAttractions.filter(a => 
      a.title.toLowerCase().includes(term.toLowerCase()) ||
      a.address.toLowerCase().includes(term.toLowerCase())
    )
    
    const filteredAccommodations = mockAccommodations.filter(a =>
      a.title.toLowerCase().includes(term.toLowerCase()) ||
      a.address.toLowerCase().includes(term.toLowerCase())
    )

    results.push(...filteredAttractions.map(a => ({ ...a, type: 'attraction' })))
    results.push(...filteredAccommodations.map(a => ({ ...a, type: 'accommodation' })))
    
    setSearchResults(results)
    setShowResults(true)
  }

  const categories = ['all', 'restaurant', 'museum', 'park', 'historic_site', 'shopping', 'hotel', 'hostel']

  return (
    <div className="flex h-[calc(100vh-150px)]">
      {/* Left Panel */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <input
            type="text"
            placeholder="Search locations..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="form-input w-full"
          />
        </div>

        {/* Categories */}
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-1 text-xs rounded-sm transition ${
                  selectedCategory === cat
                    ? 'bg-black text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <h3 className="text-sm font-semibold mb-2">Legend</h3>
          <div className="space-y-1 text-xs">
            <p>🎯 Attractions</p>
            <p>🏨 Accommodations</p>
          </div>
        </div>

        {/* Search Results */}
        <div className="flex-1 overflow-y-auto p-4">
          {showResults && searchResults.length > 0 ? (
            <div className="space-y-2">
              {searchResults.map(result => (
                <div
                  key={`${result.type}-${result.id}`}
                  className="p-2 border border-gray-200 rounded-sm hover:bg-gray-50 cursor-pointer transition"
                >
                  <p className="font-medium text-sm">
                    {result.type === 'attraction' ? '🎯' : '🏨'} {result.title}
                  </p>
                  <p className="text-xs text-gray-600">{result.address}</p>
                </div>
              ))}
            </div>
          ) : showResults ? (
            <p className="text-sm text-gray-500 text-center">No results found</p>
          ) : (
            <div>
              <h3 className="font-semibold mb-3 text-sm">Popular Attractions</h3>
              <div className="space-y-2">
                {mockAttractions.slice(0, 3).map(attr => (
                  <div
                    key={attr.id}
                    className="p-2 border border-gray-200 rounded-sm hover:bg-gray-50 cursor-pointer transition"
                  >
                    <p className="font-medium text-sm">🎯 {attr.title}</p>
                    <p className="text-xs text-gray-600">{attr.address}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🗺️</div>
          <h2 className="text-2xl font-semibold mb-2">Map Visualization</h2>
          <p className="text-gray-600">
            Google Maps will be integrated in Phase 7
          </p>
          <div className="mt-6 text-sm text-gray-500 max-w-sm mx-auto">
            <p>Features coming:</p>
            <ul className="mt-2 space-y-1">
              <li>✓ Interactive map display</li>
              <li>✓ Attraction markers (🎯)</li>
              <li>✓ Accommodation markers (🏨)</li>
              <li>✓ Right-click to add locations</li>
              <li>✓ Route visualization</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

