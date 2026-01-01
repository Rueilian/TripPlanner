import { Link } from 'react-router-dom'

export default function Sidebar() {
  const menuItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Map Explorer', path: '/explore/map' },
    { label: 'Attractions', path: '/explore/attractions' },
    { label: 'Accommodations', path: '/explore/accommodations' },
    { label: 'Itineraries', path: '/itineraries' },
  ]

  return (
    <aside className="w-64 bg-white border-r border-gray-200 p-4">
      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-sm transition"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-8 pt-8 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="space-y-2">
          <button className="w-full btn-primary text-sm">
            + New Itinerary
          </button>
          <button className="w-full btn-secondary text-sm">
            + Add Attraction
          </button>
          <button className="w-full btn-secondary text-sm">
            + Add Accommodation
          </button>
        </div>
      </div>
    </aside>
  )
}
