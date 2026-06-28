import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function OrdersPage() {
  const [catalog, setCatalog] = useState([]);
  const [orders, setOrders] = useState([]);
  const [qty, setQty] = useState({});
  const [submitting, setSubmitting] = useState(null);

  useEffect(() => {
    api.getCatalog().then(d => setCatalog(d.products || [])).catch(console.error);
    api.getOrders().then(d => setOrders(d.orders || [])).catch(console.error);
  }, []);

  const placeOrder = async (product) => {
    const quantity = parseInt(qty[product.id]) || product.min_qty;
    setSubmitting(product.id);
    try {
      await api.placeOrder({ product: product.name, quantity, unit: product.unit });
      const data = await api.getOrders();
      setOrders(data.orders || []);
      alert(`Order placed for ${quantity} ${product.unit} of ${product.name}`);
    } catch (err) { alert(err.message); }
    setSubmitting(null);
  };

  return (
    <div style={S.page}>
      <h1 style={S.title}>🛒 B2B Supply Orders</h1>
      <p style={S.sub}>Order biological controls and treatments directly from commercial suppliers.</p>

      <h2 style={S.sectionTitle}>Product Catalog</h2>
      <div style={S.grid}>
        {catalog.map((p) => (
          <div key={p.id} style={S.card}>
            <div style={S.riskTag}>{p.risk_level === 'high' ? '🚨 High Risk Treatment' : '⚠️ Low Risk Treatment'}</div>
            <div style={S.productName}>{p.name}</div>
            <div style={S.price}>${p.price_per_unit.toFixed(2)} / {p.unit}</div>
            <div style={S.minQty}>Min. order: {p.min_qty} {p.unit}</div>
            <div style={S.orderRow}>
              <input
                type="number"
                style={S.qtyInput}
                placeholder={String(p.min_qty)}
                min={p.min_qty}
                value={qty[p.id] || ''}
                onChange={e => setQty({ ...qty, [p.id]: e.target.value })}
              />
              <span style={S.unit}>{p.unit}</span>
              <button style={S.orderBtn} onClick={() => placeOrder(p)} disabled={submitting === p.id}>
                {submitting === p.id ? '…' : 'Order'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {orders.length > 0 && (
        <>
          <h2 style={{ ...S.sectionTitle, marginTop: 32 }}>Order History</h2>
          <div style={S.orderHistory}>
            {orders.map((o) => (
              <div key={o.id} style={S.orderRow2}>
                <span style={S.orderProduct}>{o.product}</span>
                <span style={S.orderQty}>{o.quantity} {o.unit}</span>
                <span style={{ ...S.orderStatus, color: o.status === 'pending' ? '#f57f17' : '#2e7d32' }}>{o.status}</span>
                <span style={S.orderDate}>{new Date(o.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const S = {
  page: { padding: 28 },
  title: { fontSize: 22, fontWeight: 800, color: '#1a3a1a', marginBottom: 4 },
  sub: { color: '#777', fontSize: 13, marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#444', marginBottom: 14 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 },
  card: { background: '#fff', borderRadius: 12, padding: 18, boxShadow: '0 2px 8px rgba(0,0,0,.06)', display: 'flex', flexDirection: 'column', gap: 6 },
  riskTag: { fontSize: 11, fontWeight: 700, color: '#c62828' },
  productName: { fontWeight: 700, fontSize: 15, color: '#222' },
  price: { fontSize: 20, fontWeight: 800, color: '#2e7d32' },
  minQty: { fontSize: 12, color: '#aaa' },
  orderRow: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 },
  qtyInput: { border: '1.5px solid #ddd', borderRadius: 8, padding: '8px 10px', width: 80, fontSize: 14 },
  unit: { fontSize: 13, color: '#888' },
  orderBtn: { flex: 1, background: '#2e7d32', color: '#fff', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 700, cursor: 'pointer' },
  orderHistory: { display: 'flex', flexDirection: 'column', gap: 8 },
  orderRow2: { display: 'flex', gap: 16, alignItems: 'center', background: '#fff', borderRadius: 10, padding: '12px 16px', fontSize: 14 },
  orderProduct: { flex: 1, fontWeight: 600 },
  orderQty: { color: '#555' },
  orderStatus: { fontWeight: 700, fontSize: 12 },
  orderDate: { color: '#aaa', fontSize: 12 },
};
