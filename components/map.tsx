'use client'

import { useEffect, useRef, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { TreeRecord } from '@/types'

// Fix Leaflet default icon issue
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const TreeIcon = L.divIcon({
  className: 'custom-tree-marker',
  html: `<div style="width: 32px; height: 32px; background: #2d5a27; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 22v-7"/>
      <path d="M5 12H2l10-9 10 9h-3"/>
      <path d="M6 14.5c0 2.5 2.7 4.5 6 4.5s6-2 6-4.5"/>
      <path d="M12 3v3"/>
    </svg>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
})

L.Marker.prototype.options.icon = DefaultIcon

interface MapProps {
  trees: TreeRecord[]
  center?: [number, number]
  zoom?: number
  onLocationSelect?: (lat: number, lng: number) => void
  selectionMode?: boolean
  selectedLocation?: { lat: number; lng: number } | null
}

export function Map({ 
  trees, 
  center = [-10.1689, -48.3317], // Palmas, TO
  zoom = 13,
  onLocationSelect,
  selectionMode = false,
  selectedLocation,
}: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const selectedMarkerRef = useRef<L.Marker | null>(null)

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    // Create map
    const map = L.map(mapContainerRef.current, {
      center: center,
      zoom: zoom,
    })

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)

    // Add current location button
    const LocationControl = L.Control.extend({
      options: { position: 'topright' as L.ControlPosition },
      onAdd: function() {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control')
        container.innerHTML = `
          <button style="width: 34px; height: 34px; background: white; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 4px;" title="Minha localização">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2d5a27" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="12" r="3"/>
              <line x1="12" y1="2" x2="12" y2="4"/>
              <line x1="12" y1="20" x2="12" y2="22"/>
              <line x1="2" y1="12" x2="4" y2="12"/>
              <line x1="20" y1="12" x2="22" y2="12"/>
            </svg>
          </button>
        `

        const button = container.querySelector('button')
        if (button) {
          L.DomEvent.on(button, 'click', function(e) {
            L.DomEvent.stopPropagation(e)
            navigator.geolocation.getCurrentPosition(
              (position) => {
                map.setView([position.coords.latitude, position.coords.longitude], 16)
              },
              (error) => {
                console.error('Error getting location:', error)
                alert('Não foi possível obter sua localização')
              }
            )
          })
        }

        return container
      },
    })

    new LocationControl().addTo(map)

    mapRef.current = map

    // Cleanup
    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, []) // Empty deps - only run once

  // Handle click for selection mode
  useEffect(() => {
    if (!mapRef.current) return

    const handleClick = (e: L.LeafletMouseEvent) => {
      if (selectionMode && onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng)
      }
    }

    if (selectionMode) {
      mapRef.current.on('click', handleClick)
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.off('click', handleClick)
      }
    }
  }, [selectionMode, onLocationSelect])

  // Update center and zoom
  useEffect(() => {
    if (!mapRef.current) return
    mapRef.current.setView(center, zoom)
  }, [center, zoom])

  // Update tree markers
  useEffect(() => {
    if (!mapRef.current) return

    // Remove old markers
    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    // Add new markers
    trees.forEach((tree) => {
      const marker = L.marker([tree.latitude, tree.longitude], { icon: TreeIcon })
        .addTo(mapRef.current!)
        .bindPopup(`
          <div style="min-width: 200px;">
            <h3 style="font-weight: 600; margin-bottom: 4px;">${tree.nomePopular}</h3>
            <p style="font-size: 14px; color: #666; margin-bottom: 8px;">${tree.especie}</p>
            ${tree.imageUrl ? `<img src="${tree.imageUrl}" alt="${tree.nomePopular}" style="width: 100%; height: 128px; object-fit: cover; border-radius: 6px;" crossorigin="anonymous" />` : ''}
            <p style="font-size: 12px; color: #999; margin-top: 8px;">
              ${new Date(tree.data).toLocaleDateString('pt-BR')}
            </p>
          </div>
        `)
      markersRef.current.push(marker)
    })
  }, [trees])

  // Update selected location marker
  useEffect(() => {
    if (!mapRef.current) return

    // Remove old selected marker
    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.remove()
      selectedMarkerRef.current = null
    }

    // Add new selected marker
    if (selectedLocation) {
      selectedMarkerRef.current = L.marker([selectedLocation.lat, selectedLocation.lng], { icon: DefaultIcon })
        .addTo(mapRef.current)
        .bindPopup('Local selecionado para plantio')
        .openPopup()
    }
  }, [selectedLocation])

  return (
    <div 
      ref={mapContainerRef} 
      className="h-full w-full rounded-lg"
      style={{ minHeight: '300px' }}
    />
  )
}
