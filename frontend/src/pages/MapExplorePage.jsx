import { useState, useEffect } from 'react'
import attractionService from '../services/attractionService'
import accommodationService from '../services/accommodationService'
import GoogleMapContainer from '../components/Maps/GoogleMapContainer'

export default function MapExplorePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showResults, setShowResults] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [attractions, setAttractions] = useState([])
  const [accommodations, setAccommodations] = useState([])
  const [loading, setLoading] = useState(true)
  const [mapMarkers, setMapMarkers] = useState([])
  const [selectedMarker, setSelectedMarker] = useState(null)
  const [mapCenter, setMapCenter] = useState({ lat: 25.0330, lng: 121.5654 })

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [attrResult, accResult] = await Promise.all([
          attractionService.fetchAttractions(1, { limit: '100' }),
          accommodationService.fetchAccommodations(1, { limit: '100' })
        ])
        setAttractions(attrResult.data || [])
        setAccommodations(accResult.data || [])
        updateMapMarkers(attrResult.data || [], accResult.data || [])
      } catch (err) {
        console.error('Failed to load data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const updateMapMarkers = (attrs, accs) => {
    const markers = []
    attrs?.forEach(attr => {
      markers.push({
        id: `attr-${attr.id}`,
        lat: attr.latitude,
        lng: attr.longitude,
        title: attr.title,
        type: 'attraction',
        address: attr.address,
        rating: attr.rating
      })
    })
    accs?.forEach(acc => {
      markers.push({
        id: `acc-${acc.id}`,
        lat: acc.latitude,
        lng: acc.longitude,
        title: acc.title,
        type: 'accommodation',
        address: acc.address,
        rating: acc.rating
      })
    })
    setMapMarkers(markers)
  }

  const handleSearch = (term) => {
    setSearchTerm(term)
    if (term.trim() === '') {
      setShowResults(false)
      return
    }
    const results = []
    const filteredAttractions = attractions.filter(a => 
      a.title.toLowerCase().includes(term.toLowerCase()) ||
      a.address.toLowerCase().includes(term.toLowerCase())
    )
    const filteredAccommodations = accommodations.filter(a =>
      a.title.toLowerCase().includes(term.toLowerCase()) ||
      a.address.toLowerCase().includes(term.toLowerCase())
    )
    results.push(...filteredAttractions.map(a => ({ ...a, type: 'attraction' })))
    results.push(...filteredAccommodations.map(a => ({ ...a, type: 'accommodation' })))
    setSearchResults(results)
    setShowResults(true)
  }

  const handleResultClick = (result) => {
    const marker = mapMarkers.find(m => {
      if (result.type === 'attraction') {
        return m.id === `attr-${result.id}`
      } else {
        return m.id === `acc-${result.id}`
      }
    })
    if (marker) {
      setSelectedMarker(marker)
      setMapCenter({ lat: marker.lat, lng: marker.lng })
    }
  }

  const handleMarkerClick = (marker) => {
    setSelectedMarker(marker)
  }

  const getFilteredMarkers = () => {
    if (selectedCategory === 'all') {
      return mapMarkers
    }
    return mapMarkers.filter(marker => {
      if (marker.type === 'attraction') {
        const attraction = attractions.find(a => a.id === parseInt(marker.id.split('-')[1]))
        return attraction?.category === selectedCategory
      } else {
        const accommodation = accommodations.find(a => a.id === parseInt(marker.id.split('-')[1]))
        return accommodation?.roomType === selectedCategory
      }
    })
  }

  const categories = ['all', 'restaurant', 'museum', 'park', 'historic_site', 'shopping', 'hotel', 'hostel', 'other']
  const displayMarkers = showResults 
    ? mapMarkers.filter(m => searchResults.some(r => 
        (r.type === 'attraction' && m.id === `attr-${r.id}`) ||
        (r.type === 'accommodation' && m.id === `acc-${r.id}`)
      ))
    : getFilteredMarkers()

  return (
    <div className="flex h-[calc(100vh-150px)]">
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col overflow-hidden shadow-lg">
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <input
            type="text"
            placeholder="搜尋地點、景點或住宿..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
        </div>
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <p className="text-sm font-semibold mb-3 text-gray-700">篩選分類</p>
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs rounded-full font-medium transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? '全部' : cat}
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <h3 className="text-sm font-semibold mb-3 text-gray-700">圖例</h3>
          <div className="space-y-2 text-sm">
            <p className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 rounded-full"></span><span>景點</span></p>
            <p className="flex items-center gap-2"><span className="w-3 h-3 bg-red-500 rounded-full"></span><span>住宿</span></p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          {loading ? (
            <div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
          ) : showResults && searchResults.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-600 mb-2">搜尋結果 ({searchResults.length})</p>
              {searchResults.map(result => (
                <div key={`${result.type}-${result.id}`} onClick={() => handleResultClick(result)} className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md cursor-pointer transition">
                  <p className="font-medium text-sm">{result.type === 'attraction' ? '🎯' : '🏨'} {result.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{result.address}</p>
                  {result.rating && <p className="text-xs text-yellow-600 mt-1">⭐ {result.rating}/5</p>}
                </div>
              ))}
            </div>
          ) : showResults ? (
            <p className="text-sm text-gray-500 text-center py-4">沒有找到結果</p>
          ) : (
            <div>
              <h3 className="font-semibold mb-3 text-sm text-gray-800">精選景點</h3>
              <div className="space-y-2">
                {attractions.slice(0, 5).map(attr => (
                  <div key={attr.id} onClick={() => handleResultClick({ ...attr, type: 'attraction' })} className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md cursor-pointer transition">
                    <p className="font-medium text-sm">🎯 {attr.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{attr.address}</p>
                    {attr.rating && <p className="text-xs text-yellow-600 mt-1">⭐ {attr.rating}/5</p>}
                  </div>
                ))}
              </div>
              <h3 className="font-semibold mb-3 text-sm text-gray-800 mt-4">精選住宿</h3>
              <div className="space-y-2">
                {accommodations.slice(0, 5).map(acc => (
                  <div key={acc.id} onClick={() => handleResultClick({ ...acc, type: 'accommodation' })} className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md cursor-pointer transition">
                    <p className="font-medium text-sm">🏨 {acc.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{acc.address}</p>
                    {acc.rating && <p className="text-xs text-yellow-600 mt-1">⭐ {acc.rating}/5</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex-1 bg-gray-100 flex flex-col overflow-hidden">
        {selectedMarker && (
          <div className="bg-white border-b border-gray-200 p-4 shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-bold text-lg text-gray-800">{selectedMarker.title}</h3>
                <p className="text-sm text-gray-600 mt-1">📍 {selectedMarker.address}</p>
                {selectedMarker.rating && <p className="text-sm text-yellow-600 mt-1">⭐ {selectedMarker.rating}/5</p>}
                <p className="text-xs text-gray-500 mt-2">{selectedMarker.type === 'attraction' ? '景點' : '住宿'}</p>
              </div>
              <button onClick={() => setSelectedMarker(null)} className="text-gray-500 hover:text-gray-700 font-bold text-xl">✕</button>
            </div>
          </div>
        )}
        {loading ? (
          <div className="flex-1 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
        ) : (
          <GoogleMapContainer markers={displayMarkers} center={mapCenter} zoom={12} onMarkerClick={handleMarkerClick} selectedMarker={selectedMarker} />
        )}
      </div>
    </div>
  )
}
