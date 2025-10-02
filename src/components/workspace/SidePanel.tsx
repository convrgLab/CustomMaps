import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Pin, Category } from '@/types';
import { SearchInput } from '@/components/common/SearchInput';
import { CategoryFilter } from '@/components/common/CategoryFilter';
import { PinList } from './PinList';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useMapStore } from '@/store/mapStore';

interface SidePanelProps {
  pins: Pin[];
  onPinClick: (pinId: string) => void;
  onAddLocation: () => void;
}

export function SidePanel({ pins, onPinClick, onAddLocation }: SidePanelProps) {
  const { isPanelCollapsed, setIsPanelCollapsed } = useMapStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);

  const handleCategoryToggle = (category: Category) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  if (isPanelCollapsed) {
    return (
      <div className="h-full w-14 bg-panel border-r border-panel-border flex flex-col items-center py-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsPanelCollapsed(false)}
          className="mb-4"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Separator className="mb-4" />
        <div className="flex flex-col gap-2">
          {/* Show category icons when collapsed */}
          {/* TODO: Add minimal category icons */}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-[400px] bg-panel border-r border-panel-border flex flex-col animate-slide-in">
      {/* Header */}
      <div className="p-4 border-b border-panel-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Locations ({pins.length})
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onAddLocation}
              className="h-8 px-3 text-xs"
            >
              <Plus className="h-3 w-3 mr-1" />
              Add Location
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsPanelCollapsed(true)}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <SearchInput
          placeholder="Search locations..."
          onSearch={setSearchQuery}
          debounceMs={300}
        />
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-panel-border">
        <CategoryFilter
          selectedCategories={selectedCategories}
          onToggle={handleCategoryToggle}
        />
      </div>

      {/* Pin List */}
      <div className="flex-1 overflow-hidden">
        <PinList
          pins={pins}
          filteredCategories={selectedCategories}
          searchQuery={searchQuery}
          onPinClick={onPinClick}
        />
      </div>
    </div>
  );
}
