import { create } from 'zustand';
import { Pin, CustomMap } from '@/types';

interface MapStore {
  selectedPinId: string | null;
  hoveredPinId: string | null;
  mapStyle: 'light' | 'dark' | 'satellite';
  isPanelCollapsed: boolean;
  panelWidth: number;
  
  setSelectedPinId: (id: string | null) => void;
  setHoveredPinId: (id: string | null) => void;
  setMapStyle: (style: 'light' | 'dark' | 'satellite') => void;
  setIsPanelCollapsed: (collapsed: boolean) => void;
  setPanelWidth: (width: number) => void;
}

export const useMapStore = create<MapStore>((set) => ({
  selectedPinId: null,
  hoveredPinId: null,
  mapStyle: 'light',
  isPanelCollapsed: false,
  panelWidth: 400,
  
  setSelectedPinId: (id) => set({ selectedPinId: id }),
  setHoveredPinId: (id) => set({ hoveredPinId: id }),
  setMapStyle: (style) => set({ mapStyle: style }),
  setIsPanelCollapsed: (collapsed) => set({ isPanelCollapsed: collapsed }),
  setPanelWidth: (width) => set({ panelWidth: width }),
}));
