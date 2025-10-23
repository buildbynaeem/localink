import React, { useEffect, useRef, useState } from 'react';

/**
 * Google Maps component with marker support
 * @param {Object} props - Component props
 * @param {Object} props.center - Map center coordinates {lat, lng}
 * @param {number} props.zoom - Map zoom level (default: 13)
 * @param {Array} props.markers - Array of marker objects with {lat, lng, title, info}
 * @param {string} props.className - CSS class name
 * @param {Object} props.style - Inline styles
 * @param {Function} props.onMapLoad - Callback when map loads
 * @param {Function} props.onMarkerClick - Callback when marker is clicked
 */
const GoogleMap = ({
  center = { lat: 40.7128, lng: -74.0060 }, // Default to NYC
  zoom = 13,
  markers = [],
  className = '',
  style = { height: '400px', width: '100%' },
  onMapLoad,
  onMarkerClick
}) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);
  const markersRef = useRef([]);

  useEffect(() => {
    const initializeMap = async () => {
      try {
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
        
        if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
          setError('Google Maps API key is not configured. Please add VITE_GOOGLE_MAPS_API_KEY to your .env.local file.');
          return;
        }

        // Load Google Maps API dynamically
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
          if (mapRef.current && window.google) {
            const mapInstance = new window.google.maps.Map(mapRef.current, {
              center: center,
              zoom: zoom,
              mapTypeControl: true,
              streetViewControl: true,
              fullscreenControl: true,
              zoomControl: true,
              styles: [
                {
                  featureType: 'poi',
                  elementType: 'labels',
                  stylers: [{ visibility: 'on' }]
                }
              ]
            });

            setMap(mapInstance);
            setIsLoaded(true);
            
            if (onMapLoad) {
              onMapLoad(mapInstance);
            }
          }
        };

        script.onerror = () => {
          setError('Failed to load Google Maps API. Please check your API key and internet connection.');
        };

        // Check if script is already loaded
        if (!document.querySelector(`script[src*="maps.googleapis.com"]`)) {
          document.head.appendChild(script);
        } else if (window.google && window.google.maps) {
          // Google Maps is already loaded
          if (mapRef.current) {
            const mapInstance = new window.google.maps.Map(mapRef.current, {
              center: center,
              zoom: zoom,
              mapTypeControl: true,
              streetViewControl: true,
              fullscreenControl: true,
              zoomControl: true,
            });

            setMap(mapInstance);
            setIsLoaded(true);
            
            if (onMapLoad) {
              onMapLoad(mapInstance);
            }
          }
        }
      } catch (err) {
        console.error('Error loading Google Maps:', err);
        setError('Failed to load Google Maps. Please check your API key and internet connection.');
      }
    };

    initializeMap();
  }, [center.lat, center.lng, zoom, onMapLoad]);

  // Update map center when center prop changes
  useEffect(() => {
    if (map && center) {
      map.setCenter(center);
    }
  }, [map, center]);

  // Handle markers
  useEffect(() => {
    if (!map || !window.google) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // Add new markers
    markers.forEach((markerData, index) => {
      const marker = new window.google.maps.Marker({
        position: { lat: markerData.lat, lng: markerData.lng },
        map: map,
        title: markerData.title || `Marker ${index + 1}`,
        animation: window.google.maps.Animation.DROP
      });

      // Add info window if info is provided
      if (markerData.info) {
        const infoWindow = new window.google.maps.InfoWindow({
          content: markerData.info
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
          if (onMarkerClick) {
            onMarkerClick(markerData, marker);
          }
        });
      } else if (onMarkerClick) {
        marker.addListener('click', () => {
          onMarkerClick(markerData, marker);
        });
      }

      markersRef.current.push(marker);
    });
  }, [map, markers, onMarkerClick]);

  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`} style={style}>
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Map Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className={`bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center justify-center ${className}`} style={style}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={mapRef} 
      className={`rounded-lg overflow-hidden ${className}`} 
      style={style}
    />
  );
};

export default GoogleMap;