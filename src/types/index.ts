export type Category = 
  | 'hotel' 
  | 'restaurant' 
  | 'bar' 
  | 'cafe' 
  | 'coworking' 
  | 'museum' 
  | 'custom';

export type Pin = {
  id: string;
  mapId: string;
  name: string;
  category: Category;
  lat: number;
  lng: number;
  address?: string;
  tags?: string[];
  rating?: number;
  images?: string[];
  description?: string;
  createdAt: string;
  updatedAt: string;
};

export type CustomMap = {
  id: string;
  title: string;
  description?: string;
  coverImage?: string;
  tags?: string[];
  pinCount: number;
  style: 'light' | 'dark' | 'satellite';
  createdAt: string;
  updatedAt: string;
};

export type MapStyle = 'light' | 'dark' | 'satellite';
