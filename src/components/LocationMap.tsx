import { useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LocationMapProps {
    lat: number;
    lng: number;
    onLocationSelect: (lat: number, lng: number) => void;
}

function LocationMarker({ position, onDragEnd }: { position: { lat: number, lng: number }, onDragEnd: (e: { target: { getLatLng: () => L.LatLng } }) => void }) {
    const markerRef = useRef<L.Marker>(null);

    const map = useMapEvents({
        click(e) {
            onDragEnd({ target: { getLatLng: () => e.latlng } });
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    return (
        <Marker
            draggable={true}
            eventHandlers={{
                dragend: onDragEnd,
            }}
            position={position}
            ref={markerRef}
        >
            <Popup minWidth={90}>
                <span>Location Selected</span>
            </Popup>
        </Marker>
    );
}

export function LocationMap({ lat, lng, onLocationSelect }: LocationMapProps) {
    const defaultCenter = { lat: 20.5937, lng: 78.9629 }; // India center

    // If lat/lng are 0 or undefined, use default
    const position = (lat && lng) ? { lat, lng } : defaultCenter;
    const zoom = (lat && lng) ? 15 : 5;

    const handleDragEnd = (e: { target: { getLatLng: () => L.LatLng } }) => {
        const marker = e.target;
        if (marker != null) {
            const { lat, lng } = marker.getLatLng();
            onLocationSelect(lat, lng);
        }
    };

    return (
        <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-300 relative z-0">
            <MapContainer center={position} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={position} onDragEnd={handleDragEnd} />
            </MapContainer>
        </div>
    );
}
