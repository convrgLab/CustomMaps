import { useEffect, useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Pin } from '@/types';
import { categoryColors } from '@/lib/categoryIcons';
import { useMapStore } from '@/store/mapStore';
import { toast } from 'sonner';

// TomTom API key from environment variables
const TOMTOM_API_KEY = import.meta.env.VITE_TOMTOM_API_KEY || '';

interface MapCanvasProps {
  pins: Pin[];
  onMapClick?: (lat: number, lng: number) => void;
  onPinClick?: (pinId: string) => void;
  onPinHover?: (pinId: string | null) => void;
  addPinMode?: boolean;
}

export function MapCanvas({ pins, onMapClick, onPinClick, onPinHover, addPinMode = false }: MapCanvasProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<Map<string, maplibregl.Marker>>(new Map());
  
  const { hoveredPinId, selectedPinId, mapStyle } = useMapStore();
  const [needsToken, setNeedsToken] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Stable hover handlers to prevent marker recreation
  const handlePinHover = useCallback((pinId: string | null) => {
    onPinHover?.(pinId);
  }, [onPinHover]);

  // Stable click handler to prevent marker recreation
  const handlePinClick = useCallback((pinId: string) => {
    onPinClick?.(pinId);
  }, [onPinClick]);

  // Detect dark mode from document
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };

    // Initial check
    checkDarkMode();

    // Watch for theme changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    try {
      // Use dark mode if app is in dark mode, otherwise use the selected map style
      const effectiveStyle = isDarkMode ? 'dark' : mapStyle;
      const mapStyleConfig = getFallbackStyle(effectiveStyle);
      
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: mapStyleConfig,
        center: pins.length > 0 ? [pins[0].lng, pins[0].lat] : [0, 0],
        zoom: pins.length > 0 ? 10 : 2,
      });

      map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
      map.current.addControl(new maplibregl.FullscreenControl(), 'top-right');

      // Handle map clicks for adding pins
      if (onMapClick) {
        map.current.on('click', (e) => {
          if (addPinMode) {
            onMapClick(e.lngLat.lat, e.lngLat.lng);
          }
        });
      }

      // Change cursor when in add pin mode
      map.current.on('load', () => {
        if (map.current) {
          map.current.getCanvas().style.cursor = addPinMode ? 'crosshair' : 'grab';
        }
      });

    } catch (error) {
      console.error('Error initializing map:', error);
      toast.error('Error loading map');
    }

    return () => {
      markers.current.forEach(marker => marker.remove());
      markers.current.clear();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Update cursor based on add pin mode
  useEffect(() => {
    if (map.current) {
      map.current.getCanvas().style.cursor = addPinMode ? 'crosshair' : 'grab';
    }
  }, [addPinMode]);

  // Update map style when mapStyle or dark mode changes
  useEffect(() => {
    if (map.current) {
      const effectiveStyle = isDarkMode ? 'dark' : mapStyle;
      map.current.setStyle(getFallbackStyle(effectiveStyle));
    }
  }, [mapStyle, isDarkMode]);

  // Update markers when pins change
  useEffect(() => {
    if (!map.current) return;

    // Remove old markers
    markers.current.forEach((marker, id) => {
      if (!pins.find(p => p.id === id)) {
        marker.remove();
        markers.current.delete(id);
      }
    });

    // Add/update markers
    pins.forEach(pin => {
      let marker = markers.current.get(pin.id);
      
      if (!marker) {
        const el = createMarkerElement(pin);
        marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([pin.lng, pin.lat])
          .addTo(map.current!);

        el.addEventListener('click', () => {
          handlePinClick(pin.id);
        });

        // Add hover events
        el.addEventListener('mouseenter', () => {
          handlePinHover(pin.id);
        });

        el.addEventListener('mouseleave', () => {
          handlePinHover(null);
        });

        markers.current.set(pin.id, marker);
      } else {
        // Ensure existing marker is at correct position - CRITICAL FIX
        marker.setLngLat([pin.lng, pin.lat]);
      }

      // Update marker appearance based on state
      updateMarkerAppearance(pin.id, pin, hoveredPinId, selectedPinId, markers.current);
    });

    // Smart auto-zoom: always fit bounds to show all pins when pins change
    if (pins.length > 0 && map.current) {
      const bounds = new maplibregl.LngLatBounds();
      pins.forEach(pin => bounds.extend([pin.lng, pin.lat]));
      
      // Always fit bounds to show all pins with appropriate zoom
      map.current.fitBounds(bounds, { 
        padding: 50, // Reduced padding for closer zoom
        maxZoom: pins.length === 1 ? 16 : 15, // Higher zoom for better detail
        duration: 1000 // Smooth transition
      });
    }
  }, [pins]);

  // Update marker appearance on hover/select
  useEffect(() => {
    pins.forEach(pin => {
      updateMarkerAppearance(pin.id, pin, hoveredPinId, selectedPinId, markers.current);
    });
  }, [hoveredPinId, selectedPinId, pins]);

  return (
    <div ref={mapContainer} className="w-full h-full" />
  );
}

