import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function EditItemModal({ item, onClose, onSave }) {
  const { authHeaders } = useAuth();
  const [formData, setFormData] = useState({
    item_name: item.item_name || '',
    category: item.category || '',
    vendor: item.vendor || '',
    price: item.price ?? 0,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'price' ? Number(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.item_name.trim()) return setError('Item name is required');
    if (!formData.category.trim()) return setError('Category is required');
    try {
      setLoading(true);
      const res = await fetch(`http://127.0.0.1:8080/items/${item.id}` , {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify(formData)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to update item');
      }
      onSave();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Edit Item #{item.id}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Item Name *</label>
            <input type="text" name="item_name" value={formData.item_name} onChange={handleChange} required disabled={loading} autoFocus />
          </div>
          <div className="form-group">
            <label>Category *</label>
            <input type="text" name="category" value={formData.category} onChange={handleChange} required disabled={loading} />
          </div>
          <div className="form-group">
            <label>Vendor Name</label>
            <input type="text" name="vendor" value={formData.vendor} onChange={handleChange} disabled={loading} />
          </div>
          <div className="form-group">
            <label>Price</label>
            <input type="number" name="price" value={formData.price} onChange={handleChange} required disabled={loading} />
          </div>
          <div style={{ color: 'var(--gray)', fontSize: '0.85rem', marginBottom: '1rem', padding: '0.5rem', backgroundColor: '#f9fafb', borderRadius: '4px' }}>
            Current Quantity: <strong>{item.quantity}</strong> · Status: <strong>{String(item.status || '').replace(/_/g, ' ')}</strong>
            <br />
            <small>Use "Update Stock" form to change quantity</small>
          </div>
          {error && (<p style={{ color: 'var(--danger)', margin: '0.8rem 0', fontSize: '0.9rem' }}>{error}</p>)}
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading} style={{ backgroundColor: 'var(--gray)' }}>Cancel</button>
            <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
export default EditItemModal;
