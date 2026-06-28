import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { format } from 'date-fns';

const RISK_COLORS = { none: '#2e7d32', low: '#f9a825', high: '#c62828', unclear: '#5c6bc0' };

function StatCard({ label, value, color, icon }) {
  return (
    <div style={{ ...S.card, borderTop: `4px solid ${color}` }}>
      <div style={S.cardIcon}>{icon}</div>
      <div style={{ ...S.cardValue, color }}>{value ?? '—'}</div>
      <div style={S.cardLabel}>{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [scans, setScans] = useState([]);
  const [ipm, setIpm] = useState([]);

  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
    api.getScans({ limit: 10 }).then(d => setScans(d.scans || [])).catch(console.error);
    api.getIpm('high').then(d => setIpm(d.actions || [])).catch(console.error);
  }, []);

  return (
    <div style={S.page}>
      <h1 style={S.title}>Overview</h1>
      <p style={S.sub}>{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>

      <div style={S.statsGrid}>
        <StatCard label="Total Scans" value={stats?.total_scans} color="#2e7d32" icon="📊" />
        <StatCard label="High Risk" value={stats?.high_risk} color="#c62828" icon="🚨" />
        <StatCard label="Low Risk" value={stats?.low_risk} color="#f9a825" icon="⚠️" />
        <StatCard label="Scans Today" value={stats?.scans_today} color="#1565c0" icon="📅" />
        <StatCard label="Unclear (queued)" value={stats?.unclear} color="#5c6bc0" icon="🔍" />
        <StatCard label="Active Zones (24h)" value={stats?.active_zones_24h} color="#00838f" icon="🗺️" />
      </div>

      <div style={S.twoCol}>
        {/* Recent scans */}
        <div style={S.panel}>
          <h2 style={S.panelTitle}>Recent Scans</h2>
          {scans.length === 0 && <p style={S.empty}>No scans yet. <a href="/" style={{ color: '#2e7d32' }}>Run the seed script.</a></p>}
          {scans.map((s) => (
            <div key={s.id} style={S.scanRow}>
              <div style={{ ...S.riskDot, background: RISK_COLORS[s.risk_level] || '#999' }} />
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 600 }}>{s.risk_level.toUpperCase()}</span>
                <span style={S.scanMeta}> · {s.zone_name || 'Unknown zone'} · {s.scout_name}</span>
              </div>
              <span style={S.scanTime}>{format(new Date(s.created_at), 'MMM d, HH:mm')}</span>
            </div>
          ))}
        </div>

        {/* IPM Protocol */}
        <div style={S.panel}>
          <h2 style={S.panelTitle}>🚨 IPM Protocol — High Risk</h2>
          {ipm.map((a) => (
            <div key={a.id} style={S.ipmCard}>
              <div style={S.ipmType}>{a.action_type.toUpperCase()}</div>
              <div style={S.ipmTitle}>{a.title}</div>
              <p style={S.ipmDesc}>{a.description}</p>
              {a.rei_hours > 0 && (
                <div style={S.rei}>⏱ REI: {a.rei_hours} hours — Keep workers out of treated area</div>
              )}
              {a.product && <div style={S.product}>📦 {a.product}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const S = {
  page: { padding: 28 },
  title: { fontSize: 26, fontWeight: 800, color: '#1a3a1a' },
  sub: { color: '#888', marginBottom: 24, marginTop: 4 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14, marginBottom: 28 },
  card: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  cardIcon: { fontSize: 22, marginBottom: 8 },
  cardValue: { fontSize: 32, fontWeight: 800 },
  cardLabel: { fontSize: 13, color: '#777', marginTop: 4 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  panel: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  panelTitle: { fontSize: 16, fontWeight: 700, color: '#1a3a1a', marginBottom: 16 },
  scanRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid #f0f0f0' },
  riskDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  scanMeta: { color: '#888', fontSize: 13 },
  scanTime: { fontSize: 12, color: '#aaa', whiteSpace: 'nowrap' },
  ipmCard: { border: '1px solid #eee', borderRadius: 10, padding: 14, marginBottom: 10 },
  ipmType: { fontSize: 11, fontWeight: 700, color: '#c62828', marginBottom: 4 },
  ipmTitle: { fontWeight: 700, fontSize: 14, marginBottom: 6 },
  ipmDesc: { fontSize: 13, color: '#555', lineHeight: 1.5 },
  rei: { marginTop: 8, fontSize: 12, color: '#e65100', background: '#fff3e0', borderRadius: 6, padding: '6px 10px' },
  product: { marginTop: 6, fontSize: 12, color: '#1565c0', fontWeight: 600 },
  empty: { color: '#aaa', fontSize: 14 },
};
