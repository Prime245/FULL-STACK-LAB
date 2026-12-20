import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { useShop } from '../context/ShopContext';
import { formatMoney } from '../utils/formatters';
import CartItemRow from './CartItemRow';
import ModalWrapper from './ModalWrapper';

export default function CartModal() {
  const { activeModal, openModal, closeModal } = useShop();
  const { isAuthenticated } = useAuth();
  const { notify } = useNotification();
  const {
    items,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    isPersistedInPostgres,
  } = useCart();

  const isOpen = activeModal === 'cart';

  const handleProceedToCheckout = () => {
    if (!items.length) return;
    if (!isAuthenticated) {
      notify('Please log in or sign up to complete checkout.', 'info');
      openModal('login');
      return;
    }
    openModal('checkout');
  };

  return (
    <ModalWrapper
      isOpen={isOpen}
      title="Shopping Cart"
      size="lg"
      onClose={closeModal}
      footer={
        <>
          {items.length > 0 && (
            <button
              type="button"
              className="btn btn-outline-danger me-auto"
              onClick={() => clearCart()}
            >
              Clear Cart
            </button>
          )}
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={closeModal}
          >
            Continue Shopping
          </button>
          <button
            type="button"
            className="btn btn-success"
            disabled={items.length === 0}
            onClick={handleProceedToCheckout}
          >
            Checkout
          </button>
        </>
      }
    >
      {items.length === 0 ? (
        <p className="text-center text-secondary py-4 mb-0">
          Your cart is empty. Add products from the catalog to get started.
        </p>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-2 small text-secondary">
            <span>
              {isPersistedInPostgres
                ? 'Synced with Neon PostgreSQL (cart_items)'
                : 'Guest Cart (saved in browser localStorage; auto-syncs on login)'}
            </span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Subtotal</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <CartItemRow
                    key={item.productId}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeFromCart}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-end fw-bold fs-5 mt-3 pt-2 border-top">
            Total: <span>{formatMoney(cartTotal)}</span>
          </div>
        </>
      )}
    </ModalWrapper>
  );
}
