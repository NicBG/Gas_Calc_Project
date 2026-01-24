import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useState, useEffect, useCallback, useRef } from 'react';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix marker icons in Vite + TypeScript
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function Map() {
  const [points, setPoints] = useState<L.LatLng[]>([]);

  const clearPoints = useCallback(() => {
    setPoints([]);
  }, []);

  function ClearControl({ onClear }: { onClear: () => void }) {
    const map = useMap();
    useEffect(() => {
      const control = L.Control.extend({
        onAdd: function () {
          const container = L.DomUtil.create('div', 'leaflet-bar');
          const btn = L.DomUtil.create('a', '', container) as HTMLAnchorElement;
          btn.innerHTML = 'Clear';
          btn.href = '#';
          btn.style.padding = '4px 8px';
          L.DomEvent.on(btn, 'click', L.DomEvent.stopPropagation)
            .on(btn, 'click', L.DomEvent.preventDefault)
            .on(btn, 'click', onClear);
          return container;
        },
      });

      const ctl = new (control as any)({ position: 'topright' });
      map.addControl(ctl);
      return () => {
        map.removeControl(ctl);
      };
    }, [map, onClear]);
    return null;
  }

  const ignoreNextClickRef = useRef(false);

  function ClickHandler() {
    useMapEvents({
      click(e) {
        if (ignoreNextClickRef.current) {
          ignoreNextClickRef.current = false;
          return;
        }
        if (points.length < 2) {
          setPoints([...points, e.latlng]);
        }
      },
    });
    return null;
  }

  const distance = points.length === 2 ? points[0].distanceTo(points[1]) : null;
  const fuelEfficiency = 8; // L / 100km
  const gasPrice = 1.6; // $ per liter
  const gasCost = distance ? ((distance / 1000) / 100) * fuelEfficiency * gasPrice : null;

  return (
    <MapContainer
      center={[49.8951, -97.1384]}
      zoom={12}
      style={{ height: '100%', width: '100%' }}
    >
      <ClickHandler />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap contributors"
      />

      {points.map((p, i) => (
        <Marker key={i} position={p}>
          <Popup>
            <div>
              <div>Point {i + 1}</div>
            </div>
          </Popup>
        </Marker>
      ))}

      {distance && gasCost && (
        <Popup position={points[1]}>
          <div>
            <div>Distance: {(distance / 1000).toFixed(2)} km</div>
            <div>Gas Cost: ${gasCost.toFixed(2)}</div>
          </div>
        </Popup>
      )}

      <ClearControl onClear={clearPoints} />
    </MapContainer>
  );
}


