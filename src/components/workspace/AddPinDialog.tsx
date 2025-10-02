import { useState, useEffect } from 'react';
import { Category } from '@/types';
import { categoryLabels } from '@/lib/categoryIcons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Navigation, Globe } from 'lucide-react';
import { toast } from 'sonner';

interface AddPinDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: Category;
    description?: string;
    tags?: string[];
    address?: string;
    lat: number;
    lng: number;
  }) => void;
  lat: number;
  lng: number;
  mode?: 'map-click' | 'button-triggered';
}

export function AddPinDialog({ open, onClose, onSave, lat, lng, mode = 'map-click' }: AddPinDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'custom' as Category,
    description: '',
    tags: '',
    address: '',
    lat: lat,
    lng: lng,
  });
  const [activeTab, setActiveTab] = useState<'coordinates' | 'address'>('coordinates');
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Update coordinates when props change
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      lat: lat,
      lng: lng,
    }));
  }, [lat, lng]);

  // Geocoding function using OpenStreetMap Nominatim API
  const geocodeAddress = async (address: string) => {
    if (!address.trim()) return;
    
    setIsGeocoding(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        setFormData(prev => ({
          ...prev,
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
        }));
        toast.success('Address geocoded successfully!');
      } else {
        toast.error('Address not found. Please check the spelling.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      toast.error('Failed to geocode address. Please try again.');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) return;

    onSave({
      name: formData.name,
      category: formData.category,
      description: formData.description || undefined,
      tags: formData.tags
        ? formData.tags.split(',').map(t => t.trim()).filter(Boolean)
        : undefined,
      address: formData.address || undefined,
      lat: formData.lat,
      lng: formData.lng,
    });

    // Reset form
    setFormData({
      name: '',
      category: 'custom',
      description: '',
      tags: '',
      address: '',
      lat: 0,
      lng: 0,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add New Location</DialogTitle>
            <DialogDescription>
              {mode === 'map-click' 
                ? `Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`
                : 'Add a new location to your map'
              }
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Basic Information */}
            <div className="grid gap-2">
              <Label htmlFor="pin-name">Location Name *</Label>
              <Input
                id="pin-name"
                placeholder="e.g., Best Coffee Shop, Central Park, etc."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                autoFocus
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pin-category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value as Category })}
              >
                <SelectTrigger id="pin-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Location Input Tabs */}
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'coordinates' | 'address')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="coordinates" className="flex items-center gap-2">
                  <Navigation className="h-4 w-4" />
                  Coordinates
                </TabsTrigger>
                <TabsTrigger value="address" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Address
                </TabsTrigger>
              </TabsList>

              <TabsContent value="coordinates" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="pin-lat">Latitude</Label>
                    <Input
                      id="pin-lat"
                      type="number"
                      step="any"
                      placeholder="51.4696"
                      value={formData.lat}
                      onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="pin-lng">Longitude</Label>
                    <Input
                      id="pin-lng"
                      type="number"
                      step="any"
                      placeholder="6.8514"
                      value={formData.lng}
                      onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 inline mr-1" />
                  Current: {formData.lat.toFixed(6)}, {formData.lng.toFixed(6)}
                </div>
              </TabsContent>

              <TabsContent value="address" className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="pin-address">Address</Label>
                  <div className="flex gap-2">
                    <Input
                      id="pin-address"
                      placeholder="Street address, city, country"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => geocodeAddress(formData.address)}
                      disabled={isGeocoding || !formData.address.trim()}
                    >
                      {isGeocoding ? 'Searching...' : 'Find'}
                    </Button>
                  </div>
                </div>
                {formData.address && (
                  <div className="text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 inline mr-1" />
                    Coordinates: {formData.lat.toFixed(6)}, {formData.lng.toFixed(6)}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <div className="grid gap-2">
              <Label htmlFor="pin-description">Description</Label>
              <Textarea
                id="pin-description"
                placeholder="Brief description..."
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pin-tags">Tags</Label>
              <Input
                id="pin-tags"
                placeholder="coffee, wifi, outdoor (comma-separated)"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary-hover">
              Add Location
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
