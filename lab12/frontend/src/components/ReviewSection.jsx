import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useShop } from '../context/ShopContext';
import ReviewCard from './ReviewCard';

export default function ReviewSection() {
  const { reviews, averageRating, dbStatus, openModal, deleteReview } = useShop();
  const { user, isAuthenticated } = useAuth();
  const { notify } = useNotification();

  const handleOpenReviewModal = () => {
    if (!isAuthenticated) {
      notify('Please log in or sign up to post a review.', 'info');
      openModal('login');
      return;
    }
    openModal('review');
  };

  return (
    <section id="reviews" className="bg-white py-5">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-1">Customer Reviews</h2>
            <p className="text-secondary mb-0">
              {dbStatus === 'connected'
                ? 'Persisted in Neon PostgreSQL.'
                : 'Managed via React state.'}
              {reviews.length > 0 && (
                <span className="ms-2 badge text-bg-light border text-dark">
                  ★ {averageRating} / 5 ({reviews.length})
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={handleOpenReviewModal}
          >
            + Write a Review
          </button>
        </div>

        {reviews.length > 0 ? (
          <div className="row g-4">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                canDelete={Boolean(user && review.userId && review.userId === user.id)}
                onDelete={deleteReview}
              />
            ))}
          </div>
        ) : (
          <p className="text-secondary mb-0">No reviews yet. Be the first!</p>
        )}
      </div>
    </section>
  );
}
