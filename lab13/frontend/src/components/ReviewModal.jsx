import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import ModalWrapper from './ModalWrapper';

export default function ReviewModal() {
  const { activeModal, closeModal, addReview } = useShop();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOpen = activeModal === 'review';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await addReview({ rating: Number(rating), comment });
      setRating(5);
      setComment('');
      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalWrapper isOpen={isOpen} title="Write a Review" onClose={closeModal}>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="reviewRating" className="form-label">
            Rating
          </label>
          <select
            id="reviewRating"
            className="form-select"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            required
          >
            <option value={5}>★★★★★ (5/5)</option>
            <option value={4}>★★★★☆ (4/5)</option>
            <option value={3}>★★★☆☆ (3/5)</option>
            <option value={2}>★★☆☆☆ (2/5)</option>
            <option value={1}>★☆☆☆☆ (1/5)</option>
          </select>
        </div>

        <div className="mb-3">
          <div className="d-flex justify-content-between">
            <label htmlFor="reviewComment" className="form-label">
              Comment
            </label>
            <small className="text-secondary">{comment.length}/300</small>
          </div>
          <textarea
            id="reviewComment"
            className="form-control"
            rows="3"
            maxLength={300}
            placeholder="Share your experience with ShopNest..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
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
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}
