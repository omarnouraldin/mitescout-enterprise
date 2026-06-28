import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useEffect, useRef } from 'react';

const NAV = [
  { to: '/', label: '📊 Overview', end: true },
  { to: '/heatmap', label: '🗺️ Heatmap' },
  { to: '/fleet', label: '👥 Scout Fleet' },
  { to: '/biologist', label: '🔬 Biologist Queue' },
  { to: '/orders', label: '🛒 Orders' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const wsRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    const ws = new WebSocket(`ws://localhost:3001/ws?token=${token}`);
    wsRef.current = ws;
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === 'NEW_SCAN') {
        // Could trigger a notification or badge update here
        console.log('[WS] New scan:', msg.scan);
      }
    };
    return () => ws.close();
  }, [token]);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={S.shell}>
      <nav style={S.sidebar}>
        <div style={S.brand}>🌿 MiteScout</div>
        <div style={S.nav}>
          {NAV.map(({ to, label, end }) => (
            <NavLink
              key={to} to={to} end={end}
              style={({ isActive }) => ({ ...S.navItem, ...(isActive ? S.navActive : {}) })}
            >
              {label}
            </NavLink>
          ))}
        </div>
        <div style={S.userBlock}>
          <div style={S.avatar}>{(user?.name || 'U')[0]}</div>
          <div>
            <div style={S.userName}>{user?.name}</div>
            <div style={S.userRole}>{user?.role}</div>
          </div>
          <button style={S.logoutBtn} onClick={handleLogout} title="Sign out">↩</button>
        </div>
      </nav>
      <main style={S.main}>
        <Outlet />
      </main>
    </div>
  );
}

const S = {
  shell: { display: 'flex', height: '100vh', overflow: 'hidden' },
  sidebar: { width: 220, background: '#1a3a1a', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  brand: { color: '#fff', fontSize: 18, fontWeight: 800, padding: '24px 20px 20px', borderBottom: '1px solid #2e5a2e' },
  nav: { flex: 1, padding: '12px 0' },
  navItem: { display: 'block', padding: '11px 20px', color: '#a5d6a7', textDecoration: 'none', fontSize: 14, fontWeight: 500, borderRadius: 0, transition: 'background .15s' },
  navActive: { background: '#2e7d32', color: '#fff', fontWeight: 700 },
  userBlock: { padding: '16px 20px', borderTop: '1px solid #2e5a2e', display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: '50%', background: '#4caf50', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0 },
  userName: { color: '#fff', fontSize: 13, fontWeight: 600 },
  userRole: { color: '#81c784', fontSize: 11 },
  logoutBtn: { marginLeft: 'auto', background: 'none', border: 'none', color: '#81c784', fontSize: 18, cursor: 'pointer' },
  main: { flex: 1, overflow: 'auto', background: '#f4f6f4' },
};
