import { useEffect, useMemo, useState } from 'react';
import AddItemForm from '../components/AddItemForm';
import InventoryTable from '../components/InventoryTable';
import SearchBar from '../components/SearchBar';
import StockUpdateForm from '../components/StockUpdateForm';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';

const ITEMS_URL = `${API_BASE}/items`;

export default function Dashboard() {
  const { isAdmin, authHeaders, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshItems = async () => {
    try {
      setLoading(true);
      const res = await fetch(ITEMS_URL, { headers: { ...authHeaders } });
      if (!res.ok) throw new Error('Failed to fetch items');
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refreshItems(); }, []);

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return items;
    return items.filter((it) =>
      String(it.item_name || '').toLowerCase().includes(term) ||
      String(it.category || '').toLowerCase().includes(term) ||
      String(it.vendor || '').toLowerCase().includes(term)
    );
  }, [items, searchTerm]);

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Inventory Management</h1>
        <button onClick={logout}>Logout</button>
      </div>

      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      {isAdmin && (
        <div className="forms-grid">
          <div className="card">
            <h2>Add Item</h2>
            <AddItemForm onItemAdded={refreshItems} />
          </div>
          <div className="card">
            <h2>Update Stock</h2>
            <StockUpdateForm onStockUpdated={refreshItems} />
          </div>
        </div>
      )}

      <div className="card">
        <SearchBar onSearch={setSearchTerm} />
        <p style={{ color: 'var(--gray)', marginTop: '0.5rem' }}>Total: {filteredItems.length} items</p>
      </div>

      <div className="card">
        <InventoryTable items={filteredItems} onDelete={refreshItems} onUpdate={refreshItems} />
      </div>

      {loading && <p style={{ color: 'var(--gray)' }}>Loading...</p>}
    </div>
  );
}
