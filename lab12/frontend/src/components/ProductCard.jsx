import React from 'react';
import { formatMoney } from '../utils/formatters';

export default function ProductCard({
  product,
  inCartQuantity,
  onAddToCart,
  canManage,
  onEdit,
  onDelete,
}) {
  return (
    <div className="col-sm-6 col-lg-4">
      <article className="card product-card shadow-sm">
        <div className="product-image" aria-hidden="true">
          <span>{product.icon}</span>
          {inCartQuantity > 0 && (
            <span className="badge rounded-pill text-bg-dark in-cart-pill">
              In cart: {inCartQuantity}
            </span>
          )}
        </div>

        <div className="card-body d-flex flex-column p-4">
          <h3 className="h5 fw-bold">{product.name}</h3>
          <p className="text-secondary">{product.description}</p>

          <div className="d-flex justify-content-between align-items-center gap-2 mt-auto pt-2">
            <strong className="fs-5">{formatMoney(product.price)}</strong>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onAddToCart(product)}
            >
              {inCartQuantity > 0 ? '+ Add Another' : 'Add to Cart'}
            </button>
          </div>

          {canManage && (
            <div className="d-flex justify-content-end gap-2 mt-3 pt-2 border-top">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => onEdit(product)}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => onDelete(product)}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
