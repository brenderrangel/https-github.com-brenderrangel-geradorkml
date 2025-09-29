import React, { useRef } from 'react';
import { MapContainer, TileLayer, FeatureGroup } from 'react-leaflet';
import { EditControl } from 'react-leaflet-draw';
import L from 'leaflet';
import type { LatLng } from '../types';

// Fix for a common issue with Leaflet's default icon paths in React applications.
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapComponentProps {
  onPolygonCreated: (coordinates: LatLng[]) => void;
  onPolygonDeleted: () => void;
}

const MapComponent: React.FC<MapComponentProps> = ({ onPolygonCreated, onPolygonDeleted }) => {
  const featureGroupRef = useRef<L.FeatureGroup>(null);

  const handleCreateOrEdit = (e: any) => {
    // A new shape is created or an existing one is edited.
    const drawnItems = featureGroupRef.current;
    if (drawnItems) {
      // Clear any other layers to ensure only one polygon exists.
      drawnItems.eachLayer((layer) => {
        if (layer !== e.layer) {
          drawnItems.removeLayer(layer);
        }
      });
    }

    const layer = e.layer;
    // The latlngs can be nested (for polygons with holes), so we grab the first array
    // which represents the outer boundary.
    const latlngs = layer.getLatLngs()[0].map((latlng: { lat: number, lng: number }) => ({
      lat: latlng.lat,
      lng: latlng.lng,
    }));
    onPolygonCreated(latlngs);
  };
  
  const handleEdited = (e: any) => {
      // This event is for bulk edits. We process each modified layer.
      const layers = e.layers;
      layers.eachLayer((layer: any) => {
        const latlngs = layer.getLatLngs()[0].map((latlng: { lat: number, lng: number }) => ({
            lat: latlng.lat,
            lng: latlng.lng,
        }));
        // We assume only one polygon, so we just update with the last edited one.
        onPolygonCreated(latlngs);
      });
  };

  const handleDeleted = () => {
    onPolygonDeleted();
  };

  return (
    <MapContainer center={[-14.235, -51.9253]} zoom={4} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <FeatureGroup ref={featureGroupRef}>
        <EditControl
          position="topright"
          onCreated={handleCreateOrEdit}
          onDeleted={handleDeleted}
          onEdited={handleEdited}
          draw={{
            rectangle: false,
            circle: false,
            circlemarker: false,
            marker: false,
            polyline: false,
            polygon: {
              allowIntersection: false,
              shapeOptions: {
                color: '#3388ff',
                weight: 4,
              },
            },
          }}
          edit={{
            // The featureGroup ref is automatically used by EditControl when nested this way.
          }}
        />
      </FeatureGroup>
    </MapContainer>
  );
};

export default MapComponent;