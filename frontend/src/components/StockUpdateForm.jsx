import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function StockUpdateForm({ onStockUpdated }) {
  const { authHeaders } = useAuth();
  const [id, setId] = useState('');
  const [operation, setOperation] = useState('add');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const itemId = Number(id);
    const qty = Number(quantity);
    if (!itemId || Number.isNaN(qty) || qty < 0) {
      setError('Please enter valid ID and quantity (must be positive)');
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`http://127.0.0.1:8080/items/${itemId}/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ operation, quantity: qty }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to update stock');
      }
      setId('');
      setQuantity('');
      setOperation('add');
      onStockUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Item ID *</label>
        <input type="number" value={id} onChange={(e) => setId(e.target.value)} min="1" placeholder="Enter item ID" required disabled={loading} />
      </div>
      <div className="form-group">
        <label>Operation *</label>
        <select value={operation} onChange={(e) => setOperation(e.target.value)} disabled={loading} style={{ width: '100%', padding: '0.6rem 0.75rem', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '0.95rem', backgroundColor: 'white' }}>
          <option value="add">Add Quantity</option>
          <option value="subtract">Subtract Quantity</option>
          <option value="set">Set Quantity</option>
        </select>
      </div>
      <div className="form-group">
        <label>Quantity *</label>
        <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} min="0" placeholder={operation === 'set' ? 'Set to this amount' : operation === 'add' ? 'Amount to add' : 'Amount to subtract'} required disabled={loading} />
        <small style={{ color: 'var(--gray)', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
          {operation === 'add' && 'Add this amount to current stock'}
          {operation === 'subtract' && 'Remove this amount from current stock'}
          {operation === 'set' && 'Set stock to this exact amount'}
        </small>
      </div>
      {error && (<p style={{ color: 'var(--danger)', margin: '0.8rem 0', fontSize: '0.9rem' }}>{error}</p>)}
      <button type="submit" disabled={loading}>{loading ? 'Updating...' : 'Update Stock'}</button>
    </form>
  );
}
export default StockUpdateForm;
