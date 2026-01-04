import { GoogleMap, useLoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { useState, useCallback } from 'react';

const mapContainerStyle = {
  width: '100%',
  height: '500px',
  borderRadius: '12px',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
};

const defaultCenter = {
  lat: 25.0330,
  lng: 121.5654
};

const mapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  styles: [
    {
      featureType: 'all',
      elementType: 'labels.text.fill',
      stylers: [{ color: '#616161' }]
    },
    {
      featureType: 'water',
      elementType: 'geometry',
      stylers: [{ color: '#e9e9e9' }, { lightness: 17 }]
    },
    {
      featureType: 'road',
      elementType: 'geometry',
      stylers: [{ color: '#f5f5f5' }, { lightness: 21 }]
    }
  ]
};

export default function GoogleMapContainer({
  markers = [],
  center = defaultCenter,
  zoom = 12,
  onMarkerClick,
  selectedMarker
}) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_JS_KEY || ''
  });

  const [infoWindowOpen, setInfoWindowOpen] = useState(null);

  const handleMarkerClick = useCallback((marker) => {
    setInfoWindowOpen(marker.id);
    onMarkerClick?.(marker);
  }, [onMarkerClick]);

  if (loadError) {
    return (
      <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
        <p className="text-red-600">地圖載入失敗，請檢查 API Key</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-lg overflow-hidden shadow-lg">
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={center}
        zoom={zoom}
        options={mapOptions}
      >
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={{ lat: marker.lat, lng: marker.lng }}
            title={marker.title}
            icon={{
              path: 'M12 0C7.58 0 4 3.58 4 8c0 5.5 8 12 8 12s8-6.5 8-12c0-4.42-3.58-8-8-8zm0 11c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z',
              fillColor: marker.type === 'attraction' ? '#3b82f6' : '#ef4444',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              scale: 1.5
            }}
            onClick={() => handleMarkerClick(marker)}
          >
            {infoWindowOpen === marker.id && (
              <InfoWindow onCloseClick={() => setInfoWindowOpen(null)}>
                <div className="p-3 min-w-48">
                  <h3 className="font-bold text-gray-800 mb-1">{marker.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{marker.address}</p>
                  {marker.rating && (
                    <p className="text-sm text-yellow-600">⭐ {marker.rating} / 5</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    {marker.type === 'attraction' ? '景點' : '住宿'}
                  </p>
                </div>
              </InfoWindow>
            )}
          </Marker>
        ))}
      </GoogleMap>
    </div>
  );
}
