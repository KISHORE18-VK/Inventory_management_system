import { useEffect, useMemo, useState } from 'react';
import EditItemModal from './EditItemModal';
import { useAuth } from '../context/AuthContext';

const ROWS_PER_PAGE = 5;

function InventoryTable({ items = [], onDelete, onUpdate }) {
  const { isAdmin, authHeaders } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const totalPages = Math.max(1, Math.ceil(items.length / ROWS_PER_PAGE));

  useEffect(() => { if (currentPage > totalPages) setCurrentPage(totalPages); }, [currentPage, totalPages]);
  useEffect(() => { setCurrentPage(1); }, [items]);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * ROWS_PER_PAGE;
    return items.slice(start, start + ROWS_PER_PAGE);
  }, [items, currentPage]);

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete item #${id}?`)) return;
    try {
      setDeletingId(id);
      const res = await fetch(`http://127.0.0.1:8080/items/${id}`, { method: 'DELETE', headers: { ...authHeaders } });
      if (!res.ok) throw new Error('Delete failed');
      onDelete();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusClass = (status = '') => {
    if (status === 'OUT_OF_STOCK') return 'status-out';
    if (status === 'LOW_STOCK') return 'status-low';
    if (status === 'AVAILABLE') return 'status-available';
    return '';
  };

  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Category</th>
            <th>Vendor</th>
            <th>Status</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {pageItems.length === 0 ? (
            <tr>
              <td colSpan={isAdmin ? 8 : 7} style={{ textAlign: 'center' }}>No items found</td>
            </tr>
          ) : (
            pageItems.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.item_name}</td>
                <td>{item.quantity}</td>
                <td>{item.price}</td>
                <td>{item.category}</td>
                <td>{item.vendor}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(item.status)}`}>
                    {item.status.replace(/_/g, ' ')}
                  </span>
                </td>
                {isAdmin && (
                  <td>
                    <button onClick={() => setEditingItem(item)}>Edit</button>
                    <button className="danger" disabled={deletingId === item.id} onClick={() => handleDelete(item.id)}>
                      {deletingId === item.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>Prev</button>
        <span>Page {currentPage} / {totalPages}</span>
        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>Next</button>
      </div>

      {editingItem && (
        <EditItemModal item={editingItem} onClose={() => setEditingItem(null)} onSave={() => { setEditingItem(null); onUpdate(); }} />
      )}
    </div>
  );
}
export default InventoryTable;
