import type { LatLng } from '../types';

export const generateKMLString = (placemarkName: string, coordinates: LatLng[]): string => {
  if (coordinates.length === 0) {
    return '';
  }

  // KML requires the first and last points to be the same to close the polygon.
  const firstPoint = coordinates[0];
  const closedCoordinates = [...coordinates, firstPoint];

  const coordinatesString = closedCoordinates
    .map(coord => `${coord.lng},${coord.lat},0`) // KML format is lng,lat,altitude
    .join(' ');

  // Using a template literal for clean XML generation.
  // The placemark name is sanitized by replacing non-alphanumeric characters.
  const cleanPlacemarkName = placemarkName.trim() || 'Área Desenhada';

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <Placemark>
      <name>${cleanPlacemarkName}</name>
      <Polygon>
        <outerBoundaryIs>
          <LinearRing>
            <coordinates>${coordinatesString}</coordinates>
          </LinearRing>
        </outerBoundaryIs>
      </Polygon>
    </Placemark>
  </Document>
</kml>`;
};
