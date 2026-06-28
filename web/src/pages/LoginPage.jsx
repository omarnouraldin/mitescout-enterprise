import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
    if (useAuthStore.getState().token) navigate('/');
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>🌿</div>
        <h1 style={S.title}>MiteScout Enterprise</h1>
        <p style={S.sub}>Manager Dashboard</p>
        <form onSubmit={handleSubmit} style={S.form}>
          <input style={S.input} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input style={S.input} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          {error && <p style={S.err}>{error}</p>}
          <button style={S.btn} type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <p style={S.hint}>Demo: manager@demo.com / demo1234</p>
      </div>
    </div>
  );
}

const S = {
  page: { minHeight: '100vh', background: '#1a3a1a', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  card: { background: '#fff', borderRadius: 16, padding: 40, width: 360, boxShadow: '0 8px 32px rgba(0,0,0,.2)' },
  logo: { fontSize: 48, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 800, color: '#1a3a1a', textAlign: 'center', marginBottom: 4 },
  sub: { color: '#777', textAlign: 'center', marginBottom: 28, fontSize: 14 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { border: '1.5px solid #ddd', borderRadius: 8, padding: '12px 14px', fontSize: 15, outline: 'none' },
  err: { color: '#c62828', fontSize: 13, textAlign: 'center' },
  btn: { background: '#2e7d32', color: '#fff', border: 'none', borderRadius: 8, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 4 },
  hint: { marginTop: 20, fontSize: 12, color: '#aaa', textAlign: 'center' },
};