function getFallbackStyle(style: 'light' | 'dark' | 'satellite'): any {
  // Fallback to OpenStreetMap when TomTom API key is not available
  switch (style) {
    case 'dark':
      return {
        version: 8,
        sources: {
          'osm': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm',
            type: 'raster',
            source: 'osm'
          }
        ]
      };
    case 'satellite':
      return {
        version: 8,
        sources: {
          'satellite': {
            type: 'raster',
            tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
            tileSize: 256,
            attribution: '© Esri'
          }
        },
        layers: [
          {
            id: 'satellite',
            type: 'raster',
            source: 'satellite'
          }
        ]
      };
    default:
      return {
        version: 8,
        sources: {
          'osm': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm',
            type: 'raster',
            source: 'osm'
          }
        ]
      };
  }
}

function getTomTomStyle(style: 'light' | 'dark' | 'satellite'): string {
  // Use TomTom's official style API with correct version format
  const baseUrl = `https://api.tomtom.com/style/1/style/22.1.0?key=${TOMTOM_API_KEY}`;
  
  // TomTom uses different style variants
  switch (style) {
    case 'dark':
      return `${baseUrl}&variant=dark`;
    case 'satellite':
      return `${baseUrl}&variant=satellite`;
    default:
      return baseUrl;
  }
}

function createMarkerElement(pin: Pin): HTMLDivElement {
  const el = document.createElement('div');
  el.className = 'custom-marker';
  el.style.cssText = `
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background-color: ${categoryColors[pin.category] || '#767676'};
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
    transform-origin: center center;
  `;
  
  // Add tooltip element
  const tooltip = document.createElement('div');
  tooltip.className = 'marker-tooltip';
  tooltip.style.cssText = `
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.9);
    color: white;
    padding: 8px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;
    z-index: 1000;
    margin-bottom: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  `;
  
  // Add arrow to tooltip
  const arrow = document.createElement('div');
  arrow.style.cssText = `
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-top: 6px solid rgba(0, 0, 0, 0.9);
  `;
  
  tooltip.appendChild(arrow);
  el.appendChild(tooltip);
  
  // Update tooltip content
  const updateTooltip = () => {
    const content = `
      <div style="font-weight: 600; margin-bottom: 2px;">${pin.name}</div>
      ${pin.address ? `<div style="font-size: 11px; opacity: 0.8;">${pin.address}</div>` : ''}
      <div style="font-size: 10px; opacity: 0.7; margin-top: 2px;">${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}</div>
    `;
    tooltip.innerHTML = content;
    tooltip.appendChild(arrow);
  };
  
  updateTooltip();
  
  return el;
}

function updateMarkerAppearance(
  pinId: string,
  pin: Pin,
  hoveredId: string | null,
  selectedId: string | null,
  markersMap: Map<string, maplibregl.Marker>
) {
  const marker = markersMap.get(pinId);
  if (!marker) return;

  const el = marker.getElement();
  const isHovered = pinId === hoveredId;
  const isSelected = pinId === selectedId;

  // Find tooltip element
  const tooltip = el.querySelector('.marker-tooltip') as HTMLElement;

  if (isSelected) {
    el.style.transform = 'scale(1.3)';
    el.style.zIndex = '1000';
    el.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.4)';
    if (tooltip) tooltip.style.opacity = '0';
  } else if (isHovered) {
    el.style.transform = 'scale(1.05)';
    el.style.zIndex = '999';
    el.style.boxShadow = '0 3px 12px rgba(0, 0, 0, 0.35)';
    if (tooltip) tooltip.style.opacity = '1';
  } else {
    el.style.transform = 'scale(1)';
    el.style.zIndex = '1';
    el.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.25)';
    if (tooltip) tooltip.style.opacity = '0';
  }
}

// Export a placeholder version for development without TomTom API key
export function MapCanvasPlaceholder({ pins }: { pins: Pin[] }) {
  return (
    <div className="w-full h-full bg-gradient-to-br from-muted to-accent/10 flex items-center justify-center">
      <div className="text-center max-w-md px-6">
        <div className="mb-4 text-6xl">🗺️</div>
        <h3 className="text-xl font-semibold mb-2">Map View</h3>
        <p className="text-sm text-muted-foreground mb-4">
          {pins.length} {pins.length === 1 ? 'pin' : 'pins'} on this map
        </p>
        <p className="text-xs text-muted-foreground">
          Add your TomTom API key in .env to enable interactive maps
        </p>
      </div>
    </div>
  );
}
