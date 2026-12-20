import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import DatabaseBadge from './DatabaseBadge';

export default function Navbar() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const {
    openModal,
    loadOrders,
    showStateInspector,
    toggleStateInspector,
    showApiConsole,
    toggleApiConsole,
  } = useShop();

  const handleOpenOrders = () => {
    loadOrders();
    openModal('orders');
    setIsNavOpen(false);
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
      <div className="container">
        <div className="d-flex align-items-center gap-2">
          <a className="navbar-brand mb-0" href="#top">
            ShopNest
          </a>
          <DatabaseBadge />
        </div>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="mainNav"
          aria-expanded={isNavOpen}
          aria-label="Toggle navigation"
          onClick={() => setIsNavOpen((prev) => !prev)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          className={`collapse navbar-collapse ${isNavOpen ? 'show' : ''}`}
          id="mainNav"
        >
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <a
                className="nav-link"
                href="#products"
                onClick={() => setIsNavOpen(false)}
              >
                Products
              </a>
            </li>
            <li className="nav-item">
              <a
                className="nav-link"
                href="#reviews"
                onClick={() => setIsNavOpen(false)}
              >
                Reviews
              </a>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`btn btn-sm ms-lg-2 mt-1 mt-lg-1 ${
                  showStateInspector
                    ? 'btn-info'
                    : 'btn-outline-secondary text-light'
                }`}
                onClick={toggleStateInspector}
              >
                {showStateInspector ? 'Hide State' : 'State Inspector'}
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`btn btn-sm ms-lg-2 mt-1 mt-lg-1 ${
                  showApiConsole
                    ? 'btn-success'
                    : 'btn-outline-secondary text-light'
                }`}
                onClick={toggleApiConsole}
              >
                {showApiConsole ? 'Hide API' : 'API Console'}
              </button>
            </li>
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {isAuthenticated ? (
              <>
                <span className="text-white small me-1">
                  Hi, <strong>{user.name}</strong>
                </span>
                <button
                  type="button"
                  className="btn btn-outline-info btn-sm"
                  onClick={handleOpenOrders}
                >
                  My Orders
                </button>
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={() => {
                    logout();
                    setIsNavOpen(false);
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={() => {
                    openModal('login');
                    setIsNavOpen(false);
                  }}
                >
                  Login
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    openModal('signup');
                    setIsNavOpen(false);
                  }}
                >
                  Signup
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-warning btn-sm fw-semibold"
              onClick={() => {
                openModal('cart');
                setIsNavOpen(false);
              }}
            >
              Cart <span className="badge text-bg-dark ms-1">{totalItems}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
