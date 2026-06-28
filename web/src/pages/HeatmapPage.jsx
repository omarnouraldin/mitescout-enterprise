import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { api } from '../services/api';
import 'leaflet/dist/leaflet.css';

const RISK_COLORS = { none: '#2e7d32', low: '#f9a825', high: '#c62828', unclear: '#5c6bc0' };
const RISK_RADIUS = { none: 8, low: 12, high: 16, unclear: 10 };

function Legend() {
  return (
    <div style={S.legend}>
      {Object.entries(RISK_COLORS).map(([k, c]) => (
        <div key={k} style={S.legendItem}>
          <div style={{ ...S.legendDot, background: c }} />
          <span style={{ textTransform: 'capitalize' }}>{k}</span>
        </div>
      ))}
    </div>
  );
}

export default function HeatmapPage() {
  const [points, setPoints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getHeatmap()
      .then(d => setPoints(d.points || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? points : points.filter(p => p.risk_level === filter);
  const center = points.length > 0
    ? [points.reduce((s, p) => s + p.lat, 0) / points.length, points.reduce((s, p) => s + p.lng, 0) / points.length]
    : [32.7157, -117.1611];

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>🗺️ Infestation Heatmap</h1>
        <div style={S.filters}>
          {['all', 'none', 'low', 'high', 'unclear'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{ ...S.filterBtn, ...(filter === f ? S.filterActive : {}) }}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={S.mapWrap}>
        {loading ? (
          <div style={S.loading}>Loading map data…</div>
        ) : (
          <MapContainer center={center} zoom={17} style={{ width: '100%', height: '100%' }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />
            {filtered.map((p, i) => (
              <CircleMarker
                key={i}
                center={[p.lat, p.lng]}
                radius={RISK_RADIUS[p.risk_level] || 10}
                pathOptions={{ color: RISK_COLORS[p.risk_level] || '#999', fillColor: RISK_COLORS[p.risk_level], fillOpacity: 0.7, weight: 2 }}
              >
                <Popup>
                  <strong>{p.risk_level?.toUpperCase()}</strong><br />
                  {p.zone_name || 'Unknown zone'}<br />
                  <small>{new Date(p.created_at).toLocaleString()}</small>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        )}
        <Legend />
      </div>

      <div style={S.summary}>
        <span>{filtered.length} scan points shown</span>
        {points.filter(p => p.risk_level === 'high').length > 0 && (
          <span style={S.alert}>⚠️ {points.filter(p => p.risk_level === 'high').length} HIGH RISK zones detected</span>
        )}
      </div>
    </div>
  );
}

const S = {
  page: { display: 'flex', flexDirection: 'column', height: '100%', padding: 24, gap: 16 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 },
  title: { fontSize: 22, fontWeight: 800, color: '#1a3a1a' },
  filters: { display: 'flex', gap: 8 },
  filterBtn: { border: '1.5px solid #ddd', background: '#fff', borderRadius: 20, padding: '6px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 500 },
  filterActive: { background: '#2e7d32', color: '#fff', borderColor: '#2e7d32' },
  mapWrap: { flex: 1, borderRadius: 14, overflow: 'hidden', position: 'relative', background: '#e0e0e0', minHeight: 400 },
  loading: { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#888' },
  legend: { position: 'absolute', bottom: 24, right: 12, background: 'rgba(255,255,255,.95)', borderRadius: 10, padding: '12px 16px', zIndex: 1000, boxShadow: '0 2px 8px rgba(0,0,0,.15)', display: 'flex', flexDirection: 'column', gap: 6 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 },
  legendDot: { width: 12, height: 12, borderRadius: '50%' },
  summary: { display: 'flex', gap: 16, alignItems: 'center', fontSize: 14, color: '#666' },
  alert: { color: '#c62828', fontWeight: 700 },
};
