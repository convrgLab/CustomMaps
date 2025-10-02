import { Pin, Category } from '@/types';
import { categoryIcons } from '@/lib/categoryIcons';
import { MapPin, Star } from 'lucide-react';
import { useMapStore } from '@/store/mapStore';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PinListProps {
  pins: Pin[];
  filteredCategories: Category[];
  searchQuery: string;
  onPinClick: (pinId: string) => void;
}

export function PinList({ pins, filteredCategories, searchQuery, onPinClick }: PinListProps) {
  const { selectedPinId, hoveredPinId, setHoveredPinId } = useMapStore();

  // Filter pins by category and search
  const filteredPins = pins.filter(pin => {
    const matchesCategory = filteredCategories.length === 0 || filteredCategories.includes(pin.category);
    const matchesSearch = !searchQuery || 
      pin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pin.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pin.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  if (filteredPins.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center px-4">
        <MapPin className="h-12 w-12 text-muted-foreground/50 mb-3" />
        <p className="text-sm text-muted-foreground">
          {searchQuery ? 'No pins match your search' : 'No pins in this map yet'}
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2 p-4">
        {filteredPins.map((pin) => {
          const Icon = categoryIcons[pin.category];
          const isSelected = pin.id === selectedPinId;
          const isHovered = pin.id === hoveredPinId;

          return (
            <button
              key={pin.id}
              onClick={() => onPinClick(pin.id)}
              onMouseEnter={() => setHoveredPinId(pin.id)}
              onMouseLeave={() => setHoveredPinId(null)}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
                isSelected
                  ? 'bg-primary/10 border-primary shadow-md ring-1 ring-primary/20'
                  : isHovered
                  ? 'bg-primary/5 border-primary/50 shadow-sm ring-1 ring-primary/10'
                  : 'bg-card border-border hover:border-border/80 hover:shadow-sm'
              }`}
            >
              <div className="flex gap-3">
                {/* Thumbnail or icon */}
                <div className="flex-shrink-0 w-16 h-16 rounded-md overflow-hidden bg-muted flex items-center justify-center">
                  {pin.images && pin.images.length > 0 ? (
                    <img
                      src={pin.images[0]}
                      alt={pin.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="font-medium text-sm text-foreground truncate">
                      {pin.name}
                    </h4>
                    <Icon className="flex-shrink-0 h-4 w-4 text-muted-foreground" />
                  </div>

                  {pin.address && (
                    <p className="text-xs text-muted-foreground mb-1 truncate">
                      {pin.address}
                    </p>
                  )}

                  {isHovered && (
                    <p className="text-xs text-muted-foreground/70 mb-1 font-mono">
                      {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
                    </p>
                  )}

                  <div className="flex items-center gap-2 flex-wrap">
                    {pin.rating && (
                      <div className="flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-primary text-primary" />
                        <span className="text-xs font-medium text-foreground">
                          {pin.rating}
                        </span>
                      </div>
                    )}
                    {pin.tags && pin.tags.length > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {pin.tags.slice(0, 2).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </ScrollArea>
  );
}
