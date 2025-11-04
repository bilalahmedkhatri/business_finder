
import React, { useEffect, useRef } from 'react';
import type { BusinessSearchResult } from '../types';

declare const L: any; // Use Leaflet from CDN

interface BusinessMapProps {
  businesses: BusinessSearchResult[];
  selectedBusiness: BusinessSearchResult | null;
  hoveredBusiness: BusinessSearchResult | null;
  onMarkerClick: (businessName: string) => void;
}

const BusinessMap: React.FC<BusinessMapProps> = ({ businesses, selectedBusiness, hoveredBusiness, onMarkerClick }) => {
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any>({});
  
  // Initialize map
  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map('map-container').setView([39.8283, -98.5795], 4); // Default to center of US
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      mapRef.current = map;
    }
  }, []);

  // Update markers when businesses change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || businesses.length === 0) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach((marker: any) => map.removeLayer(marker));
    markersRef.current = {};

    const bounds = L.latLngBounds();
    businesses.forEach(business => {
      if (business.latitude && business.longitude) {
        const latLng = [business.latitude, business.longitude];
        bounds.extend(latLng);
        
        const marker = L.marker(latLng)
          .addTo(map)
          .on('click', () => {
             onMarkerClick(business.name);
          });
        
        markersRef.current[business.name] = marker;
      }
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [businesses, onMarkerClick]);

  // Handle selected business
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedBusiness || !selectedBusiness.latitude || !selectedBusiness.longitude) return;

    const marker = markersRef.current[selectedBusiness.name];
    if (marker) {
      map.flyTo([selectedBusiness.latitude, selectedBusiness.longitude], 15);
      marker.bindPopup(`
        <b>${selectedBusiness.name}</b><br>
        ${selectedBusiness.address}<br>
        Rating: ${selectedBusiness.rating} ⭐ (${selectedBusiness.total_reviews} reviews)
      `).openPopup();
    }
  }, [selectedBusiness]);

  // Handle hovered business
  useEffect(() => {
    // Reset previous hovered marker
    const allMarkers = Object.values(markersRef.current);
    allMarkers.forEach((m: any) => m.setOpacity(1.0));
    
    if (hoveredBusiness) {
      const hoveredMarker = markersRef.current[hoveredBusiness.name];
       if (hoveredMarker) {
        // Dim other markers
        allMarkers.forEach((m: any) => {
          if (m !== hoveredMarker) {
            m.setOpacity(0.5);
          }
        });
        hoveredMarker.setOpacity(1.0); // Ensure hovered is fully opaque
      }
    }
  }, [hoveredBusiness]);


  return <div id="map-container" className="h-full w-full rounded-lg z-0" />;
};

export default BusinessMap;
