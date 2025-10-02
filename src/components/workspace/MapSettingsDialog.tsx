import { useState, useEffect } from 'react';
import { Edit2, Trash2, Image, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { CustomMap } from '@/types';

interface MapSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  map: CustomMap | null;
  onUpdateMap: (mapId: string, updates: Partial<CustomMap>) => Promise<void>;
  onDeleteMap: (mapId: string) => Promise<void>;
  onNavigateToDashboard: () => void;
}

export function MapSettingsDialog({
  open,
  onOpenChange,
  map,
  onUpdateMap,
  onDeleteMap,
  onNavigateToDashboard,
}: MapSettingsDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedMap, setEditedMap] = useState<Partial<CustomMap>>({});
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Reset form when dialog opens/closes or map changes
  useEffect(() => {
    if (open && map) {
      setEditedMap({
        title: map.title,
        description: map.description || '',
        coverImage: map.coverImage || '',
        tags: map.tags || [],
      });
      setIsEditing(false);
    }
  }, [open, map]);

  const handleSave = async () => {
    if (!map || !editedMap.title?.trim()) {
      toast.error('Map title is required');
      return;
    }

    setIsLoading(true);
    try {
      await onUpdateMap(map.id, editedMap);
      setIsEditing(false);
      toast.success('Map updated successfully');
    } catch (error) {
      toast.error('Failed to update map');
      console.error('Error updating map:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!map) return;

    setIsLoading(true);
    try {
      await onDeleteMap(map.id);
      setShowDeleteDialog(false);
      onOpenChange(false);
      onNavigateToDashboard();
      toast.success('Map deleted successfully');
    } catch (error) {
      toast.error('Failed to delete map');
      console.error('Error deleting map:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real app, you'd upload to a server and get a URL
      // For now, we'll create a local URL
      const imageUrl = URL.createObjectURL(file);
      setEditedMap(prev => ({ ...prev, coverImage: imageUrl }));
      toast.success('Image uploaded successfully');
    }
  };

  if (!map) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit2 className="h-5 w-5" />
              Map Settings
            </DialogTitle>
            <DialogDescription>
              Edit your map details or delete the map entirely.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Cover Image */}
            <div className="space-y-2">
              <Label>Cover Image</Label>
              <div className="flex items-center gap-4">
                {editedMap.coverImage && (
                  <img
                    src={editedMap.coverImage}
                    alt="Map cover"
                    className="w-20 h-20 object-cover rounded-lg border"
                  />
                )}
                <div className="flex-1">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload a cover image for your map
                  </p>
                </div>
              </div>
            </div>

            {/* Map Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Map Title</Label>
              <Input
                id="title"
                value={editedMap.title || ''}
                onChange={(e) => setEditedMap(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter map title"
                disabled={!isEditing}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={editedMap.description || ''}
                onChange={(e) => setEditedMap(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your map..."
                rows={3}
                disabled={!isEditing}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input
                id="tags"
                value={editedMap.tags?.join(', ') || ''}
                onChange={(e) => {
                  const tags = e.target.value.split(',').map(tag => tag.trim()).filter(Boolean);
                  setEditedMap(prev => ({ ...prev, tags }));
                }}
                placeholder="Enter tags separated by commas"
                disabled={!isEditing}
              />
            </div>

            {/* Map Info */}
            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
              <h4 className="font-medium">Map Information</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Pins:</span>
                  <span className="ml-2 font-medium">{map.pinCount}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Style:</span>
                  <span className="ml-2 font-medium capitalize">{map.style}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Created:</span>
                  <span className="ml-2 font-medium">
                    {new Date(map.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Updated:</span>
                  <span className="ml-2 font-medium">
                    {new Date(map.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex justify-between">
            <div className="flex gap-2">
              <Button
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
                disabled={isLoading}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Map
              </Button>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      setEditedMap({
                        title: map.title,
                        description: map.description || '',
                        coverImage: map.coverImage || '',
                        tags: map.tags || [],
                      });
                    }}
                    disabled={isLoading}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={isLoading}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit Map
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Map</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{map.title}"? This action cannot be undone.
              All pins and data associated with this map will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLoading ? 'Deleting...' : 'Delete Map'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
