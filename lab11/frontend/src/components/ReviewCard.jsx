import React from 'react';
import { renderStars } from '../utils/formatters';

export default function ReviewCard({ review }) {
  return (
    <div className="col-md-4">
      <article className="card review-card shadow-sm p-4 bg-light">
        <div
          className="stars mb-2"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {renderStars(review.rating)}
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
