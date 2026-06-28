import { useEffect, useState } from 'react';
import { api } from '../services/api';

const LABELS = ['none', 'low', 'high'];

export default function BiologistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [label, setLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    api.getBiologistQueue().then(d => setItems(d.items || [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleLabel = async (id) => {
    if (!label) return alert('Select a label');
    setSubmitting(true);
    try {
      await api.labelScan(id, label, notes);
      setSelected(null); setLabel(''); setNotes('');
      load();
    } catch (err) { alert(err.message); }
    setSubmitting(false);
  };

  return (
    <div style={S.page}>
      <h1 style={S.title}>🔬 Biologist Review Queue</h1>
      <p style={S.sub}>Unclear scans sent for expert labeling. Labels feed back into model training.</p>

      {loading ? <p style={S.empty}>Loading…</p>
      : items.length === 0 ? <p style={S.empty}>Queue is empty. Great news!</p>
      : (
        <div style={S.list}>
          {items.map((item) => (
            <div key={item.id} style={S.card}>
              <div style={S.cardRow}>
                <div>
                  <div style={S.itemTitle}>Scan #{item.scan_id.slice(-6)}</div>
                  <div style={S.itemMeta}>
                    Scout: {item.scout_name || '—'} · Zone: {item.zone_name || '—'} · {new Date(item.scan_time).toLocaleString()}
                  </div>
                </div>
                <button style={S.reviewBtn} onClick={() => setSelected(selected === item.id ? null : item.id)}>
                  {selected === item.id ? 'Collapse' : 'Review'}
                </button>
              </div>

              {item.image_path && (
                <img
                  src={`/uploads/${item.image_path}`}
                  alt="scan"
                  style={S.img}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}

              {selected === item.id && (
                <div style={S.form}>
                  <p style={S.formLabel}>Assign label:</p>
                  <div style={S.labelRow}>
                    {LABELS.map(l => (
                      <button
                        key={l}
                        onClick={() => setLabel(l)}
                        style={{ ...S.labelBtn, ...(label === l ? S.labelBtnActive : {}) }}
                      >
                        {l.charAt(0).toUpperCase() + l.slice(1)}
                      </button>
                    ))}
                  </div>
                  <textarea
                    style={S.textarea}
                    placeholder="Optional notes…"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    rows={2}
                  />
                  <button style={S.submitBtn} onClick={() => handleLabel(item.id)} disabled={submitting || !label}>
                    {submitting ? 'Saving…' : 'Save Label'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const S = {
  page: { padding: 28 },
  title: { fontSize: 22, fontWeight: 800, color: '#1a3a1a', marginBottom: 4 },
  sub: { color: '#777', fontSize: 13, marginBottom: 24 },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  cardRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  itemTitle: { fontWeight: 700, fontSize: 15 },
  itemMeta: { fontSize: 12, color: '#888', marginTop: 4 },
  reviewBtn: { background: '#283593', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 600, flexShrink: 0 },
  img: { width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 8, marginTop: 12 },
  form: { marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 },
  formLabel: { fontWeight: 600, color: '#444' },
  labelRow: { display: 'flex', gap: 10 },
  labelBtn: { flex: 1, padding: 10, border: '2px solid #ddd', borderRadius: 8, cursor: 'pointer', fontWeight: 600, background: '#fff' },
  labelBtnActive: { borderColor: '#2e7d32', background: '#e8f5e9', color: '#2e7d32' },
  textarea: { border: '1.5px solid #ddd', borderRadius: 8, padding: 10, fontSize: 14, resize: 'vertical' },
  submitBtn: { background: '#2e7d32', color: '#fff', border: 'none', borderRadius: 8, padding: 12, fontWeight: 700, cursor: 'pointer', fontSize: 14 },
  empty: { color: '#aaa', marginTop: 40, textAlign: 'center', fontSize: 15 },
};
