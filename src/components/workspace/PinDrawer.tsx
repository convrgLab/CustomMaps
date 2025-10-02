import { useState, useEffect } from 'react';
import { X, Star, MapPin as MapPinIcon, Link2, Copy, Trash2, Navigation, Globe } from 'lucide-react';
import { Pin, Category } from '@/types';
import { categoryIcons, categoryLabels } from '@/lib/categoryIcons';
import { TagChips } from '@/components/common/TagChips';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface PinDrawerProps {
  pin: Pin;
  onClose: () => void;
  onUpdate: (pinId: string, data: Partial<Pin>) => void;
  onDelete: (pinId: string) => void;
}

export function PinDrawer({ pin, onClose, onUpdate, onDelete }: PinDrawerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPin, setEditedPin] = useState(pin);
  const [activeTab, setActiveTab] = useState<'coordinates' | 'address'>('coordinates');
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Update edited pin when pin prop changes
  useEffect(() => {
    setEditedPin(pin);
  }, [pin]);

  const Icon = categoryIcons[pin.category];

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
        setEditedPin(prev => ({
          ...prev,
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
          address: address,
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

  const handleSave = () => {
    onUpdate(pin.id, editedPin);
    setIsEditing(false);
    toast.success('Pin updated successfully');
  };

  const handleCopyLink = () => {
    // Simulate copying link
    toast.success('Link copied to clipboard');
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this pin?')) {
      onDelete(pin.id);
      onClose();
      toast.success('Pin deleted');
    }
  };

  return (
    <div className="h-full w-[400px] bg-panel border-l border-panel-border flex flex-col animate-slide-in">
      {/* Header */}
      <div className="p-4 border-b border-panel-border flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Pin Details</h3>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Images */}
          {pin.images && pin.images.length > 0 && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              <img
                src={pin.images[0]}
                alt={pin.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Name and Category */}
          <div className="space-y-3">
            {isEditing ? (
              <>
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={editedPin.name}
                    onChange={(e) => setEditedPin({ ...editedPin, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={editedPin.category}
                    onValueChange={(value) => setEditedPin({ ...editedPin, category: value as Category })}
                  >
                    <SelectTrigger>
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
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-foreground">{pin.name}</h2>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon className="h-4 w-4" />
                  <span>{categoryLabels[pin.category]}</span>
                </div>
              </>
            )}
          </div>

          {/* Rating */}
          {pin.rating && (
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < pin.rating! ? 'fill-primary text-primary' : 'text-muted'
                  }`}
                />
              ))}
              <span className="ml-2 text-sm font-medium text-foreground">{pin.rating}/5</span>
            </div>
          )}

          <Separator />

          {/* Address */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <MapPinIcon className="h-4 w-4" />
              Address
            </Label>
            {isEditing ? (
              <div className="space-y-2">
                <Input
                  value={editedPin.address || ''}
                  onChange={(e) => setEditedPin({ ...editedPin, address: e.target.value })}
                  placeholder="Enter address..."
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => geocodeAddress(editedPin.address || '')}
                  disabled={isGeocoding || !editedPin.address?.trim()}
                >
                  {isGeocoding ? 'Searching...' : 'Update Location'}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {pin.address || 'No address provided'}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            {isEditing ? (
              <Textarea
                id="description"
                value={editedPin.description || ''}
                onChange={(e) => setEditedPin({ ...editedPin, description: e.target.value })}
                rows={4}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                {pin.description || 'No description provided'}
              </p>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Tags</Label>
            {isEditing ? (
              <Input
                value={editedPin.tags?.join(', ') || ''}
                onChange={(e) => setEditedPin({ 
                  ...editedPin, 
                  tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
                })}
                placeholder="tag1, tag2, tag3"
              />
            ) : (
              pin.tags && pin.tags.length > 0 ? (
                <TagChips tags={pin.tags} />
              ) : (
                <p className="text-sm text-muted-foreground">No tags</p>
              )
            )}
          </div>

          {/* Coordinates */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Location</Label>
            {isEditing ? (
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
                      <Label htmlFor="edit-lat">Latitude</Label>
                      <Input
                        id="edit-lat"
                        type="number"
                        step="any"
                        value={editedPin.lat}
                        onChange={(e) => setEditedPin({ ...editedPin, lat: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-lng">Longitude</Label>
                      <Input
                        id="edit-lng"
                        type="number"
                        step="any"
                        value={editedPin.lng}
                        onChange={(e) => setEditedPin({ ...editedPin, lng: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <MapPinIcon className="h-4 w-4 inline mr-1" />
                    Current: {editedPin.lat.toFixed(6)}, {editedPin.lng.toFixed(6)}
                  </div>
                </TabsContent>

                <TabsContent value="address" className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-address">Address</Label>
                    <div className="flex gap-2">
                      <Input
                        id="edit-address"
                        value={editedPin.address || ''}
                        onChange={(e) => setEditedPin({ ...editedPin, address: e.target.value })}
                        placeholder="Street address, city, country"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => geocodeAddress(editedPin.address || '')}
                        disabled={isGeocoding || !editedPin.address?.trim()}
                      >
                        {isGeocoding ? 'Searching...' : 'Find'}
                      </Button>
                    </div>
                  </div>
                  {editedPin.address && (
                    <div className="text-sm text-muted-foreground">
                      <MapPinIcon className="h-4 w-4 inline mr-1" />
                      Coordinates: {editedPin.lat.toFixed(6)}, {editedPin.lng.toFixed(6)}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-mono text-muted-foreground">
                  {pin.lat.toFixed(6)}, {pin.lng.toFixed(6)}
                </p>
                {pin.address && (
                  <p className="text-sm text-muted-foreground">{pin.address}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>

      {/* Actions */}
      <div className="p-4 border-t border-panel-border space-y-2">
        {isEditing ? (
          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex-1 bg-primary hover:bg-primary-hover">
              Save Changes
            </Button>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <>
            <Button
              onClick={() => setIsEditing(true)}
              className="w-full bg-primary hover:bg-primary-hover"
            >
              Edit Location
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" onClick={handleCopyLink}>
                <Link2 className="h-4 w-4 mr-1" />
                Copy Link
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete} className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
