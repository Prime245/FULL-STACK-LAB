import React, { useEffect, useState } from 'react';
import { useShop } from '../context/ShopContext';
import ModalWrapper from './ModalWrapper';

const EMOJI_PRESETS = ['🛍️', '🎧', '⌚', '🎒', '👟', '⌨️', '📷', '🕶️', '📱', '💡'];

export default function EditProductModal() {
  const { activeModal, editingProduct, closeModal, updateProduct } = useShop();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [icon, setIcon] = useState('🛍️');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOpen = activeModal === 'editProduct' && Boolean(editingProduct);

  useEffect(() => {
    if (isOpen && editingProduct) {
      setName(editingProduct.name || '');
      setPrice(String(editingProduct.price || ''));
      setIcon(editingProduct.icon || '🛍️');
      setDescription(editingProduct.description || '');
      setError('');
    }
  }, [isOpen, editingProduct]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setError('');

    const parsedPrice = Number(price);
    if (!Number.isInteger(parsedPrice) || parsedPrice < 1) {
      setError('Price must be a whole positive number (e.g. 3500).');
      return;
    }

    setSubmitting(true);
    try {
      await updateProduct(editingProduct.id, {
        name,
        price: parsedPrice,
        icon,
        description,
      });
      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalWrapper isOpen={isOpen} title="Edit Product" onClose={closeModal}>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label d-block">Choose Icon</label>
          <div className="d-flex flex-wrap gap-1">
            {EMOJI_PRESETS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className={`btn emoji-choice-btn ${
                  icon === emoji ? 'btn-primary' : 'btn-outline-secondary'
                }`}
                onClick={() => setIcon(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="editProductName" className="form-label">
            Product Name
          </label>
          <input
            id="editProductName"
            className="form-control"
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="editProductPrice" className="form-label">
            Price (PKR)
          </label>
          <input
            id="editProductPrice"
            type="number"
            min="1"
            step="1"
            className="form-control"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="editProductDesc" className="form-label">
            Description
          </label>
          <textarea
            id="editProductDesc"
            className="form-control"
            rows="2"
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <div className="d-flex justify-content-end gap-2 mt-3">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={closeModal}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Updating...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}
