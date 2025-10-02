import { 
  Hotel, 
  UtensilsCrossed, 
  Wine, 
  Coffee, 
  Briefcase, 
  Landmark,
  MapPin 
} from 'lucide-react';
import { Category } from '@/types';

export const categoryIcons = {
  hotel: Hotel,
  restaurant: UtensilsCrossed,
  bar: Wine,
  cafe: Coffee,
  coworking: Briefcase,
  museum: Landmark,
  custom: MapPin,
};

export const categoryColors = {
  hotel: '#FF385C',
  restaurant: '#00A699',
  bar: '#FC642D',
  cafe: '#484848',
  coworking: '#008489',
  museum: '#7B0051',
  custom: '#767676',
};

export const categoryLabels: Record<Category, string> = {
  hotel: 'Hotel',
  restaurant: 'Restaurant',
  bar: 'Bar',
  cafe: 'Café',
  coworking: 'Coworking',
  museum: 'Museum',
  custom: 'Custom',
};
