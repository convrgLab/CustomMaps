import { Category } from '@/types';
import { categoryIcons, categoryLabels } from '@/lib/categoryIcons';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface CategoryFilterProps {
  selectedCategories: Category[];
  onToggle: (category: Category) => void;
  className?: string;
}

export function CategoryFilter({ 
  selectedCategories, 
  onToggle, 
  className = '' 
}: CategoryFilterProps) {
  const categories: Category[] = [
    'hotel',
    'restaurant',
    'bar',
    'cafe',
    'coworking',
    'museum',
    'custom',
  ];

  return (
    <div className={`space-y-3 ${className}`}>
      <h3 className="text-sm font-semibold text-foreground mb-3">Categories</h3>
      {categories.map((category) => {
        const Icon = categoryIcons[category];
        const isSelected = selectedCategories.includes(category);

        return (
          <div key={category} className="flex items-center space-x-3">
            <Checkbox
              id={`category-${category}`}
              checked={isSelected}
              onCheckedChange={() => onToggle(category)}
              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
            />
            <Label
              htmlFor={`category-${category}`}
              className="flex items-center gap-2 text-sm font-normal cursor-pointer"
            >
              <Icon className="h-4 w-4 text-muted-foreground" />
              <span>{categoryLabels[category]}</span>
            </Label>
          </div>
        );
      })}
    </div>
  );
}
