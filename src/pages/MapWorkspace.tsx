import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomMap, Pin } from '@/types';
import { api } from '@/data/mockData';
import { exportMapAsGeoJSON, exportMapAsKML } from '@/lib/export';
import { useMapStore } from '@/store/mapStore';
import { Header } from '@/components/layout/Header';
import { TopBar } from '@/components/workspace/TopBar';
import { SidePanel } from '@/components/workspace/SidePanel';
import { MapCanvas } from '@/components/workspace/MapCanvas';
import { PinDrawer } from '@/components/workspace/PinDrawer';
import { Toolbar } from '@/components/workspace/Toolbar';
import { AddPinDialog } from '@/components/workspace/AddPinDialog';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function MapWorkspace() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [map, setMap] = useState<CustomMap | null>(null);
  const [pins, setPins] = useState<Pin[]>([]);
  const [loading, setLoading] = useState(true);
  const [addPinMode, setAddPinMode] = useState(false);
  const [pendingPinLocation, setPendingPinLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [addLocationMode, setAddLocationMode] = useState<'map-click' | 'button-triggered'>('map-click');
  
  const { selectedPinId, setSelectedPinId, hoveredPinId, setHoveredPinId } = useMapStore();

  useEffect(() => {
    if (id) {
      loadMapData(id);
    }
  }, [id]);

  const loadMapData = async (mapId: string) => {
    try {
      const [mapData, pinsData] = await Promise.all([
        api.getMap(mapId),
        api.listPins(mapId),
      ]);

      if (!mapData) {
        toast.error('Map not found');
        navigate('/');
        return;
      }

      setMap(mapData);
      setPins(pinsData);
    } catch (error) {
      console.error('Failed to load map:', error);
      toast.error('Failed to load map');
    } finally {
      setLoading(false);
    }
  };

  const handleTitleChange = async (newTitle: string) => {
    if (!id) return;
    
    try {
      const updated = await api.updateMap(id, { title: newTitle });
      if (updated) setMap(updated);
    } catch (error) {
      toast.error('Failed to update title');
    }
  };

  const handleExport = (format: 'geojson' | 'kml') => {
    if (!map) return;

    if (format === 'geojson') {
      exportMapAsGeoJSON(pins, map.title);
      toast.success('Map exported as GeoJSON');
    } else {
      exportMapAsKML(pins, map.title);
      toast.success('Map exported as KML');
    }
  };

  const handleShare = () => {
    // Copy current URL to clipboard
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Map link copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  const handleSave = async () => {
    if (!id || !map) return;
    
    try {
      // Save the current map state
      const updated = await api.updateMap(id, {
        title: map.title,
        description: map.description,
        tags: map.tags,
        style: map.style
      });
      
      if (updated) {
        setMap(updated);
        toast.success('Map saved successfully!');
      }
    } catch (error) {
      console.error('Failed to save map:', error);
      toast.error('Failed to save map');
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    if (addPinMode) {
      setPendingPinLocation({ lat, lng });
      setAddLocationMode('map-click');
    }
  };

  const handleAddLocationClick = () => {
    // For button-triggered mode, use a default location that makes sense
    // User can change this in the dialog using coordinates or address geocoding
    const defaultLocation = { lat: 0, lng: 0 }; // Default to 0,0 - user can set location
    setPendingPinLocation(defaultLocation);
    setAddLocationMode('button-triggered');
  };

  const handleAddPin = async (data: any) => {
    if (!id) return;

    try {
      const newPin = await api.createPin(id, {
        ...data,
        lat: data.lat,
        lng: data.lng,
      });
      
      setPins([...pins, newPin]);
      setPendingPinLocation(null);
      setAddPinMode(false);
      toast.success('Location added successfully');
    } catch (error) {
      console.error('Failed to add pin:', error);
      toast.error('Failed to add location');
    }
  };

  const handleUpdatePin = async (pinId: string, data: Partial<Pin>) => {
    try {
      const updated = await api.updatePin(pinId, data);
      if (updated) {
        setPins(pins.map((p) => (p.id === pinId ? updated : p)));
      }
    } catch (error) {
      toast.error('Failed to update pin');
    }
  };

  const handleDeletePin = async (pinId: string) => {
    try {
      await api.deletePin(pinId);
      setPins(pins.filter((p) => p.id !== pinId));
      setSelectedPinId(null);
    } catch (error) {
      toast.error('Failed to delete pin');
    }
  };

  const handleUpdateMap = async (mapId: string, updates: Partial<CustomMap>) => {
    try {
      const updated = await api.updateMap(mapId, updates);
      if (updated) {
        setMap(updated);
        return updated;
      }
    } catch (error) {
      console.error('Failed to update map:', error);
      throw error;
    }
  };

  const handleDeleteMap = async (mapId: string) => {
    try {
      await api.deleteMap(mapId);
      // Navigation will be handled by the dialog
    } catch (error) {
      console.error('Failed to delete map:', error);
      throw error;
    }
  };

  const handleNavigateToDashboard = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!map) {
    return null;
  }

  const selectedPin = pins.find((p) => p.id === selectedPinId);

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <TopBar
        mapTitle={map.title}
        onTitleChange={handleTitleChange}
        onExport={handleExport}
        onShare={handleShare}
        onSave={handleSave}
        map={map}
        onUpdateMap={handleUpdateMap}
        onDeleteMap={handleDeleteMap}
        onNavigateToDashboard={handleNavigateToDashboard}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <SidePanel pins={pins} onPinClick={setSelectedPinId} onAddLocation={handleAddLocationClick} />
        
        <div className="flex-1 relative">
          <MapCanvas
            pins={pins}
            onMapClick={handleMapClick}
            onPinClick={setSelectedPinId}
            onPinHover={setHoveredPinId}
            addPinMode={addPinMode}
          />
          <Toolbar addPinMode={addPinMode} onToggleAddPin={() => setAddPinMode(!addPinMode)} />
        </div>

        {selectedPin && (
          <PinDrawer
            pin={selectedPin}
            onClose={() => setSelectedPinId(null)}
            onUpdate={handleUpdatePin}
            onDelete={handleDeletePin}
          />
        )}
      </div>

      <AddPinDialog
        open={!!pendingPinLocation}
        onClose={() => {
          setPendingPinLocation(null);
          setAddPinMode(false);
        }}
        onSave={handleAddPin}
        lat={pendingPinLocation?.lat || 0}
        lng={pendingPinLocation?.lng || 0}
        mode={addLocationMode}
      />
    </div>
  );
}
