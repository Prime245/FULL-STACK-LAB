import React from 'react';
import { renderStars } from '../utils/formatters';

export default function ReviewCard({ review, canDelete, onDelete }) {
  return (
    <div className="col-md-4">
      <article className="card review-card shadow-sm p-4 bg-light">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div
            className="stars"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {renderStars(review.rating)}
          </div>
          {canDelete && (
            <button
              type="button"
              className="btn btn-outline-danger btn-sm py-0 px-2"
              aria-label="Delete review"
              onClick={() => onDelete(review.id)}
            >
              &times;
            </button>
          )}
        </div>
        <p className="mb-3">&ldquo;{review.comment}&rdquo;</p>
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <h3 className="h6 fw-bold mb-0">{review.author}</h3>
          {review.createdAt && (
            <small className="text-secondary">
              {new Date(review.createdAt).toLocaleDateString()}
            </small>
          )}
        </div>
      </article>
    </div>
  );
}
