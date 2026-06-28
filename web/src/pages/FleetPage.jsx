import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { formatDistanceToNow } from 'date-fns';

const RISK_COLORS = { none: '#2e7d32', low: '#f9a825', high: '#c62828', unclear: '#5c6bc0' };
const RISK_BG = { none: '#e8f5e9', low: '#fff8e1', high: '#ffebee', unclear: '#e8eaf6' };

export default function FleetPage() {
  const [scouts, setScouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.getFleet().then(d => setScouts(d.scouts || [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>👥 Scout Fleet</h1>
        <button style={S.refreshBtn} onClick={load}>↻ Refresh</button>
      </div>
      <p style={S.sub}>Live view of all scouts — auto-refreshes every 30s</p>

      {loading && scouts.length === 0
        ? <p style={S.empty}>Loading…</p>
        : scouts.length === 0
        ? <p style={S.empty}>No scouts found. Add scouts via the API or seed script.</p>
        : (
          <div style={S.grid}>
            {scouts.map((s) => {
              const color = RISK_COLORS[s.last_risk] || '#999';
              const bg = RISK_BG[s.last_risk] || '#f5f5f5';
              const ago = s.last_scan_time ? formatDistanceToNow(new Date(s.last_scan_time), { addSuffix: true }) : 'Never';
              return (
                <div key={s.id} style={{ ...S.card, borderTop: `4px solid ${color}` }}>
                  <div style={S.cardHead}>
                    <div style={{ ...S.avatar, background: color }}>{s.name[0]}</div>
                    <div>
                      <div style={S.name}>{s.name}</div>
                      <div style={S.email}>{s.email}</div>
                    </div>
                    <div style={{ ...S.statusBadge, background: bg, color }}>
                      {s.last_risk ? s.last_risk.toUpperCase() : 'NO SCANS'}
                    </div>
                  </div>
                  <div style={S.cardBody}>
                    <div style={S.info}><span style={S.infoLabel}>Last Zone</span><span>{s.last_zone || '—'}</span></div>
                    <div style={S.info}><span style={S.infoLabel}>Last Scan</span><span>{ago}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      }
    </div>
  );
}

const S = {
  page: { padding: 28 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontSize: 22, fontWeight: 800, color: '#1a3a1a' },
  sub: { color: '#888', fontSize: 13, marginBottom: 24 },
  refreshBtn: { background: '#fff', border: '1.5px solid #ddd', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  card: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  cardHead: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 },
  avatar: { width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 16, flexShrink: 0 },
  name: { fontWeight: 700, fontSize: 15 },
  email: { fontSize: 12, color: '#888' },
  statusBadge: { marginLeft: 'auto', borderRadius: 20, padding: '4px 10px', fontSize: 11, fontWeight: 700 },
  cardBody: { display: 'flex', flexDirection: 'column', gap: 6 },
  info: { display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#555' },
  infoLabel: { color: '#aaa', fontWeight: 500 },
  empty: { color: '#aaa', marginTop: 40, textAlign: 'center', fontSize: 15 },
};
