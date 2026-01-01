import { useParams, Link } from 'react-router-dom'
import { mockItineraries } from '../mocks/data'
import { useState } from 'react'

export default function ItineraryDetailPage() {
  const { id } = useParams()
  const itinerary = mockItineraries.find(i => i.id === parseInt(id))
  const [activeTab, setActiveTab] = useState('timeline')
  const [showAddTransport, setShowAddTransport] = useState(false)
  const [newTransport, setNewTransport] = useState({
    transportMode: '',
    estimatedDuration: '00:30',
    estimatedCost: '',
    isReserved: false,
    reservationNotes: '',
  })

  if (!itinerary) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-semibold mb-4">Itinerary Not Found</h1>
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

  // Calculate end time for attractions
  const calculateEndTime = (startTime, duration) => {
    if (!startTime || !duration) return null
    const [hours, minutes] = startTime.split(':').map(Number)
    const [durHours, durMin] = duration.split(':').map(Number)
    const totalMinutes = hours * 60 + minutes + durHours * 60 + durMin
    const endHours = Math.floor(totalMinutes / 60)
    const endMinutes = totalMinutes % 60
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`
  }

  return (
    <div className="p-6">
      <Link to="/itineraries" className="text-gray-600 hover:text-black mb-6 inline-block">
        ← Back to Itineraries
      </Link>

      <div className="mb-6">
        <h1 className="text-4xl font-semibold mb-2">{itinerary.title}</h1>
        {itinerary.description && <p className="text-gray-600 mb-4">{itinerary.description}</p>}
        
        <div className="flex gap-6 text-sm text-gray-600">
          <span>📅 {itinerary.startDate} to {itinerary.endDate}</span>
          <span>📍 {daysCount} days</span>
          <span>🎯 {itinerary.attractions?.length || 0} attractions</span>
          <span>🏨 {itinerary.accommodations?.length || 0} accommodations</span>
          <span>🚌 {itinerary.transports?.length || 0} transports</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6 flex gap-4">
        <button
          onClick={() => setActiveTab('timeline')}
          className={`pb-2 font-medium transition ${
            activeTab === 'timeline' 
              ? 'border-b-2 border-black text-black' 
              : 'text-gray-600 hover:text-black'
          }`}
        >
          Timeline
        </button>
        <button
          onClick={() => setActiveTab('map')}
          className={`pb-2 font-medium transition ${
            activeTab === 'map' 
              ? 'border-b-2 border-black text-black' 
              : 'text-gray-600 hover:text-black'
          }`}
        >
          Map
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`pb-2 font-medium transition ${
            activeTab === 'list' 
              ? 'border-b-2 border-black text-black' 
              : 'text-gray-600 hover:text-black'
          }`}
        >
          List
        </button>
      </div>

      {/* Timeline View - 按時間排序 */}
      {activeTab === 'timeline' && (
        <div className="space-y-6">
          {days.map(day => {
            const dayAttractions = itinerary.attractions?.filter(a => a.dayIndex === day) || []
            const dayTransports = itinerary.transports?.filter(t => t.dayIndex === day) || []
            const dayAccommodations = itinerary.accommodations?.filter(a => a.dayIndex === day) || []
            
            // Merge and sort by time
            const allItems = [
              ...dayAttractions.map(a => Object.assign({}, a, { type: 'attraction' })),
              ...dayTransports.map(t => Object.assign({}, t, { type: 'transport' })),
              ...dayAccommodations.map(a => Object.assign({}, a, { type: 'accommodation' })),
            ].sort((a, b) => {
              const timeA = 'startTime' in a ? a.startTime : '00:00'
              const timeB = 'startTime' in b ? b.startTime : '00:00'
              return (timeA || '').localeCompare(timeB || '')
            })

            return (
              <div key={day}>
                <h3 className="font-semibold text-lg mb-3">
                  Day {day} ({new Date(new Date(itinerary.startDate).getTime() + (day - 1) * 24 * 60 * 60 * 1000).toLocaleDateString()})
                </h3>
                <div className="space-y-2">
                  {allItems.length === 0 ? (
                    <p className="text-gray-500 text-sm">No activities scheduled</p>
                  ) : (
                    allItems.map((item, idx) => {
                      if (item.type === 'attraction') {
                        const endTime = calculateEndTime(item.startTime || '', item.expectedDuration || '')
                        return (
                          <div key={`attr-${item.id}`} className="card p-3 border-l-4 border-blue-500">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">
                                  {item.startTime && endTime ? `${item.startTime}-${endTime}` : 'Time TBD'} 
                                  {' '} 🎯 {item.attraction?.title}
                                </p>
                                <p className="text-sm text-gray-600">{item.attraction?.address}</p>
                                {item.expectedDuration && (
                                  <p className="text-xs text-gray-500">停留時間: {item.expectedDuration}</p>
                                )}
                                {item.isReserved && (
                                  <p className="text-xs text-green-600 font-semibold">✓ 已預訂{item.reservationNotes ? ` (${item.reservationNotes})` : ''}</p>
                                )}
                              </div>
                              <button className="text-sm text-gray-500 hover:text-black">✎</button>
                            </div>
                          </div>
                        )
                      } else if (item.type === 'transport') {
                        return (
                          <div key={`trans-${item.id}`} className="card p-3 border-l-4 border-orange-500">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">🚌 搭 {item.transportMode}</p>
                                <p className="text-sm text-gray-600">預計耗時: {item.estimatedDuration}</p>
                                {item.estimatedCost && (
                                  <p className="text-sm text-gray-600">費用: ${item.estimatedCost}</p>
                                )}
                                {item.googleDuration && (
                                  <p className="text-xs text-gray-500 italic">Google 參考時間: {item.googleDuration} ({item.googleDistance})</p>
                                )}
                                {item.isReserved && (
                                  <p className="text-xs text-green-600 font-semibold">✓ 已預訂{item.reservationNotes ? ` (${item.reservationNotes})` : ''}</p>
                                )}
                              </div>
                              <button className="text-sm text-gray-500 hover:text-black">✎</button>
                            </div>
                          </div>
                        )
                      } else {
                        return (
                          <div key={`accom-${item.id}`} className="card p-3 border-l-4 border-yellow-600">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">🏨 {item.accommodation?.title}</p>
                                <p className="text-sm text-gray-600">{item.accommodation?.address}</p>
                                {item.accommodation?.pricePerNight && (
                                  <p className="text-sm font-semibold">${item.accommodation.pricePerNight}/night</p>
                                )}
                              </div>
                              <button className="text-sm text-gray-500 hover:text-black">✎</button>
                            </div>
                          </div>
                        )
                      }
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Map View */}
      {activeTab === 'map' && (
        <div className="card p-12 text-center text-gray-600">
          <p>Map visualization will be shown here</p>
          <p className="text-sm mt-2">Integrating with Google Maps API</p>
        </div>
      )}

      {/* List View */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">All Attractions</h3>
            <div className="space-y-2">
              {(itinerary.attractions || []).map(attr => (
                <div key={attr.id} className="card p-3">
                  <p className="font-medium">
                    Day {attr.dayIndex} • {attr.startTime || 'TBD'} • {attr.attraction?.title}
                  </p>
                  <p className="text-sm text-gray-600">{attr.attraction?.address}</p>
                  {attr.expectedDuration && (
                    <p className="text-xs text-gray-500">停留: {attr.expectedDuration}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="divider my-4"></div>

          <div>
            <h3 className="font-semibold mb-3">All Transports</h3>
            <div className="space-y-2">
              {(itinerary.transports || []).length === 0 ? (
                <p className="text-gray-500 text-sm">No transports added</p>
              ) : (
                (itinerary.transports || []).map(trans => (
                  <div key={trans.id} className="card p-3">
                    <p className="font-medium">
                      Day {trans.dayIndex} • 搭 {trans.transportMode} • {trans.estimatedDuration}
                    </p>
                    <p className="text-xs text-gray-500">
                      {trans.googleDistance} ({trans.googleDuration})
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="divider my-4"></div>

          <div>
            <h3 className="font-semibold mb-3">All Accommodations</h3>
            <div className="space-y-2">
              {(itinerary.accommodations || []).map(accom => (
                <div key={accom.id} className="card p-3">
                  <p className="font-medium">Day {accom.dayIndex} • {accom.accommodation?.title}</p>
                  <p className="text-sm text-gray-600">{accom.accommodation?.address}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-8 flex gap-2 flex-wrap">
        <button className="btn-primary">Edit Itinerary</button>
        <button className="btn-secondary">Add Attraction</button>
        <button className="btn-secondary">Add Accommodation</button>
        <button onClick={() => setShowAddTransport(!showAddTransport)} className="btn-secondary">
          {showAddTransport ? '✕ Close' : '+ Add Transport'}
        </button>
        <button className="btn-secondary text-red-600 hover:bg-red-50">Delete</button>
      </div>

      {/* Add Transport Form */}
      {showAddTransport && (
        <div className="mt-6 card p-4 border-2 border-orange-400">
          <h3 className="font-semibold mb-4">新增交通</h3>
          <div className="space-y-3">
            <div>
              <label className="form-label">交通方式 (MRT、公車、計程車、步行等)</label>
              <input
                type="text"
                value={newTransport.transportMode}
                onChange={(e) => setNewTransport({...newTransport, transportMode: e.target.value})}
                placeholder="例如: MRT、公車、計程車"
                className="form-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">預計耗時 (HH:MM)</label>
                <input
                  type="time"
                  value={newTransport.estimatedDuration}
                  onChange={(e) => setNewTransport({...newTransport, estimatedDuration: e.target.value})}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">預計費用 ($)</label>
                <input
                  type="number"
                  value={newTransport.estimatedCost}
                  onChange={(e) => setNewTransport({...newTransport, estimatedCost: e.target.value})}
                  placeholder="例如: 50"
                  className="form-input"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newTransport.isReserved}
                  onChange={(e) => setNewTransport({...newTransport, isReserved: e.target.checked})}
                  className="w-4 h-4"
                />
                <span className="text-sm">已預訂？</span>
              </label>
            </div>

            {newTransport.isReserved && (
              <div>
                <label className="form-label">預訂備註</label>
                <input
                  type="text"
                  value={newTransport.reservationNotes}
                  onChange={(e) => setNewTransport({...newTransport, reservationNotes: e.target.value})}
                  placeholder="例如: 火車票確認號"
                  className="form-input"
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button className="btn-primary" onClick={() => {
                console.log('Add transport:', newTransport)
                setShowAddTransport(false)
                setNewTransport({
                  transportMode: '',
                  estimatedDuration: '00:30',
                  estimatedCost: '',
                  isReserved: false,
                  reservationNotes: '',
                })
              }}>
                Add Transport
              </button>
              <button className="btn-secondary" onClick={() => setShowAddTransport(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


