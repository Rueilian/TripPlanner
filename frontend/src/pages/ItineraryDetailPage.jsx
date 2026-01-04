import { useParams, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import itineraryService from '../services/itineraryService'
import attractionService from '../services/attractionService'
import accommodationService from '../services/accommodationService'

export default function ItineraryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [itinerary, setItinerary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('timeline')
  const [showAddAttraction, setShowAddAttraction] = useState(false)
  const [showAddAccommodation, setShowAddAccommodation] = useState(false)
  const [showAddTransport, setShowAddTransport] = useState(false)
  const [showCustomItem, setShowCustomItem] = useState(false)
  
  const [attractions, setAttractions] = useState([])
  const [accommodations, setAccommodations] = useState([])

  const [newAttraction, setNewAttraction] = useState({
    attractionId: '',
    dayIndex: 1,
    orderIndex: 1,
    startTime: '',
    expectedDuration: '',
    notes: ''
  })
  const [newAccommodation, setNewAccommodation] = useState({
    accommodationId: '',
    dayIndex: 1,
    checkInDate: '',
    notes: ''
  })
  const [newTransport, setNewTransport] = useState({
    transportMode: '',
    dayIndex: 1,
    startTime: '',
    endTime: '',
    estimatedCost: '',
    notes: ''
  })
  const [customItem, setCustomItem] = useState({
    title: '',
    dayIndex: 1,
    startTime: '',
    notes: ''
  })

  useEffect(() => {
    const loadItinerary = async () => {
      try {
        setLoading(true)
        const data = await itineraryService.fetchItineraryById(parseInt(id))
        setItinerary(data)
      } catch (err) {
        setError(err.message || 'Failed to load itinerary')
      } finally {
        setLoading(false)
      }
    }
    loadItinerary()
  }, [id])

  useEffect(() => {
    const loadAttractions = async () => {
      try {
        const result = await attractionService.fetchAttractions(1, { limit: '100' })
        setAttractions(result.data || [])
      } catch (err) {
        console.error('Failed to load attractions:', err)
      }
    }
    loadAttractions()
  }, [])

  useEffect(() => {
    const loadAccommodations = async () => {
      try {
        const result = await accommodationService.fetchAccommodations(1, { limit: '100' })
        setAccommodations(result.data || [])
      } catch (err) {
        console.error('Failed to load accommodations:', err)
      }
    }
    loadAccommodations()
  }, [])

  const handleAddAttraction = async (e) => {
    e.preventDefault()
    if (!newAttraction.attractionId) {
      alert('請選擇景點')
      return
    }
    try {
      const payload = {
        dayIndex: parseInt(newAttraction.dayIndex),
        orderIndex: parseInt(newAttraction.orderIndex),
        startTime: newAttraction.startTime || undefined,
        expectedDuration: newAttraction.expectedDuration || undefined,
        notes: newAttraction.notes || undefined
      }
      console.log('Adding attraction:', { itineraryId: id, attractionId: newAttraction.attractionId, ...payload })
      const result = await itineraryService.addAttractionToItinerary(parseInt(id), parseInt(newAttraction.attractionId), payload)
      console.log('Add attraction result:', result)
      setNewAttraction({ attractionId: '', dayIndex: 1, orderIndex: 1, startTime: '', expectedDuration: '', notes: '' })
      setShowAddAttraction(false)
      const updated = await itineraryService.fetchItineraryById(parseInt(id))
      setItinerary(updated)
      alert('景點新增成功!')
    } catch (err) {
      console.error('Add attraction error:', err)
      alert('新增景點失敗: ' + err.message)
    }
  }

  const handleAddAccommodation = async (e) => {
    e.preventDefault()
    if (!newAccommodation.accommodationId) {
      alert('請選擇住宿')
      return
    }
    try {
      const payload = {
        dayIndex: parseInt(newAccommodation.dayIndex),
        orderIndex: 1,
        startTime: undefined,
        accommodationPurpose: 'check-in',
        notes: newAccommodation.notes || undefined
      }
      console.log('Adding accommodation:', { itineraryId: id, accommodationId: newAccommodation.accommodationId, ...payload })
      const result = await itineraryService.addAccommodationToItinerary(parseInt(id), parseInt(newAccommodation.accommodationId), payload)
      console.log('Add accommodation result:', result)
      setNewAccommodation({ accommodationId: '', dayIndex: 1, checkInDate: '', notes: '' })
      setShowAddAccommodation(false)
      const updated = await itineraryService.fetchItineraryById(parseInt(id))
      setItinerary(updated)
      alert('住宿新增成功!')
    } catch (err) {
      console.error('Add accommodation error:', err)
      alert('新增住宿失敗: ' + err.message)
    }
  }

  const handleAddTransport = async (e) => {
    e.preventDefault()
    if (!newTransport.transportMode) {
      alert('請選擇交通方式')
      return
    }
    try {
      const payload = {
        dayIndex: parseInt(newTransport.dayIndex),
        orderIndex: 1,
        fromLatitude: 0,
        fromLongitude: 0,
        toLatitude: 0,
        toLongitude: 0,
        transportMode: newTransport.transportMode,
        estimatedDuration: newTransport.estimatedDuration || undefined,
        estimatedCost: newTransport.estimatedCost ? parseFloat(newTransport.estimatedCost) : undefined,
        notes: newTransport.notes || undefined
      }
      console.log('Adding transport:', payload)
      await itineraryService.addTransportToItinerary(parseInt(id), payload)
      setNewTransport({ transportMode: '', dayIndex: 1, startTime: '', endTime: '', estimatedCost: '', notes: '' })
      setShowAddTransport(false)
      const updated = await itineraryService.fetchItineraryById(parseInt(id))
      setItinerary(updated)
      alert('交通工具新增成功!')
    } catch (err) {
      console.error('Add transport error:', err)
      alert('新增交通工具失敗: ' + err.message)
    }
  }

  const handleAddCustomItem = async (e) => {
    e.preventDefault()
    if (!customItem.title) {
      alert('請輸入項目名稱')
      return
    }
    try {
      alert('客製化項目功能尚未開放')
      return
    } catch (err) {
      console.error('Add custom item error:', err)
      alert('新增客製化項目失敗: ' + err.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error || !itinerary) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-semibold mb-4">Itinerary Not Found</h1>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        <Link to="/itineraries" className="text-black hover:underline">
          ← Back to Itineraries
        </Link>
      </div>
    )
  }

  const getDaysCount = () => {
    const startDate = new Date(itinerary.startDate)
    const endDate = new Date(itinerary.endDate)
    return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
  }

  const daysCount = getDaysCount()
  const days = Array.from({ length: daysCount }, (_, i) => i + 1)

  return (
    <div className="p-6">
      <Link to="/itineraries" className="text-gray-600 hover:text-black mb-6 inline-block">
        ← Back to Itineraries
      </Link>

      <div className="mb-8">
        <h1 className="text-4xl font-semibold mb-2">{itinerary.title}</h1>
        <p className="text-gray-600">
          {itinerary.startDate} to {itinerary.endDate} • {daysCount} days
        </p>
        {itinerary.description && (
          <p className="text-gray-700 mt-4">{itinerary.description}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('timeline')}
          className={`py-2 px-4 font-medium ${
            activeTab === 'timeline'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Timeline
        </button>
        <button
          onClick={() => setActiveTab('attractions')}
          className={`py-2 px-4 font-medium ${
            activeTab === 'attractions'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Attractions
        </button>
        <button
          onClick={() => setActiveTab('accommodations')}
          className={`py-2 px-4 font-medium ${
            activeTab === 'accommodations'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Accommodations
        </button>
        <button
          onClick={() => setActiveTab('transports')}
          className={`py-2 px-4 font-medium ${
            activeTab === 'transports'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Transports
        </button>
      </div>

      {/* Timeline View */}
      {activeTab === 'timeline' && (
        <div className="space-y-8">
          {days.map((day) => {
            const dayAttractions = itinerary.attractions?.filter(a => a.dayIndex === day) || []
            const dayAccommodations = itinerary.accommodations?.filter(a => a.dayIndex === day) || []
            const dayTransports = itinerary.transports?.filter(t => t.dayIndex === day) || []
            const hasContent = dayAttractions.length > 0 || dayAccommodations.length > 0 || dayTransports.length > 0

            return (
              <div key={day} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 border border-blue-200 shadow-lg">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-1">
                    Day {day}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {new Date(new Date(itinerary.startDate).getTime() + (day - 1) * 24 * 60 * 60 * 1000).toLocaleDateString('zh-TW', { 
                      weekday: 'short', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
                
                {hasContent ? (
                   <div className="space-y-3 relative">
                     {/* Timeline vertical line */}
                     <div className="absolute left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 via-purple-400 to-pink-400 rounded-full"></div>

                     {/* Attractions */}
                     {dayAttractions.map((attr, idx) => (
                       <div key={`attr-${attr.id}`} className="relative pl-20">
                         {/* Timeline dot */}
                         <div className="absolute left-0 top-5 w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-lg shadow-lg ring-4 ring-blue-100">
                           🎯
                         </div>
                         {/* Card */}
                         <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-blue-200 hover:border-blue-400">
                           <div className="flex justify-between items-start mb-3">
                             <p className="font-bold text-lg text-gray-800">{attr.attraction?.title}</p>
                             <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">景點</span>
                           </div>
                           {attr.attraction?.address && (
                             <p className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                               📍 {attr.attraction.address}
                             </p>
                           )}
                           {attr.startTime && (
                             <p className="text-sm text-gray-700 mb-2 flex items-center gap-2">
                               🕐 {attr.startTime}
                               {attr.expectedDuration && <span className="text-gray-500 text-xs">• {attr.expectedDuration}</span>}
                             </p>
                           )}
                           {attr.notes && (
                             <p className="text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-200 mt-3 italic">
                               💬 {attr.notes}
                             </p>
                           )}
                         </div>
                       </div>
                     ))}

                     {/* Accommodations */}
                     {dayAccommodations.map((acc) => (
                       <div key={`acc-${acc.id}`} className="relative pl-20">
                         {/* Timeline dot */}
                         <div className="absolute left-0 top-5 w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-lg shadow-lg ring-4 ring-green-100">
                           🏨
                         </div>
                         {/* Card */}
                         <div className="bg-gradient-to-br from-green-50 to-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-green-200 hover:border-green-400">
                           <div className="flex justify-between items-start mb-3">
                             <p className="font-bold text-lg text-gray-800">{acc.accommodation?.title}</p>
                             <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">住宿</span>
                           </div>
                           {acc.accommodation?.address && (
                             <p className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                               📍 {acc.accommodation.address}
                             </p>
                           )}
                           {acc.accommodation?.rating && (
                             <p className="text-sm text-yellow-600 mb-2 flex items-center gap-2 font-semibold">
                               ⭐ {acc.accommodation.rating} / 5
                             </p>
                           )}
                           {acc.accommodation?.pricePerNight && (
                             <p className="text-sm text-green-700 mb-2 flex items-center gap-2 font-semibold">
                               💵 NT${acc.accommodation.pricePerNight}/晚
                             </p>
                           )}
                           {acc.notes && (
                             <p className="text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-200 mt-3 italic">
                               💬 {acc.notes}
                             </p>
                           )}
                         </div>
                       </div>
                     ))}

                     {/* Transports */}
                     {dayTransports.map((transport) => (
                       <div key={`trans-${transport.id}`} className="relative pl-20">
                         {/* Timeline dot */}
                         <div className="absolute left-0 top-5 w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white text-lg shadow-lg ring-4 ring-orange-100">
                           {transport.transportMode === 'car' && '🚗'} 
                           {transport.transportMode === 'train' && '🚆'}
                           {transport.transportMode === 'bus' && '🚌'}
                           {transport.transportMode === 'airplane' && '✈️'}
                           {transport.transportMode === 'bicycle' && '🚴'}
                           {transport.transportMode === 'walking' && '🚶'}
                           {!['car', 'train', 'bus', 'airplane', 'bicycle', 'walking'].includes(transport.transportMode) && '🚗'}
                         </div>
                         {/* Card */}
                         <div className="bg-gradient-to-br from-orange-50 to-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-orange-200 hover:border-orange-400">
                           <div className="flex justify-between items-start mb-3">
                             <p className="font-bold text-lg text-gray-800">{transport.transportMode}</p>
                             <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-semibold">交通</span>
                           </div>
                           {transport.estimatedDuration && (
                             <p className="text-sm text-gray-700 mb-2 flex items-center gap-2">
                               ⏱️ {transport.estimatedDuration}
                             </p>
                           )}
                           {transport.estimatedCost && (
                             <p className="text-sm text-orange-700 mb-2 flex items-center gap-2 font-semibold">
                               💰 NT${transport.estimatedCost}
                             </p>
                           )}
                           {transport.notes && (
                             <p className="text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-200 mt-3 italic">
                               💬 {transport.notes}
                             </p>
                           )}
                         </div>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="text-center py-12">
                     <p className="text-gray-400 text-lg">✨ 這一天還沒有安排活動</p>
                   </div>
                 )}

              </div>
            )
          })}
        </div>
      )}

      {/* Attractions View */}
      {activeTab === 'attractions' && (
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Attractions</h3>
            <button
              onClick={() => setShowAddAttraction(!showAddAttraction)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              {showAddAttraction ? '✕ Close' : '+ Add'}
            </button>
          </div>
          
          {showAddAttraction && (
            <form onSubmit={handleAddAttraction} className="mb-6 p-4 bg-blue-50 rounded-lg space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">景點</label>
                <select
                  value={newAttraction.attractionId}
                  onChange={(e) => setNewAttraction({...newAttraction, attractionId: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">選擇景點</option>
                  {attractions.map((attr) => (
                    <option key={attr.id} value={attr.id}>{attr.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">第幾天</label>
                <input
                  type="number"
                  min="1"
                  max={daysCount}
                  value={newAttraction.dayIndex}
                  onChange={(e) => setNewAttraction({...newAttraction, dayIndex: parseInt(e.target.value)})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">開始時間</label>
                <input
                  type="time"
                  value={newAttraction.startTime}
                  onChange={(e) => setNewAttraction({...newAttraction, startTime: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">備註</label>
                <textarea
                  value={newAttraction.notes}
                  onChange={(e) => setNewAttraction({...newAttraction, notes: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="4"
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex-1 transition">新增</button>
                <button
                  type="button"
                  onClick={() => setShowAddAttraction(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-lg flex-1 transition"
                >
                  取消
                </button>
              </div>
            </form>
          )}
          
          {itinerary.attractions && itinerary.attractions.length > 0 ? (
            <div className="space-y-3">
              {itinerary.attractions.map((attr) => (
                <div key={attr.id} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md transition flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold text-blue-700">{attr.attraction?.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{attr.attraction?.address}</p>
                    {attr.startTime && <p className="text-sm text-gray-600 mt-1">時間: {attr.startTime}</p>}
                    {attr.notes && <p className="text-sm text-gray-600 mt-1">備註: {attr.notes}</p>}
                  </div>
                  <button
                    onClick={async () => {
                      if (window.confirm('確定要刪除嗎?')) {
                        try {
                          await itineraryService.removeAttractionFromItinerary(parseInt(id), attr.id)
                          const updated = await itineraryService.fetchItineraryById(parseInt(id))
                          setItinerary(updated)
                        } catch (err) {
                          alert('刪除失敗: ' + err.message)
                        }
                      }
                    }}
                    className="ml-4 px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium whitespace-nowrap"
                  >
                    刪除
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">沒有景點</p>
          )}
        </div>
      )}

      {/* Accommodations View */}
      {activeTab === 'accommodations' && (
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Accommodations</h3>
            <button
              onClick={() => setShowAddAccommodation(!showAddAccommodation)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              {showAddAccommodation ? '✕ Close' : '+ Add'}
            </button>
          </div>

          {showAddAccommodation && (
            <form onSubmit={handleAddAccommodation} className="mb-6 p-4 bg-blue-50 rounded-lg space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">住宿</label>
                <select
                  value={newAccommodation.accommodationId}
                  onChange={(e) => setNewAccommodation({...newAccommodation, accommodationId: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">選擇住宿</option>
                  {accommodations.map((acc) => (
                    <option key={acc.id} value={acc.id}>{acc.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">第幾天入住</label>
                <input
                  type="number"
                  min="1"
                  max={daysCount}
                  value={newAccommodation.dayIndex}
                  onChange={(e) => setNewAccommodation({...newAccommodation, dayIndex: parseInt(e.target.value)})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">備註</label>
                <textarea
                  value={newAccommodation.notes}
                  onChange={(e) => setNewAccommodation({...newAccommodation, notes: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="4"
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex-1 transition">新增</button>
                <button
                  type="button"
                  onClick={() => setShowAddAccommodation(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-lg flex-1 transition"
                >
                  取消
                </button>
              </div>
            </form>
          )}

          {itinerary.accommodations && itinerary.accommodations.length > 0 ? (
            <div className="space-y-3">
              {itinerary.accommodations.map((acc) => (
                <div key={acc.id} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md transition flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold text-green-700">{acc.accommodation?.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{acc.accommodation?.address}</p>
                    {acc.notes && <p className="text-sm text-gray-600 mt-1">備註: {acc.notes}</p>}
                  </div>
                  <button
                    onClick={async () => {
                      if (window.confirm('確定要刪除嗎?')) {
                        try {
                          await itineraryService.removeAccommodationFromItinerary(parseInt(id), acc.id)
                          const updated = await itineraryService.fetchItineraryById(parseInt(id))
                          setItinerary(updated)
                        } catch (err) {
                          alert('刪除失敗: ' + err.message)
                        }
                      }
                    }}
                    className="ml-4 px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium whitespace-nowrap"
                  >
                    刪除
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">沒有住宿</p>
          )}
        </div>
      )}

      {/* Transports View */}
      {activeTab === 'transports' && (
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Transports</h3>
            <button
              onClick={() => setShowAddTransport(!showAddTransport)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              {showAddTransport ? '✕ Close' : '+ Add'}
            </button>
          </div>

          {showAddTransport && (
            <form onSubmit={handleAddTransport} className="mb-6 p-4 bg-blue-50 rounded-lg space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">交通方式</label>
                <select
                  value={newTransport.transportMode}
                  onChange={(e) => setNewTransport({...newTransport, transportMode: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">選擇交通方式</option>
                  <option value="car">汽車</option>
                  <option value="train">火車</option>
                  <option value="bus">巴士</option>
                  <option value="airplane">飛機</option>
                  <option value="bicycle">自行車</option>
                  <option value="walking">步行</option>
                  <option value="other">其他</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">第幾天</label>
                <input
                  type="number"
                  min="1"
                  max={daysCount}
                  value={newTransport.dayIndex}
                  onChange={(e) => setNewTransport({...newTransport, dayIndex: parseInt(e.target.value)})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">預計費用</label>
                <input
                  type="number"
                  step="0.01"
                  value={newTransport.estimatedCost}
                  onChange={(e) => setNewTransport({...newTransport, estimatedCost: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">備註</label>
                <textarea
                  value={newTransport.notes}
                  onChange={(e) => setNewTransport({...newTransport, notes: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-3 px-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="4"
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex-1 transition">新增</button>
                <button
                  type="button"
                  onClick={() => setShowAddTransport(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-lg flex-1 transition"
                >
                  取消
                </button>
              </div>
            </form>
          )}

          {itinerary.transports && itinerary.transports.length > 0 ? (
            <div className="space-y-3">
              {itinerary.transports.map((transport) => (
                <div key={transport.id} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md transition flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold text-orange-700">{transport.transportMode}</p>
                    {transport.estimatedCost && <p className="text-sm text-gray-600 mt-1">費用: ${transport.estimatedCost}</p>}
                    {transport.notes && <p className="text-sm text-gray-600 mt-1">{transport.notes}</p>}
                  </div>
                  <button
                    onClick={async () => {
                      if (window.confirm('確定要刪除嗎?')) {
                        try {
                          await itineraryService.removeTransportFromItinerary(parseInt(id), transport.id)
                          const updated = await itineraryService.fetchItineraryById(parseInt(id))
                          setItinerary(updated)
                        } catch (err) {
                          alert('刪除失敗: ' + err.message)
                        }
                      }
                    }}
                    className="ml-4 px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium whitespace-nowrap"
                  >
                    刪除
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">沒有交通工具</p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-8 flex gap-2 flex-wrap">
        <Link to={`/itineraries/${id}/edit`} className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition">
          Edit Itinerary
        </Link>
        <button 
          onClick={async () => {
            if (window.confirm('Are you sure you want to delete this itinerary?')) {
              try {
                await itineraryService.deleteItinerary(id)
                navigate('/itineraries')
              } catch (err) {
                console.error('Delete failed:', err)
                alert('Failed to delete itinerary')
              }
            }
          }} 
          className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition"
        >
          Delete
        </button>
      </div>
    </div>
  )
}
