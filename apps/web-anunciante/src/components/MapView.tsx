import { MapContainer, TileLayer, Polyline, CircleMarker, Popup } from 'react-leaflet'
import type { KmLog } from '../types'

const SAN_SALVADOR: [number, number] = [13.6929, -89.2182]

export default function MapView({ logs }: { logs: KmLog[] }) {
  return (
    <MapContainer
      center={SAN_SALVADOR}
      zoom={12}
      style={{ height: '380px', width: '100%' }}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap contributors"
      />
      {logs.map(log => (
        <Polyline
          key={log.id}
          positions={[
            [Number(log.lat_inicio), Number(log.lng_inicio)],
            [Number(log.lat_fin), Number(log.lng_fin)],
          ]}
          pathOptions={{ color: '#2563eb', weight: 3, opacity: 0.7 }}
        />
      ))}
      {logs.map(log => (
        <CircleMarker
          key={`dot-${log.id}`}
          center={[Number(log.lat_fin), Number(log.lng_fin)]}
          radius={5}
          pathOptions={{ color: '#1d4ed8', fillColor: '#3b82f6', fillOpacity: 0.9, weight: 1 }}
        >
          <Popup>
            <span style={{ fontSize: '12px' }}>
              {Number(log.km_recorridos).toFixed(2)} km &nbsp;·&nbsp;{' '}
              {new Date(log.registrado_en).toLocaleDateString('es-SV')}
            </span>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
