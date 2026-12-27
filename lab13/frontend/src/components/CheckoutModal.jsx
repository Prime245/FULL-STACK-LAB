import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { useShop } from '../context/ShopContext';
import { formatMoney } from '../utils/formatters';
import ModalWrapper from './ModalWrapper';

export default function CheckoutModal() {
  const { activeModal, closeModal, placeOrder, dbStatus } = useShop();
  const { user } = useAuth();
  const { items, cartTotal, refreshCart, clearCart } = useCart();
  const { notify } = useNotification();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery (Demo)');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOpen = activeModal === 'checkout';

  useEffect(() => {
    if (isOpen && user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setError('');
    }
  }, [isOpen, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!items.length) return;
    setError('');
    setSubmitting(true);

    try {
      const order = await placeOrder(
        { name, email, phone, address, paymentMethod },
        items,
        cartTotal,
      );

      if (dbStatus === 'connected') {
        await refreshCart();
      } else {
        await clearCart({ localOnly: true });
      }

      setPhone('');
      setAddress('');
      closeModal();
      notify(
        `Thank you, ${order.shipping.name}! Order ${order.id} (${formatMoney(
          order.total,
        )}) confirmed.`,
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalWrapper isOpen={isOpen} title="Checkout" onClose={closeModal}>
      <form onSubmit={handleSubmit}>
        <div className="alert alert-info small">
          {dbStatus === 'connected'
            ? 'Orders are saved directly into Neon PostgreSQL (Cash on Delivery Demo).'
            : 'Orders will be stored in React order state (Cash on Delivery Demo).'}
        </div>

        <div className="mb-3">
          <label htmlFor="checkoutName" className="form-label">
            Full Name
          </label>
          <input
            id="checkoutName"
            className="form-control"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="checkoutEmail" className="form-label">
            Email
          </label>
          <input
            id="checkoutEmail"
            type="email"
            className="form-control"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="checkoutPhone" className="form-label">
            Phone
          </label>
          <input
            id="checkoutPhone"
            type="tel"
            className="form-control"
            autoComplete="tel"
            placeholder="0300-1234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="checkoutAddress" className="form-label">
            Delivery Address
          </label>
          <textarea
            id="checkoutAddress"
            className="form-control"
            rows="2"
            autoComplete="street-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="paymentMethod" className="form-label">
            Payment Method
          </label>
          <select
            id="paymentMethod"
            className="form-select"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="Cash on Delivery (Demo)">
              Cash on Delivery (Demo)
            </option>
          </select>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <div className="d-flex justify-content-between border-top pt-3 mb-3 fw-bold">
          <span>Order Total</span>
          <span>{formatMoney(cartTotal)}</span>
        </div>

        <div className="d-flex justify-content-end gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={closeModal}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-success"
            disabled={submitting || items.length === 0}
          >
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}
