import { MapPin, Ruler, Shapes } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ToolbarProps {
  addPinMode: boolean;
  onToggleAddPin: () => void;
}

export function Toolbar({ addPinMode, onToggleAddPin }: ToolbarProps) {
  return (
    <div className="absolute top-20 left-4 z-10 bg-background border border-border rounded-lg shadow-lg p-2 space-y-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={addPinMode ? 'default' : 'ghost'}
              size="icon"
              onClick={onToggleAddPin}
              className={addPinMode ? 'bg-primary text-primary-foreground' : ''}
            >
              <MapPin className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>Add Pin (Click map to place)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" disabled>
              <Shapes className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>Draw Area (Coming soon)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" disabled>
              <Ruler className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>Measure Distance (Coming soon)</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
