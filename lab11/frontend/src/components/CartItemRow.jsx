import React from 'react';
import { formatMoney, MAX_CART_QTY } from '../utils/formatters';

export default function CartItemRow({ item, onUpdateQuantity, onRemove }) {
  return (
    <tr>
      <td className="fw-medium">
        <span className="me-2" aria-hidden="true">
          {item.icon}
        </span>
        {item.name}
      </td>
      <td className="text-nowrap">{formatMoney(item.price)}</td>
      <td>
        <div className="d-inline-flex align-items-center gap-1">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-2"
            disabled={item.quantity <= 1}
            aria-label={`Decrease quantity of ${item.name}`}
            onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
          >
            &minus;
          </button>
          <input
            type="number"
            min="1"
            max={MAX_CART_QTY}
            step="1"
            value={item.quantity}
            className="form-control form-control-sm quantity-input"
            aria-label={`Quantity for ${item.name}`}
            onChange={(e) => onUpdateQuantity(item.productId, e.target.value)}
          />
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-2"
            disabled={item.quantity >= MAX_CART_QTY}
            aria-label={`Increase quantity of ${item.name}`}
            onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
          >
            +
          </button>
        </div>
      </td>
      <td className="text-nowrap fw-semibold">
        {formatMoney(item.price * item.quantity)}
      </td>
      <td>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={() => onRemove(item.productId)}
        >
          Remove
        </button>
      </td>
    </tr>
  );
}
