import { useState, useEffect } from 'react';
import { getAdminProducts, createProduct, updateProduct, deleteProduct } from '../services/adminApi';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Package,
  Upload,
  AlertTriangle,
  Image as ImageIcon,
} from 'lucide-react';
import './Products.css';

const CATEGORIES = ['Spice', 'Dry Fruit', 'Seed'];
const UNITS = ['per 100g', 'per 250g', 'per kg'];
const IMAGE_BASE = `${(import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace('/api', '')}/uploads/`;

const emptyForm = {
  name: '',
  description: '',
  category: 'Spice',
  price: '',
  unit: 'per 100g',
  stock: '',
  featured: false,
  image: null,
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getAdminProducts();
      const productsList = Array.isArray(data) ? data : data.products || [];
      setProducts(productsList);
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({ ...emptyForm });
    setImagePreview(null);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      category: product.category || 'Spice',
      price: product.price || '',
      unit: product.unit || 'per 100g',
      stock: product.stock !== undefined ? product.stock : '',
      featured: product.featured || false,
      image: null,
    });
    setImagePreview(product.image ? `${IMAGE_BASE}${product.image}` : null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
    setForm({ ...emptyForm });
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, image: file });
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('category', form.category);
      formData.append('price', form.price);
      formData.append('unit', form.unit);
      formData.append('stock', form.stock);
      formData.append('featured', form.featured);
      if (form.image) {
        formData.append('image', form.image);
      }

      if (editingProduct) {
        await updateProduct(editingProduct._id || editingProduct.id, formData);
        showToast('Product updated successfully', 'success');
      } else {
        await createProduct(formData);
        showToast('Product created successfully', 'success');
      }
      closeModal();
      fetchProducts();
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteConfirm._id || deleteConfirm.id);
      showToast('Product deleted successfully', 'success');
      setDeleteConfirm(null);
      fetchProducts();
    } catch (err) {
      showToast(err.message || 'Failed to delete product', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const getCategoryBadge = (category) => {
    const c = (category || '').toLowerCase();
    if (c === 'spice') return 'badge-success';
    if (c === 'dry fruit') return 'badge-gold';
    if (c === 'seed') return 'badge-info';
    return 'badge-default';
  };

  return (
    <div className="products-page">
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}

      <div className="page-header">
        <div />
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="table-container">
          <div style={{ padding: '20px' }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton skeleton-row" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="empty-state">
          <p>{error}</p>
          <button className="btn btn-primary mt-2" onClick={fetchProducts}>Retry</button>
        </div>
      ) : products.length === 0 ? (
        <div className="table-container">
          <div className="empty-state">
            <div className="icon-wrapper">
              <Package size={36} />
            </div>
            <h3>No products yet</h3>
            <p>Add your first product to get started.</p>
            <button className="btn btn-primary mt-2" onClick={openAddModal}>
              <Plus size={18} /> Add Product
            </button>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Unit</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id || product.id}>
                  <td>
                    {product.image ? (
                      <img
                        src={`${IMAGE_BASE}${product.image}`}
                        alt={product.name}
                        className="thumbnail"
                      />
                    ) : (
                      <div className="thumbnail thumbnail-placeholder">
                        <ImageIcon size={20} />
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="product-name-cell">
                      <span className="product-name">{product.name}</span>
                      {product.featured && (
                        <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>Featured</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getCategoryBadge(product.category)}`}>
                      {product.category}
                    </span>
                  </td>
                  <td className="amount-cell">{formatCurrency(product.price)}</td>
                  <td>{product.unit || '-'}</td>
                  <td>
                    <span className={product.stock <= 0 ? 'stock-out' : product.stock < 10 ? 'stock-low' : ''}>
                      {product.stock ?? '-'}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="btn-icon"
                        title="Edit"
                        onClick={() => openEditModal(product)}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="btn-icon btn-icon-danger"
                        title="Delete"
                        onClick={() => setDeleteConfirm(product)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="btn-icon" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    placeholder="Product name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    placeholder="Product description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Unit</label>
                    <select
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price (₹) *</label>
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Product Image</label>
                  <div className="image-upload-area">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      id="product-image"
                      className="file-input-hidden"
                    />
                    <label htmlFor="product-image" className="file-input-label">
                      <Upload size={20} />
                      <span>{form.image ? form.image.name : 'Choose an image'}</span>
                    </label>
                  </div>
                  {imagePreview && (
                    <img src={imagePreview} alt="Preview" className="image-preview" />
                  )}
                </div>

                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  <label htmlFor="featured">Featured Product</label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting
                    ? 'Saving...'
                    : editingProduct
                    ? 'Update Product'
                    : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="confirm-dialog">
              <div className="icon-wrapper">
                <AlertTriangle size={28} />
              </div>
              <h3>Delete Product</h3>
              <p>
                Are you sure you want to delete "<strong>{deleteConfirm.name}</strong>"?
                This action cannot be undone.
              </p>
              <div className="actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setDeleteConfirm(null)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
