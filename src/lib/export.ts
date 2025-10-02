import { Pin } from '@/types';

/**
 * Export pins to GeoJSON format
 */
export function exportToGeoJSON(pins: Pin[], mapTitle: string): string {
  const features = pins.map(pin => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [pin.lng, pin.lat],
    },
    properties: {
      name: pin.name,
      category: pin.category,
      address: pin.address || '',
      description: pin.description || '',
      tags: pin.tags?.join(', ') || '',
      rating: pin.rating || '',
      images: pin.images?.join(', ') || '',
    },
  }));

  const geoJSON = {
    type: 'FeatureCollection',
    name: mapTitle,
    features,
  };

  return JSON.stringify(geoJSON, null, 2);
}

/**
 * Export pins to KML format
 */
export function exportToKML(pins: Pin[], mapTitle: string): string {
  const placemarks = pins.map(pin => {
    const description = [
      pin.description,
      pin.address ? `Address: ${pin.address}` : '',
      pin.tags?.length ? `Tags: ${pin.tags.join(', ')}` : '',
      pin.rating ? `Rating: ${pin.rating}/5` : '',
    ].filter(Boolean).join('\n');

    return `
    <Placemark>
      <name>${escapeXml(pin.name)}</name>
      <description><![CDATA[${description}]]></description>
      <ExtendedData>
        <Data name="category">
          <value>${pin.category}</value>
        </Data>
      </ExtendedData>
      <Point>
        <coordinates>${pin.lng},${pin.lat},0</coordinates>
      </Point>
    </Placemark>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${escapeXml(mapTitle)}</name>
    <description>Exported from Custom Maps</description>
${placemarks}
  </Document>
</kml>`;
}

/**
 * Trigger download of a file
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export map as GeoJSON and trigger download
 */
export function exportMapAsGeoJSON(pins: Pin[], mapTitle: string): void {
  const content = exportToGeoJSON(pins, mapTitle);
  const filename = `${mapTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.geojson`;
  downloadFile(content, filename, 'application/geo+json');
}

/**
 * Export map as KML and trigger download
 */
export function exportMapAsKML(pins: Pin[], mapTitle: string): void {
  const content = exportToKML(pins, mapTitle);
  const filename = `${mapTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.kml`;
  downloadFile(content, filename, 'application/vnd.google-earth.kml+xml');
}

/**
 * Escape XML special characters
 */
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}
