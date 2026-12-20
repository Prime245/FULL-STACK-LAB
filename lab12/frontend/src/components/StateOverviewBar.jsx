import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import { formatMoney } from '../utils/formatters';

/**
 * Interactive panel visualizing the live React Context + useReducer state slices
 * (AuthContext, ShopContext, CartContext) as the user interacts with components.
 */
export default function StateOverviewBar() {
  const { user, isAuthenticated, isOfflineMode } = useAuth();
  const {
    showStateInspector,
    toggleStateInspector,
    dbStatus,
    dbInfo,
    products,
    catalog,
    reviews,
    searchQuery,
    sortBy,
    activeModal,
  } = useShop();
  const {
    items,
    totalItems,
    cartTotal,
    lastAction,
    isPersistedInPostgres,
  } = useCart();

  if (!showStateInspector) return null;

  return (
    <section className="container mt-4" aria-label="React State Inspector">
      <div className="state-inspector-card p-3 p-md-4 shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h2 className="h6 fw-bold mb-0 text-primary">
              Live React State Inspector (Context API + useReducer)
            </h2>
            <small className="text-secondary">
              Real-time snapshot of application state slices across providers
            </small>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={toggleStateInspector}
          >
            Close
          </button>
        </div>

        <div className="row g-3 small">
          <div className="col-md-4">
            <div className="p-3 bg-light rounded h-100">
              <div className="fw-bold mb-1">AuthContext (useReducer)</div>
              <div>
                Status:{' '}
                <span
                  className={`badge ${
                    isAuthenticated ? 'text-bg-success' : 'text-bg-secondary'
                  }`}
                >
                  {isAuthenticated ? 'Authenticated' : 'Guest'}
                </span>
              </div>
              <div>User: {user ? `${user.name} (${user.email})` : 'null'}</div>
              <div>
                Session Store:{' '}
                {isOfflineMode ? 'Local Demo Session' : 'JWT + PostgreSQL'}
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="p-3 bg-light rounded h-100">
              <div className="fw-bold mb-1">ShopContext (useReducer + useMemo)</div>
              <div>
                DB Status: <code>{dbStatus}</code>
                {dbInfo?.tables && (
                  <span className="text-secondary">
                    {' '}
                    ({dbInfo.tables.orders} orders in PG)
                  </span>
                )}
              </div>
              <div>
                Products Shown: <strong>{products.length}</strong> / {catalog.length}{' '}
                | Reviews: <strong>{reviews.length}</strong>
              </div>
              <div>
                Search: <code>&quot;{searchQuery}&quot;</code> | Sort:{' '}
                <code>{sortBy}</code> | Modal:{' '}
                <code>{activeModal || 'none'}</code>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="p-3 bg-light rounded h-100">
              <div className="fw-bold mb-1">CartContext (useReducer + useMemo)</div>
              <div>
                Distinct Lines: <strong>{items.length}</strong> | Total Qty:{' '}
                <strong>{totalItems}</strong>
              </div>
              <div>
                Derived Total: <strong>{formatMoney(cartTotal)}</strong>
              </div>
              <div>
                Storage:{' '}
                <code>
                  {isPersistedInPostgres ? 'PostgreSQL cart_items' : 'localStorage'}
                </code>{' '}
                | Last Action: <code>{lastAction}</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
