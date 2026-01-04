import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import attractionService from '../services/attractionService'

export default function AttractionsPage() {
  const [attractions, setAttractions] = useState([])
  const [filteredAttractions, setFilteredAttractions] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const categories = ['all', 'restaurant', 'museum', 'park', 'historic_site', 'shopping', 'other']

  useEffect(() => {
    const loadAttractions = async () => {
      try {
        setLoading(true)
        const response = await attractionService.fetchAttractions(1, { category: selectedCategory !== 'all' ? selectedCategory : '' })
        setAttractions(response.data || [])
        setFilteredAttractions(response.data || [])
      } catch (err) {
        setError(err.message || 'Failed to load attractions')
        console.error('Error loading attractions:', err)
      } finally {
        setLoading(false)
      }
    }

    loadAttractions()
  }, [selectedCategory])

  const handleSearch = async (term) => {
    setSearchTerm(term)
    if (term.trim()) {
      try {
        const results = await attractionService.searchAttractions(term)
        setFilteredAttractions(results)
      } catch (err) {
        console.error('Search error:', err)
        filterAttractions(term, selectedCategory)
      }
    } else {
      filterAttractions(term, selectedCategory)
    }
  }

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category)
    filterAttractions(searchTerm, category)
  }

  const filterAttractions = (search, category) => {
    let filtered = attractions
    
    if (search) {
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.address.toLowerCase().includes(search.toLowerCase())
      )
    }
    
    if (category !== 'all') {
      filtered = filtered.filter(a => a.category === category)
    }
    
    setFilteredAttractions(filtered)
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">Attractions</h1>
        <Link to="/explore/attractions/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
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
            placeholder="Search attractions..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="form-input w-full"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryFilter(cat)}
              className={`px-3 py-1 rounded-sm text-sm transition ${
                selectedCategory === cat
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading attractions...</p>
        </div>
      )}

      {/* Attractions Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAttractions.map(attraction => (
            <Link
              key={attraction.id}
              to={`/attractions/${attraction.id}`}
              className="card hover:shadow-md transition"
            >
              <h3 className="font-semibold text-lg mb-1">{attraction.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{attraction.address}</p>
              
              <div className="flex justify-between items-center text-sm">
                <span className="bg-gray-100 px-2 py-1 rounded-xs text-gray-700">
                  {attraction.category.replace('_', ' ')}
                </span>
                {attraction.rating && (
                  <span className="text-yellow-600 font-medium">★ {attraction.rating}</span>
                )}
              </div>
              
              {attraction.description && (
                <p className="text-xs text-gray-500 mt-2">{attraction.description}</p>
              )}
            </Link>
          ))}
        </div>
      )}

      {!loading && filteredAttractions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No attractions found.</p>
          <Link to="/explore/attractions/new" className="text-blue-600 hover:text-blue-800">
            Create your first attraction →
          </Link>
        </div>
      )}
    </div>
  )
}

