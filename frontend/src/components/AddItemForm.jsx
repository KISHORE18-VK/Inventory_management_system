import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function AddItemForm({ onItemAdded }) {
  const { authHeaders } = useAuth();
  const [formData, setFormData] = useState({ item_name: '', quantity: 0, category: '', price: 0, vendor: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Allow letters & spaces only
  const lettersSpaces = /^[A-Za-z ]*$/;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (['item_name', 'category', 'vendor'].includes(name)) {
      if (!lettersSpaces.test(value)) return;
    }
    const parsed = (name === 'quantity' || name === 'price') ? Number(value) : value;
    setFormData((prev) => ({ ...prev, [name]: parsed }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.item_name.trim()) return setError('Item name is required');
    if (!/^[A-Za-z ]+$/.test(formData.item_name.trim())) return setError('Item name must contain only letters and spaces');
    if (!formData.category.trim()) return setError('Category is required');
    if (!/^[A-Za-z ]+$/.test(formData.category.trim())) return setError('Category must contain only letters and spaces');
    if (!formData.vendor.trim()) return setError('Vendor is required');
    if (!/^[A-Za-z ]+$/.test(formData.vendor.trim())) return setError('Vendor name must contain only letters and spaces');
    if (formData.quantity < 0) return setError('Quantity cannot be negative');
    if (formData.price < 0) return setError('Price cannot be negative');
    try {
      setLoading(true);
      const res = await fetch('http://127.0.0.1:8080/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to add item');
      }
      setFormData({ item_name: '', quantity: 0, category: '', price: 0, vendor: '' });
      onItemAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Item Name *</label>
        <input type="text" name="item_name" value={formData.item_name} onChange={handleChange} placeholder="e.g., Laptop, Wireless Mouse" required disabled={loading} />
      </div>
      <div className="form-group">
        <label>Initial Quantity *</label>
        <input type="number" name="quantity" min="0" value={formData.quantity} onChange={handleChange} required disabled={loading} />
      </div>
      <div className="form-group">
        <label>Category *</label>
        <input type="text" name="category" value={formData.category} onChange={handleChange} placeholder="e.g., Electronics" required disabled={loading} />
      </div>
      <div className="form-group">
        <label>Price *</label>
        <input type="number" name="price" min="0" value={formData.price} onChange={handleChange} required disabled={loading} />
      </div>
      <div className="form-group">
        <label>Vendor *</label>
        <input type="text" name="vendor" value={formData.vendor} onChange={handleChange} placeholder="Vendor Name" required disabled={loading} />
      </div>
      {error && (<p style={{ color: 'var(--danger)', margin: '0.8rem 0', fontSize: '0.9rem' }}>{error}</p>)}
      <button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Item'}</button>
    </form>
  );
}
export default AddItemForm;
