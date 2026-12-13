import React from 'react';
import { useShop } from '../context/ShopContext';
import { formatMoney } from '../utils/formatters';
import ModalWrapper from './ModalWrapper';

export default function OrdersModal() {
  const { activeModal, closeModal, orders, loadingOrders } = useShop();

  const isOpen = activeModal === 'orders';

  return (
    <ModalWrapper
      isOpen={isOpen}
      title="My Order History"
      size="lg"
      onClose={closeModal}
      footer={
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={closeModal}
        >
          Close
        </button>
      }
    >
      {loadingOrders ? (
        <p className="text-secondary text-center py-4 mb-0">
          Loading orders...
        </p>
      ) : orders.length === 0 ? (
        <p className="text-secondary text-center py-4 mb-0">
          No orders placed yet.
        </p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => (
            <div key={order.id} className="card border">
              <div className="card-header d-flex justify-content-between align-items-center bg-light">
                <strong>{order.id}</strong>
                <span className="badge text-bg-success text-capitalize">
                  {order.status}
                </span>
              </div>
              <div className="card-body">
                <p className="small text-secondary mb-2">
                  Placed on{' '}
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleString()
                    : 'Just now'}{' '}
                  &bull; {order.shipping?.address || ''}
                </p>

                <ul className="list-group list-group-flush mb-2">
                  {(order.items || []).map((item, idx) => (
                    <li
                      key={`${order.id}-${item.productId || idx}`}
                      className="list-group-item d-flex justify-content-between px-0 py-1 small"
                    >
                      <span>
                        {item.icon} {item.name} &times; {item.quantity}
                      </span>
                      <span>
                        {formatMoney(
                          item.subtotal ?? item.price * item.quantity,
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="text-end fw-bold">
                  Total: {formatMoney(order.total)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalWrapper>
  );
}
