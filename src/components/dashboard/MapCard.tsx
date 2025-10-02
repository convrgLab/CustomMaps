import { Link } from 'react-router-dom';
import { MapPin, Calendar } from 'lucide-react';
import { CustomMap } from '@/types';
import { TagChips } from '@/components/common/TagChips';
import { Card, CardContent } from '@/components/ui/card';

interface MapCardProps {
  map: CustomMap;
}

export function MapCard({ map }: MapCardProps) {
  const formattedDate = new Date(map.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link to={`/map/${map.id}`}>
      <Card className="group overflow-hidden border border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <div className="aspect-[4/3] overflow-hidden bg-muted">
          {map.coverImage ? (
            <img
              src={map.coverImage}
              alt={map.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/20">
              <MapPin className="h-16 w-16 text-primary/40" />
            </div>
          )}
        </div>
        
        <CardContent className="p-5">
          <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-1">
            {map.title}
          </h3>
          
          {map.description && (
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {map.description}
            </p>
          )}
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              <span>{map.pinCount} {map.pinCount === 1 ? 'pin' : 'pins'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formattedDate}</span>
            </div>
          </div>
          
          {map.tags && map.tags.length > 0 && (
            <TagChips tags={map.tags} />
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
