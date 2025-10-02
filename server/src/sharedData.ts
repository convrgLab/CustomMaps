// Shared data store for development mode
// This allows maps and pins to share data without circular imports

export const devMaps: any[] = [];
export const devPins: any[] = [];

let devMapId = 1;
let devPinId = 1;

export const getNextMapId = () => `map-${devMapId++}`;
export const getNextPinId = () => `pin-${devPinId++}`;

// Helper function to update pin count for a map
export const updateMapPinCount = (mapId: string) => {
  const pinCount = devPins.filter(pin => pin.mapId === mapId).length;
  const mapIndex = devMaps.findIndex(map => map.id === mapId);
  if (mapIndex !== -1) {
    devMaps[mapIndex].pinCount = pinCount;
    devMaps[mapIndex].updatedAt = new Date().toISOString();
  }
};
