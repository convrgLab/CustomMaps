import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TagChipsProps {
  tags: string[];
  onRemove?: (tag: string) => void;
  className?: string;
}

export function TagChips({ tags, onRemove, className = '' }: TagChipsProps) {
  if (!tags.length) return null;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          className="px-3 py-1 text-xs font-medium bg-secondary hover:bg-secondary/80 transition-colors"
        >
          {tag}
          {onRemove && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(tag);
              }}
              className="ml-1.5 hover:text-destructive transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </Badge>
      ))}
    </div>
  );
}
