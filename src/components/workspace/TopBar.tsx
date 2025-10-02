import { useState } from 'react';
import { Share2, Download, Settings, Edit2, Check, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { MapSettingsDialog } from './MapSettingsDialog';
import { CustomMap } from '@/types';

interface TopBarProps {
  mapTitle: string;
  onTitleChange: (title: string) => void;
  onExport: (format: 'geojson' | 'kml') => void;
  onShare: () => void;
  onSave?: () => void;
  map?: CustomMap | null;
  onUpdateMap?: (mapId: string, updates: Partial<CustomMap>) => Promise<void>;
  onDeleteMap?: (mapId: string) => Promise<void>;
  onNavigateToDashboard?: () => void;
}

export function TopBar({ 
  mapTitle, 
  onTitleChange, 
  onExport, 
  onShare, 
  onSave, 
  map, 
  onUpdateMap, 
  onDeleteMap, 
  onNavigateToDashboard 
}: TopBarProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(mapTitle);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);

  const handleSaveTitle = () => {
    if (editedTitle.trim()) {
      onTitleChange(editedTitle);
      setIsEditingTitle(false);
      toast.success('Map title updated');
    }
  };

  return (
    <div className="h-16 border-b border-border bg-background px-6 flex items-center justify-between">
      {/* Map Title */}
      <div className="flex items-center gap-3">
        {isEditingTitle ? (
          <div className="flex items-center gap-2">
            <Input
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveTitle();
                if (e.key === 'Escape') {
                  setIsEditingTitle(false);
                  setEditedTitle(mapTitle);
                }
              }}
              className="h-9 max-w-xs"
              autoFocus
            />
            <Button size="sm" onClick={handleSaveTitle}>
              <Check className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditingTitle(true)}
            className="flex items-center gap-2 group"
          >
            <h1 className="text-xl font-bold text-foreground">{mapTitle}</h1>
            <Edit2 className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {onSave && (
          <Button onClick={onSave} className="bg-primary hover:bg-primary-hover">
            <Save className="h-4 w-4 mr-2" />
            Save Map
          </Button>
        )}

        <Button variant="outline" onClick={onShare}>
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onExport('geojson')}>
              Export as GeoJSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport('kml')}>
              Export as KML
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setShowSettingsDialog(true)}
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      {/* Map Settings Dialog */}
      {map && onUpdateMap && onDeleteMap && onNavigateToDashboard && (
        <MapSettingsDialog
          open={showSettingsDialog}
          onOpenChange={setShowSettingsDialog}
          map={map}
          onUpdateMap={onUpdateMap}
          onDeleteMap={onDeleteMap}
          onNavigateToDashboard={onNavigateToDashboard}
        />
      )}
    </div>
  );
}
