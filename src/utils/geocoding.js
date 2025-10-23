/**
 * Geocoding utility functions for converting coordinates to addresses
 * and addresses to coordinates using Google Maps API
 */

/**
 * Convert latitude and longitude coordinates to a formatted address
 * @param {number} lat - Latitude coordinate
 * @param {number} lng - Longitude coordinate
 * @returns {Promise<string>} - Formatted address string
 */
export async function reverseGeocode(lat, lng) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
    console.warn('Google Maps API key not configured');
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.status === 'OK' && data.results && data.results.length > 0) {
      // Get the most relevant result (usually the first one)
      const result = data.results[0];
      
      // Extract formatted address
      const formattedAddress = result.formatted_address;
      
      // For a more concise address, try to get just the main components
      const addressComponents = result.address_components;
      const street = addressComponents.find(comp => 
        comp.types.includes('route') || comp.types.includes('street_number')
      );
      const locality = addressComponents.find(comp => 
        comp.types.includes('locality') || comp.types.includes('sublocality')
      );
      const adminArea = addressComponents.find(comp => 
        comp.types.includes('administrative_area_level_1')
      );
      const country = addressComponents.find(comp => 
        comp.types.includes('country')
      );
      
      // Build a concise address
      let conciseAddress = '';
      if (locality) {
        conciseAddress = locality.long_name;
      }
      if (adminArea && adminArea.short_name !== locality?.long_name) {
        conciseAddress += conciseAddress ? `, ${adminArea.short_name}` : adminArea.short_name;
      }
      if (country && country.short_name !== adminArea?.short_name) {
        conciseAddress += conciseAddress ? `, ${country.short_name}` : country.short_name;
      }
      
      // Return concise address if available, otherwise formatted address
      return conciseAddress || formattedAddress || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } else {
      console.warn('Geocoding failed:', data.status, data.error_message);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  } catch (error) {
    console.error('Error in reverse geocoding:', error);
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

/**
 * Convert an address string to latitude and longitude coordinates
 * @param {string} address - Address string to geocode
 * @returns {Promise<{lat: number, lng: number} | null>} - Coordinates object or null if failed
 */
export async function geocodeAddress(address) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
    console.warn('Google Maps API key not configured');
    return null;
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.status === 'OK' && data.results && data.results.length > 0) {
      const result = data.results[0];
      const location = result.geometry.location;
      
      return {
        lat: location.lat,
        lng: location.lng
      };
    } else {
      console.warn('Geocoding failed:', data.status, data.error_message);
      return null;
    }
  } catch (error) {
    console.error('Error in geocoding:', error);
    return null;
  }
}

/**
 * Format coordinates for display with proper address
 * @param {number} lat - Latitude coordinate
 * @param {number} lng - Longitude coordinate
 * @returns {Promise<{coordinates: string, address: string}>} - Formatted display strings
 */
export async function formatLocationForDisplay(lat, lng) {
  const address = await reverseGeocode(lat, lng);
  const coordinates = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  
  return {
    coordinates,
    address
  };
}

export async function reverseGeocodeDetails(lat, lng) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
    console.warn('Google Maps API key not configured');
    return { address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, postalCode: null };
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.status === 'OK' && data.results && data.results.length > 0) {
      const result = data.results[0];
      const formattedAddress = result.formatted_address;
      const addressComponents = result.address_components || [];

      const locality = addressComponents.find((comp) =>
        comp.types.includes('locality') || comp.types.includes('sublocality')
      );
      const adminArea = addressComponents.find((comp) =>
        comp.types.includes('administrative_area_level_1')
      );
      const country = addressComponents.find((comp) => comp.types.includes('country'));
      const postalCode = addressComponents.find((comp) => comp.types.includes('postal_code'));

      let conciseAddress = '';
      if (locality) {
        conciseAddress = locality.long_name;
      }
      if (adminArea && adminArea.short_name !== locality?.long_name) {
        conciseAddress += conciseAddress ? `, ${adminArea.short_name}` : adminArea.short_name;
      }
      if (country && country.short_name !== adminArea?.short_name) {
        conciseAddress += conciseAddress ? `, ${country.short_name}` : country.short_name;
      }

      return {
        address: conciseAddress || formattedAddress || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        postalCode: postalCode?.long_name || null,
        components: addressComponents,
        placeId: result.place_id,
      };
    } else {
      console.warn('Geocoding failed:', data.status, data.error_message);
      return { address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, postalCode: null };
    }
  } catch (error) {
    console.error('Error in reverse geocoding:', error);
    return { address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, postalCode: null };
  }
}